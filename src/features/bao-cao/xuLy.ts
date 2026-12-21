import type { BaoCaoOut, KetQuaChon, XuLyBaoCao } from './types'

export function taoBodyBoQua(ghiChu: string) {
  return { ketQuaXuLy: ghiChu.trim() || null }
}

/**
 * Dựng body xử lý báo cáo. Trả null khi còn món chưa chọn kết quả
 * (backend yêu cầu đủ mọi món, thiếu sẽ báo KET_QUA_KHONG_KHOP).
 */
export function taoBodyXuLy(
  baoCao: BaoCaoOut,
  chon: Record<string, KetQuaChon | undefined>,
  anQuan: boolean,
  ghiChu: string | undefined,
): XuLyBaoCao | null {
  const chiTiet: XuLyBaoCao['chiTiet'] = []
  for (const ct of baoCao.chiTiet) {
    const ketQua = chon[ct.idChiTietBaoCao]
    if (!ketQua) return null
    chiTiet.push({ idChiTietBaoCao: ct.idChiTietBaoCao, ketQua })
  }
  return { chiTiet, anQuan, ketQuaXuLy: ghiChu?.trim() || null }
}
