import type { ThongKeQuan } from './types'

export const thongKeMau = (cho: number, boQua = 0): ThongKeQuan => ({
  tongDon: cho + boQua, tongNguoi: cho + boQua, soChoXuLy: cho, soBoQua: boQua, soDaXuLy: 0,
  soLuotGanDay: cho + boQua, soNguoiGanDay: cho + boQua, soNgay: 30, baoCaoNhieu: cho + boQua >= 5,
  canXemXet: cho >= 5, soNguoiBaoCao: cho, moiNhat: '2026-12-01',
})
