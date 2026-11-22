import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../api/client'
import type { DanhMucAdminOut, DanhMucInput } from './types'

const KEY = ['danh-muc']

export function useDanhMucList() {
  return useQuery({
    queryKey: KEY,
    queryFn: () => api.get<DanhMucAdminOut[]>('/admin/danh-muc').then((r) => r.data),
  })
}

/** Có id thì PATCH (sửa), không có thì POST (tạo). */
export function useLuuDanhMuc() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id?: string; body: DanhMucInput }) =>
      (id
        ? api.patch<DanhMucAdminOut>(`/admin/danh-muc/${id}`, body)
        : api.post<DanhMucAdminOut>('/admin/danh-muc', body)
      ).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  })
}

export function useXoaDanhMuc() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/admin/danh-muc/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  })
}
