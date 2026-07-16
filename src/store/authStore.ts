// src/store/authStore.ts
// Gestion de l'état d'authentification — MEBIANG-HUB

import { create } from 'zustand';
import AuthService from '@/src/services/authService';
import { AuthResponse, LoginRequest, RegisterRequest } from '@/src/types';

interface AuthState {
  // État
  user: AuthResponse | null;
  isLoading: boolean;
  isLoggedIn: boolean;
  error: string | null;

  // Actions
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  loadStoredUser: () => Promise<void>;
  clearError: () => void;
}

const useAuthStore = create<AuthState>((set) => ({
  user:       null,
  isLoading:  false,
  isLoggedIn: false,
  error:      null,

  // ── Connexion ────────────────────────────────────────────────
  login: async (data: LoginRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = await AuthService.login(data);
      set({
        user:       response,
        isLoggedIn: true,
        isLoading:  false,
        error:      null,
      });
    } catch (error: any) {
      const message =
        error?.response?.data?.message || 'Téléphone ou mot de passe incorrect';
      set({ isLoading: false, error: message });
      throw error;
    }
  },

  // ── Inscription ──────────────────────────────────────────────
  register: async (data: RegisterRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = await AuthService.register(data);
      set({
        user:       response,
        isLoggedIn: true,
        isLoading:  false,
        error:      null,
      });
    } catch (error: any) {
      const message =
        error?.response?.data?.message || "Erreur lors de l'inscription";
      set({ isLoading: false, error: message });
      throw error;
    }
  },

  // ── Déconnexion ──────────────────────────────────────────────
  logout: async () => {
    await AuthService.logout();
    set({ user: null, isLoggedIn: false, error: null });
  },

  // ── Charger l'utilisateur depuis le stockage sécurisé ────────
  loadStoredUser: async () => {
    try {
      const stored = await AuthService.getStoredUser();
      if (stored) {
        set({ user: stored, isLoggedIn: true });
      }
    } catch {
      set({ user: null, isLoggedIn: false });
    }
  },

  // ── Effacer les erreurs ──────────────────────────────────────
  clearError: () => set({ error: null }),
}));

export default useAuthStore;
