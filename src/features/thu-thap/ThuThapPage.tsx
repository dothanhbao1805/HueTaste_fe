import {
  Alert,
  App,
  Button,
  Card,
  Descriptions,
  Form,
  InputNumber,
  Popconfirm,
  Radio,
  Segmented,
  Space,
  Spin,
  Table,
  Typography,
} from 'antd'
import { ReloadOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { useState } from 'react'
import { getErrorCode, getErrorMessage } from '../../utils/error'
import { useBatDauThuThap, useBoQuaMonScan, useMonKhongLuu, useThemMonScan, useTrangThaiThuThap } from './api'
import KetQuaThuThapCard from './KetQuaThuThapCard'
import { GIOI_HAN_SO_MON, taoYeuCauThuThap } from './yeuCau'
import { dangChoBatDau, THOI_GIAN_CHO_BAT_DAU_MS, type ChoBatDauThuThap } from './trangThai'
import {
  LOAI_THU_THAP,
  NHAN_KET_QUA,
  type LanThuThapOut,
  type LoaiThuThap,
  type MonScanKhongLuuOut,
  type YeuCauThuThap,
} from './types'

const fmt = (v: string) => dayjs(v).format('DD/MM/YYYY HH:mm')

// Đổi thành true để mở lại danh sách và các thao tác xử lý món quét chưa lưu.
const HIEN_MON_QUET_CHUA_LUU = false

export default function ThuThapPage() {
  const [choBatDau, setChoBatDau] = useState<ChoBatDauThuThap | null>(null)
  const trangThai = useTrangThaiThuThap(choBatDau)
  const dangCho = dangChoBatDau(choBatDau, trangThai.data)
  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <ThuThapCard
        trangThai={trangThai}
        dangCho={dangCho}
        onDaGui={(batDauTruoc) => setChoBatDau({ batDauTruoc, hetHanLuc: Date.now() + THOI_GIAN_CHO_BAT_DAU_MS })}
      />
      <KetQuaThuThapCard dangChay={!!trangThai.data?.dangChay} batDau={trangThai.data?.lanCuoi?.batDau ?? null} />
      {HIEN_MON_QUET_CHUA_LUU && <MonKhongLuuCard />}
    </Space>
  )
}

function ThuThapCard({
  trangThai,
  dangCho,
  onDaGui,
}: {
  trangThai: ReturnType<typeof useTrangThaiThuThap>
  dangCho: boolean
  onDaGui: (batDauTruoc: string | null) => void
}) {
  const { message, modal } = App.useApp()
  const [form] = Form.useForm<YeuCauThuThap>()
  const loai = Form.useWatch('loai', form) ?? 'mon_an'
  const gioiHan = GIOI_HAN_SO_MON[loai]
  const batDau = useBatDauThuThap(onDaGui)
  const dangChay = !!trangThai.data?.dangChay

  const onFinish = (v: YeuCauThuThap) => {
    const body = taoYeuCauThuThap(v)
    modal.confirm({
      title: 'Bắt đầu thu thập dữ liệu?',
      content: (
        <ul style={{ paddingLeft: 20, margin: 0 }}>
          <li>Gọi LLM (Gemini/Groq) và Serper, tốn quota dịch vụ ngoài.</li>
          <li>Mỗi lượt tối đa 5 phút, gồm cả tra dinh dưỡng.</li>
          <li>Worker sẽ bổ sung dinh dưỡng và bản dịch cho món còn thiếu.</li>
        </ul>
      ),
      okText: 'Bắt đầu',
      cancelText: 'Hủy',
      onOk: () =>
        batDau
          .mutateAsync(body)
          .then(() => message.success('Đã gửi yêu cầu thu thập dữ liệu'))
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
        onValuesChange={(changed: Partial<YeuCauThuThap>, values: YeuCauThuThap) => {
          if (changed.loai) form.setFieldValue('soMon', taoYeuCauThuThap(values).soMon)
        }}
        disabled={trangThai.isPending || dangChay || dangCho || batDau.isPending}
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
        {gioiHan !== null && (
          <Form.Item
            name="soMon"
            label="Số món tối đa"
            extra={`Để trống dùng mặc định ${gioiHan} món.`}
            rules={[{ type: 'integer', min: 1, max: gioiHan, message: `Nhập số nguyên từ 1 đến ${gioiHan}.` }]}
          >
            <InputNumber min={1} max={gioiHan} precision={0} placeholder={`Mặc định ${gioiHan}`} style={{ width: 200 }} />
          </Form.Item>
        )}
        <Typography.Paragraph type="secondary">
          Tối đa 5 phút cho cả lượt, gồm tra dinh dưỡng.
        </Typography.Paragraph>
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
      ) : dangCho ? (
        <Alert type="info" showIcon icon={<Spin size="small" />} message="Đang chờ backend bắt đầu thu thập…" />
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
        message={lanCuoi?.giaiDoan === 'dinh_duong' ? 'Đang tra dinh dưỡng…' : 'Đang thu thập dữ liệu…'}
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
      {kq?.hetGio && (
        <Alert type="warning" showIcon message="Dừng vì hết thời gian cho phép" description={moTaHetGio(lanCuoi)} />
      )}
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
      <BangKetQua title="Dinh dưỡng" so={kq?.dinhDuong} />
      {kq?.loiDinhDuong && (
        <Alert type="warning" showIcon message="Tra dinh dưỡng gặp lỗi. Worker sẽ bổ sung món còn thiếu." />
      )}
      <BangKetQua title="Bản dịch tiếng Anh" so={kq?.dichMonAn} />
      {kq?.loiDichMonAn ? (
        <Alert type="warning" showIcon message="Bước dịch gặp lỗi. Dữ liệu đã thu thập vẫn được lưu." />
      ) : (kq?.dichMonAn?.chuaDich ?? 0) > 0 ? (
        <Alert type="warning" showIcon message="Món còn thiếu bản dịch vẫn hiển thị bằng tiếng Việt." />
      ) : null}
    </Space>
  )
}

/** Tiến độ lúc hết giờ: bước dừng có daXuLy, bước quán thêm tongMon (be/claude/08-pipeline-va-goi-y.md). */
function moTaHetGio(lan: LanThuThapOut): string {
  const kq = lan.ketQua
  const phan = [
    kq?.monAn?.hetGio ? `Bước món ăn dừng ở ${kq.monAn.daXuLy}/${kq.monAn.deXuat} món.` : '',
    kq?.diaDiem?.hetGio ? `Bước tìm quán dừng ở ${kq.diaDiem.daXuLy}/${kq.diaDiem.tongMon} món.` : '',
    lan.loai === 'tat_ca' && !kq?.diaDiem ? 'Bước tìm quán chưa chạy.' : '',
    'Dữ liệu đã xử lý được giữ nguyên.',
    lan.loai !== 'dia_diem' ? 'Worker 04:00 tiếp tục bổ sung dinh dưỡng cho các món còn thiếu.' : '',
  ]
  return phan.filter(Boolean).join(' ')
}

function BangKetQua({ title, so }: { title: string; so?: Record<string, number> }) {
  if (!so) return null
  return (
    <Descriptions
      title={title}
      bordered
      size="small"
      column={{ xs: 1, sm: 2, lg: 4 }}
      items={Object.entries(so)
        .filter(([k]) => k !== 'hetGio') // đã hiện bằng cảnh báo ở trên
        .map(([k, v]) => ({ key: k, label: NHAN_KET_QUA[k] ?? k, children: v }))}
    />
  )
}

function MonKhongLuuCard() {
  const { message } = App.useApp()
  const [daBoQua, setDaBoQua] = useState(false)
  const { data, isFetching, error } = useMonKhongLuu(daBoQua)
  const boQuaMon = useBoQuaMonScan()
  const themMon = useThemMonScan()
  const onError = (e: unknown) => message.error(getErrorMessage(e))

  const datBoQua = (tenMon: string, boQua: boolean) =>
    boQuaMon.mutate({ tenMon, boQua }, { onSuccess: (r) => message.success(r.message), onError })

  // trả promise để Popconfirm giữ nút OK ở trạng thái loading; lỗi đã báo ở onError
  const them = (tenMon: string) =>
    themMon
      .mutateAsync(tenMon, {
        onSuccess: (r) =>
          message.success(
            r.daTonTai
              ? `Món "${r.tenMon}" đã có, gán thêm ${r.soLuotScanDaGan} lượt scan`
              : `Đã thêm món "${r.tenMon}", đang tìm hiểu thông tin ở nền`,
          ),
        onError,
      })
      .catch(() => {})

  return (
    <Card
      title="Món scan không lưu"
      extra={
        <Segmented
          value={daBoQua}
          onChange={setDaBoQua}
          options={[
            { label: 'Chưa xử lý', value: false },
            { label: 'Đã bỏ qua', value: true },
          ]}
        />
      }
    >
      <Typography.Paragraph type="secondary">
        Món người dùng chụp/tải ảnh nhưng không phải đặc trưng Huế nên không lưu vào danh sách món. Nếu hệ thống
        nhận định sai, hãy thêm món vào hệ thống; món không cần quan tâm thì bỏ qua.
      </Typography.Paragraph>
      {error && <Alert type="error" showIcon message={getErrorMessage(error)} style={{ marginBottom: 16 }} />}
      <Table<MonScanKhongLuuOut>
        rowKey="tenMon"
        loading={isFetching}
        dataSource={data}
        scroll={{ x: 800 }}
        pagination={{ pageSize: 10, hideOnSinglePage: true }}
        columns={[
          { title: 'Tên món', dataIndex: 'tenMon' },
          { title: 'Số lượt scan', dataIndex: 'soLanScan', width: 130, align: 'right' },
          { title: 'Số người scan', dataIndex: 'soNguoiScan', width: 130, align: 'right' },
          { title: 'Lần cuối', dataIndex: 'lanCuoi', width: 160, render: fmt },
          {
            title: 'Thao tác',
            width: 240,
            render: (_, { tenMon }) => {
              const dangDoi = boQuaMon.isPending && boQuaMon.variables?.tenMon === tenMon
              return daBoQua ? (
                <Button size="small" loading={dangDoi} onClick={() => datBoQua(tenMon, false)}>
                  Khôi phục
                </Button>
              ) : (
                <Space>
                  <Popconfirm
                    title={`Thêm "${tenMon}" vào hệ thống?`}
                    description="Tạo món chưa xác minh và tìm hiểu thông tin ở nền (tốn quota LLM/Serper)."
                    okText="Thêm"
                    cancelText="Hủy"
                    onConfirm={() => them(tenMon)}
                  >
                    <Button size="small" type="primary">
                      Thêm vào hệ thống
                    </Button>
                  </Popconfirm>
                  <Button size="small" loading={dangDoi} onClick={() => datBoQua(tenMon, true)}>
                    Bỏ qua
                  </Button>
                </Space>
              )
            },
          },
        ]}
      />
    </Card>
  )
}
