import { useCallback } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../api/client'
import type { Page } from '../../api/types'
import type { BaoCaoOut, BaoCaoParams, XuLyBaoCao } from './types'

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

export function useBaoCaoList(params: BaoCaoParams, enabled = true) {
  return useQuery<Page<BaoCaoOut>>({
    queryKey: [...KEY, 'danh-sach', params],
    queryFn: ({ signal }) => api.get<Page<BaoCaoOut>>('/admin/bao-cao', { params, signal }).then((r) => r.data),
    placeholderData: keepPreviousData,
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

export function useXuLyBaoCao() {
  const dongBo = useDongBoBaoCao()
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: XuLyBaoCao }) =>
      api.post<BaoCaoOut>(`/admin/bao-cao/${id}/xu-ly`, body).then((r) => r.data),
    // invalidate cả khi lỗi: BAO_CAO_DA_XU_LY nghĩa là danh sách đang cũ
    onSettled: () => dongBo(),
  })
}
