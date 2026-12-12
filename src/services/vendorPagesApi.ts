// Appels des pages Portefeuille, Marketing et Statistiques de l'espace vendeur.
import axios from 'axios';
import { API_BASE_URL } from '@/config/api';
import { getAccessToken } from '@/lib/auth';

const api = axios.create({ baseURL: API_BASE_URL });

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// --- Portefeuille -------------------------------------------------------------

export type WalletStage = 'paid_out' | 'on_hold' | 'pending' | 'refunded' | 'failed';

export interface WalletTransaction {
  id: number;
  created_at: string;
  order_number: string | null;
  listing: string;
  quantity: number;
  amount: number;
  commission: number;
  net_amount: number;
  status: string;
  stage: WalletStage;
  stage_label: string;
}

export interface WalletResponse {
  summary: {
    available_balance: number;
    pending_payouts: number;
    total_earnings: number;
    commission_paid: number;
    commission_this_month: number;
    commission_rate: number;
    refunded: number;
    currency: string;
  };
  results: WalletTransaction[];
  count: number;
  page: number;
  page_size: number;
  total_pages: number;
}

// --- Codes promo --------------------------------------------------------------

export type PromoStatus = 'active' | 'paused' | 'expired' | 'exhausted';

export interface PromoCode {
  id: number;
  code: string;
  discount_percent: number;
  usage_limit: number | null;
  times_used: number;
  expires_at: string | null;
  is_active: boolean;
  status: PromoStatus;
  status_label: string;
  created_at: string;
}

export interface PromoCodeInput {
  code: string;
  discount_percent: number;
  usage_limit?: number | null;
  expires_at?: string | null;
  is_active?: boolean;
}

export interface PromoCodesResponse {
  results: PromoCode[];
  stats: { total: number; active: number; total_uses: number; average_discount: number };
}

// --- Statistiques -------------------------------------------------------------

export interface VendorDashboardStats {
  overview: {
    revenue: { current: number; previous: number; change: number };
    sales_count: { current: number; previous: number; change: number };
  };
  orders: { total: number; cancelled: number; delivered: number; completed: number };
  performance: { conversion_rate: number; average_delivery_time: number; customer_satisfaction: number };
  visitors: { unique_visitors: { current: number; previous: number; change: number } };
  category_analytics: {
    top_selling_categories: { category__name: string; total_sales: number; total_revenue: number }[];
  };
}

export interface SalesReport {
  summary: { total_orders: number; completed_orders: number; total_revenue: number; average_order_value: number };
  top_products: { id: number; title: string; units_sold: number; revenue: number; price: number }[];
  daily_breakdown: { date: string; orders: number; revenue: number }[];
}

const isoDate = (d: Date) => d.toISOString().slice(0, 10);

export const vendorPagesApi = {
  getWallet: (page = 1) => api.get<WalletResponse>('/users/vendor/wallet/', { params: { page } }).then((r) => r.data),

  getPromoCodes: () => api.get<PromoCodesResponse>('/marketing/promos/').then((r) => r.data),
  createPromoCode: (data: PromoCodeInput) => api.post<PromoCode>('/marketing/promos/', data).then((r) => r.data),
  updatePromoCode: (id: number, data: Partial<PromoCodeInput>) =>
    api.patch<PromoCode>(`/marketing/promos/${id}/`, data).then((r) => r.data),
  deletePromoCode: (id: number) => api.delete(`/marketing/promos/${id}/`),

  getDashboardStats: () => api.get<VendorDashboardStats>('/users/vendor/stats/').then((r) => r.data),
  /** Rapport de ventes sur les `months` derniers mois. */
  getSalesReport: (months = 6) => {
    const end = new Date();
    const start = new Date(end.getFullYear(), end.getMonth() - (months - 1), 1);
    return api
      .get<SalesReport>('/users/vendor/sales-report/', { params: { start_date: isoDate(start), end_date: isoDate(end) } })
      .then((r) => r.data);
  },
};
