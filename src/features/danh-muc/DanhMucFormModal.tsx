import { App, Form, Input, Modal } from 'antd'
import { getErrorCode, getErrorMessage } from '../../utils/error'
import { useLuuDanhMuc } from './api'
import type { DanhMucAdminOut } from './types'

interface Props {
  danhMuc: DanhMucAdminOut | null // null = tạo mới
  onClose: () => void
}

interface FormValues {
  tenDanhMuc: string
  moTa?: string
}

export default function DanhMucFormModal({ danhMuc, onClose }: Props) {
  const { message } = App.useApp()
  const [form] = Form.useForm<FormValues>()
  const luu = useLuuDanhMuc()

  const onFinish = (v: FormValues) => {
    const id = danhMuc?.idDanhMucMonAn
    // PATCH: moTa null = "không đổi" ở backend, nên muốn xóa mô tả phải gửi chuỗi rỗng
    const moTa = v.moTa?.trim() || (id ? '' : null)
    luu.mutate(
      { id, body: { tenDanhMuc: v.tenDanhMuc.trim(), moTa } },
      {
        onSuccess: () => {
          message.success(id ? 'Đã cập nhật danh mục' : 'Đã thêm danh mục')
          onClose()
        },
        onError: (e) => {
          if (getErrorCode(e) === 'DANH_MUC_EXISTS') {
            form.setFields([{ name: 'tenDanhMuc', errors: [getErrorMessage(e)] }])
          } else {
            message.error(getErrorMessage(e))
          }
        },
      },
    )
  }

  return (
    <Modal
      open
      title={danhMuc ? 'Sửa danh mục' : 'Thêm danh mục'}
      okText="Lưu"
      cancelText="Hủy"
      onOk={form.submit}
      onCancel={onClose}
      confirmLoading={luu.isPending}
      destroyOnClose
    >
      <Form<FormValues>
        form={form}
        layout="vertical"
        onFinish={onFinish}
        initialValues={{ tenDanhMuc: danhMuc?.tenDanhMuc, moTa: danhMuc?.moTa ?? undefined }}
      >
        <Form.Item
          name="tenDanhMuc"
          label="Tên danh mục"
          rules={[
            { required: true, whitespace: true, message: 'Nhập tên danh mục' },
            { max: 150, message: 'Tối đa 150 ký tự' },
          ]}
        >
          <Input autoFocus />
        </Form.Item>
        <Form.Item name="moTa" label="Mô tả" rules={[{ max: 2000, message: 'Tối đa 2000 ký tự' }]}>
          <Input.TextArea rows={4} showCount maxLength={2000} />
        </Form.Item>
      </Form>
    </Modal>
  )
}
