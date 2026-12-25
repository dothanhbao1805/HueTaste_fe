// be/app/schemas/thu_thap.py, be/app/schemas/scan.py
export type LoaiThuThap = 'mon_an' | 'dia_diem' | 'tat_ca'

export interface YeuCauThuThap {
  loai: LoaiThuThap
  soMon?: number // Tối đa 5 (Tất cả) hoặc 10 (Món ăn)
}

export interface LanThuThapOut {
  loai: LoaiThuThap
  soMon: number | null
  batDau: string
  ketThuc: string | null // null khi đang chạy
  giaiDoan?: 'thu_thap' | 'dinh_duong' | 'dich' | null
  // monAn/diaDiem: bảng số liệu của từng bước; loi: dịch vụ ngoài lỗi nên dừng giữa chừng;
  // hetGio: quá THU_THAP_TOI_DA_PHUT nên bỏ phần còn lại (bước dừng có hetGio=1 + daXuLy, bước quán thêm tongMon)
  ketQua: {
    monAn?: Record<string, number>
    diaDiem?: Record<string, number>
    dinhDuong?: Record<string, number>
    loiDinhDuong?: boolean
    dichMonAn?: {
      canDich?: number
      daDich: number
      chuaDich: number
      loiDich?: number
      dangBan?: number
      hetGioDich?: number
      loiTacVu?: number
    }
    loiDichMonAn?: boolean
    loi?: string
    hetGio?: boolean
  } | null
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

/** PUT /admin/scan/mon-khong-luu/bo-qua; boQua=false để hiện lại */
export interface BoQuaMonScan {
  tenMon: string
  boQua: boolean
}

/** POST /admin/scan/mon-khong-luu/them */
export interface MonScanDaThemOut {
  idMonAn: string
  tenMon: string
  trangThai: string
  daTonTai: boolean // món đã có sẵn: chỉ gán lượt scan, không tạo mới
  soLuotScanDaGan: number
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
  boQuaMonThieuAnh: 'Món bị loại do thiếu ảnh',
  boQuaQuanThieuAnh: 'Quán bị loại do thiếu ảnh',
  loiTaiAnh: 'Lỗi tải ảnh',
  quanLienQuan: 'Quán liên quan theo từng món',
  quanXacMinh: 'Quán xác nhận bán món',
  loiXacMinhQuan: 'Lỗi xác minh quán',
  daLuu: 'Món đã lưu dinh dưỡng',
  chuaCoNguon: 'Món chưa tìm được nguồn',
  chuaTra: 'Món chưa tra xong',
  loiSerper: 'Lỗi Serper',
  dangChay: 'Tác vụ dinh dưỡng đang bận',
  daDich: 'Đã dịch',
  chuaDich: 'Còn thiếu',
  loi: 'Lỗi',
  daXuLy: 'Đã xử lý trước khi dừng',
  tongMon: 'Tổng món cần xử lý',
}

// ---- kết quả chi tiết của lần chạy gần nhất: GET /admin/thu-thap/ket-qua và chi tiết từng món/quán
export type TrangThaiNoiDung = 'active' | 'unverified' | 'hidden'

export const TRANG_THAI_NOI_DUNG_TAG: Record<TrangThaiNoiDung, { label: string; color: string }> = {
  active: { label: 'Đang hiển thị', color: 'green' },
  unverified: { label: 'Chưa xác minh', color: 'orange' },
  hidden: { label: 'Đã ẩn', color: 'default' },
}

export interface MonThuThapOut {
  idMonAn: string
  tenMon: string
  hinhAnh: string | null
  tenDanhMuc: string | null
  trangThai: TrangThaiNoiDung
  moi: boolean // true: tạo mới trong lần chạy; false: món có sẵn được cập nhật/xác minh
}

export interface QuanThuThapOut {
  idDiaDiem: string
  tenDiaDiem: string
  diaChi: string | null
  anhUrl: string | null
  trangThai: TrangThaiNoiDung
  moi: boolean
}

export interface KetQuaThuThapOut {
  monAn: MonThuThapOut[]
  diaDiem: QuanThuThapOut[]
}

interface AnhOut {
  url: string
  urlThumbnail: string | null
  nguon: string | null
}

/** be/app/schemas/mon_an.py: MonAnOut */
interface MonAnCoBan {
  idMonAn: string
  tenMon: string
  moTa: string | null
  hinhAnh: string | null
  buoiPhuHop: string[]
  thoiTietPhuHop: string[]
  giaThamKhaoTu: number | null
  giaThamKhaoDen: number | null
  nguonThamKhao: string | null
}

/** be/app/schemas/mon_an.py: DiaDiemOut */
interface DiaDiemCoBan {
  idDiaDiem: string
  tenDiaDiem: string
  diaChi: string | null
  viDo: number | null
  kinhDo: number | null
  soDienThoai: string | null
  gioMoCua: string[]
  mucGia: number | null
  diemTrungBinh: number | null
  anhUrl: string | null
  khuVuc: string | null // co_do | bo_bac | bo_nam
}

/** be/app/schemas/thu_thap.py: MonAnAdminChiTietOut */
export interface MonAnAdminChiTietOut extends MonAnCoBan {
  bangChungQuan: Record<string, { url: string; trichDan: string }>
  trangThai: TrangThaiNoiDung
  anh: AnhOut[]
  danhMuc: { idDanhMucMonAn: string; tenDanhMuc: string; moTa: string | null } | null
  nguyenLieu: { idNguyenLieu: string; tenNguyenLieu: string; nhomNguyenLieu: string | null; laThanhPhanChinh: boolean }[]
  soThich: { idSoThich: string; loai: string; tenSoThich: string; trongSo: number }[]
  cheDoAn: { idCheDoAn: string; tenCheDo: string }[]
  diaDiem: { diaDiem: DiaDiemCoBan; giaBan: number | null; laMonDacTrung: boolean }[]
}

/** be/app/schemas/thu_thap.py: DiaDiemAdminChiTietOut */
export interface DiaDiemAdminChiTietOut extends DiaDiemCoBan {
  trangThai: TrangThaiNoiDung
  maGooglePlace: string | null
  anh: AnhOut[]
  monAn: { monAn: MonAnCoBan; giaBan: number | null; laMonDacTrung: boolean }[]
}

export const KHU_VUC: Record<string, string> = { co_do: 'Cố đô', bo_bac: 'Bờ Bắc', bo_nam: 'Bờ Nam' }
