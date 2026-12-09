import { useState } from 'react'
import { Alert, Avatar, Button, Card, Space, Table, Tabs, Tag, Typography } from 'antd'
import { EnvironmentOutlined, ShopOutlined } from '@ant-design/icons'
import { getErrorMessage } from '../../utils/error'
import { useKetQuaThuThap } from './api'
import DiaDiemDrawer from './DiaDiemDrawer'
import MonAnDrawer from './MonAnDrawer'
import { TRANG_THAI_NOI_DUNG_TAG, type MonThuThapOut, type QuanThuThapOut, type TrangThaiNoiDung } from './types'

const TagTrangThai = ({ v }: { v: TrangThaiNoiDung }) => (
  <Tag color={TRANG_THAI_NOI_DUNG_TAG[v].color}>{TRANG_THAI_NOI_DUNG_TAG[v].label}</Tag>
)
const TagMoi = ({ moi }: { moi: boolean }) => <Tag color={moi ? 'blue' : 'default'}>{moi ? 'Mới' : 'Cập nhật'}</Tag>

/** Món/quán lần thu thập gần nhất đã tạo mới hoặc cập nhật; bấm xem chi tiết từng mục. */
export default function KetQuaThuThapCard({ dangChay, batDau }: { dangChay: boolean; batDau: string | null }) {
  const { data, isPending, error } = useKetQuaThuThap(dangChay, batDau)
  const [mon, setMon] = useState<string | null>(null)
  const [quan, setQuan] = useState<string | null>(null)

  return (
    <Card title="Món và địa điểm của lần thu thập gần nhất">
      <Typography.Paragraph type="secondary">
        Gồm mục được tạo mới hoặc cập nhật trong lần chạy gần nhất kể từ khi backend khởi động
        {dangChay ? ' (đang chạy, danh sách tự cập nhật mỗi 5 giây)' : ''}. Chỉ để xem, không sửa được.
      </Typography.Paragraph>
      {error && <Alert type="error" showIcon message={getErrorMessage(error)} style={{ marginBottom: 16 }} />}
      <Tabs
        items={[
          {
            key: 'mon',
            label: `Món ăn (${data?.monAn.length ?? 0})`,
            children: (
              <Table<MonThuThapOut>
                rowKey="idMonAn"
                loading={isPending}
                dataSource={data?.monAn}
                scroll={{ x: 640 }}
                pagination={{ pageSize: 10, hideOnSinglePage: true }}
                locale={{ emptyText: 'Chưa có món nào trong lần thu thập này' }}
                columns={[
                  {
                    title: 'Món ăn',
                    render: (_, r) => (
                      <Space>
                        <Avatar shape="square" src={r.hinhAnh} icon={<ShopOutlined />} />
                        {r.tenMon}
                      </Space>
                    ),
                  },
                  { title: 'Danh mục', dataIndex: 'tenDanhMuc', render: (v: string | null) => v ?? '—' },
                  { title: 'Trạng thái', dataIndex: 'trangThai', width: 140, render: (v: TrangThaiNoiDung) => <TagTrangThai v={v} /> },
                  { title: 'Lần chạy', dataIndex: 'moi', width: 100, render: (v: boolean) => <TagMoi moi={v} /> },
                  {
                    title: '',
                    width: 90,
                    render: (_, r) => (
                      <Button size="small" onClick={() => setMon(r.idMonAn)}>
                        Chi tiết
                      </Button>
                    ),
                  },
                ]}
              />
            ),
          },
          {
            key: 'quan',
            label: `Địa điểm (${data?.diaDiem.length ?? 0})`,
            children: (
              <Table<QuanThuThapOut>
                rowKey="idDiaDiem"
                loading={isPending}
                dataSource={data?.diaDiem}
                scroll={{ x: 720 }}
                pagination={{ pageSize: 10, hideOnSinglePage: true }}
                locale={{ emptyText: 'Chưa có địa điểm nào trong lần thu thập này' }}
                columns={[
                  {
                    title: 'Địa điểm',
                    render: (_, r) => (
                      <Space>
                        <Avatar shape="square" src={r.anhUrl} icon={<EnvironmentOutlined />} />
                        {r.tenDiaDiem}
                      </Space>
                    ),
                  },
                  { title: 'Địa chỉ', dataIndex: 'diaChi', ellipsis: true, render: (v: string | null) => v ?? '—' },
                  { title: 'Trạng thái', dataIndex: 'trangThai', width: 140, render: (v: TrangThaiNoiDung) => <TagTrangThai v={v} /> },
                  { title: 'Lần chạy', dataIndex: 'moi', width: 100, render: (v: boolean) => <TagMoi moi={v} /> },
                  {
                    title: '',
                    width: 90,
                    render: (_, r) => (
                      <Button size="small" onClick={() => setQuan(r.idDiaDiem)}>
                        Chi tiết
                      </Button>
                    ),
                  },
                ]}
              />
            ),
          },
        ]}
      />
      {mon && <MonAnDrawer key={mon} id={mon} onClose={() => setMon(null)} />}
      {quan && <DiaDiemDrawer key={quan} id={quan} onClose={() => setQuan(null)} />}
    </Card>
  )
}
