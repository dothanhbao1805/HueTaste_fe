import type { TrangThaiNoiDung } from '../thu-thap/types'

/** be/app/schemas/du_lieu_am_thuc.py: MonAnAdminOut */
export interface MonAnAdminOut {
  idMonAn: string
  tenMon: string
  hinhAnh: string | null
  tenDanhMuc: string | null
  trangThai: TrangThaiNoiDung
}

/** be/app/schemas/du_lieu_am_thuc.py: DiaDiemAdminOut */
export interface DiaDiemAdminOut {
  idDiaDiem: string
  tenDiaDiem: string
  diaChi: string | null
  anhUrl: string | null
  trangThai: TrangThaiNoiDung
}

export type LoaiDuLieu = 'mon-an' | 'dia-diem'

export interface XacMinhMonOut {
  tenMon: string
  trangThai: TrangThaiNoiDung
  hinhAnh: string | null
  wikipedia: string | null
  coQuan: boolean
  soQuanLienQuan: number
  bangChungQuan: { tenDiaDiem: string; url: string; trichDan: string }[]
  nguonWeb: { tieuDe: string; url: string; trichDan: string; phuHop: boolean }[]
  soNguonDocLap: number
  loi: string[]
}

export interface DanhSachDuLieuParams {
  page: number
  size: number
  q?: string
  trangThai?: TrangThaiNoiDung
  idDanhMucMonAn?: string
}
