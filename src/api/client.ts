import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { tokenStorage } from '../auth/tokenStorage'
import type { TokenOut } from './types'

/** Mọi request tới backend đều đi qua instance này. */
export const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL })

let onLogout = () => {}
/** AuthProvider đăng ký để reset state khi refresh token hết hạn. */
export const setOnLogout = (fn: () => void) => {
  onLogout = fn
}

api.interceptors.request.use((config) => {
  const token = tokenStorage.getAccess()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// nhiều request cùng 401 chỉ gọi /auth/refresh một lần
let refreshing: Promise<string> | null = null

function refreshAccessToken(): Promise<string> {
  const refreshToken = tokenStorage.getRefresh()
  if (!refreshToken) return Promise.reject(new Error('NO_REFRESH_TOKEN'))
  refreshing ??= api
    .post<TokenOut>('/auth/refresh', { refreshToken })
    .then((r) => {
      tokenStorage.save(r.data)
      return r.data.accessToken
    })
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

type RetryConfig = InternalAxiosRequestConfig & { _retry?: boolean }

api.interceptors.response.use(undefined, async (error: AxiosError) => {
  const config = error.config as RetryConfig | undefined
  // /auth/* (login sai mật khẩu, refresh hỏng) trả 401 là lỗi thật, không refresh
  if (error.response?.status !== 401 || !config || config._retry || config.url?.startsWith('/auth/')) {
    throw error
  }
  config._retry = true
  try {
    await refreshAccessToken()
  } catch {
    tokenStorage.clear()
    onLogout()
    throw error
  }
  return api(config) // request interceptor gắn access token mới
})
