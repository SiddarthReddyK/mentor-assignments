import axios from "axios"
import { useAuthStore } from "@/store/useAuthStore"

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:8000/api",
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
})

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLogin = error.config?.url === "/auth/login"
    if (error.response?.status === 401 && !isLogin) {
      useAuthStore.getState().logout()
      window.location.href = "/login"
    }
    return Promise.reject(error)
  }
)

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.detail
    if (typeof detail === "string") return detail
    if (Array.isArray(detail)) return detail[0]?.msg ?? "Invalid data"
    if (error.code === "ERR_NETWORK") return "Cannot reach the server"
  }
  return "Something went wrong"
}
export function getFieldErrors(error: unknown): Record<string, string> {
  const result: Record<string, string> = {}
  const detail = axios.isAxiosError(error) ? error.response?.data?.detail : undefined
  if (Array.isArray(detail)) {
    for (const item of detail) {
      const field = item.loc?.[item.loc.length - 1]
      if (typeof field === "string") result[field] = item.msg
    }
  }
  return result
}

export default api