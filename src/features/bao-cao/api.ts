import { useCallback } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../api/client'
import type { Page } from '../../api/types'
import type { BaoCaoOut, BaoCaoParams, QuanCanXemXet, XuLyBaoCao, ChiTietQuan, LocQuan } from './types'

const KEY = ['bao-cao']
const KEY_SO_CHO_XU_LY = [...KEY, 'cho-xu-ly']
const KEY_THONG_KE = ['thong-ke']

export function useSoBaoCaoChoXuLy() {
  return useQuery({
    queryKey: KEY_SO_CHO_XU_LY,
    queryFn: ({ signal }) =>
      api.get<{ soChoXuLy: number }>('/admin/bao-cao/cho-xu-ly', { signal }).then((r) => r.data.soChoXuLy),
  })
}

export function useThongKeBaoCao() {
  return useQuery({
    queryKey: [...KEY, 'thong-ke'],
    queryFn: ({ signal }) => api.get<{ soChoXuLy: number; soQuanUuTien: number; soQuanBaoCaoNhieu: number; soDaXuLy: number }>(
      '/admin/bao-cao/thong-ke', { signal },
    ).then((r) => r.data),
  })
}

export function useThongKeQuan(id: string) {
  return useQuery({
    queryKey: [...KEY, 'quan', id],
    queryFn: ({ signal }) => api.get<ChiTietQuan>(`/admin/bao-cao/quan/${encodeURIComponent(id)}/thong-ke`, { signal }).then((r) => r.data),
  })
}

export function useQuanCanXemXet(params: BaoCaoParams, enabled: boolean, loc?: LocQuan) {
  const path = loc ? 'theo-quan' : 'can-xem-xet'
  return useQuery({
    queryKey: [...KEY, path, params, loc],
    queryFn: ({ signal }) => api.get<Page<QuanCanXemXet>>(`/admin/bao-cao/${path}`, { params: { ...params, ...loc }, signal }).then((r) => r.data),
    enabled,
  })
}

export function useBaoCaoList(params: BaoCaoParams, enabled = true) {
  return useQuery<Page<BaoCaoOut>>({
    queryKey: [...KEY, 'danh-sach', params],
    queryFn: ({ signal }) => api.get<Page<BaoCaoOut>>('/admin/bao-cao', { params, signal }).then((r) => r.data),
    enabled,
  })
}

export function useChiTietBaoCao(id: string | null) {
  return useQuery({
    queryKey: [...KEY, 'chi-tiet', id],
    queryFn: ({ signal }) =>
      api.get<BaoCaoOut>(`/admin/bao-cao/${encodeURIComponent(id ?? '')}`, { signal }).then((r) => r.data),
    enabled: Boolean(id),
  })
}

export function useDongBoBaoCao() {
  const qc = useQueryClient()
  return useCallback(async () => {
    const queries = [{ queryKey: KEY }, { queryKey: KEY_THONG_KE }]
    // Hủy cả lần tải đầu nếu nó bắt đầu trước khi báo cáo được lưu.
    await Promise.all(queries.map((query) => qc.cancelQueries(query)))
    await Promise.all(queries.map((query) => qc.invalidateQueries(query)))
  }, [qc])
}

type QuyetDinh = { id: string } & (
  | { action: 'bo-qua'; body: Pick<XuLyBaoCao, 'ketQuaXuLy'> }
  | { action: 'xu-ly'; body: XuLyBaoCao }
)

export function useXuLyBaoCao() {
  const dongBo = useDongBoBaoCao()
  return useMutation({
    mutationFn: ({ id, action, body }: QuyetDinh) =>
      api.post<BaoCaoOut>(`/admin/bao-cao/${id}/${action}`, body).then((r) => r.data),
    // invalidate cả khi lỗi: BAO_CAO_DA_XU_LY nghĩa là danh sách đang cũ
    onSettled: () => dongBo(),
  })
}
