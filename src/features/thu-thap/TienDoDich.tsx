import { Alert, Progress, Space, Typography } from 'antd'
import type { LanThuThapOut } from './types'

type SoDich = NonNullable<LanThuThapOut['ketQua']>['dichMonAn']

export default function TienDoDich({ so, dangDich = false, loi = false }: {
  so?: SoDich
  dangDich?: boolean
  loi?: boolean
}) {
  if (!so && !loi && !dangDich) return null
  const da = so?.daDich ?? 0
  const cho = so?.chuaDich ?? 0
  const tong = so?.canDich ?? da + cho
  const conLai = cho > 0 || loi
  const lyDo = loi ? 'Bước dịch gặp lỗi.'
    : so?.dangBan ? 'Một lượt dịch khác đang chạy.'
    : so?.hetGioDich ? 'Đã hết thời gian dịch của lượt này.'
    : cho ? 'Một số món vẫn hiển thị bằng tiếng Việt.'
    : ''
  return (
    <Alert
      showIcon
      type={dangDich ? 'info' : conLai ? 'warning' : 'success'}
      message={dangDich ? 'Đang dịch sang tiếng Anh…'
        : loi ? 'Chưa hoàn tất bản dịch tiếng Anh'
        : tong ? `Đã dịch ${da}/${tong} món sang tiếng Anh`
        : 'Không có món cần dịch trong lượt này'}
      description={
        <Space direction="vertical" size={4} style={{ width: '100%' }}>
          {!!tong && (
            <>
              <Progress
                percent={Math.round(100 * da / tong)}
                status={dangDich ? 'active' : conLai ? 'normal' : 'success'}
                showInfo={false}
              />
              <Space size="middle" wrap>
                <span>Cần dịch <strong>{tong}</strong></span>
                <span>Đã dịch <strong>{da}</strong></span>
                <span>Chờ dịch <strong>{cho}</strong></span>
                <span>Lỗi dịch <strong>{so?.loiDich ?? 0}</strong></span>
              </Space>
            </>
          )}
          {dangDich ? (
            <Typography.Text type="secondary">Dữ liệu tiếng Việt đã lưu. Tiến độ cập nhật sau mỗi lô tối đa 5 món.</Typography.Text>
          ) : conLai ? (
            <span>{lyDo} Dữ liệu đã lưu. Worker kiểm tra các món còn thiếu bản dịch mỗi 15 phút.</span>
          ) : null}
        </Space>
      }
    />
  )
}
