export type Role = "admin" | "hr" | "employee"

export interface User {
  id: string
  name: string
  email: string
  role: Role
}

export interface LoginData {
  email: string
  password: string
}

export interface LoginResponse {
  accessToken: string
  user: User
}