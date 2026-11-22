import type { TrangThaiNguoiDung, VaiTro } from '../../api/types'

/** Query của GET /admin/users (be/app/api/v1/endpoints/admin_users.py) */
export interface NguoiDungParams {
  q?: string // tìm theo email hoặc họ tên
  vaiTro?: VaiTro
  trangThai?: TrangThaiNguoiDung
  page: number
  size: number
}

export const VAI_TRO_TAG: Record<VaiTro, { label: string; color: string }> = {
  admin: { label: 'Quản trị', color: 'gold' },
  user: { label: 'Người dùng', color: 'default' },
}

export const TRANG_THAI_TAG: Record<TrangThaiNguoiDung, { label: string; color: string }> = {
  active: { label: 'Hoạt động', color: 'green' },
  blocked: { label: 'Đã khóa', color: 'red' },
}
