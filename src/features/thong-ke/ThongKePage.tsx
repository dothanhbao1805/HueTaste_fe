import { useState } from 'react'
import { Alert, Avatar, Card, Col, Empty, List, Progress, Row, Segmented, Skeleton, Statistic, Typography, theme } from 'antd'
import {
  CommentOutlined,
  EnvironmentOutlined,
  FlagOutlined,
  FireOutlined,
  ShopOutlined,
  TeamOutlined,
} from '@ant-design/icons'
import { Column } from '@ant-design/charts'
import dayjs from 'dayjs'
import { useNavigate } from 'react-router-dom'
import { getErrorMessage } from '../../utils/error'
import { useThongKe } from './api'
import type { LuotGoiYNgayOut, TopMonOut } from './types'

const KY = [
  { label: '7 ngày', value: 7 },
  { label: '30 ngày', value: 30 },
  { label: '90 ngày', value: 90 },
]

export default function ThongKePage() {
  const [soNgay, setSoNgay] = useState(7)
  const { data, isPending, error } = useThongKe(soNgay)
  const navigate = useNavigate()
  const { token } = theme.useToken()

  if (error) return <Alert type="error" showIcon message={getErrorMessage(error)} />

  const tq = data?.tongQuan
  const tiles = [
    {
      title: 'Người dùng',
      value: tq?.nguoiDung,
      icon: <TeamOutlined />,
      suffix: tq && <Typography.Text type="secondary" style={{ fontSize: 14 }}>+{tq.nguoiDungMoi} mới</Typography.Text>,
    },
    { title: `Lượt gợi ý (${soNgay} ngày)`, value: tq?.luotGoiY, icon: <FireOutlined /> },
    { title: 'Món ăn đang hiển thị', value: tq?.monAn, icon: <ShopOutlined /> },
    { title: 'Địa điểm đang hiển thị', value: tq?.diaDiem, icon: <EnvironmentOutlined /> },
    { title: 'Đánh giá', value: tq?.danhGia, icon: <CommentOutlined /> },
    {
      title: 'Báo cáo chờ xử lý',
      value: tq?.baoCaoChoXuLy,
      icon: <FlagOutlined />,
      onClick: () => navigate('/bao-cao'),
      color: tq?.baoCaoChoXuLy ? token.colorWarning : undefined,
    },
  ]

  return (
    <Row gutter={[16, 16]}>
      <Col span={24} style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between' }}>
        <Typography.Title level={4} style={{ margin: 0 }}>
          Thống kê tổng quan
        </Typography.Title>
        <Segmented options={KY} value={soNgay} onChange={setSoNgay} />
      </Col>

      {tiles.map((t) => (
        <Col key={t.title} xs={12} md={8} xxl={4}>
          <Card hoverable={!!t.onClick} onClick={t.onClick} style={{ height: '100%' }}>
            <Skeleton loading={isPending} active paragraph={false}>
              <Statistic
                title={t.title}
                value={t.value}
                prefix={t.icon}
                suffix={t.suffix}
                valueStyle={t.color ? { color: t.color } : undefined}
              />
            </Skeleton>
          </Card>
        </Col>
      ))}

      <Col xs={24} xl={16}>
        <Card title="Lượt gợi ý theo ngày" loading={isPending}>
          {data && <BieuDoGoiY data={data.goiYTheoNgay} color={token.colorPrimary} />}
        </Card>
      </Col>
      <Col xs={24} xl={8}>
        <Card title={`Top món được gợi ý (${soNgay} ngày)`} loading={isPending} style={{ height: '100%' }}>
          {data && <TopMon items={data.topMonGoiY} color={token.colorPrimary} />}
        </Card>
      </Col>
    </Row>
  )
}

// không dùng prop `loading` của chart: nó attachShadow 2 lần dưới StrictMode và văng lỗi
function BieuDoGoiY({ data, color }: { data: LuotGoiYNgayOut[]; color: string }) {
  if (data.every((d) => d.soLuot === 0)) return <Empty description="Chưa có lượt gợi ý nào trong kỳ" />
  const buoc = Math.ceil(data.length / 10) // tối đa ~10 nhãn ngày, kỳ 90 ngày không bị dày đặc
  return (
    <Column
      data={data}
      xField="ngay"
      yField="soLuot"
      height={300}
      animate={false} // hiệu ứng đổi kỳ trượt cột cũ sang ngày khác vài giây, dễ đọc nhầm
      style={{ fill: color, radiusTopLeft: 4, radiusTopRight: 4, maxWidth: 40 }}
      axis={{
        x: {
          title: false,
          labelFormatter: (v: string) => dayjs(v).format('DD/MM'),
          labelFilter: (_: unknown, i: number) => i % buoc === 0,
          labelAutoRotate: false,
        },
        y: { title: false, gridLineDash: [2, 4] },
      }}
      tooltip={{
        title: (d: LuotGoiYNgayOut) => dayjs(d.ngay).format('DD/MM/YYYY'),
        items: [{ channel: 'y', name: 'Lượt gợi ý' }],
      }}
    />
  )
}

function TopMon({ items, color }: { items: TopMonOut[]; color: string }) {
  if (!items.length) return <Empty description="Chưa có món nào được gợi ý trong kỳ" />
  const max = items[0].soLanGoiY // backend đã sắp giảm dần
  return (
    <List
      size="small"
      dataSource={items}
      renderItem={(m, i) => (
        <List.Item>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%' }}>
            <Typography.Text type="secondary" style={{ width: 20 }}>
              {i + 1}
            </Typography.Text>
            <Avatar shape="square" src={m.hinhAnh} icon={<ShopOutlined />} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <Typography.Text ellipsis={{ tooltip: m.tenMon }} style={{ display: 'block' }}>
                {m.tenMon}
              </Typography.Text>
              <Progress percent={(m.soLanGoiY / max) * 100} showInfo={false} size="small" strokeColor={color} />
            </div>
            <Typography.Text strong>{m.soLanGoiY}</Typography.Text>
          </div>
        </List.Item>
      )}
    />
  )
}
