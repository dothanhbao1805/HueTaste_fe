import { expect, it, vi } from 'vitest'
import { api } from '../../api/client'
import { docSuKienBaoCao } from './suKien'

it('đọc sự kiện bị chia qua nhiều chunk và gửi lại mốc lần trước', async () => {
  const encoder = new TextEncoder()
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encoder.encode('id: 5\nevent: dong_bo\ndata: {}\n\n: heartbeat\n\nid: 6\nevent: bao_cao'))
      controller.enqueue(encoder.encode('_moi\ndata: {"idBaoCao":"123"}\n'))
      controller.enqueue(encoder.encode('\nid: 7\nevent: bao_cao_da_xu_ly\ndata: {"idBaoCao":"123"}\n\n'))
      controller.enqueue(encoder.encode('id: 8\nevent: bao_cao_dat_nguong\ndata: {"idBaoCao":"456"}\n\n'))
      controller.enqueue(encoder.encode('id: 9\nevent: bao_cao_bo_qua\ndata: {"idBaoCao":"456"}\n\n'))
      controller.enqueue(encoder.encode('id: 10\nevent: bao_cao_nhieu\ndata: {"idBaoCao":"456"}\n\n'))
      controller.close()
    },
  })
  const get = vi.spyOn(api, 'get').mockResolvedValue({ data: stream })
  const onSuKien = vi.fn()
  const { signal } = new AbortController()
  try {
    await docSuKienBaoCao('5', signal, onSuKien)
    expect(get).toHaveBeenCalledWith('/admin/bao-cao/su-kien', expect.objectContaining({
      params: { sau: '5' },
      signal,
      responseType: 'stream',
    }))
    expect(onSuKien.mock.calls).toEqual([
      [{ id: '5', loai: 'dong_bo' }],
      [{ id: '6', loai: 'bao_cao_moi', idBaoCao: '123' }],
      [{ id: '7', loai: 'bao_cao_da_xu_ly', idBaoCao: '123' }],
      [{ id: '8', loai: 'bao_cao_dat_nguong', idBaoCao: '456' }],
      [{ id: '9', loai: 'bao_cao_bo_qua', idBaoCao: '456' }],
      [{ id: '10', loai: 'bao_cao_nhieu', idBaoCao: '456' }],
    ])
  } finally {
    get.mockRestore()
  }
})
