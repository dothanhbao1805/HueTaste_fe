import { useEffect, useState } from 'react'
import { Alert, Button, Card, Col, Drawer, Input, Row, Select, Space, Statistic, Spin, Table, Tabs, Tag, Typography } from 'antd'
import { WarningOutlined, ClockCircleOutlined, CheckCircleOutlined } from '@ant-design/icons'
import CanhBaoQuan from './CanhBaoQuan'
import LichSuBaoCaoDrawer from './LichSuBaoCaoDrawer'
import BangQuanCanXemXet from './QuanCanXemXet'
import dayjs from 'dayjs'
import { useSearchParams } from 'react-router-dom'
import { getErrorMessage } from '../../utils/error'
import { useBaoCaoList, useChiTietBaoCao, useQuanCanXemXet, useThongKeBaoCao } from './api'
import BaoCaoDrawer from './BaoCaoDrawer'
import { TRANG_THAI_BAO_CAO_TAG, type BaoCaoOut, type BaoCaoParams, type LocQuan, type TrangThaiBaoCao } from './types'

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
  const [loc, setLoc] = useState<LocQuan>({ muc: 'tat_ca', sapXep: 'uu_tien' })
  const theoQuan = tab === 'THEO_QUAN'
  const nhom = theoQuan || tab === 'CAN_XEM_XET'
  const doiLoc = (value: Partial<LocQuan>) => {
    setLoc({ ...loc, ...value })
    setParams({ ...params, page: 1 })
  }
  const thongKe = useThongKeBaoCao()
  const danhSach = useBaoCaoList({
    ...params,
    trangThai: nhom || tab === TAT_CA ? undefined : tab as TrangThaiBaoCao,
  }, !nhom)
  const cacQuan = useQuanCanXemXet(params, nhom, theoQuan ? loc : undefined)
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
    setSearchParams({ idDiaDiem: dd.idDiaDiem })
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
          { label: 'Quán cần ưu tiên', value: thongKe.data?.soQuanUuTien, icon: <WarningOutlined />, color: '#cf1322' },
          { label: 'Quán bị báo cáo nhiều lần', value: thongKe.data?.soQuanBaoCaoNhieu, icon: <WarningOutlined />, color: '#d46b08' },
          { label: 'Đã xử lý', value: thongKe.data?.soDaXuLy, icon: <CheckCircleOutlined />, color: '#389e0d' },
        ].map((item) => (
          <Col xs={12} lg={6} key={item.label}>
            <Card size="small">
              <Statistic title={item.label} prefix={item.icon} value={item.value ?? '—'}
                loading={thongKe.isPending} valueStyle={{ color: item.color }} />
            </Card>
          </Col>
        ))}
      </Row>
      {thongKe.isError && <Alert type="error" message={getErrorMessage(thongKe.error)} />}
      <Tabs
        activeKey={tab}
        onChange={doiTab}
        items={[
          { key: 'CHO_XU_LY', label: 'Chờ xử lý' },
          { key: 'CAN_XEM_XET', label: 'Cần xem xét' },
          { key: 'THEO_QUAN', label: 'Theo quán' },
          { key: 'DA_XU_LY', label: 'Đã xử lý' },
          { key: 'BO_QUA', label: 'Đã bỏ qua' },
          { key: TAT_CA, label: 'Tất cả' },
        ]}
      />

      <Space wrap style={{ marginBottom: 16 }}>
        {theoQuan && <>
          <Select aria-label="Mức cảnh báo" style={{ width: 190 }} value={loc.muc} onChange={(muc) => doiLoc({ muc })}
            options={[
              { value: 'tat_ca', label: 'Tất cả mức cảnh báo' }, { value: 'uu_tien', label: 'Cần ưu tiên' },
              { value: 'nhieu', label: 'Báo cáo nhiều lần' }, { value: 'binh_thuong', label: 'Bình thường' },
            ]} />
          <Select aria-label="Sắp xếp" style={{ width: 210 }} value={loc.sapXep} onChange={(sapXep) => doiLoc({ sapXep })}
            options={[
              { value: 'uu_tien', label: 'Ưu tiên xử lý' }, { value: 'tong', label: 'Nhiều đơn nhất' },
              { value: 'gan_day', label: 'Nhiều lượt gần đây nhất' }, { value: 'moi_nhat', label: 'Báo cáo mới nhất' },
            ]} />
        </>}
        <Input.Search
          allowClear maxLength={255} placeholder="Tìm theo tên quán" value={tuKhoa}
          style={{ width: 'min(320px, 78vw)' }}
          onChange={(e) => setTuKhoa(e.target.value)}
          onSearch={(v) => setParams((p) => ({ ...p, q: v.trim() || undefined, page: 1 }))}
        />
      </Space>
      {error && <Alert type="error" showIcon message={getErrorMessage(error)} style={{ marginBottom: 16 }} />}

      {nhom ? (
        <BangQuanCanXemXet tatCa={theoQuan} items={cacQuan.data?.items} loading={!data && isFetching} pagination={pagination} onXem={xemQuan} />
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
                  <CanhBaoQuan stats={r.thongKeQuan} />
                  <Typography.Text type="secondary">
                    {r.thongKeQuan.soChoXuLy} chờ · {r.thongKeQuan.soLuotGanDay} lượt trong {r.thongKeQuan.soNgay} ngày
                  </Typography.Text>
                  <Button type="link" size="small" style={{ padding: 0 }} onClick={() => xemQuan(r.diaDiem)}>
                    Xem lịch sử ({r.thongKeQuan.tongDon})
                  </Button>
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

      {quan && !idBaoCao && <LichSuBaoCaoDrawer key={quan} id={quan}
        onClose={() => setSearchParams({}, { replace: true })}
        onDuyet={(id) => setSearchParams({ idDiaDiem: quan, idBaoCao: id }, { replace: true })} />}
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
