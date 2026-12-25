import { thongKeMau } from './thongKe.fixture'
import { describe, expect, it } from 'vitest'
import type { BaoCaoOut } from './types'
import { taoBodyBoQua, taoBodyXuLy } from './xuLy'

const baoCao = (ids: string[]): BaoCaoOut => ({
  soNguoiBaoCao: 1, canXemXet: false, nguongCanhBao: 5,
  thongKeQuan: thongKeMau(1),
  idBaoCao: 'b1',
  diaDiem: { idDiaDiem: 'd1', tenDiaDiem: 'Quán A', trangThai: 'active' },
  nguoiBaoCao: null,
  lyDo: 'Sai món',
  moTa: null,
  trangThai: 'CHO_XU_LY',
  ketQuaXuLy: null,
  xuLyLuc: null,
  ngayTao: '2026-11-21T00:00:00',
  chiTiet: ids.map((id) => ({ idChiTietBaoCao: id, monAn: { idMonAn: 'm' + id, tenMon: 'Món ' + id }, ketQuaXuLy: 'CHO_XU_LY' })),
})

it('bỏ qua chỉ gửi ghi chú, không gửi lựa chọn món hay ẩn quán', () => {
  expect(taoBodyBoQua('  Thiếu thông tin ')).toEqual({ ketQuaXuLy: 'Thiếu thông tin' })
  expect(taoBodyBoQua('  ')).toEqual({ ketQuaXuLy: null })
})

describe('taoBodyXuLy', () => {
  it('thiếu kết quả một món thì trả null', () => {
    expect(taoBodyXuLy(baoCao(['1', '2']), { '1': 'VI_PHAM' }, false, '')).toBeNull()
  })

  it('đủ món thì dựng body, ghi chú rỗng thành null', () => {
    expect(taoBodyXuLy(baoCao(['1', '2']), { '1': 'VI_PHAM', '2': 'KHONG_VI_PHAM' }, true, '  ')).toEqual({
      chiTiet: [
        { idChiTietBaoCao: '1', ketQua: 'VI_PHAM' },
        { idChiTietBaoCao: '2', ketQua: 'KHONG_VI_PHAM' },
      ],
      anQuan: true,
      ketQuaXuLy: null,
    })
  })

  it('báo cáo không kèm món vẫn gửi được', () => {
    expect(taoBodyXuLy(baoCao([]), {}, false, ' Đã kiểm tra ')).toEqual({
      chiTiet: [],
      anQuan: false,
      ketQuaXuLy: 'Đã kiểm tra',
    })
  })
})
