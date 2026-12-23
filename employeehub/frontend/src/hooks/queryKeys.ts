import type { EmployeeListParams } from "@/types/employee.types"

export const employeeKeys = {
  all: ["employees"] as const,
  list: (params: EmployeeListParams) => ["employees", "list", params] as const,
  detail: (id: string) => ["employees", "detail", id] as const,
}

export const departmentKeys = {
  all: ["departments"] as const,
  detail: (id: string) => ["departments", "detail", id] as const,
}