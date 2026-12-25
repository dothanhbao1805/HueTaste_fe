import { thongKeMau } from './thongKe.fixture'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it, vi } from 'vitest'
import BangQuanCanXemXet from './QuanCanXemXet'
import type { QuanCanXemXet } from './types'

function hienThi(items?: QuanCanXemXet[]) {
  return renderToStaticMarkup(
    <BangQuanCanXemXet items={items} loading={!items} pagination={{}} onXem={vi.fn()} />,
  )
}

it('không bật cuộn ngang khi đang tải hoặc không có quán cần xem xét', () => {
  expect(hienThi()).not.toContain('ant-table-scroll-horizontal')
  const html = hienThi([])
  expect(html).toContain('Không có quán cần xem xét')
  expect(html).not.toContain('ant-table-scroll-horizontal')
})

it('giữ cuộn ngang và nút xem báo cáo khi có quán', () => {
  const html = hienThi([{
    idDiaDiem: '1', tenDiaDiem: 'Quán A', trangThai: 'active', ...thongKeMau(5),
  }])
  expect(html).toContain('ant-table-scroll-horizontal')
  expect(html).toContain('Xem lịch sử')
})
