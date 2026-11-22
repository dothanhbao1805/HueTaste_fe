import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../api/client'
import type { Message } from '../../api/types'
import type { MonScanKhongLuuOut, TrangThaiThuThapOut, YeuCauThuThap } from './types'

const KEY_TRANG_THAI = ['thu-thap', 'trang-thai']

export function useTrangThaiThuThap() {
  return useQuery({
    queryKey: KEY_TRANG_THAI,
    queryFn: () => api.get<TrangThaiThuThapOut>('/admin/thu-thap/trang-thai').then((r) => r.data),
    refetchInterval: (q) => (q.state.data?.dangChay ? 5000 : false), // chỉ hỏi lại khi đang chạy
  })
}

export function useBatDauThuThap() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: YeuCauThuThap) => api.post<Message>('/admin/thu-thap', body).then((r) => r.data),
    onSettled: () => qc.invalidateQueries({ queryKey: KEY_TRANG_THAI }),
    // shortcut: backend chỉ bắt đầu chạy nền SAU khi trả 202, nên hỏi lại thêm 1 lần sau 1.5s để bắt
    // trạng thái "đang chạy" (từ đó refetchInterval tự poll); nếu server chậm hơn thì cần nút làm mới
    onSuccess: () => setTimeout(() => qc.invalidateQueries({ queryKey: KEY_TRANG_THAI }), 1500),
  })
}

export function useMonKhongLuu() {
  return useQuery({
    queryKey: ['thu-thap', 'mon-khong-luu'],
    queryFn: () => api.get<MonScanKhongLuuOut[]>('/admin/scan/mon-khong-luu').then((r) => r.data),
  })
}
