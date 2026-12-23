import { Button, Table, Tag, type TablePaginationConfig } from 'antd'
import { WarningOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import type { QuanCanXemXet } from './types'

interface Props {
  items?: QuanCanXemXet[]
  loading: boolean
  pagination: TablePaginationConfig
  onXem: (quan: QuanCanXemXet) => void
}

export default function BangQuanCanXemXet({ items, loading, pagination, onXem }: Props) {
  return (
    <Table<QuanCanXemXet>
      rowKey="idDiaDiem"
      dataSource={items}
      loading={loading}
      pagination={pagination}
      // Tránh đo lại chiều rộng dòng trống khi thanh cuộn dọc xuất hiện hoặc biến mất.
      scroll={items?.length ? { x: 760 } : undefined}
      locale={{ emptyText: 'Không có quán cần xem xét' }}
      columns={[
        { title: 'Quán bị báo cáo', render: (_, r) => (
          <>{r.tenDiaDiem} {r.trangThai === 'hidden' && <Tag>Đã ẩn</Tag>}</>
        ) },
        { title: 'Người báo cáo', dataIndex: 'soNguoiBaoCao', align: 'center', width: 140 },
        { title: 'Báo cáo gần nhất', dataIndex: 'moiNhat', render: (v: string) => dayjs(v).format('DD/MM/YYYY HH:mm') },
        { title: 'Mức độ', render: () => <Tag color="orange" icon={<WarningOutlined />}>Cần xem xét</Tag> },
        { title: 'Thao tác', render: (_, r) => <Button onClick={() => onXem(r)}>Xem báo cáo</Button> },
      ]}
    />
  )
}
