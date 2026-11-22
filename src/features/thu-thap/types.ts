// be/app/schemas/thu_thap.py, be/app/schemas/scan.py
export type LoaiThuThap = 'mon_an' | 'dia_diem' | 'tat_ca'

export interface YeuCauThuThap {
  loai: LoaiThuThap
  soMon?: number // 1–300, backend mặc định 120; chỉ dùng khi có món ăn
}

export interface LanThuThapOut {
  loai: LoaiThuThap
  soMon: number | null
  batDau: string
  ketThuc: string | null // null khi đang chạy
  // monAn/diaDiem: bảng số liệu của từng bước; loi: dịch vụ ngoài lỗi nên dừng giữa chừng
  ketQua: { monAn?: Record<string, number>; diaDiem?: Record<string, number>; loi?: string } | null
}

export interface TrangThaiThuThapOut {
  dangChay: boolean
  lanCuoi: LanThuThapOut | null // chỉ lần chạy trong tiến trình backend hiện tại (mất khi restart)
}

/** GET /admin/scan/mon-khong-luu */
export interface MonScanKhongLuuOut {
  tenMon: string
  soLanScan: number
  soNguoiScan: number
  lanCuoi: string
}

export const LOAI_THU_THAP: { value: LoaiThuThap; label: string; moTa: string }[] = [
  { value: 'tat_ca', label: 'Tất cả', moTa: 'Tìm món mới rồi tìm quán cho các món' },
  { value: 'mon_an', label: 'Chỉ món ăn', moTa: 'LLM liệt kê món Huế, xác minh qua Wikipedia' },
  { value: 'dia_diem', label: 'Chỉ địa điểm', moTa: 'Tìm quán trên Google Maps cho các món đã có' },
]

// key của thu_thap_service.thu_thap_mon_an / thu_thap_dia_diem
export const NHAN_KET_QUA: Record<string, string> = {
  deXuat: 'Món LLM đề xuất',
  moi: 'Món mới',
  capNhat: 'Món cập nhật',
  chuaXacMinh: 'Chưa xác minh',
  monDaXet: 'Món đã tìm quán',
  quanMoi: 'Quán mới',
  quanCapNhat: 'Quán cập nhật',
  lienKet: 'Liên kết món – quán',
  monXacMinh: 'Món được xác minh',
  anhMon: 'Ảnh món',
  anhQuan: 'Ảnh quán',
  loi: 'Lỗi',
}
