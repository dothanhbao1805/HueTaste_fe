import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AxiosError, AxiosHeaders, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'

// môi trường node không có localStorage
const store = new Map<string, string>()
vi.stubGlobal('localStorage', {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => store.set(k, v),
  removeItem: (k: string) => store.delete(k),
})

const { api, setOnLogout } = await import('./client')

const user = { idNguoiDung: '1', email: 'a@b.c', hoTen: 'A', vaiTro: 'admin', trangThai: 'active' }

function res(config: InternalAxiosRequestConfig, status: number, data: unknown): AxiosResponse {
  return { config, status, statusText: '', headers: {}, data }
}

/** Adapter giả: token "moi" hợp lệ; refreshOk quyết định /auth/refresh thành công hay không. */
function mockBackend(refreshOk: boolean, onRefresh?: () => void) {
  const calls: string[] = []
  api.defaults.adapter = async (config) => {
    calls.push(config.url!)
    if (config.url === '/auth/refresh') {
      onRefresh?.()
      await new Promise((r) => setTimeout(r, 10)) // để 2 request kịp chờ chung một lần refresh
      if (refreshOk) {
        return res(config, 200, { accessToken: 'moi', refreshToken: 'r2', tokenType: 'bearer', nguoiDung: user })
      }
      throw new AxiosError('401', '', config, null, res(config, 401, { code: 'INVALID_TOKEN', message: '' }))
    }
    if (AxiosHeaders.from(config.headers).get('Authorization') === 'Bearer moi') return res(config, 200, 'ok')
    throw new AxiosError('401', '', config, null, res(config, 401, { code: 'INVALID_TOKEN', message: '' }))
  }
  return calls
}

describe('api client refresh token', () => {
  beforeEach(() => {
    store.clear()
    store.set('accessToken', 'cu')
    store.set('refreshToken', 'r1')
  })

  it('2 request 401 cùng lúc chỉ refresh một lần rồi gửi lại', async () => {
    const calls = mockBackend(true)
    const [a, b] = await Promise.all([api.get('/x'), api.get('/y')])
    expect([a.data, b.data]).toEqual(['ok', 'ok'])
    expect(calls.filter((c) => c === '/auth/refresh')).toHaveLength(1)
    expect(store.get('accessToken')).toBe('moi')
    expect(store.get('refreshToken')).toBe('r2')
  })

  it('refresh lỗi thì xóa token và gọi logout', async () => {
    mockBackend(false)
    const onLogout = vi.fn()
    setOnLogout(onLogout)
    await expect(api.get('/x')).rejects.toBeInstanceOf(AxiosError)
    expect(onLogout).toHaveBeenCalled()
    expect(store.has('accessToken')).toBe(false)
  })

  it('401 từ /auth/* không refresh', async () => {
    const calls = mockBackend(true)
    await expect(api.post('/auth/admin/login', {})).rejects.toBeInstanceOf(AxiosError)
    expect(calls).toEqual(['/auth/admin/login'])
  })

  it('không lưu lại token nếu admin đã đăng xuất trong khi refresh', async () => {
    mockBackend(true, () => store.clear())
    await expect(api.get('/admin/bao-cao/su-kien')).rejects.toBeInstanceOf(AxiosError)
    expect(store.has('accessToken')).toBe(false)
  })
})
