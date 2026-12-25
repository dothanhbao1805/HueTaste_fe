import { useEffect, useState } from 'react'
import { Alert, Button, Collapse, Drawer, Empty, Pagination, Space, Spin, Tabs, Tag, Typography } from 'antd'
import dayjs from 'dayjs'
import { getErrorMessage } from '../../utils/error'
import { useBaoCaoList, useThongKeQuan } from './api'
import ThongKeQuanBaoCao from './ThongKeQuanBaoCao'
import { KET_QUA_TAG, TRANG_THAI_BAO_CAO_TAG, type TrangThaiBaoCao } from './types'

interface Props {
  id: string
  hienTai?: string
  onClose: () => void
  onDuyet?: (id: string) => void
}

const size = 8
const fmt = (v: string) => dayjs(v).format('DD/MM/YYYY HH:mm')

export default function LichSuBaoCaoDrawer({ id, hienTai, onClose, onDuyet }: Props) {
  const [page, setPage] = useState(1)
  const [tab, setTab] = useState<TrangThaiBaoCao | 'all'>('all')
  const { data: stats } = useThongKeQuan(id)
  const { data, error, isPending } = useBaoCaoList({
    idDiaDiem: id, trangThai: tab === 'all' ? undefined : tab, page, size,
  })
  useEffect(() => {
    if (data && page > 1 && !data.items.length) setPage(Math.max(1, Math.ceil(data.total / size)))
  }, [data, page])
  const counts = { all: stats?.tongDon, CHO_XU_LY: stats?.soChoXuLy, DA_XU_LY: stats?.soDaXuLy, BO_QUA: stats?.soBoQua }
  return (
    <Drawer open width="min(680px, 100vw)" title={`Lịch sử báo cáo · ${stats?.tenDiaDiem ?? ''}`} onClose={onClose}>
      {stats?.trangThai === 'hidden' && <Tag style={{ marginBottom: 8 }}>Quán đã ẩn</Tag>}
      {!hienTai && <ThongKeQuanBaoCao id={id} />}
      <Tabs activeKey={tab} onChange={(key) => { setPage(1); setTab(key as typeof tab) }}
        items={(Object.keys(counts) as (keyof typeof counts)[]).map((key) => ({
          key, label: `${key === 'all' ? 'Tất cả' : TRANG_THAI_BAO_CAO_TAG[key].label} (${counts[key] ?? '…'})`,
        }))} />
      {isPending && <Spin />}
      {error && <Alert type="error" message={getErrorMessage(error)} />}
      {data && !data.total && <Empty description="Không có báo cáo" />}
      {!!data?.items.length && <Collapse key={tab + page} accordion items={data.items.map((r) => {
        const tag = TRANG_THAI_BAO_CAO_TAG[r.trangThai]
        return {
          key: r.idBaoCao,
          label: <Space direction="vertical" size={3} style={{ overflowWrap: 'anywhere' }}>
            <Space wrap><Tag color={tag.color}>{tag.label}</Tag>{fmt(r.ngayTao)}
              {hienTai === r.idBaoCao && <Tag color="purple">Đơn hiện tại</Tag>}
            </Space>
            <Typography.Text strong>{r.lyDo}</Typography.Text>
            <Typography.Text type="secondary">{r.nguoiBaoCao?.hoTen} · {r.nguoiBaoCao?.email}</Typography.Text>
          </Space>,
          children: <Space direction="vertical" style={{ overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}>
            <div>Mô tả · {r.moTa || 'Không có'}</div>
            {r.chiTiet.map((ct) => {
              const kq = KET_QUA_TAG[ct.ketQuaXuLy]
              return <div key={ct.idChiTietBaoCao}>{ct.monAn.tenMon} <Tag color={kq.color}>{kq.label}</Tag></div>
            })}
            {r.xuLyLuc && <div>{tag.label} lúc {fmt(r.xuLyLuc)}</div>}
            {r.trangThai !== 'CHO_XU_LY' && <div>Ghi chú · {r.ketQuaXuLy || 'Không có'}</div>}
            {onDuyet && r.trangThai === 'CHO_XU_LY' && <Button type="primary" onClick={() => onDuyet(r.idBaoCao)}>Xem xét</Button>}
          </Space>,
        }
      })} />}
      <Pagination style={{ marginTop: 16 }} hideOnSinglePage showSizeChanger={false} current={page}
        total={data?.total} pageSize={size} onChange={setPage} />
    </Drawer>
  )
}
