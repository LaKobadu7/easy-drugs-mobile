// src/services/authService.ts
import apiClient, { STORAGE_KEYS, Storage } from './client';
import { ENDPOINTS } from '@/src/constants/api';
import { LoginRequest, RegisterRequest, AuthResponse } from '@/src/types';

const AuthService = {

  async login(data: LoginRequest): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>(ENDPOINTS.LOGIN, data);
    await Storage.set(STORAGE_KEYS.TOKEN,         response.data.token);
    await Storage.set(STORAGE_KEYS.REFRESH_TOKEN, response.data.refreshToken);
    await Storage.set(STORAGE_KEYS.USER,          JSON.stringify(response.data));
    return response.data;
  },

  async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>(ENDPOINTS.REGISTER, data);
    await Storage.set(STORAGE_KEYS.TOKEN,         response.data.token);
    await Storage.set(STORAGE_KEYS.REFRESH_TOKEN, response.data.refreshToken);
    await Storage.set(STORAGE_KEYS.USER,          JSON.stringify(response.data));
    return response.data;
  },

  async logout(): Promise<void> {
    await Storage.delete(STORAGE_KEYS.TOKEN);
    await Storage.delete(STORAGE_KEYS.REFRESH_TOKEN);
    await Storage.delete(STORAGE_KEYS.USER);
  },

  async getStoredUser(): Promise<AuthResponse | null> {
    try {
      const userStr = await Storage.get(STORAGE_KEYS.USER);
      if (userStr) return JSON.parse(userStr) as AuthResponse;
      return null;
    } catch {
      return null;
    }
  },

  async isLoggedIn(): Promise<boolean> {
    const token = await Storage.get(STORAGE_KEYS.TOKEN);
    return !!token;
  },
};

export default AuthService;
