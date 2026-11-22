import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../api/client'
import type { NguoiDungOut, Page, TrangThaiNguoiDung } from '../../api/types'
import type { NguoiDungParams } from './types'

const KEY = 'nguoi-dung'

export function useNguoiDungList(params: NguoiDungParams) {
  return useQuery({
    queryKey: [KEY, params],
    queryFn: () => api.get<Page<NguoiDungOut>>('/admin/users', { params }).then((r) => r.data),
    placeholderData: keepPreviousData,
  })
}

export function useDoiTrangThai() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, trangThai }: { id: string; trangThai: TrangThaiNguoiDung }) =>
      api.patch<NguoiDungOut>(`/admin/users/${id}/status`, { trangThai }).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: [KEY] }),
  })
}
