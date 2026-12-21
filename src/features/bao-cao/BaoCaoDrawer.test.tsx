import type { ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import BaoCaoDrawer from './BaoCaoDrawer'
import type { BaoCaoOut } from './types'

vi.mock('./api', () => ({ useXuLyBaoCao: () => ({ isPending: false }) }))
// Render cả footer trong Node mà không cần portal của Drawer.
vi.mock('antd', async (load) => ({
  ...await load<typeof import('antd')>(),
  Drawer: ({ children, footer }: { children: ReactNode; footer: ReactNode }) => <>{children}{footer}</>,
}))

function hienThi(soNguoiBaoCao: number, trangThai: BaoCaoOut['trangThai'] = 'CHO_XU_LY') {
  const baoCao: BaoCaoOut = {
    idBaoCao: '1', trangThai, soNguoiBaoCao, nguongCanhBao: 5, canXemXet: soNguoiBaoCao >= 5,
    diaDiem: { idDiaDiem: '2', tenDiaDiem: 'Quán A', trangThai: 'active' },
    lyDo: 'Sai thực đơn', ngayTao: '2026-12-01', moTa: null, ketQuaXuLy: null, xuLyLuc: null,
    nguoiBaoCao: null,
    chiTiet: [{
      idChiTietBaoCao: '3', monAn: { idMonAn: '4', tenMon: 'Bún bò' }, ketQuaXuLy: 'CHO_XU_LY',
    }],
  }
  return renderToStaticMarkup(<BaoCaoDrawer baoCao={baoCao} onClose={vi.fn()} onXemQuan={vi.fn()} />)
}

it('dưới ngưỡng vẫn có thể bỏ qua khi chưa chọn kết quả món', () => {
  const html = hienThi(4)
  expect(html).not.toContain('Cần xem xét')
  const buttons = html.match(/<button\b[^>]*>.*?<\/button>/g) ?? []
  expect(buttons.find((b) => b.includes('Bỏ qua'))).toMatch(/^<button(?![^>]*disabled)/)
  expect(buttons.find((b) => b.includes('Xác nhận xử lý'))).toContain('disabled')
})

it('chỉ cảnh báo trên báo cáo đang chờ, lịch sử bỏ qua chỉ được xem', () => {
  expect(hienThi(5)).toContain('Cần xem xét')
  const html = hienThi(5, 'BO_QUA')
  expect(html).toContain('Đã bỏ qua')
  expect(html).not.toContain('Cần xem xét')
  expect(html).not.toContain('Xác nhận xử lý')
  expect(html).not.toContain('>Bỏ qua<')
})
