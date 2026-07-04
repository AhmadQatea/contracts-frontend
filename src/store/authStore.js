import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: (user, token) => set({ user, token, isAuthenticated: true }),
      logout: () => set({ user: null, token: null, isAuthenticated: false }),
      getToken: () => get().token,

      isAdmin: () => get().user?.role === 'admin',
      isClient: () => get().user?.role === 'client',
    }),
    { name: 'a2z-auth' }
  )
);
