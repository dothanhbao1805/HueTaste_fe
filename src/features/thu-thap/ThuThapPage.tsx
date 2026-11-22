import { Alert, App, Button, Card, Descriptions, Form, InputNumber, Radio, Space, Spin, Table, Typography } from 'antd'
import { ReloadOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { getErrorCode, getErrorMessage } from '../../utils/error'
import { useBatDauThuThap, useMonKhongLuu, useTrangThaiThuThap } from './api'
import {
  LOAI_THU_THAP,
  NHAN_KET_QUA,
  type LanThuThapOut,
  type LoaiThuThap,
  type MonScanKhongLuuOut,
  type YeuCauThuThap,
} from './types'

const fmt = (v: string) => dayjs(v).format('DD/MM/YYYY HH:mm')

export default function ThuThapPage() {
  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <ThuThapCard />
      <MonKhongLuuCard />
    </Space>
  )
}

function ThuThapCard() {
  const { message, modal } = App.useApp()
  const [form] = Form.useForm<YeuCauThuThap>()
  const loai = Form.useWatch('loai', form)
  const trangThai = useTrangThaiThuThap()
  const batDau = useBatDauThuThap()
  const dangChay = !!trangThai.data?.dangChay

  const onFinish = (v: YeuCauThuThap) => {
    const body: YeuCauThuThap = { loai: v.loai, soMon: v.loai === 'dia_diem' ? undefined : v.soMon ?? undefined }
    modal.confirm({
      title: 'Bắt đầu thu thập dữ liệu?',
      content: (
        <ul style={{ paddingLeft: 20, margin: 0 }}>
          <li>Gọi LLM (Gemini/Groq) và Serper, tốn quota dịch vụ ngoài.</li>
          <li>Chạy nền, có thể mất nhiều phút.</li>
          <li>Món/quán mới được ghi thẳng vào cơ sở dữ liệu.</li>
        </ul>
      ),
      okText: 'Bắt đầu',
      cancelText: 'Hủy',
      onOk: () =>
        batDau
          .mutateAsync(body)
          .then(() => message.success('Đã bắt đầu thu thập dữ liệu'))
          .catch((e) =>
            getErrorCode(e) === 'THU_THAP_DANG_CHAY'
              ? message.warning(getErrorMessage(e))
              : message.error(getErrorMessage(e)),
          ),
    })
  }

  return (
    <Card
      title="Thu thập dữ liệu"
      extra={
        <Button icon={<ReloadOutlined />} loading={trangThai.isFetching} onClick={() => trangThai.refetch()}>
          Làm mới
        </Button>
      }
    >
      <Form<YeuCauThuThap>
        form={form}
        layout="vertical"
        initialValues={{ loai: 'mon_an' satisfies LoaiThuThap }}
        onFinish={onFinish}
        disabled={dangChay}
      >
        <Form.Item name="loai" label="Loại dữ liệu">
          <Radio.Group>
            <Space direction="vertical">
              {LOAI_THU_THAP.map((o) => (
                <Radio key={o.value} value={o.value}>
                  {o.label} <Typography.Text type="secondary">– {o.moTa}</Typography.Text>
                </Radio>
              ))}
            </Space>
          </Radio.Group>
        </Form.Item>
        {loai !== 'dia_diem' && (
          <Form.Item name="soMon" label="Số món tối đa" extra="Để trống dùng mặc định của backend (120).">
            <InputNumber min={1} max={300} precision={0} placeholder="Mặc định 120" style={{ width: 200 }} />
          </Form.Item>
        )}
        <Button type="primary" htmlType="submit" loading={batDau.isPending}>
          Bắt đầu thu thập
        </Button>
      </Form>

      <Typography.Title level={5} style={{ marginTop: 24 }}>
        Trạng thái
      </Typography.Title>
      {trangThai.error ? (
        <Alert type="error" showIcon message={getErrorMessage(trangThai.error)} />
      ) : trangThai.isPending ? (
        <Spin />
      ) : (
        <TrangThai dangChay={dangChay} lanCuoi={trangThai.data?.lanCuoi ?? null} />
      )}
    </Card>
  )
}

function TrangThai({ dangChay, lanCuoi }: { dangChay: boolean; lanCuoi: LanThuThapOut | null }) {
  if (dangChay) {
    return (
      <Alert
        type="info"
        showIcon
        icon={<Spin size="small" />}
        message="Đang thu thập dữ liệu…"
        description={
          lanCuoi && !lanCuoi.ketThuc
            ? `Bắt đầu lúc ${fmt(lanCuoi.batDau)}. Trang tự cập nhật mỗi 5 giây.`
            : 'Một tiến trình khác (worker hoặc dòng lệnh) đang chạy. Trang tự cập nhật mỗi 5 giây.'
        }
      />
    )
  }
  if (!lanCuoi) {
    return <Typography.Text type="secondary">Chưa có lần thu thập nào kể từ khi backend khởi động.</Typography.Text>
  }
  const kq = lanCuoi.ketQua
  return (
    <Space direction="vertical" style={{ width: '100%' }}>
      {kq?.loi && <Alert type="error" showIcon message="Thu thập dừng giữa chừng" description={kq.loi} />}
      <Descriptions
        bordered
        size="small"
        column={{ xs: 1, sm: 2 }}
        items={[
          { label: 'Loại', children: LOAI_THU_THAP.find((o) => o.value === lanCuoi.loai)?.label },
          { label: 'Số món tối đa', children: lanCuoi.soMon ?? '—' },
          { label: 'Bắt đầu', children: fmt(lanCuoi.batDau) },
          { label: 'Kết thúc', children: lanCuoi.ketThuc ? fmt(lanCuoi.ketThuc) : '—' },
        ]}
      />
      <BangKetQua title="Món ăn" so={kq?.monAn} />
      <BangKetQua title="Địa điểm" so={kq?.diaDiem} />
    </Space>
  )
}

function BangKetQua({ title, so }: { title: string; so?: Record<string, number> }) {
  if (!so) return null
  return (
    <Descriptions
      title={title}
      bordered
      size="small"
      column={{ xs: 1, sm: 2, lg: 4 }}
      items={Object.entries(so).map(([k, v]) => ({ key: k, label: NHAN_KET_QUA[k] ?? k, children: v }))}
    />
  )
}

function MonKhongLuuCard() {
  const { data, isFetching, error } = useMonKhongLuu()
  return (
    <Card title="Món scan không lưu">
      <Typography.Paragraph type="secondary">
        Món người dùng chụp/tải ảnh nhưng không phải đặc trưng Huế nên không lưu vào danh sách món. Dùng để tham
        khảo khi mở rộng dữ liệu.
      </Typography.Paragraph>
      {error && <Alert type="error" showIcon message={getErrorMessage(error)} style={{ marginBottom: 16 }} />}
      <Table<MonScanKhongLuuOut>
        rowKey="tenMon"
        loading={isFetching}
        dataSource={data}
        scroll={{ x: 600 }}
        pagination={{ pageSize: 10, hideOnSinglePage: true }}
        columns={[
          { title: 'Tên món', dataIndex: 'tenMon' },
          { title: 'Số lượt scan', dataIndex: 'soLanScan', width: 130, align: 'right' },
          { title: 'Số người scan', dataIndex: 'soNguoiScan', width: 130, align: 'right' },
          { title: 'Lần cuối', dataIndex: 'lanCuoi', width: 160, render: fmt },
        ]}
      />
    </Card>
  )
}
