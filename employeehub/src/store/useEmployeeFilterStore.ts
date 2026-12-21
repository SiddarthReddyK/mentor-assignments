import { create } from "zustand"
import { persist } from "zustand/middleware"
import type { EmployeeStatus } from "@/types/employee.types"

export type StatusFilter = "all" | EmployeeStatus

interface FilterValues {
  search: string
  departmentId: string
  status: StatusFilter
  sortBy: "firstName" | "joiningDate"
  order: "asc" | "desc"
  page: number
}

interface FilterState extends FilterValues {
  setFilters: (patch: Partial<FilterValues>) => void
  resetFilters: () => void
}

const initialValues: FilterValues = {
  search: "",
  departmentId: "all",
  status: "all",
  sortBy: "firstName",
  order: "asc",
  page: 1,
}

export const useEmployeeFilterStore = create<FilterState>()(
  persist(
    (set) => ({
      ...initialValues,
      setFilters: (patch) => set({ page: 1, ...patch }),
      resetFilters: () => set(initialValues),
    }),
    {
      name: "employee-filters",
      partialize: (state) => ({
        departmentId: state.departmentId,
        status: state.status,
        sortBy: state.sortBy,
        order: state.order,
      }),
    }
  )
)