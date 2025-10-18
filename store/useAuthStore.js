import { create } from "zustand";
import { persist } from "zustand/middleware";

const useAuthStore = create(
  persist(
    (set) => ({
      data: null, // full profile data
      isAuthenticated: false,

      // Set full profile data and authentication
      setUser: (userData) =>
        set({
          data: userData,
          isAuthenticated: !!userData,
        }),

      // Update part of the user data (merge)
      updateUser: (updatedData) =>
        set((state) => ({
          data: {
            ...state.data,
            ...updatedData,
          },
        })),

      // Clear everything
      logout: () =>
        set({
          data: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: "auth-storage", // localStorage key
    }
  )
);

export default useAuthStore;
