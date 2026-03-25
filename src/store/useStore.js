import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export const roleRedirectMap = {
  'SUPER_ADMIN': '/super-admin/dashboard',
  'HOSPITAL_ADMIN': '/hospital/dashboard',
  'DOCTOR': '/doctor/dashboard',
  'USER': '/user/home',
};

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      role: null,
      isAuthenticated: false,
      isLoading: false, // ✅ changed from true to false
      isHydrated: false,

      setHydrated: (state) => set({ isHydrated: state }),
      setUser: (user) => set({ user, isAuthenticated: !!user, isLoading: false }),
      setToken: (token) => set({ token }),
      setRole: (role) => set({ role }),

      login: (data) => {
        set({
          user: data.user,
          token: data.token,
          role: data.role,
          isAuthenticated: true,
          isLoading: false,
        });
      },

      logout: async () => {
        try {
          await fetch('/api/auth/logout', { method: 'POST' });
        } catch (error) {
          console.error('Logout API error:', error);
        }
        set({ user: null, token: null, role: null, isAuthenticated: false, isLoading: false });
        if (typeof window !== 'undefined') {
          localStorage.removeItem('auth-storage');
        }
      },

      setLoading: (isLoading) => set({ isLoading }),

      getRedirectUrl: () => {
        const { role } = get();
        return roleRedirectMap[role] || '/user/home';
      },

      hasRole: (roles) => {
        const { role } = get();
        return Array.isArray(roles) ? roles.includes(role) : role === roles;
      },

      hydrate: async () => {
        try {
          set({ isLoading: true });
          const response = await fetch('/api/auth/me');
          if (response.ok) {
            const data = await response.json();
            set({ user: data.user, role: data.role, isAuthenticated: true, isLoading: false });
            return true;
          } else {
            set({ user: null, token: null, role: null, isAuthenticated: false, isLoading: false });
            return false;
          }
        } catch (error) {
          console.error('Hydrate error:', error);
          set({ user: null, token: null, role: null, isAuthenticated: false, isLoading: false });
          return false;
        }
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => {
        if (typeof window !== 'undefined') return localStorage;
        return { getItem: () => null, setItem: () => {}, removeItem: () => {} };
      }),
      partialize: (state) => ({
        user: state.user,
        role: state.role,
        isAuthenticated: state.isAuthenticated,
        // ✅ do NOT persist isLoading or isHydrated
      }),
      onRehydrateStorage: () => (state) => {
        if (state) state.setHydrated(true);
      },
    }
  )
);
