import { describe, expect, it } from 'vitest'
import { GIOI_HAN_SO_MON, taoYeuCauThuThap } from './yeuCau'

describe('yêu cầu thu thập admin', () => {
  it('áp giới hạn theo lựa chọn, cả khi chuyển từ Món ăn sang Tất cả', () => {
    expect(GIOI_HAN_SO_MON).toEqual({ tat_ca: 5, mon_an: 10, dia_diem: null })
    expect(taoYeuCauThuThap({ loai: 'mon_an', soMon: 10 })).toEqual({ loai: 'mon_an', soMon: 10 })
    expect(taoYeuCauThuThap({ loai: 'tat_ca', soMon: 10 })).toEqual({ loai: 'tat_ca', soMon: 5 })
  })

  it('giữ số món nhỏ hơn giới hạn và bỏ trường khi không cần gửi', () => {
    expect(taoYeuCauThuThap({ loai: 'tat_ca', soMon: 3 })).toEqual({ loai: 'tat_ca', soMon: 3 })
    expect(taoYeuCauThuThap({ loai: 'mon_an' })).toEqual({ loai: 'mon_an' })
    expect(taoYeuCauThuThap({ loai: 'dia_diem', soMon: 5 })).toEqual({ loai: 'dia_diem' })
  })
})
