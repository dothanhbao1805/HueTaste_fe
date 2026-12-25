import { Alert, Card, Col, Row, Space, Tag, Typography } from 'antd'
import { getErrorMessage } from '../../utils/error'
import { useThongKeQuan } from './api'
import CanhBaoQuan from './CanhBaoQuan'
import type { ThongKeQuan } from './types'

export default function ThongKeQuanBaoCao({ id, fallback }: { id: string; fallback?: ThongKeQuan }) {
  const { data, error } = useThongKeQuan(id)
  const stats = data ?? fallback
  return (
    <Card size="small" title="Lịch sử báo cáo của quán" style={{ marginBottom: 12 }} loading={!stats && !error}>
      {error && <Alert type="error" message={getErrorMessage(error)} />}
      {stats && <Space direction="vertical" style={{ width: '100%' }}>
        {(stats.canXemXet || stats.baoCaoNhieu) && <CanhBaoQuan stats={stats} />}
        <Row gutter={[8, 8]}>
          {Object.entries({
            'Tổng đơn': stats.tongDon, 'Chờ xử lý': stats.soChoXuLy,
            'Đã xử lý': stats.soDaXuLy, 'Đã bỏ qua': stats.soBoQua,
          }).map(([label, value]) => (
            <Col key={label} span={6}>
              <Typography.Text type="secondary">{label}</Typography.Text>
              <div style={{ fontSize: 20, fontWeight: 600 }}>{value}</div>
            </Col>
          ))}
        </Row>
        <div>{stats.tongNguoi} người đã báo cáo · {stats.soLuotGanDay} lượt từ {stats.soNguoiGanDay} người trong {stats.soNgay} ngày qua</div>
        {!!data?.lyDoPhoBien.length && <Space wrap size={[4, 4]}>
          <Typography.Text type="secondary">Lý do phổ biến</Typography.Text>
          {data.lyDoPhoBien.map((item) => <Tag key={item.lyDo} style={{ whiteSpace: 'normal', overflowWrap: 'anywhere' }}>
            {item.lyDo} · {item.soLan} lần
          </Tag>)}
        </Space>}
      </Space>}
    </Card>
  )
}
