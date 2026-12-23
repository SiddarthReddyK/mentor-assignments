import api from "./api"
import type { LoginData, LoginResponse } from "@/types/auth.types"

export const authService = {
  login: async (data: LoginData) => {
    const res = await api.post<LoginResponse>("/auth/login", data)
    return res.data
  },
}