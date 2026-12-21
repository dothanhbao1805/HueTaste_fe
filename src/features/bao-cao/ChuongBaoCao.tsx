import { useId, useRef, useState, type ComponentRef, type CSSProperties } from 'react'
import { ArrowRightOutlined, BellOutlined, RightOutlined } from '@ant-design/icons'
import { Badge, Button, Popover, Skeleton, Tag, theme } from 'antd'
import dayjs from 'dayjs'
import { useNavigate } from 'react-router-dom'
import { useBaoCaoList, useSoBaoCaoChoXuLy } from './api'
import { useSuKienBaoCao } from './useSuKienBaoCao'
import './thong-bao.css'

const BAO_CAO_MOI_NHAT = { trangThai: 'CHO_XU_LY', page: 1, size: 5, uuTienCanXemXet: false } as const

export default function ChuongBaoCao({ idAdmin }: { idAdmin: string | undefined }) {
  const [mo, setMo] = useState(false)
  const navigate = useNavigate()
  const { token } = theme.useToken()
  const idDanhSach = useId()
  const chuong = useRef<ComponentRef<typeof Button>>(null)
  const { data: soChoXuLy } = useSoBaoCaoChoXuLy()
  const { data, isPending, isError, refetch } = useBaoCaoList(BAO_CAO_MOI_NHAT, mo)
  const thongBao = useSuKienBaoCao(idAdmin)

  const xemBaoCao = (id?: string) => {
    setMo(false)
    navigate({ pathname: '/bao-cao', search: id ? new URLSearchParams({ idBaoCao: id }).toString() : '' })
  }

  const danhSach = (
    <section
      id={idDanhSach}
      aria-label="Báo cáo chờ xử lý"
      className="bao-cao-popover"
      style={{
        '--bao-cao-border': token.colorBorderSecondary,
        '--bao-cao-focus': token.colorPrimary,
        '--bao-cao-hover': token.colorPrimaryBg,
        '--bao-cao-muted': token.colorTextSecondary,
      } as CSSProperties}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          setMo(false)
          chuong.current?.focus()
        }
      }}
    >
      <header className="bao-cao-popover-header">
        <h2>Báo cáo chờ xử lý</h2>
        {soChoXuLy !== undefined && <span className="bao-cao-popover-total">{soChoXuLy}</span>}
      </header>
      {isPending ? (
        <div className="bao-cao-popover-state" aria-label="Đang tải báo cáo" role="status">
          <Skeleton active title={false} paragraph={{ rows: 2 }} />
        </div>
      ) : isError && !data ? (
        <div className="bao-cao-popover-state">
          <span>Chưa tải được danh sách</span>
          <Button type="link" size="small" onClick={() => void refetch()}>Thử lại</Button>
        </div>
      ) : data?.items.length ? (
        <ul className="bao-cao-popover-list">
          {data.items.map((baoCao) => (
            <li key={baoCao.idBaoCao}>
              <button className="bao-cao-popover-row" type="button" onClick={() => xemBaoCao(baoCao.idBaoCao)}>
                <span className="bao-cao-popover-copy">
                  <strong>{baoCao.diaDiem.tenDiaDiem}</strong>
                  {baoCao.canXemXet && (
                    <span><Tag color="orange">Cần xem xét · {baoCao.soNguoiBaoCao} người</Tag></span>
                  )}
                  <span className="bao-cao-reason">{baoCao.lyDo}</span>
                  <time dateTime={baoCao.ngayTao}>{dayjs(baoCao.ngayTao).format('DD/MM/YYYY HH:mm')}</time>
                </span>
                <RightOutlined className="bao-cao-popover-arrow" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="bao-cao-popover-state">Không có báo cáo chờ xử lý.</p>
      )}
      <footer className="bao-cao-popover-footer">
        <Button type="link" block icon={<ArrowRightOutlined />} iconPosition="end" onClick={() => xemBaoCao()}>
          Xem tất cả báo cáo
        </Button>
      </footer>
    </section>
  )

  return (
    <>
      {thongBao}
      <Badge count={soChoXuLy} size="small" color={token.colorPrimary} offset={[-3, 3]}>
        <Popover
          content={danhSach}
          placement="bottomRight"
          trigger="click"
          open={mo}
          onOpenChange={setMo}
          arrow={false}
          styles={{ body: { padding: 0 } }}
        >
          <Button
            ref={chuong}
            type="text"
            size="large"
            shape="circle"
            icon={<BellOutlined />}
            aria-label={soChoXuLy === undefined ? 'Thông báo báo cáo' : `${soChoXuLy} báo cáo chờ xử lý`}
            aria-expanded={mo}
            aria-controls={mo ? idDanhSach : undefined}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setMo(false)
            }}
          />
        </Popover>
      </Badge>
    </>
  )
}
