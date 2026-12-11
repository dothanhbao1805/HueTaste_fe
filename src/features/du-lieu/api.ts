import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api } from '../../api/client'
import type { Page } from '../../api/types'
import type { DanhSachDuLieuParams, DiaDiemAdminOut, LoaiDuLieu, MonAnAdminOut } from './types'

export function useDanhSachDuLieu(loai: LoaiDuLieu, params: DanhSachDuLieuParams) {
  return useQuery<Page<MonAnAdminOut | DiaDiemAdminOut>>({
    queryKey: ['du-lieu', loai, params],
    queryFn: ({ signal }) =>
      api.get<Page<MonAnAdminOut | DiaDiemAdminOut>>(`/admin/${loai}`, { params, signal }).then((r) => r.data),
    placeholderData: keepPreviousData,
  })
}
