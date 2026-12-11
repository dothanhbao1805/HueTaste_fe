import axios, { AxiosError, CanceledError, type InternalAxiosRequestConfig } from 'axios'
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
let refreshing: { refreshToken: string; promise: Promise<void> } | null = null

function refreshAccessToken(refreshToken: string | null): Promise<void> {
  if (!refreshToken) return Promise.reject(new Error('NO_REFRESH_TOKEN'))
  if (refreshing?.refreshToken === refreshToken) return refreshing.promise

  const promise = api
    .post<TokenOut>('/auth/refresh', { refreshToken })
    .then((r) => {
      if (tokenStorage.getRefresh() !== refreshToken) throw new CanceledError()
      tokenStorage.save(r.data)
    })
    .finally(() => {
      if (refreshing?.promise === promise) refreshing = null
    })
  refreshing = { refreshToken, promise }
  return promise
}

type RetryConfig = InternalAxiosRequestConfig & { _retry?: boolean }

api.interceptors.response.use(undefined, async (error: AxiosError) => {
  const config = error.config as RetryConfig | undefined
  // /auth/* (login sai mật khẩu, refresh hỏng) trả 401 là lỗi thật, không refresh
  if (error.response?.status !== 401 || !config || config._retry || config.signal?.aborted || config.url?.startsWith('/auth/')) {
    throw error
  }
  config._retry = true
  const refreshToken = tokenStorage.getRefresh()
  try {
    await refreshAccessToken(refreshToken)
  } catch {
    if (tokenStorage.getRefresh() === refreshToken) {
      tokenStorage.clear()
      onLogout()
    }
    throw error
  }
  return api(config) // request interceptor gắn access token mới
})
