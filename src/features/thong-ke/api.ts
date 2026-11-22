import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api } from '../../api/client'
import type { ThongKeOut } from './types'

export function useThongKe(soNgay: number) {
  return useQuery({
    queryKey: ['thong-ke', soNgay],
    queryFn: () => api.get<ThongKeOut>('/admin/thong-ke', { params: { soNgay } }).then((r) => r.data),
    placeholderData: keepPreviousData,
  })
}
