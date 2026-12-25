import { api } from '../../api/client'

type SuKienBaoCao =
  | { id: string; loai: 'dong_bo' }
  | { id: string; loai: 'bao_cao_moi' | 'bao_cao_da_xu_ly' | 'bao_cao_bo_qua' | 'bao_cao_dat_nguong' | 'bao_cao_nhieu'; idBaoCao: string }

export async function docSuKienBaoCao(
  sau: string | undefined,
  signal: AbortSignal,
  onSuKien: (suKien: SuKienBaoCao) => void,
) {
  const { data: stream } = await api.get<ReadableStream<Uint8Array>>('/admin/bao-cao/su-kien', {
    adapter: 'fetch',
    responseType: 'stream',
    params: { sau },
    signal,
  })
  const reader = stream.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  try {
    while (!signal.aborted) {
      const timeout = setTimeout(() => void reader.cancel().catch(() => {}), 30_000)
      const { value, done } = await reader.read().finally(() => clearTimeout(timeout))
      if (done) break

      // Một frame có thể bị chia giữa nhiều lần đọc từ mạng.
      buffer += decoder.decode(value, { stream: true })
      let end = buffer.indexOf('\n\n')
      while (end !== -1) {
        const lines = buffer.slice(0, end).split('\n')
        buffer = buffer.slice(end + 2)
        end = buffer.indexOf('\n\n')
        const id = lines.find((line) => line.startsWith('id: '))?.slice(4)
        const loai = lines.find((line) => line.startsWith('event: '))?.slice(7)
        if (!id || !/^\d+$/.test(id)) continue
        if (loai === 'dong_bo') {
          onSuKien({ id, loai })
        } else if (loai === 'bao_cao_moi' || loai === 'bao_cao_da_xu_ly'
          || loai === 'bao_cao_bo_qua' || loai === 'bao_cao_dat_nguong' || loai === 'bao_cao_nhieu') {
          const data = lines.find((line) => line.startsWith('data: '))?.slice(6)
          if (!data) continue
          const { idBaoCao } = JSON.parse(data) as { idBaoCao?: unknown }
          if (typeof idBaoCao === 'string') onSuKien({ id, loai, idBaoCao })
        }
      }
    }
  } finally {
    await reader.cancel().catch(() => {})
    reader.releaseLock()
  }
}
