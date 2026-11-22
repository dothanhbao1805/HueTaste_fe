import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { api, setOnLogout } from '../api/client'
import type { NguoiDungOut, TokenOut } from '../api/types'
import { tokenStorage } from './tokenStorage'

interface AuthValue {
  user: NguoiDungOut | null
  login: (email: string, matKhau: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<NguoiDungOut | null>(tokenStorage.getUser)

  const reset = useCallback(() => {
    queryClient.clear() // không để lộ dữ liệu cache cho phiên đăng nhập sau
    setUser(null)
  }, [queryClient])

  const logout = useCallback(() => {
    tokenStorage.clear()
    reset()
  }, [reset])

  useEffect(() => {
    setOnLogout(reset)
    if (!tokenStorage.getAccess()) return
    // xác nhận phiên còn hợp lệ; 401 không refresh được đã được client.ts xử lý
    api
      .get<NguoiDungOut>('/users/me')
      .then(({ data }) => {
        if (data.vaiTro !== 'admin') return logout()
        tokenStorage.saveUser(data)
        setUser(data)
      })
      .catch((err) => {
        if (isAxiosError(err) && err.response?.status === 403) logout() // ACCOUNT_BLOCKED
      })
  }, [reset, logout])

  const login = useCallback(async (email: string, matKhau: string) => {
    const { data } = await api.post<TokenOut>('/auth/admin/login', { email, matKhau })
    tokenStorage.save(data)
    setUser(data.nguoiDung)
  }, [])

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth phải dùng bên trong AuthProvider')
  return ctx
}
