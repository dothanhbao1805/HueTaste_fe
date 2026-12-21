import { useEffect, useState } from 'react'
import { Alert, Button, Card, Col, Drawer, Input, Row, Space, Statistic, Spin, Table, Tabs, Tag, Typography } from 'antd'
import { WarningOutlined, ClockCircleOutlined, CheckCircleOutlined } from '@ant-design/icons'
import BangQuanCanXemXet from './QuanCanXemXet'
import dayjs from 'dayjs'
import { useSearchParams } from 'react-router-dom'
import { getErrorMessage } from '../../utils/error'
import { useBaoCaoList, useChiTietBaoCao, useQuanCanXemXet, useThongKeBaoCao } from './api'
import BaoCaoDrawer from './BaoCaoDrawer'
import { TRANG_THAI_BAO_CAO_TAG, type BaoCaoOut, type BaoCaoParams, type TrangThaiBaoCao } from './types'

const TAT_CA = 'TAT_CA'

export default function BaoCaoPage() {
  const [params, setParams] = useState<BaoCaoParams>({ page: 1, size: 20 })
  const [tab, setTab] = useState('CHO_XU_LY')
  const [tuKhoa, setTuKhoa] = useState('')
  const [searchParams, setSearchParams] = useSearchParams()
  const idBaoCao = searchParams.get('idBaoCao')
  const chiTiet = useChiTietBaoCao(idBaoCao)
  const dongChiTiet = () => setSearchParams((params) => {
    const moi = new URLSearchParams(params)
    moi.delete('idBaoCao')
    return moi
  }, { replace: true })
  const quan = searchParams.get('idDiaDiem')
  const nhom = !quan && tab === 'CAN_XEM_XET'
  const thongKe = useThongKeBaoCao()
  const danhSach = useBaoCaoList({
    ...params,
    idDiaDiem: quan || undefined,
    q: quan ? undefined : params.q,
    trangThai: quan ? 'CHO_XU_LY' : nhom || tab === TAT_CA ? undefined : tab as TrangThaiBaoCao,
  }, !nhom)
  const cacQuan = useQuanCanXemXet(params, nhom)
  const { data, isFetching, error } = nhom ? cacQuan : danhSach
  const tong = data?.total
  useEffect(() => {
    if (tong === undefined) return
    const last = Math.max(1, Math.ceil(tong / params.size))
    if (params.page > last) setParams((p) => ({ ...p, page: last }))
  }, [tong, params.page, params.size])

  const doiTab = (key: string) => {
    setSearchParams({}, { replace: true })
    setTab(key)
    setParams({ page: 1, size: params.size })
    setTuKhoa('')
  }
  const xemQuan = (dd: BaoCaoOut['diaDiem']) => {
    setParams({ page: 1, size: params.size })
    setTuKhoa('')
    setSearchParams({ idDiaDiem: dd.idDiaDiem, tenQuan: dd.tenDiaDiem })
  }
  const pagination = {
    current: params.page,
    pageSize: params.size,
    total: tong,
    showSizeChanger: true,
    showTotal: (total: number) => `${total} ${nhom ? 'quán' : 'báo cáo'}`,
    onChange: (page: number, size: number) => setParams((p) => ({ ...p, page, size })),
  }

  return (
    <Card title="Duyệt báo cáo">
      <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
        {[
          { label: 'Chờ xử lý', value: thongKe.data?.soChoXuLy, icon: <ClockCircleOutlined />, color: '#1677ff' },
          { label: 'Quán cần xem xét', value: thongKe.data?.soQuanCanXemXet, icon: <WarningOutlined />, color: '#d46b08' },
          { label: 'Đã xử lý', value: thongKe.data?.soDaXuLy, icon: <CheckCircleOutlined />, color: '#389e0d' },
        ].map((item) => (
          <Col xs={24} sm={8} key={item.label}>
            <Card size="small">
              <Statistic title={item.label} prefix={item.icon} value={item.value ?? '—'}
                loading={thongKe.isPending} valueStyle={{ color: item.color }} />
            </Card>
          </Col>
        ))}
      </Row>
      {thongKe.isError && <Alert type="error" message={getErrorMessage(thongKe.error)} />}
      <Tabs
        activeKey={quan ? 'CHO_XU_LY' : tab}
        onChange={doiTab}
        items={[
          { key: 'CHO_XU_LY', label: 'Chờ xử lý' },
          { key: 'CAN_XEM_XET', label: 'Cần xem xét' },
          { key: 'DA_XU_LY', label: 'Đã xử lý' },
          { key: 'BO_QUA', label: 'Đã bỏ qua' },
          { key: TAT_CA, label: 'Tất cả' },
        ]}
      />

      {quan ? (
        <Space wrap style={{ marginBottom: 16 }}>
          <Button onClick={() => doiTab('CAN_XEM_XET')}>← Cần xem xét</Button>
          <Typography.Text strong>{searchParams.get('tenQuan')}</Typography.Text>
          <Button type="link" onClick={() => doiTab('CHO_XU_LY')}>Xem tất cả quán</Button>
        </Space>
      ) : (
        <Input.Search
          allowClear maxLength={255} placeholder="Tìm theo tên quán" value={tuKhoa}
          style={{ maxWidth: 360, marginBottom: 16 }}
          onChange={(e) => setTuKhoa(e.target.value)}
          onSearch={(v) => setParams((p) => ({ ...p, q: v.trim() || undefined, page: 1 }))}
        />
      )}
      {error && <Alert type="error" showIcon message={getErrorMessage(error)} style={{ marginBottom: 16 }} />}

      {nhom ? (
        <BangQuanCanXemXet items={cacQuan.data?.items} loading={!data && isFetching} pagination={pagination} onXem={xemQuan} />
      ) : (
        <Table<BaoCaoOut>
          rowKey="idBaoCao"
          loading={!data && isFetching}
          dataSource={danhSach.data?.items}
          scroll={{ x: 900 }}
          pagination={pagination}
          columns={[
            {
              title: 'Quán bị báo cáo',
              render: (_, r) => (
                <Space direction="vertical" size={3}>
                  <span>{r.diaDiem.tenDiaDiem} {r.diaDiem.trangThai === 'hidden' && <Tag>Đã ẩn</Tag>}</span>
                  {r.trangThai === 'CHO_XU_LY' && (r.canXemXet
                    ? <Tag icon={<WarningOutlined />} color="orange">Cần xem xét · {r.soNguoiBaoCao} người</Tag>
                    : <Typography.Text type="secondary">{r.soNguoiBaoCao} người báo cáo</Typography.Text>)}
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
                  onClick={() => setSearchParams({ ...Object.fromEntries(searchParams), idBaoCao: r.idBaoCao }, { replace: true })}
                >
                  {r.trangThai === 'CHO_XU_LY' ? 'Xem xét' : 'Xem'}
                </Button>
              ),
            },
          ]}
        />
      )}

      {idBaoCao && (
        chiTiet.data ? (
          <BaoCaoDrawer key={idBaoCao} baoCao={chiTiet.data} onXemQuan={xemQuan} onClose={dongChiTiet} />
        ) : (
          <Drawer open title="Chi tiết báo cáo" onClose={dongChiTiet} width="min(640px, 100vw)">
            {chiTiet.error ? <Alert type="error" showIcon message={getErrorMessage(chiTiet.error)} /> : <Spin />}
          </Drawer>
        )
      )}
    </Card>
  )
}
