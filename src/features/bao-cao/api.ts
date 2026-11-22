import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../api/client'
import type { Page } from '../../api/types'
import type { BaoCaoOut, BaoCaoParams, XuLyBaoCao } from './types'

const KEY = 'bao-cao'

// danh sách đã kèm đủ chiTiet + nguoiBaoCao nên Drawer dùng luôn, không gọi GET /admin/bao-cao/{id}
export function useBaoCaoList(params: BaoCaoParams) {
  return useQuery({
    queryKey: [KEY, params],
    queryFn: () => api.get<Page<BaoCaoOut>>('/admin/bao-cao', { params }).then((r) => r.data),
    placeholderData: keepPreviousData,
  })
}

export function useXuLyBaoCao() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: XuLyBaoCao }) =>
      api.post<BaoCaoOut>(`/admin/bao-cao/${id}/xu-ly`, body).then((r) => r.data),
    // invalidate cả khi lỗi: BAO_CAO_DA_XU_LY nghĩa là danh sách đang cũ
    onSettled: () => qc.invalidateQueries({ queryKey: [KEY] }),
  })
}
