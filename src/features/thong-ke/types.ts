// be/app/schemas/thong_ke.py

export interface TongQuanOut {
  nguoiDung: number // chỉ tài khoản vai trò user
  nguoiDungMoi: number // đăng ký trong kỳ
  monAn: number // món đang hiển thị (active)
  diaDiem: number // quán đang hiển thị (active)
  danhGia: number
  baoCaoChoXuLy: number
  luotGoiY: number // trong kỳ
}

export interface LuotGoiYNgayOut {
  ngay: string // YYYY-MM-DD; đủ từng ngày, ngày không có lượt = 0
  soLuot: number
}

export interface TopMonOut {
  idMonAn: string
  tenMon: string
  hinhAnh: string | null
  soLanGoiY: number
}

export interface ThongKeOut {
  soNgay: number
  tongQuan: TongQuanOut
  goiYTheoNgay: LuotGoiYNgayOut[]
  topMonGoiY: TopMonOut[] // tối đa 10 món
}
