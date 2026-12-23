import api from "./api"
import type { Department, DepartmentFormData } from "@/types/department.types"

export const departmentService = {
  getAll: async () => {
    const res = await api.get<Department[]>("/departments")
    return res.data
  },
  getById: async (id: string) => {
    const res = await api.get<Department>(`/departments/${id}`)
    return res.data
  },
  create: async (data: DepartmentFormData) => {
    const res = await api.post<Department>("/departments", data)
    return res.data
  },
  update: async (id: string, data: DepartmentFormData) => {
    const res = await api.put<Department>(`/departments/${id}`, data)
    return res.data
  },
  remove: async (id: string) => {
    await api.delete(`/departments/${id}`)
  },
}