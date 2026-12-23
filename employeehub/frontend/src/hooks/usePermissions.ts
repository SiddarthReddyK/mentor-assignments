import { useAuthStore } from "@/store/useAuthStore"

export function usePermissions() {
  const role = useAuthStore((state) => state.user?.role)

  return {
    canManageEmployees: role === "admin" || role === "hr",
    canManageDepartments: role === "admin",
  }
}