import { useState } from 'react'
import { Alert, Button, Card, Drawer, Space, Spin, Table, Tabs, Tag, Typography } from 'antd'
import dayjs from 'dayjs'
import { useSearchParams } from 'react-router-dom'
import { getErrorMessage } from '../../utils/error'
import { useBaoCaoList, useChiTietBaoCao } from './api'
import BaoCaoDrawer from './BaoCaoDrawer'
import { TRANG_THAI_BAO_CAO_TAG, type BaoCaoOut, type BaoCaoParams, type TrangThaiBaoCao } from './types'

const TAT_CA = 'TAT_CA'

export default function BaoCaoPage() {
  const [params, setParams] = useState<BaoCaoParams>({ trangThai: 'CHO_XU_LY', page: 1, size: 20 })
  const [searchParams, setSearchParams] = useSearchParams()
  const idBaoCao = searchParams.get('idBaoCao')
  const chiTiet = useChiTietBaoCao(idBaoCao)
  const dongChiTiet = () => setSearchParams((params) => {
    const moi = new URLSearchParams(params)
    moi.delete('idBaoCao')
    return moi
  }, { replace: true })
  const { data, isFetching, error } = useBaoCaoList(params)

  return (
    <Card title="Duyệt báo cáo">
      <Tabs
        activeKey={params.trangThai ?? TAT_CA}
        onChange={(k) =>
          setParams((p) => ({ ...p, page: 1, trangThai: k === TAT_CA ? undefined : (k as TrangThaiBaoCao) }))
        }
        items={[
          { key: 'CHO_XU_LY', label: 'Chờ xử lý' },
          { key: 'DA_XU_LY', label: 'Đã xử lý' },
          { key: TAT_CA, label: 'Tất cả' },
        ]}
      />

      {error && <Alert type="error" showIcon message={getErrorMessage(error)} style={{ marginBottom: 16 }} />}

      <Table<BaoCaoOut>
        rowKey="idBaoCao"
        loading={!data && isFetching}
        dataSource={data?.items}
        scroll={{ x: 900 }}
        pagination={{
          current: params.page,
          pageSize: params.size,
          total: data?.total,
          showSizeChanger: true,
          showTotal: (total) => `${total} báo cáo`,
          onChange: (page, size) => setParams((p) => ({ ...p, page, size })),
        }}
        columns={[
          {
            title: 'Quán bị báo cáo',
            render: (_, r) => (
              <Space wrap>
                {r.diaDiem.tenDiaDiem}
                {r.diaDiem.trangThai === 'hidden' && <Tag>Đã ẩn</Tag>}
              </Space>
            ),
          },
          { title: 'Lý do', dataIndex: 'lyDo', ellipsis: true },
          { title: 'Số món', width: 90, align: 'right', render: (_, r) => r.chiTiet.length },
          {
            title: 'Người báo cáo',
            render: (_, r) =>
              r.nguoiBaoCao && (
                <div>
                  <div>{r.nguoiBaoCao.hoTen}</div>
                  <Typography.Text type="secondary">{r.nguoiBaoCao.email}</Typography.Text>
                </div>
              ),
          },
          {
            title: 'Ngày gửi',
            dataIndex: 'ngayTao',
            width: 150,
            render: (v: string) => dayjs(v).format('DD/MM/YYYY HH:mm'),
          },
          {
            title: 'Trạng thái',
            dataIndex: 'trangThai',
            width: 120,
            render: (v: TrangThaiBaoCao) => (
              <Tag color={TRANG_THAI_BAO_CAO_TAG[v].color}>{TRANG_THAI_BAO_CAO_TAG[v].label}</Tag>
            ),
          },
          {
            title: 'Thao tác',
            width: 100,
            render: (_, r) => (
              <Button
                size="small"
                type={r.trangThai === 'CHO_XU_LY' ? 'primary' : 'default'}
                onClick={() => setSearchParams({ idBaoCao: r.idBaoCao }, { replace: true })}
              >
                {r.trangThai === 'CHO_XU_LY' ? 'Xử lý' : 'Xem'}
              </Button>
            ),
          },
        ]}
      />

      {idBaoCao && (
        chiTiet.data ? (
          <BaoCaoDrawer key={idBaoCao} baoCao={chiTiet.data} onClose={dongChiTiet} />
        ) : (
          <Drawer open title="Chi tiết báo cáo" onClose={dongChiTiet} width="min(640px, 100vw)">
            {chiTiet.error ? <Alert type="error" showIcon message={getErrorMessage(chiTiet.error)} /> : <Spin />}
          </Drawer>
        )
      )}
    </Card>
  )
}
