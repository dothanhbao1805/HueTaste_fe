import { thongKeMau } from './thongKe.fixture'
import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import LichSuBaoCaoDrawer from './LichSuBaoCaoDrawer'
import BaoCaoDrawer from './BaoCaoDrawer'
import type { BaoCaoOut } from './types'

const danhSach = vi.hoisted(() => vi.fn())
vi.mock('./api', () => ({
  useBaoCaoList: danhSach,
  useThongKeQuan: () => ({}),
  useXuLyBaoCao: () => ({ isPending: false }),
}))
// Render cả footer trong Node mà không cần portal của Drawer.
vi.mock('antd', async (load) => ({
  ...await load<typeof import('antd')>(),
  Drawer: ({ children, footer }: { children: ReactNode; footer: ReactNode }) => <>{children}{footer}</>,
}))

function hienThi(soNguoiBaoCao: number, trangThai: BaoCaoOut['trangThai'] = 'CHO_XU_LY', boQua = 0) {
  const baoCao: BaoCaoOut = {
    thongKeQuan: thongKeMau(soNguoiBaoCao, boQua),
    idBaoCao: '1', trangThai, soNguoiBaoCao, nguongCanhBao: 5, canXemXet: soNguoiBaoCao >= 5,
    diaDiem: { idDiaDiem: '2', tenDiaDiem: 'Quán A', trangThai: 'active' },
    lyDo: 'Sai thực đơn', ngayTao: '2026-12-01', moTa: null, ketQuaXuLy: null, xuLyLuc: null,
    nguoiBaoCao: null,
    chiTiet: [{
      idChiTietBaoCao: '3', monAn: { idMonAn: '4', tenMon: 'Bún bò' }, ketQuaXuLy: 'CHO_XU_LY',
    }],
  }
  return renderToStaticMarkup(<BaoCaoDrawer baoCao={baoCao} onClose={vi.fn()} />)
}

it('dưới ngưỡng vẫn có thể bỏ qua khi chưa chọn kết quả món', () => {
  const html = hienThi(4)
  expect(html).not.toContain('Cần ưu tiên')
  const buttons = html.match(/<button\b[^>]*>.*?<\/button>/g) ?? []
  expect(buttons.find((b) => b.includes('Bỏ qua'))).toMatch(/^<button(?![^>]*disabled)/)
  expect(buttons.find((b) => b.includes('Xác nhận xử lý'))).toContain('disabled')
})

it('cảnh báo theo quán, lịch sử bỏ qua chỉ được xem', () => {
  expect(hienThi(5)).toContain('Cần ưu tiên')
  const html = hienThi(1, 'BO_QUA', 4)
  expect(html).toContain('Báo cáo nhiều lần')
  expect(html).toContain('Xem toàn bộ lịch sử')
  expect(html).toContain('Đã bỏ qua')
  expect(html).not.toContain('Cần ưu tiên')
  expect(html).not.toContain('Xác nhận xử lý')
  expect(html).not.toContain('>Bỏ qua<')
})

it('mở lịch sử của đúng quán với mọi trạng thái, đánh dấu đơn hiện tại', () => {
  danhSach.mockReturnValue({ data: { total: 2, items: [
    { idBaoCao: 'a', trangThai: 'CHO_XU_LY', lyDo: 'Sai giá', ngayTao: '2026-12-05', chiTiet: [] },
    { idBaoCao: 'b', trangThai: 'BO_QUA', lyDo: 'Sai tên món', ngayTao: '2026-12-01', chiTiet: [] },
  ] } })
  const html = renderToStaticMarkup(<LichSuBaoCaoDrawer id="q1" hienTai="a" onClose={vi.fn()} />)
  expect(danhSach).toHaveBeenCalledWith(expect.objectContaining({ idDiaDiem: 'q1', trangThai: undefined, page: 1 }))
  expect(html).toContain('Đơn hiện tại')
  expect(html).toContain('Sai giá')
  expect(html).toContain('Sai tên món')
  expect(html).not.toContain('Xác nhận xử lý')
})
