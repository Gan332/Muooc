import { create } from 'zustand';
import type { User } from '../types';
import { API } from '../services/api';

interface UserState {
  user: User | null;
  isLoggedIn: boolean;
  isLoading: boolean;

  checkLoginStatus: () => Promise<void>;
  login: (phone: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useUserStore = create<UserState>((set) => ({
  user: null,
  isLoggedIn: false,
  isLoading: true,

  checkLoginStatus: async () => {
    try {
      const user = await API.getLoginStatus();
      set({ user, isLoggedIn: !!user, isLoading: false });
    } catch {
      set({ user: null, isLoggedIn: false, isLoading: false });
    }
  },

  login: async (phone, password) => {
    const user = await API.login(phone, password);
    set({ user, isLoggedIn: true });
  },

  logout: async () => {
    await API.logout();
    set({ user: null, isLoggedIn: false });
  },
}));
