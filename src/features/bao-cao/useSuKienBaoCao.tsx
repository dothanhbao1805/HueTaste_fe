import { ArrowRightOutlined, FlagOutlined } from '@ant-design/icons'
import { Button, notification, theme } from 'antd'
import { isAxiosError } from 'axios'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useChiTietBaoCao, useDongBoBaoCao } from './api'
import { docSuKienBaoCao } from './suKien'

function choKetNoiLai(thoiGian: number, signal: AbortSignal) {
  return new Promise<void>((resolve) => {
    const finish = () => {
      window.clearTimeout(timeout)
      signal.removeEventListener('abort', finish)
      resolve()
    }
    const timeout = window.setTimeout(finish, thoiGian)
    signal.addEventListener('abort', finish, { once: true })
  })
}

function TomTatBaoCao({ idBaoCao }: { idBaoCao: string }) {
  const { data } = useChiTietBaoCao(idBaoCao)
  if (!data) return null

  return (
    <div className="bao-cao-toast-copy">
      <strong>{data.diaDiem.tenDiaDiem}</strong>
      <span className="bao-cao-reason">{data.lyDo}</span>
    </div>
  )
}

export function useSuKienBaoCao(idAdmin: string | undefined) {
  const [thongBao, contextHolder] = notification.useNotification({ placement: 'topRight', top: 72, stack: false })
  const { token } = theme.useToken()
  const { colorPrimary, colorPrimaryBg, colorTextSecondary } = token
  const navigate = useNavigate()
  const dongBo = useDongBoBaoCao()

  useEffect(() => {
    if (!idAdmin) return
    const controller = new AbortController()
    const { signal } = controller
    const thongBaoDangMo = new Map<string, string>()

    const langNghe = async () => {
      let moc: string | undefined
      let thoiGianCho = 1_000
      while (!signal.aborted) {
        try {
          await docSuKienBaoCao(moc, signal, (suKien) => {
            if (signal.aborted) return
            if (suKien.loai !== 'dong_bo' && moc !== undefined && BigInt(suKien.id) <= BigInt(moc)) return
            moc = suKien.id
            thoiGianCho = 1_000
            void dongBo()
            if (suKien.loai === 'dong_bo') return

            const idBaoCao = suKien.idBaoCao
            if (suKien.loai === 'bao_cao_da_xu_ly') {
              const key = thongBaoDangMo.get(idBaoCao)
              if (key) thongBao.destroy(key)
              thongBaoDangMo.delete(idBaoCao)
              return
            }

            const key = `bao-cao-moi-${suKien.id}`
            const xemBaoCao = () => {
              thongBaoDangMo.delete(idBaoCao)
              thongBao.destroy(key)
              navigate({ pathname: '/bao-cao', search: new URLSearchParams({ idBaoCao }).toString() })
            }
            if (thongBaoDangMo.size === 2) {
              const cuNhat = thongBaoDangMo.entries().next().value
              if (cuNhat) {
                thongBaoDangMo.delete(cuNhat[0])
                thongBao.destroy(cuNhat[1])
              }
            }
            thongBaoDangMo.set(idBaoCao, key)
            thongBao.open({
              key,
              className: 'bao-cao-toast',
              style: { borderInlineStart: `3px solid ${colorPrimary}`, borderRadius: 14 },
              role: 'status',
              message: (
                <div className="bao-cao-toast-header">
                  <span className="bao-cao-toast-icon" style={{ color: colorPrimary, background: colorPrimaryBg }}>
                    <FlagOutlined />
                  </span>
                  <strong>Có báo cáo mới</strong>
                </div>
              ),
              description: <div style={{ color: colorTextSecondary }}><TomTatBaoCao idBaoCao={idBaoCao} /></div>,
              duration: 8,
              onClose: () => thongBaoDangMo.delete(idBaoCao),
              actions: (
                <Button type="primary" icon={<ArrowRightOutlined />} iconPosition="end" onClick={xemBaoCao}>
                  Xem báo cáo
                </Button>
              ),
            })
          })
        } catch (error) {
          if (isAxiosError(error) && (error.response?.status === 401 || error.response?.status === 403)) return
        }
        if (signal.aborted) break
        await choKetNoiLai(thoiGianCho, signal)
        thoiGianCho = Math.min(thoiGianCho * 2, 15_000)
      }
    }

    void langNghe()
    return () => {
      controller.abort()
      for (const key of thongBaoDangMo.values()) thongBao.destroy(key)
    }
  }, [colorPrimary, colorPrimaryBg, colorTextSecondary, dongBo, idAdmin, navigate, thongBao])

  return contextHolder
}
