import { useState } from 'react'
import { EnvironmentOutlined, ShopOutlined } from '@ant-design/icons'
import { Alert, Avatar, Button, Card, Input, Select, Space, Table, Tabs, Tag } from 'antd'
import { getErrorMessage } from '../../utils/error'
import { useDanhMucList } from '../danh-muc/api'
import DiaDiemDrawer from '../thu-thap/DiaDiemDrawer'
import MonAnDrawer from '../thu-thap/MonAnDrawer'
import { TRANG_THAI_NOI_DUNG_TAG, type TrangThaiNoiDung } from '../thu-thap/types'
import { useDanhSachDuLieu } from './api'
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
        scroll={{ x: 640 }}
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
            width: 115,
            render: (_, muc) => (
              <Button size="small" onClick={() => setIdChiTiet(getId(muc))}>Xem chi tiết</Button>
            ),
          },
        ]}
      />
      {idChiTiet && <ChiTietDrawer key={idChiTiet} id={idChiTiet} onClose={() => setIdChiTiet(null)} />}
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
