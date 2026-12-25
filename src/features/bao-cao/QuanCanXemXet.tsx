import { Button, Table, Tag, type TablePaginationConfig } from 'antd'
import CanhBaoQuan from './CanhBaoQuan'
import dayjs from 'dayjs'
import type { QuanCanXemXet } from './types'

interface Props {
  items?: QuanCanXemXet[]
  tatCa?: boolean
  loading: boolean
  pagination: TablePaginationConfig
  onXem: (quan: QuanCanXemXet) => void
}

export default function BangQuanCanXemXet({ items, tatCa, loading, pagination, onXem }: Props) {
  return (
    <Table<QuanCanXemXet>
      rowKey="idDiaDiem"
      dataSource={items}
      loading={loading}
      pagination={pagination}
      // Tránh đo lại chiều rộng dòng trống khi thanh cuộn dọc xuất hiện hoặc biến mất.
      scroll={items?.length ? { x: 1250 } : undefined}
      locale={{ emptyText: tatCa ? 'Không tìm thấy quán' : 'Không có quán cần xem xét' }}
      columns={[
        { title: 'Quán bị báo cáo', render: (_, r) => (
          <>{r.tenDiaDiem} {r.trangThai === 'hidden' && <Tag>Đã ẩn</Tag>}</>
        ) },
        { title: 'Cảnh báo', width: 210, render: (_, r) => <CanhBaoQuan stats={r} /> },
        { title: 'Tổng đơn', dataIndex: 'tongDon', align: 'center', width: 85 },
        { title: 'Số người', dataIndex: 'tongNguoi', align: 'center', width: 85 },
        { title: 'Chờ xử lý', dataIndex: 'soChoXuLy', align: 'center', width: 85 },
        { title: 'Đã xử lý', dataIndex: 'soDaXuLy', align: 'center', width: 85 },
        { title: 'Bỏ qua', dataIndex: 'soBoQua', align: 'center', width: 85 },
        { title: `${items?.[0]?.soNgay ?? 30} ngày qua`, dataIndex: 'soLuotGanDay', align: 'center', width: 105 },
        { title: 'Đơn gần nhất', width: 125, dataIndex: 'moiNhat', render: (v: string) => dayjs(v).format('DD/MM/YYYY HH:mm') },
        { title: 'Thao tác', width: 145, fixed: 'right', render: (_, r) => <Button onClick={() => onXem(r)}>Xem lịch sử</Button> },
      ]}
    />
  )
}
