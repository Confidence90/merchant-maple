import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { API_BASE_URL } from '@/config/api';
import { clearAuthStorage, getAccessToken, getRefreshToken, setAccessToken } from '@/lib/auth';

/** Réponse de GET /api/users/vendor/check-status/. */
export interface VendorStatus {
  user_id: number;
  email: string;
  is_seller: boolean;
  is_seller_pending: boolean;
  role: string;
  has_vendor_profile: boolean;
  vendor_profile_completed: boolean;
  requires_kyc: boolean;
  verification_status: 'pending' | 'verified' | 'rejected' | null;
  vendor_status: 'pending' | 'approved' | 'rejected' | 'suspended' | null;
  kyc_score: number;
  kyc_submitted?: boolean;
  shop_name?: string | null;
  account_type?: 'individual' | 'company' | null;
}

export interface VendorAccess {
  allowed: boolean;
  /** Page où renvoyer l'utilisateur quand l'accès est refusé. */
  redirectTo?: string;
  message?: string;
}

/** Décide si l'utilisateur peut entrer dans l'espace vendeur, sinon où l'envoyer. */
export const vendorAccess = (status: VendorStatus): VendorAccess => {
  if (!status.is_seller) {
    return { allowed: false, redirectTo: '/', message: "Vous n'êtes pas inscrit en tant que vendeur." };
  }
  if (!status.has_vendor_profile) {
    return { allowed: false, redirectTo: '/vendor-setup', message: 'Profil vendeur incomplet. Veuillez configurer votre boutique.' };
  }
  switch (status.vendor_status) {
    case 'approved':
      return { allowed: true };
    case 'suspended':
      return { allowed: false, redirectTo: '/', message: "Votre boutique a été suspendue. Contactez l'administration." };
    case 'rejected':
      return { allowed: false, redirectTo: '/vendor-setup', message: 'Votre demande de vendeur a été rejetée.' };
    default:
      // En attente : la page /vendor-setup explique la situation, inutile d'afficher une erreur.
      return { allowed: false, redirectTo: '/vendor-setup?status=pending' };
  }
};

/** Échange le jeton de rafraîchissement contre un nouveau jeton d'accès. */
const refreshAccessToken = async (): Promise<string | null> => {
  const refresh = getRefreshToken();
  if (!refresh) return null;
  const response = await fetch(`${API_BASE_URL}/users/refresh-token/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: refresh }),
  });
  if (!response.ok) return null;
  const { access_token: access } = await response.json();
  if (!access) return null;
  setAccessToken(access);
  return access;
};

const fetchVendorStatus = (token: string): Promise<Response> =>
  fetch(`${API_BASE_URL}/users/vendor/check-status/`, {
    headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
  });

export const useVendorAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [status, setStatus] = useState<VendorStatus | null>(null);
  const [redirectTo, setRedirectTo] = useState('/login');
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const navigate = useNavigate();

  const logout = useCallback(async (redirectToLogin = true) => {
    const token = getAccessToken();
    const refresh = getRefreshToken();
    if (token && refresh) {
      await fetch(`${API_BASE_URL}/users/logout/`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refresh }),
      }).catch((err) => console.error('Erreur lors de la déconnexion API:', err));
    }
    clearAuthStorage();
    setStatus(null);
    setIsAuthenticated(false);
    setRedirectTo('/login');
    if (redirectToLogin) navigate('/login');
  }, [navigate]);

  const checkAuth = useCallback(async () => {
    setLoading(true);
    try {
      let token = getAccessToken();
      if (!token) {
        setIsAuthenticated(false);
        setRedirectTo('/login');
        return;
      }
      let response = await fetchVendorStatus(token);
      if (response.status === 401) {
        token = await refreshAccessToken();
        if (token) response = await fetchVendorStatus(token);
      }
      if (!response.ok) {
        clearAuthStorage();
        setIsAuthenticated(false);
        setRedirectTo('/login');
        return;
      }
      const vendorStatus: VendorStatus = await response.json();
      const access = vendorAccess(vendorStatus);
      setStatus(vendorStatus);
      setIsAuthenticated(access.allowed);
      if (!access.allowed) {
        setRedirectTo(access.redirectTo ?? '/login');
        if (access.message) {
          toast({ title: "Accès à l'espace vendeur", description: access.message, variant: 'destructive' });
        }
      }
    } catch (error) {
      console.error('Erreur lors de la vérification vendeur:', error);
      setIsAuthenticated(false);
      setRedirectTo('/login');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    window.addEventListener('authChange', checkAuth);
    return () => window.removeEventListener('authChange', checkAuth);
  }, [checkAuth]);

  return { isAuthenticated, status, redirectTo, loading, logout, checkAuth };
};
