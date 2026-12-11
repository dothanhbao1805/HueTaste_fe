import type { LoaiThuThap, YeuCauThuThap } from './types'

export const GIOI_HAN_SO_MON: Record<LoaiThuThap, number | null> = {
  tat_ca: 5,
  mon_an: 10,
  dia_diem: null,
}

export function taoYeuCauThuThap({ loai, soMon }: YeuCauThuThap): YeuCauThuThap {
  const gioiHan = GIOI_HAN_SO_MON[loai]
  if (gioiHan === null || soMon == null) return { loai }
  return { loai, soMon: Math.min(soMon, gioiHan) }
}
