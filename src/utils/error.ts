import { isAxiosError } from 'axios'
import type { ApiError } from '../api/types'

/** Lấy câu thông báo hiển thị cho admin từ lỗi backend ({code, message}). */
export function getErrorMessage(err: unknown, fallback = 'Có lỗi xảy ra, vui lòng thử lại'): string {
  if (isAxiosError<ApiError>(err)) {
    if (!err.response) return 'Không kết nối được máy chủ'
    const data = err.response.data
    if (data?.errors?.length) return data.errors.map((e) => `${e.field}: ${e.message}`).join('; ')
    if (data?.message) return data.message
  }
  return fallback
}

/** Mã lỗi backend (vd DANH_MUC_IN_USE) để xử lý riêng từng trường hợp. */
export function getErrorCode(err: unknown): string | undefined {
  return isAxiosError<ApiError>(err) ? err.response?.data?.code : undefined
}
