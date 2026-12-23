export type EmployeeStatus = "active" | "inactive"

export interface Employee {
    id: string
    firstName: string
    lastName: string
    email: string
    phone: string
    departmentId: string
    departmentName: string
    designation: string
    salary: number
    joiningDate: string
    status: EmployeeStatus
    profileImage?: string  
}

export interface EmployeeFormData {
  firstName: string
  lastName: string
  email: string
  phone: string
  departmentId: string
  designation: string
  salary: number
  joiningDate: string
  status: EmployeeStatus
  profileImage?: string
}

export interface EmployeeListParams {
  page?: number
  limit?: number
  search?: string
  departmentId?: string
  status?: EmployeeStatus
  sortBy?: "firstName" | "joiningDate"
  order?: "asc" | "desc"
}
export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
}