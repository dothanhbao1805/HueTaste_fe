import { Alert, Descriptions, Drawer, Image, List, Skeleton, Space, Tag, Typography } from 'antd'
import { getErrorMessage } from '../../utils/error'
import { useChiTietMon } from './api'
import { TRANG_THAI_NOI_DUNG_TAG } from './types'

const BUOI: Record<string, string> = { sang: 'Sáng', trua: 'Trưa', chieu: 'Chiều', toi: 'Tối', khuya: 'Khuya' }
const THOI_TIET: Record<string, string> = { nong: 'Nóng', mat: 'Mát', lanh: 'Lạnh', mua: 'Mưa' }
const vnd = (v: number) => `${v.toLocaleString('vi-VN')} đ`

export default function MonAnDrawer({ id, onClose }: { id: string; onClose: () => void }) {
  const { data: m, isPending, error } = useChiTietMon(id)
  const gia =
    m && (m.giaThamKhaoTu || m.giaThamKhaoDen)
      ? [m.giaThamKhaoTu, m.giaThamKhaoDen].filter((v) => v != null).map((v) => vnd(v as number)).join(' – ')
      : '—'

  return (
    <Drawer open width="min(640px, 100vw)" title={m ? m.tenMon : 'Chi tiết món ăn'} onClose={onClose}>
      {error ? (
        <Alert type="error" showIcon message={getErrorMessage(error)} />
      ) : isPending ? (
        <Skeleton active />
      ) : (
        <Space direction="vertical" size={16} style={{ width: '100%' }}>
          {m.anh.length > 0 && (
            <Image.PreviewGroup>
              <Space wrap>
                {m.anh.map((a) => (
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
                  <Tag color={TRANG_THAI_NOI_DUNG_TAG[m.trangThai].color}>{TRANG_THAI_NOI_DUNG_TAG[m.trangThai].label}</Tag>
                ),
              },
              { label: 'Danh mục', children: m.danhMuc?.tenDanhMuc ?? '—' },
              { label: 'Mô tả', children: m.moTa || '—' },
              { label: 'Giá tham khảo', children: gia },
              { label: 'Buổi phù hợp', children: m.buoiPhuHop.map((b) => BUOI[b] ?? b).join(', ') || '—' },
              { label: 'Thời tiết phù hợp', children: m.thoiTietPhuHop.map((t) => THOI_TIET[t] ?? t).join(', ') || '—' },
              {
                label: 'Nguồn tham khảo',
                children: m.nguonThamKhao ? (
                  <Typography.Link href={m.nguonThamKhao} target="_blank" rel="noreferrer">
                    {m.nguonThamKhao}
                  </Typography.Link>
                ) : (
                  'Chưa có đường dẫn tham khảo'
                ),
              },
              {
                label: 'Nguyên liệu',
                children: m.nguyenLieu.length ? (
                  <Space wrap>
                    {m.nguyenLieu.map((n) => (
                      <Tag key={n.idNguyenLieu} color={n.laThanhPhanChinh ? 'red' : 'default'}>
                        {n.tenNguyenLieu}
                      </Tag>
                    ))}
                  </Space>
                ) : (
                  '—'
                ),
              },
              {
                label: 'Vị / kiểu món',
                children: m.soThich.length ? (
                  <Space wrap>
                    {m.soThich.map((s) => (
                      <Tag key={s.idSoThich}>{s.tenSoThich}</Tag>
                    ))}
                  </Space>
                ) : (
                  '—'
                ),
              },
              { label: 'Chế độ ăn', children: m.cheDoAn.map((c) => c.tenCheDo).join(', ') || '—' },
            ]}
          />
          <div>
            <Typography.Title level={5}>Quán liên quan ({m.diaDiem.length})</Typography.Title>
            <List
              size="small"
              bordered
              locale={{ emptyText: 'Chưa có quán nào' }}
              dataSource={m.diaDiem}
              renderItem={(q) => (
                <List.Item extra={q.giaBan ? vnd(q.giaBan) : undefined}>
                  <List.Item.Meta
                    title={
                      <Space wrap>
                        {q.diaDiem.tenDiaDiem}
                        {q.laMonDacTrung && <Tag color="gold">Món đặc trưng</Tag>}
                      </Space>
                    }
                    description={
                      <div>
                        <div>{q.diaDiem.diaChi}</div>
                        {m.bangChungQuan?.[q.diaDiem.idDiaDiem] ? (
                          <>
                            <Typography.Link href={m.bangChungQuan[q.diaDiem.idDiaDiem].url} target="_blank" rel="noopener noreferrer">
                              Đã xác nhận bán món · Xem nguồn
                            </Typography.Link>
                            <div>{m.bangChungQuan[q.diaDiem.idDiaDiem].trichDan}</div>
                          </>
                        ) : <Tag>Chưa xác minh bán món</Tag>}
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
          </div>
        </Space>
      )}
    </Drawer>
  )
}
