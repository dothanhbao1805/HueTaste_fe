import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../api/client'
import type { Message } from '../../api/types'
import { dangChoBatDau, type ChoBatDauThuThap } from './trangThai'
import type {
  BoQuaMonScan,
  DiaDiemAdminChiTietOut,
  KetQuaThuThapOut,
  MonAnAdminChiTietOut,
  MonScanDaThemOut,
  MonScanKhongLuuOut,
  TrangThaiThuThapOut,
  YeuCauThuThap,
} from './types'

const KEY_TRANG_THAI = ['thu-thap', 'trang-thai']

export function useTrangThaiThuThap(choBatDau: ChoBatDauThuThap | null) {
  return useQuery({
    queryKey: KEY_TRANG_THAI,
    queryFn: () => api.get<TrangThaiThuThapOut>('/admin/thu-thap/trang-thai').then((r) => r.data),
    refetchInterval: ({ state: { data } }) => {
      if (data?.dangChay) return 5000
      return dangChoBatDau(choBatDau, data) ? 1000 : false
    },
  })
}

export function useBatDauThuThap(onDaGui: (batDauTruoc: string | null) => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: YeuCauThuThap) => api.post<Message>('/admin/thu-thap', body).then((r) => r.data),
    onMutate: () => qc.getQueryData<TrangThaiThuThapOut>(KEY_TRANG_THAI)?.lanCuoi?.batDau ?? null,
    onSuccess: (_data, _body, batDauTruoc) => onDaGui(batDauTruoc ?? null),
    onSettled: () => qc.invalidateQueries({ queryKey: KEY_TRANG_THAI }),
  })
}

/** Đổi key theo lần chạy và trạng thái để tải lại cả khi tác vụ kết thúc giữa hai lần poll. */
export function useKetQuaThuThap(dangChay: boolean, batDau: string | null) {
  return useQuery({
    queryKey: ['thu-thap', 'ket-qua', batDau, dangChay],
    queryFn: () => api.get<KetQuaThuThapOut>('/admin/thu-thap/ket-qua').then((r) => r.data),
    refetchInterval: dangChay ? 5000 : false,
    placeholderData: keepPreviousData,
  })
}

export function useChiTietMon(id: string) {
  return useQuery({
    queryKey: ['thu-thap', 'mon-an', id],
    queryFn: () => api.get<MonAnAdminChiTietOut>(`/admin/thu-thap/mon-an/${id}`).then((r) => r.data),
  })
}

export function useChiTietDiaDiem(id: string) {
  return useQuery({
    queryKey: ['thu-thap', 'dia-diem', id],
    queryFn: () => api.get<DiaDiemAdminChiTietOut>(`/admin/thu-thap/dia-diem/${id}`).then((r) => r.data),
  })
}

const KEY_MON_KHONG_LUU = ['thu-thap', 'mon-khong-luu']

export function useMonKhongLuu(daBoQua: boolean) {
  return useQuery({
    queryKey: [...KEY_MON_KHONG_LUU, daBoQua],
    queryFn: () =>
      api.get<MonScanKhongLuuOut[]>('/admin/scan/mon-khong-luu', { params: { daBoQua } }).then((r) => r.data),
  })
}

export function useBoQuaMonScan() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body: BoQuaMonScan) =>
      api.put<Message>('/admin/scan/mon-khong-luu/bo-qua', body).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY_MON_KHONG_LUU }),
  })
}

export function useThemMonScan() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (tenMon: string) =>
      api.post<MonScanDaThemOut>('/admin/scan/mon-khong-luu/them', { tenMon }).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY_MON_KHONG_LUU }),
  })
}
