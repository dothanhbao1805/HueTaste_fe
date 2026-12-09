import { describe, expect, it } from 'vitest'
import { dangChoBatDau } from './trangThai'
import type { LanThuThapOut } from './types'

const lanTruoc: LanThuThapOut = {
  loai: 'mon_an',
  soMon: 5,
  batDau: '2026-12-09T08:00:00',
  ketThuc: '2026-12-09T08:01:00',
  ketQua: null,
}
const cho = { batDauTruoc: lanTruoc.batDau, hetHanLuc: 30_000 }

describe('chờ tác vụ thu thập bắt đầu', () => {
  it('tiếp tục hỏi khi backend chưa ghi nhận lần chạy mới', () => {
    expect(dangChoBatDau(cho, { dangChay: false, lanCuoi: lanTruoc }, 1_000)).toBe(true)
    expect(dangChoBatDau({ ...cho, batDauTruoc: null }, undefined, 1_000)).toBe(true)
  })

  it('kết thúc chờ khi tác vụ đang chạy hoặc đã xong giữa hai lần hỏi', () => {
    expect(dangChoBatDau(cho, { dangChay: true, lanCuoi: lanTruoc }, 1_000)).toBe(false)
    const lanMoi = { ...lanTruoc, batDau: '2026-12-09T08:03:00' }
    expect(dangChoBatDau(cho, { dangChay: false, lanCuoi: lanMoi }, 1_000)).toBe(false)
  })

  it('dừng chờ khi hết thời gian', () => {
    expect(dangChoBatDau(cho, { dangChay: false, lanCuoi: lanTruoc }, 30_000)).toBe(false)
  })
})
