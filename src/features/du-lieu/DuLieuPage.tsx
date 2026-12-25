import { useState } from 'react'
import { EnvironmentOutlined, ShopOutlined } from '@ant-design/icons'
import { Alert, Avatar, Button, Card, Input, List, Modal, Select, Space, Spin, Table, Tabs, Tag, Typography } from 'antd'
import { getErrorMessage } from '../../utils/error'
import { useDanhMucList } from '../danh-muc/api'
import DiaDiemDrawer from '../thu-thap/DiaDiemDrawer'
import MonAnDrawer from '../thu-thap/MonAnDrawer'
import { TRANG_THAI_NOI_DUNG_TAG, type TrangThaiNoiDung } from '../thu-thap/types'
import { useDanhSachDuLieu, useXacMinhMon } from './api'
import type { DanhSachDuLieuParams, DiaDiemAdminOut, LoaiDuLieu, MonAnAdminOut } from './types'

const TRANG_THAI_OPTIONS = Object.entries(TRANG_THAI_NOI_DUNG_TAG).map(([value, { label }]) => ({ value, label }))

function getId(muc: MonAnAdminOut | DiaDiemAdminOut) {
  return 'idMonAn' in muc ? muc.idMonAn : muc.idDiaDiem
}

function LocDanhMuc({ value, onChange }: { value?: string; onChange: (value?: string) => void }) {
  const { data, isFetching, error, refetch } = useDanhMucList()

  if (error && !data) {
    return <Button onClick={() => void refetch()}>Tải lại danh mục</Button>
  }

  return (
    <Select<string>
      aria-label="Danh mục món ăn"
      placeholder="Tất cả danh mục"
      allowClear
      value={value}
      loading={isFetching}
      style={{ width: 190 }}
      options={data?.map((danhMuc) => ({ value: danhMuc.idDanhMucMonAn, label: danhMuc.tenDanhMuc }))}
      onChange={onChange}
    />
  )
}

function DanhSachDuLieu({ loai }: { loai: LoaiDuLieu }) {
  const [params, setParams] = useState<DanhSachDuLieuParams>({ page: 1, size: 20 })
  const [idChiTiet, setIdChiTiet] = useState<string | null>(null)
  const xacMinh = useXacMinhMon()
  const kq = xacMinh.data
  const { data, isFetching, error, refetch } = useDanhSachDuLieu(loai, params)
  const laMonAn = loai === 'mon-an'
  const danhTu = laMonAn ? 'món ăn' : 'địa điểm'
  const nhanTimKiem = laMonAn ? 'Tìm theo tên món' : 'Tìm theo tên hoặc địa chỉ'
  const coBoLoc = params.q || params.trangThai || params.idDanhMucMonAn
  const loc = (patch: Partial<DanhSachDuLieuParams>) => setParams((p) => ({ ...p, ...patch, page: 1 }))
  const ChiTietDrawer = laMonAn ? MonAnDrawer : DiaDiemDrawer

  return (
    <>
      <Space wrap style={{ marginBottom: 16 }}>
        <Input.Search
          aria-label={nhanTimKiem}
          placeholder={nhanTimKiem}
          allowClear
          style={{ width: 260, maxWidth: '100%' }}
          onSearch={(q) => loc({ q: q.trim() || undefined })}
        />
        {laMonAn && (
          <LocDanhMuc value={params.idDanhMucMonAn} onChange={(idDanhMucMonAn) => loc({ idDanhMucMonAn })} />
        )}
        <Select<TrangThaiNoiDung>
          aria-label="Trạng thái"
          placeholder="Tất cả trạng thái"
          allowClear
          value={params.trangThai}
          style={{ width: 165 }}
          options={TRANG_THAI_OPTIONS}
          onChange={(trangThai) => loc({ trangThai })}
        />
      </Space>

      {error && (
        <Alert
          type="error"
          showIcon
          message={getErrorMessage(error)}
          action={<Button size="small" loading={isFetching} onClick={() => void refetch()}>Thử lại</Button>}
          style={{ marginBottom: 16 }}
        />
      )}

      <Table<MonAnAdminOut | DiaDiemAdminOut>
        rowKey={getId}
        loading={isFetching}
        dataSource={data?.items}
        scroll={{ x: laMonAn ? 760 : 640 }}
        locale={{
          emptyText: error || isFetching
            ? null
            : coBoLoc ? `Không tìm thấy ${danhTu} phù hợp` : `Chưa có ${danhTu}`,
        }}
        pagination={{
          current: params.page,
          pageSize: params.size,
          total: data?.total ?? 0,
          showSizeChanger: true,
          showTotal: (total) => `${total} ${danhTu}`,
          onChange: (page, size) => setParams((p) => ({ ...p, page: size === p.size ? page : 1, size })),
        }}
        columns={[
          {
            title: laMonAn ? 'Món ăn' : 'Địa điểm',
            render: (_, muc) => {
              const ten = 'tenMon' in muc ? muc.tenMon : muc.tenDiaDiem
              const anh = 'hinhAnh' in muc ? muc.hinhAnh : muc.anhUrl
              return (
                <Space>
                  <Avatar shape="square" src={anh} icon={laMonAn ? <ShopOutlined /> : <EnvironmentOutlined />} />
                  {ten}
                </Space>
              )
            },
          },
          {
            title: laMonAn ? 'Danh mục' : 'Địa chỉ',
            render: (_, muc) => ('tenDanhMuc' in muc ? muc.tenDanhMuc : muc.diaChi) || '—',
          },
          {
            title: 'Trạng thái',
            width: 145,
            render: (_, { trangThai }) => {
              const { color, label } = TRANG_THAI_NOI_DUNG_TAG[trangThai]
              return <Tag color={color}>{label}</Tag>
            },
          },
          {
            title: 'Thao tác',
            width: laMonAn ? 225 : 115,
            render: (_, muc) => (
              <Space>
                <Button size="small" onClick={() => setIdChiTiet(getId(muc))}>Xem chi tiết</Button>
                {'idMonAn' in muc && muc.trangThai === 'unverified' && (
                  <Button
                    type="primary"
                    size="small"
                    disabled={xacMinh.isPending || isFetching}
                    loading={xacMinh.isPending && xacMinh.variables.idMonAn === muc.idMonAn}
                    onClick={() => xacMinh.mutate(muc)}
                  >
                    Xác minh
                  </Button>
                )}
              </Space>
            ),
          },
        ]}
      />
      {idChiTiet && <ChiTietDrawer key={idChiTiet} id={idChiTiet} onClose={() => setIdChiTiet(null)} />}
      <Modal
        title={`Xác minh món ăn · ${xacMinh.variables?.tenMon ?? ''}`}
        open={!xacMinh.isIdle}
        onCancel={() => xacMinh.reset()}
        closable={!xacMinh.isPending}
        maskClosable={!xacMinh.isPending}
        keyboard={!xacMinh.isPending}
        footer={xacMinh.isPending ? null : <Button onClick={() => xacMinh.reset()}>Đóng</Button>}
      >
        {xacMinh.isPending && <Space><Spin />Đang xác minh món và tìm ảnh phù hợp…</Space>}
        {xacMinh.error && <Alert showIcon type="error" message={getErrorMessage(xacMinh.error)} />}
        {kq && (
          <Space direction="vertical" style={{ width: '100%' }} size="middle">
            <Alert
              showIcon
              type={kq.trangThai === 'active' ? 'success' : 'warning'}
              message={kq.trangThai === 'active' ? 'Đã xác minh và hiển thị món ăn' : 'Chưa đủ bằng chứng để hiển thị món ăn'}
              description={kq.loi.length ? `Không thể hoàn tất kiểm tra qua ${kq.loi.join(', ')}. Vui lòng thử lại sau.` : undefined}
            />
            {kq.trangThai === 'active' && (kq.hinhAnh ? (
              <Space>
                <Avatar shape="square" size={64} src={kq.hinhAnh} alt={kq.tenMon} />
                Đã có ảnh bìa cho {kq.tenMon}
              </Space>
            ) : (
              <Alert type="warning" showIcon message="Chưa tìm được ảnh phù hợp. Hệ thống sẽ tự tìm lại khi thu thập địa điểm." />
            ))}
            <div>
              <div>Wikipedia · {kq.wikipedia
                ? <Typography.Link target="_blank" rel="noreferrer" href={kq.wikipedia}>Xem bài viết</Typography.Link>
                : kq.loi.includes('Wikipedia') ? 'Lỗi truy vấn' : 'Không có bài phù hợp'}</div>
              <div>Quán liên quan · {kq.soQuanLienQuan ?? 0} quán từ Google Maps và dữ liệu đã lưu</div>
              <div>Đã xác nhận bán món · {kq.bangChungQuan?.length ?? 0}/{kq.soQuanLienQuan ?? 0} quán</div>
              <div>Google Search · {kq.loi.includes('Google Search') ? 'Lỗi truy vấn' : `${kq.soNguonDocLap}/2 nguồn độc lập cần thiết`}</div>
            </div>
            {!!kq.bangChungQuan?.length && (
              <List
                size="small"
                header="Bằng chứng quán bán món"
                dataSource={kq.bangChungQuan}
                renderItem={(bc) => (
                  <List.Item>
                    <div>
                      <Typography.Link target="_blank" rel="noopener noreferrer" href={bc.url}>
                        {bc.tenDiaDiem} · Xem nguồn
                      </Typography.Link>
                      <div><Typography.Text type="secondary">{bc.trichDan}</Typography.Text></div>
                    </div>
                  </List.Item>
                )}
              />
            )}
            {!!kq.nguonWeb.length && (
              <List
                size="small"
                header="Kết quả Google Search liên quan"
                dataSource={kq.nguonWeb}
                renderItem={(nguon) => (
                  <List.Item>
                    <div>
                      {nguon.phuHop && <Tag color="green">Phù hợp</Tag>}
                      <Typography.Link href={nguon.url} target="_blank" rel="noreferrer">{nguon.tieuDe}</Typography.Link>
                      <div><Typography.Text type="secondary">{nguon.trichDan}</Typography.Text></div>
                    </div>
                  </List.Item>
                )}
              />
            )}
          </Space>
        )}
      </Modal>
    </>
  )
}

export default function DuLieuPage() {
  return (
    <Card title="Dữ liệu ẩm thực">
      <Tabs
        items={[
          { key: 'mon-an', label: 'Món ăn', children: <DanhSachDuLieu loai="mon-an" /> },
          { key: 'dia-diem', label: 'Địa điểm', children: <DanhSachDuLieu loai="dia-diem" /> },
        ]}
      />
    </Card>
  )
}
