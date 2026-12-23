import api from "./api"
import type {
  Employee,
  EmployeeFormData,
  EmployeeListParams,
  PaginatedResponse,
} from "@/types/employee.types"

export const employeeService = {
  getAll: async (params: EmployeeListParams) => {
    const res = await api.get<PaginatedResponse<Employee>>("/employees", { params })
    return res.data
  },
  getById: async (id: string) => {
    const res = await api.get<Employee>(`/employees/${id}`)
    return res.data
  },
  create: async (data: EmployeeFormData) => {
    const res = await api.post<Employee>("/employees", data)
    return res.data
  },
  update: async (id: string, data: EmployeeFormData) => {
    const res = await api.put<Employee>(`/employees/${id}`, data)
    return res.data
  },
  remove: async (id: string) => {
    await api.delete(`/employees/${id}`)
  },
}