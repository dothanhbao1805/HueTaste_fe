import { Alert, Descriptions, Drawer, Image, List, Skeleton, Space, Tag, Typography } from 'antd'
import { getErrorMessage } from '../../utils/error'
import { useChiTietDiaDiem } from './api'
import { KHU_VUC, TRANG_THAI_NOI_DUNG_TAG } from './types'

const vnd = (v: number) => `${v.toLocaleString('vi-VN')} đ`

export default function DiaDiemDrawer({ id, onClose }: { id: string; onClose: () => void }) {
  const { data: d, isPending, error } = useChiTietDiaDiem(id)

  return (
    <Drawer open width="min(640px, 100vw)" title={d ? d.tenDiaDiem : 'Chi tiết địa điểm'} onClose={onClose}>
      {error ? (
        <Alert type="error" showIcon message={getErrorMessage(error)} />
      ) : isPending ? (
        <Skeleton active />
      ) : (
        <Space direction="vertical" size={16} style={{ width: '100%' }}>
          {d.anh.length > 0 && (
            <Image.PreviewGroup>
              <Space wrap>
                {d.anh.map((a) => (
                  <Image key={a.url} src={a.url} width={96} height={72} style={{ objectFit: 'cover', borderRadius: 6 }} />
                ))}
              </Space>
            </Image.PreviewGroup>
          )}
          <Descriptions
            bordered
            size="small"
            column={1}
            items={[
              {
                label: 'Trạng thái',
                children: (
                  <Tag color={TRANG_THAI_NOI_DUNG_TAG[d.trangThai].color}>{TRANG_THAI_NOI_DUNG_TAG[d.trangThai].label}</Tag>
                ),
              },
              { label: 'Địa chỉ', children: d.diaChi || '—' },
              { label: 'Khu vực', children: (d.khuVuc && KHU_VUC[d.khuVuc]) || '—' },
              { label: 'Số điện thoại', children: d.soDienThoai || '—' },
              {
                label: 'Giờ mở cửa',
                children: d.gioMoCua.length ? d.gioMoCua.map((g) => <div key={g}>{g}</div>) : '—',
              },
              { label: 'Mức giá', children: d.mucGia ? '₫'.repeat(d.mucGia) : '—' },
              { label: 'Điểm trung bình', children: d.diemTrungBinh ?? '—' },
              { label: 'Mã Google Place', children: d.maGooglePlace || '—' },
              {
                label: 'Bản đồ',
                children:
                  d.viDo != null && d.kinhDo != null ? (
                    <Typography.Link
                      href={`https://www.google.com/maps/search/?api=1&query=${d.viDo},${d.kinhDo}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Mở trên Google Maps
                    </Typography.Link>
                  ) : (
                    '—'
                  ),
              },
            ]}
          />
          <div>
            <Typography.Title level={5}>Món bán tại quán ({d.monAn.length})</Typography.Title>
            <List
              size="small"
              bordered
              locale={{ emptyText: 'Chưa có món nào' }}
              dataSource={d.monAn}
              renderItem={(m) => (
                <List.Item extra={m.giaBan ? vnd(m.giaBan) : undefined}>
                  <Space wrap>
                    {m.monAn.tenMon}
                    {m.laMonDacTrung && <Tag color="gold">Món đặc trưng</Tag>}
                  </Space>
                </List.Item>
              )}
            />
          </div>
        </Space>
      )}
    </Drawer>
  )
}
