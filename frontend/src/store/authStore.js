import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set) => ({
      token: null,
      user: null,   // { email, fullName }

      setAuth: (token, user) => set({ token, user }),

      logout: () => set({ token: null, user: null }),

      isAuthenticated: () => {
        const state = useAuthStore.getState()
        return !!state.token
      },
    }),
    {
      name: 'cwd-auth',   // localStorage key
      partialize: (state) => ({ token: state.token, user: state.user }),
    }
  )
)
