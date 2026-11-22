import type { NguoiDungOut, TokenOut } from '../api/types'

const ACCESS = 'accessToken'
const REFRESH = 'refreshToken'
const USER = 'nguoiDung'

export const tokenStorage = {
  getAccess: () => localStorage.getItem(ACCESS),
  getRefresh: () => localStorage.getItem(REFRESH),
  getUser(): NguoiDungOut | null {
    try {
      return JSON.parse(localStorage.getItem(USER) ?? 'null')
    } catch {
      return null
    }
  },
  save(t: TokenOut) {
    localStorage.setItem(ACCESS, t.accessToken)
    localStorage.setItem(REFRESH, t.refreshToken)
    localStorage.setItem(USER, JSON.stringify(t.nguoiDung))
  },
  saveUser: (u: NguoiDungOut) => localStorage.setItem(USER, JSON.stringify(u)),
  clear() {
    localStorage.removeItem(ACCESS)
    localStorage.removeItem(REFRESH)
    localStorage.removeItem(USER)
  },
}
