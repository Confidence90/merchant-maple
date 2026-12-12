import axios from 'axios';
import { API_BASE_URL } from '@/config/api';
import { getAccessToken } from '@/lib/auth';

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export interface Discussion {
  id: number;
  title: string;
  participant1: number;
  participant2: number;
  discussion_type: string;
  other_participant: {
    id: number;
    username: string;
    email: string;
    is_staff: boolean;
    is_superuser: boolean;
    is_seller: boolean;
  };
  is_active: boolean;
  created_at: string;
  updated_at: string;
  messages: Message[];
  unread_count: number;
  last_message: {
    content: string;
    created_at: string;
    sender_username: string;
  };
}

export interface Message {
  id: number;
  sender: {
    id: number;
    username: string;
    is_staff: boolean;
    is_superuser: boolean;
    is_seller: boolean; // ✅ CORRECTION AJOUTÉE
  };
  content: string;
  created_at: string;
  is_read: boolean;
}

export interface SentMessage {
  id: number;
  content: string;
  created_at: string;
  sender: Message['sender'];
  discussion_id: number;
}

export interface CurrentUser {
  id: number;
  full_name: string;
  email: string;
  is_seller: boolean;
}

export interface SendMessageData {
  discussion_id?: number;
  recipient_id?: number;
  title?: string;
  content: string;
}

export interface User {
  id: number;
  email: string;
  username: string;
  is_staff: boolean;
  is_superuser: boolean;
  is_seller: boolean;
}


export const discussionService = {
  async getDiscussions(): Promise<{ results: Discussion[] }> {
    const response = await api.get('/discussion/discussions/');
    return response.data;
  },

  async getDiscussion(id: number): Promise<Discussion> {
    const response = await api.get(`/discussion/discussions/${id}/`);
    return response.data;
  },

  async sendMessage(data: SendMessageData): Promise<SentMessage> {
    const response = await api.post<SentMessage>('/discussion/send-message/', data);
    return response.data;
  },

  /** Écrire au support : sans destinataire, le backend choisit l'administrateur du support. */
  async contactSupport(content: string, title?: string): Promise<SentMessage> {
    const response = await api.post<SentMessage>('/discussion/send-message/', { content, title });
    return response.data;
  },

  /** Utilisateur connecté, lu sur le serveur. */
  async getMe(): Promise<CurrentUser> {
    const response = await api.get<CurrentUser>('/users/profile/');
    return response.data;
  },

};