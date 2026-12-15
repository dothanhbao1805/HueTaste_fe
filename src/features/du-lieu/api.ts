import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../api/client'
import type { Page } from '../../api/types'
import type { DanhSachDuLieuParams, DiaDiemAdminOut, LoaiDuLieu, MonAnAdminOut, XacMinhMonOut } from './types'

export function useXacMinhMon() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (mon: MonAnAdminOut) =>
      api.post<XacMinhMonOut>(`/admin/mon-an/${mon.idMonAn}/xac-minh`).then((r) => r.data),
    onSettled: () => {
      for (const key of ['du-lieu', 'thu-thap', 'thong-ke']) {
        void qc.invalidateQueries({ queryKey: [key] })
      }
    },
  })
}

export function useDanhSachDuLieu(loai: LoaiDuLieu, params: DanhSachDuLieuParams) {
  return useQuery<Page<MonAnAdminOut | DiaDiemAdminOut>>({
    queryKey: ['du-lieu', loai, params],
    queryFn: ({ signal }) =>
      api.get<Page<MonAnAdminOut | DiaDiemAdminOut>>(`/admin/${loai}`, { params, signal }).then((r) => r.data),
    placeholderData: keepPreviousData,
  })
}
