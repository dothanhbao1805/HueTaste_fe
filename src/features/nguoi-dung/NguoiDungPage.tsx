import { useState } from 'react'
import { Alert, App, Avatar, Button, Card, Input, Popconfirm, Select, Space, Table, Tag, Typography } from 'antd'
import { UserOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import type { NguoiDungOut, TrangThaiNguoiDung, VaiTro } from '../../api/types'
import { useAuth } from '../../auth/AuthContext'
import { getErrorMessage } from '../../utils/error'
import { useDoiTrangThai, useNguoiDungList } from './api'
import { TRANG_THAI_TAG, VAI_TRO_TAG, type NguoiDungParams } from './types'

const toOptions = <T extends string>(m: Record<T, { label: string }>) =>
  (Object.keys(m) as T[]).map((value) => ({ value, label: m[value].label }))

export default function NguoiDungPage() {
  const { user } = useAuth()
  const { message } = App.useApp()
  const [params, setParams] = useState<NguoiDungParams>({ page: 1, size: 20 })
  const { data, isFetching, error } = useNguoiDungList(params)
  const doiTrangThai = useDoiTrangThai()

  // đổi bộ lọc thì quay về trang 1
  const loc = (patch: Partial<NguoiDungParams>) => setParams((p) => ({ ...p, ...patch, page: 1 }))

  const doi = (r: NguoiDungOut) => {
    const trangThai: TrangThaiNguoiDung = r.trangThai === 'active' ? 'blocked' : 'active'
    doiTrangThai.mutate(
      { id: r.idNguoiDung, trangThai },
      {
        onSuccess: () => message.success(trangThai === 'blocked' ? 'Đã khóa tài khoản' : 'Đã mở khóa tài khoản'),
        onError: (e) => message.error(getErrorMessage(e)),
      },
    )
  }

  return (
    <Card title="Quản lý người dùng">
      <Space wrap style={{ marginBottom: 16 }}>
        <Input.Search
          placeholder="Tìm theo email hoặc họ tên"
          allowClear
          style={{ width: 280, maxWidth: '100%' }}
          onSearch={(v) => loc({ q: v.trim() || undefined })}
        />
        <Select<VaiTro>
          placeholder="Vai trò"
          allowClear
          style={{ width: 150 }}
          options={toOptions(VAI_TRO_TAG)}
          onChange={(vaiTro) => loc({ vaiTro })}
        />
        <Select<TrangThaiNguoiDung>
          placeholder="Trạng thái"
          allowClear
          style={{ width: 150 }}
          options={toOptions(TRANG_THAI_TAG)}
          onChange={(trangThai) => loc({ trangThai })}
        />
      </Space>

      {error && <Alert type="error" showIcon message={getErrorMessage(error)} style={{ marginBottom: 16 }} />}

      <Table<NguoiDungOut>
        rowKey="idNguoiDung"
        loading={isFetching}
        dataSource={data?.items}
        scroll={{ x: 800 }}
        pagination={{
          current: params.page,
          pageSize: params.size,
          total: data?.total,
          showSizeChanger: true,
          showTotal: (total) => `${total} người dùng`,
          onChange: (page, size) => setParams((p) => ({ ...p, page, size })),
        }}
        columns={[
          {
            title: 'Người dùng',
            render: (_, r) => (
              <Space>
                <Avatar src={r.anhDaiDien} icon={<UserOutlined />} />
                <div>
                  <div>{r.hoTen}</div>
                  <Typography.Text type="secondary">{r.email}</Typography.Text>
                </div>
              </Space>
            ),
          },
          {
            title: 'Vai trò',
            dataIndex: 'vaiTro',
            width: 130,
            render: (v: VaiTro) => <Tag color={VAI_TRO_TAG[v].color}>{VAI_TRO_TAG[v].label}</Tag>,
          },
          {
            title: 'Trạng thái',
            dataIndex: 'trangThai',
            width: 130,
            render: (v: TrangThaiNguoiDung) => <Tag color={TRANG_THAI_TAG[v].color}>{TRANG_THAI_TAG[v].label}</Tag>,
          },
          {
            title: 'Ngày tạo',
            dataIndex: 'ngayTao',
            width: 160,
            render: (v: string) => dayjs(v).format('DD/MM/YYYY HH:mm'),
          },
          {
            title: 'Thao tác',
            width: 120,
            render: (_, r) =>
              r.idNguoiDung === user?.idNguoiDung ? null : ( // backend chặn tự đổi trạng thái (CANNOT_CHANGE_SELF)
                <Popconfirm
                  title={r.trangThai === 'active' ? `Khóa tài khoản ${r.email}?` : `Mở khóa tài khoản ${r.email}?`}
                  description={r.trangThai === 'active' ? 'Người dùng sẽ không đăng nhập được.' : undefined}
                  okText="Đồng ý"
                  cancelText="Hủy"
                  onConfirm={() => doi(r)}
                >
                  <Button
                    size="small"
                    danger={r.trangThai === 'active'}
                    loading={doiTrangThai.isPending && doiTrangThai.variables?.id === r.idNguoiDung}
                  >
                    {r.trangThai === 'active' ? 'Khóa' : 'Mở khóa'}
                  </Button>
                </Popconfirm>
              ),
          },
        ]}
      />
    </Card>
  )
}
