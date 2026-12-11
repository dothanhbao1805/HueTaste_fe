import { useEffect, useRef, useState } from 'react'
import { App, Button, Checkbox, Descriptions, Drawer, Input, List, Radio, Space, Tag, Typography } from 'antd'
import dayjs from 'dayjs'
import { getErrorCode, getErrorMessage } from '../../utils/error'
import { useXuLyBaoCao } from './api'
import { KET_QUA_TAG, TRANG_THAI_BAO_CAO_TAG, type BaoCaoOut, type KetQuaChon } from './types'
import { taoBodyXuLy } from './xuLy'

const fmt = (v: string | null) => (v ? dayjs(v).format('DD/MM/YYYY HH:mm') : '—')

interface Props {
  baoCao: BaoCaoOut
  onClose: () => void
}

export default function BaoCaoDrawer({ baoCao, onClose }: Props) {
  const { message, modal } = App.useApp()
  const xuLy = useXuLyBaoCao()
  const [chon, setChon] = useState<Record<string, KetQuaChon | undefined>>({})
  const [anQuan, setAnQuan] = useState(false)
  const [ghiChu, setGhiChu] = useState('')
  const xacNhan = useRef<ReturnType<typeof modal.confirm> | null>(null)

  const choXuLy = baoCao.trangThai === 'CHO_XU_LY'
  const quanDaAn = baoCao.diaDiem.trangThai === 'hidden'
  const body = taoBodyXuLy(baoCao, chon, anQuan, ghiChu)

  useEffect(() => () => {
    xacNhan.current?.destroy()
    xacNhan.current = null
  }, [choXuLy])

  const gui = () => {
    if (!body) return
    const soViPham = body.chiTiet.filter((c) => c.ketQua === 'VI_PHAM').length
    xacNhan.current = modal.confirm({
      title: 'Xác nhận xử lý báo cáo?',
      content: (
        <ul style={{ paddingLeft: 20, margin: 0 }}>
          <li>{soViPham > 0 ? `${soViPham} món vi phạm sẽ bị gỡ khỏi quán.` : 'Không gỡ món nào.'}</li>
          {anQuan && <li>Quán sẽ bị ẩn khỏi ứng dụng.</li>}
          <li>Không thể hoàn tác sau khi xử lý.</li>
        </ul>
      ),
      okText: 'Xử lý',
      cancelText: 'Hủy',
      onOk: () =>
        xuLy
          .mutateAsync({ id: baoCao.idBaoCao, body })
          .then(() => {
            message.success('Đã xử lý báo cáo')
            onClose()
          })
          .catch((e) => {
            message.error(getErrorMessage(e))
            if (getErrorCode(e) === 'BAO_CAO_DA_XU_LY') onClose()
          }),
    })
  }

  return (
    <Drawer
      open
      width="min(640px, 100vw)"
      title={`Báo cáo: ${baoCao.diaDiem.tenDiaDiem}`}
      onClose={onClose}
      extra={
        choXuLy && (
          <Button type="primary" disabled={!body} loading={xuLy.isPending} onClick={gui}>
            Xử lý
          </Button>
        )
      }
    >
      <Descriptions
        column={1}
        bordered
        size="small"
        items={[
          {
            label: 'Quán',
            children: (
              <Space wrap>
                {baoCao.diaDiem.tenDiaDiem}
                {quanDaAn && <Tag>Đã ẩn</Tag>}
              </Space>
            ),
          },
          {
            label: 'Người báo cáo',
            children: baoCao.nguoiBaoCao ? `${baoCao.nguoiBaoCao.hoTen} (${baoCao.nguoiBaoCao.email})` : '—',
          },
          { label: 'Lý do', children: baoCao.lyDo },
          { label: 'Mô tả', children: baoCao.moTa || '—' },
          { label: 'Ngày gửi', children: fmt(baoCao.ngayTao) },
          {
            label: 'Trạng thái',
            children: (
              <Tag color={TRANG_THAI_BAO_CAO_TAG[baoCao.trangThai].color}>
                {TRANG_THAI_BAO_CAO_TAG[baoCao.trangThai].label}
              </Tag>
            ),
          },
          ...(choXuLy
            ? []
            : [
                { label: 'Xử lý lúc', children: fmt(baoCao.xuLyLuc) },
                { label: 'Ghi chú xử lý', children: baoCao.ketQuaXuLy || '—' },
              ]),
        ]}
      />

      <Typography.Title level={5} style={{ marginTop: 24 }}>
        Món bị báo cáo ({baoCao.chiTiet.length})
      </Typography.Title>
      {baoCao.chiTiet.length === 0 ? (
        <Typography.Text type="secondary">Báo cáo không kèm món cụ thể.</Typography.Text>
      ) : (
        <List
          bordered
          size="small"
          dataSource={baoCao.chiTiet}
          renderItem={(ct) => (
            <List.Item
              actions={[
                choXuLy ? (
                  <Radio.Group
                    key="chon"
                    optionType="button"
                    size="small"
                    value={chon[ct.idChiTietBaoCao]}
                    onChange={(e) => setChon((c) => ({ ...c, [ct.idChiTietBaoCao]: e.target.value }))}
                    options={[
                      { label: 'Vi phạm', value: 'VI_PHAM' },
                      { label: 'Không vi phạm', value: 'KHONG_VI_PHAM' },
                    ]}
                  />
                ) : (
                  <Tag key="kq" color={KET_QUA_TAG[ct.ketQuaXuLy].color}>
                    {KET_QUA_TAG[ct.ketQuaXuLy].label}
                  </Tag>
                ),
              ]}
            >
              {ct.monAn.tenMon}
            </List.Item>
          )}
        />
      )}

      {choXuLy && (
        <Space direction="vertical" style={{ width: '100%', marginTop: 24 }}>
          <Typography.Text type="secondary">Món "Vi phạm" sẽ bị gỡ khỏi quán và pipeline không gắn lại.</Typography.Text>
          <Checkbox checked={anQuan} disabled={quanDaAn} onChange={(e) => setAnQuan(e.target.checked)}>
            Ẩn quán này khỏi ứng dụng
          </Checkbox>
          <Input.TextArea
            rows={3}
            maxLength={2000}
            showCount
            placeholder="Ghi chú gửi người báo cáo (không bắt buộc)"
            value={ghiChu}
            onChange={(e) => setGhiChu(e.target.value)}
          />
          {!body && <Typography.Text type="warning">Chọn kết quả cho tất cả các món để xử lý.</Typography.Text>}
        </Space>
      )}
    </Drawer>
  )
}
