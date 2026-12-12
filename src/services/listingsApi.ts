// src/services/listingsApi.ts — annonces du vendeur (routes /api/listings/listings/…)
import axios, { AxiosInstance } from 'axios';
import { BACKEND_URL } from '@/config/api';
import { getAccessToken } from '@/lib/auth';

const apiClient: AxiosInstance = axios.create({
  baseURL: `${BACKEND_URL}/api/listings`,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const listingsApi = {
  getListing: async (listingId: number): Promise<any> => {
    const response = await apiClient.get(`/listings/${listingId}/`);
    return response.data;
  },

  updateListing: async (listingId: number, listingData: any): Promise<any> => {
    const response = await apiClient.put(`/listings/${listingId}/update/`, listingData);
    return response.data;
  },

  deleteListing: async (listingId: number): Promise<void> => {
    await apiClient.delete(`/listings/${listingId}/delete/`);
  },

  bulkDelete: async (listingIds: number[]) => {
    const response = await apiClient.post('/listings/bulk-delete/', { listing_ids: listingIds });
    return response.data;
  },

  toggleStatus: async (listingId: number, status: 'active' | 'expired') => {
    const response = await apiClient.post(`/listings/${listingId}/toggle-status/`, { status });
    return response.data;
  },
};
