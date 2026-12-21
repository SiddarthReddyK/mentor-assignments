export interface Department {
    id: string
    name: string
    description?: string
    employeeCount: number
}

export interface DepartmentFormData {
    name: string
    description?: string
}
