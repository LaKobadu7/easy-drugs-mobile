// src/services/client.ts
// Client Axios cross-platform — web + mobile

import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios';
import { Platform } from 'react-native';
import { API_URL } from '@/src/constants/api';

// ── Stockage cross-platform ──────────────────────────────────────
// SecureStore sur mobile, localStorage sur web

export const STORAGE_KEYS = {
  TOKEN:         'easy_drugs_token',
  REFRESH_TOKEN: 'easy_drugs_refresh_token',
  USER:          'easy_drugs_user',
};

const Storage = {
  async get(key: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      return localStorage.getItem(key);
    }
    const SecureStore = await import('expo-secure-store');
    return SecureStore.getItemAsync(key);
  },

  async set(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') {
      localStorage.setItem(key, value);
      return;
    }
    const SecureStore = await import('expo-secure-store');
    await SecureStore.setItemAsync(key, value);
  },

  async delete(key: string): Promise<void> {
    if (Platform.OS === 'web') {
      localStorage.removeItem(key);
      return;
    }
    const SecureStore = await import('expo-secure-store');
    await SecureStore.deleteItemAsync(key);
  },
};

export { Storage };

// ── Instance Axios ───────────────────────────────────────────────
const apiClient: AxiosInstance = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'Accept':       'application/json',
  },
});

// ── Intercepteur requête — ajoute le token JWT ───────────────────
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      const token = await Storage.get(STORAGE_KEYS.TOKEN);
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      // Silencieux — pas de token disponible
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Intercepteur réponse — gère les erreurs ──────────────────────
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = await Storage.get(STORAGE_KEYS.REFRESH_TOKEN);
        if (refreshToken) {
          const response = await axios.post(
            `${API_URL}/auth/refresh?refreshToken=${refreshToken}`
          );
          const newToken = response.data.token;
          await Storage.set(STORAGE_KEYS.TOKEN, newToken);
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
          }
          return apiClient(originalRequest);
        }
      } catch {
        await Storage.delete(STORAGE_KEYS.TOKEN);
        await Storage.delete(STORAGE_KEYS.REFRESH_TOKEN);
        await Storage.delete(STORAGE_KEYS.USER);
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
