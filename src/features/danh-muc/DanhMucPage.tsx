import { useState } from 'react'
import { Alert, App, Button, Card, Popconfirm, Space, Table, Tooltip } from 'antd'
import { DeleteOutlined, EditOutlined, PlusOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { getErrorMessage } from '../../utils/error'
import { useDanhMucList, useXoaDanhMuc } from './api'
import DanhMucFormModal from './DanhMucFormModal'
import type { DanhMucAdminOut } from './types'

export default function DanhMucPage() {
  const { message } = App.useApp()
  const { data, isFetching, error } = useDanhMucList()
  const xoa = useXoaDanhMuc()
  // undefined = modal đóng, null = tạo mới, object = sửa
  const [editing, setEditing] = useState<DanhMucAdminOut | null | undefined>()

  const onXoa = (r: DanhMucAdminOut) =>
    xoa.mutate(r.idDanhMucMonAn, {
      onSuccess: () => message.success('Đã xóa danh mục'),
      onError: (e) => message.error(getErrorMessage(e)),
    })

  return (
    <Card
      title="Danh mục món ăn"
      extra={
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setEditing(null)}>
          Thêm
        </Button>
      }
    >
      {error && <Alert type="error" showIcon message={getErrorMessage(error)} style={{ marginBottom: 16 }} />}

      <Table<DanhMucAdminOut>
        rowKey="idDanhMucMonAn"
        loading={isFetching}
        dataSource={data}
        pagination={false}
        scroll={{ x: 700 }}
        columns={[
          { title: 'Tên danh mục', dataIndex: 'tenDanhMuc', width: 220 },
          { title: 'Mô tả', dataIndex: 'moTa', ellipsis: true },
          { title: 'Số món', dataIndex: 'soMon', width: 100, align: 'right' },
          {
            title: 'Cập nhật',
            dataIndex: 'ngayCapNhat',
            width: 160,
            render: (v: string) => dayjs(v).format('DD/MM/YYYY HH:mm'),
          },
          {
            title: 'Thao tác',
            width: 110,
            render: (_, r) => (
              <Space>
                <Tooltip title="Sửa">
                  <Button size="small" icon={<EditOutlined />} onClick={() => setEditing(r)} />
                </Tooltip>
                <Popconfirm
                  title={`Xóa danh mục "${r.tenDanhMuc}"?`}
                  okText="Xóa"
                  okButtonProps={{ danger: true }}
                  cancelText="Hủy"
                  disabled={r.soMon > 0}
                  onConfirm={() => onXoa(r)}
                >
                  {/* backend chặn xóa danh mục còn món (DANH_MUC_IN_USE) */}
                  <Tooltip title={r.soMon > 0 ? 'Danh mục còn món, không xóa được' : 'Xóa'}>
                    <Button
                      size="small"
                      danger
                      icon={<DeleteOutlined />}
                      disabled={r.soMon > 0}
                      loading={xoa.isPending && xoa.variables === r.idDanhMucMonAn}
                    />
                  </Tooltip>
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />

      {editing !== undefined && <DanhMucFormModal danhMuc={editing} onClose={() => setEditing(undefined)} />}
    </Card>
  )
}
