import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import VendorKYCForm from '@/components/vendor/VendorKYCForm';
import { vendorProfileApi, type VendorProfileData, type VendorStatus } from '@/services/vendorProfileApi';

interface ProfileHeaderProps {
  activateVendor: () => Promise<void>;
  loadVendorData: () => Promise<void>;
  profileData: VendorProfileData;
  setVendorStatus: React.Dispatch<React.SetStateAction<VendorStatus>>;
  vendorStatus: VendorStatus;
}

type KycState = 'verified' | 'submitted' | 'rejected' | 'required';

function kycStateOf(status: VendorStatus): KycState {
  if (status?.verification_status === 'verified') return 'verified';
  if (status?.verification_status === 'rejected' || status?.vendor_status === 'rejected') return 'rejected';
  if (status?.kyc_submitted) return 'submitted';
  return 'required';
}

const bannerTones = {
  green: 'bg-green-50 border-green-200 text-green-800',
  blue: 'bg-blue-50 border-blue-200 text-blue-800',
  red: 'bg-red-50 border-red-200 text-red-800',
};

function KycBanner({ tone, title, children }: { tone: keyof typeof bannerTones; title: string; children: React.ReactNode }) {
  return (
    <div className={`border rounded-lg p-4 ${bannerTones[tone]}`}>
      <p className="font-medium">{title}</p>
      <p className="text-sm mt-1">{children}</p>
    </div>
  );
}

export default function ProfileHeader({ activateVendor, loadVendorData, profileData, setVendorStatus, vendorStatus }: ProfileHeaderProps) {
  const kycState = kycStateOf(vendorStatus);
  return (
    <div>
      <h1 className="text-3xl font-bold text-foreground mb-2">Profil boutique</h1>
      <p className="text-muted-foreground">
        {vendorStatus?.is_seller 
          ? "Gérez les informations complètes de votre boutique" 
          : "Complétez votre profil pour devenir vendeur"}
      </p>
      
      {/* Statut vendeur */}
      {vendorStatus && (
        <div className="mt-4 p-4 bg-muted rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Statut vendeur:</p>
              <p className="text-sm text-muted-foreground">
                {vendorStatus.is_seller 
                  ? "✅ Vendeur actif" 
                  : vendorStatus.has_vendor_profile 
                    ? "📝 Profil en cours de complétion" 
                    : "❌ Pas encore de profil vendeur"}
              </p>
            </div>
            {!vendorStatus.is_seller && vendorStatus.has_vendor_profile && profileData.is_completed && (
              <Button onClick={activateVendor}>
                Activer le statut vendeur
              </Button>
            )}
          </div>
        </div>
      )}
      {/* Vérification d'identité : l'état vient de check-status (vendorStatus), pas du profil. */}
      {vendorStatus?.has_vendor_profile && (
        <Card className="shadow-md mt-6">
          <CardHeader>
            <CardTitle>Vérification d'identité (KYC)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {kycState === 'verified' && (
              <KycBanner tone="green" title="Votre identité est vérifiée">
                Votre compte vendeur est entièrement vérifié et activé.
              </KycBanner>
            )}
            {kycState === 'submitted' && (
              <KycBanner tone="blue" title="Documents reçus, vérification en cours">
                Nos équipes examinent vos documents. Vous serez prévenu par e-mail dès que votre compte sera vérifié.
              </KycBanner>
            )}
            {kycState === 'rejected' && (
              <KycBanner tone="red" title="Vos documents ont été refusés">
                Envoyez de nouveaux documents ci-dessous, ou contactez le support depuis la page Messages.
              </KycBanner>
            )}
            {kycState === 'required' && (
              <KycBanner tone="blue" title="Vérification requise">
                Pour activer votre compte vendeur, envoyez vos documents d'identité.
              </KycBanner>
            )}

            {(kycState === 'verified' || kycState === 'submitted') && (
              <div className="flex items-center justify-between text-sm">
                <span>Statut :</span>
                <Badge variant="outline" className={kycState === 'verified' ? 'bg-green-50 text-green-700 border-green-200' : ''}>
                  {kycState === 'verified' ? 'Vérifié' : 'En attente'}
                </Badge>
              </div>
            )}

            {(kycState === 'required' || kycState === 'rejected') && (
              <VendorKYCForm
                accountType={profileData?.account_type}
                onSuccess={async () => {
                  setVendorStatus(await vendorProfileApi.checkVendorStatus());
                  loadVendorData();
                }}
              />
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
