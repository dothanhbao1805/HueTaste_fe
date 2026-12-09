import type { TrangThaiThuThapOut } from './types'

export const THOI_GIAN_CHO_BAT_DAU_MS = 30_000

export interface ChoBatDauThuThap {
  batDauTruoc: string | null
  hetHanLuc: number
}

/** So với lần chạy cũ để nhận ra cả tác vụ đã kết thúc trước lần poll đầu. */
export function dangChoBatDau(
  cho: ChoBatDauThuThap | null,
  trangThai: TrangThaiThuThapOut | undefined,
  hienTai = Date.now(),
): boolean {
  return cho !== null
    && hienTai < cho.hetHanLuc
    && !trangThai?.dangChay
    && (trangThai?.lanCuoi?.batDau ?? null) === cho.batDauTruoc
}
