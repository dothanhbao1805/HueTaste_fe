// Type khớp schema backend (be/app/schemas). Giữ nguyên tên field camelCase tiếng Việt.

/** be/app/schemas/common.py: Page[T] */
export interface Page<T> {
  items: T[]
  total: number
  page: number
  size: number
}

/** be/app/schemas/common.py: Message */
export interface Message {
  message: string
}

/** Body lỗi do be/app/core/exceptions.py trả về */
export interface ApiError {
  code: string
  message: string
  errors?: { field: string; message: string }[] // chỉ có khi code = VALIDATION_ERROR (422)
}

export type VaiTro = 'user' | 'admin'
export type TrangThaiNguoiDung = 'active' | 'blocked'

/** be/app/schemas/nguoi_dung.py: NguoiDungOut */
export interface NguoiDungOut {
  idNguoiDung: string
  email: string
  hoTen: string
  anhDaiDien: string | null
  vaiTro: VaiTro
  trangThai: TrangThaiNguoiDung
  ngayTao: string
  ngayCapNhat: string
}

/** be/app/schemas/auth.py: TokenOut */
export interface TokenOut {
  accessToken: string
  refreshToken: string
  tokenType: string
  nguoiDung: NguoiDungOut
}
