import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { Employee } from "@/types/employee.types"

type Theme = "light" | "dark"

interface UIState {
  sidebarOpen: boolean
  theme: Theme
  selectedEmployee: Employee | null
  toggleSidebar: () => void
  closeSidebar: () => void
  toggleTheme: () => void
  setSelectedEmployee: (employee: Employee | null) => void
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarOpen: false,
      theme: "light",
      selectedEmployee: null,
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      closeSidebar: () => set({ sidebarOpen: false }),
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === "light" ? "dark" : "light" })),
      setSelectedEmployee: (employee) => set({ selectedEmployee: employee }),
    }),
    { name: "ui-store", partialize: (state) => ({ theme: state.theme }) }
  )
)