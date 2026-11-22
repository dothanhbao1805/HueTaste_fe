// be/app/schemas/bao_cao.py
export type TrangThaiBaoCao = 'CHO_XU_LY' | 'DA_XU_LY'
export type KetQuaChiTiet = 'CHO_XU_LY' | 'VI_PHAM' | 'KHONG_VI_PHAM'
export type KetQuaChon = Exclude<KetQuaChiTiet, 'CHO_XU_LY'>

export interface ChiTietBaoCaoOut {
  idChiTietBaoCao: string
  monAn: { idMonAn: string; tenMon: string }
  ketQuaXuLy: KetQuaChiTiet
}

export interface BaoCaoOut {
  idBaoCao: string
  diaDiem: { idDiaDiem: string; tenDiaDiem: string; trangThai: string } // trangThai: active | hidden | unverified
  nguoiBaoCao: { idNguoiDung: string; hoTen: string; email: string } | null
  lyDo: string
  moTa: string | null
  trangThai: TrangThaiBaoCao
  ketQuaXuLy: string | null // ghi chú admin gửi người báo cáo
  xuLyLuc: string | null
  ngayTao: string
  chiTiet: ChiTietBaoCaoOut[]
}

/** Body POST /admin/bao-cao/{id}/xu-ly */
export interface XuLyBaoCao {
  chiTiet: { idChiTietBaoCao: string; ketQua: KetQuaChon }[]
  anQuan: boolean // ẩn quán (DiaDiem.trangThai = hidden)
  ketQuaXuLy: string | null
}

export interface BaoCaoParams {
  trangThai?: TrangThaiBaoCao
  page: number
  size: number
}

export const TRANG_THAI_BAO_CAO_TAG: Record<TrangThaiBaoCao, { label: string; color: string }> = {
  CHO_XU_LY: { label: 'Chờ xử lý', color: 'orange' },
  DA_XU_LY: { label: 'Đã xử lý', color: 'green' },
}

export const KET_QUA_TAG: Record<KetQuaChiTiet, { label: string; color: string }> = {
  CHO_XU_LY: { label: 'Chờ xử lý', color: 'orange' },
  VI_PHAM: { label: 'Vi phạm', color: 'red' },
  KHONG_VI_PHAM: { label: 'Không vi phạm', color: 'green' },
}
