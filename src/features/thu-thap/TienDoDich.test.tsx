import { renderToStaticMarkup } from 'react-dom/server'
import { expect, it } from 'vitest'
import TienDoDich from './TienDoDich'

it('hiển thị tiến độ lô đang dịch', () => {
  const html = renderToStaticMarkup(<TienDoDich dangDich so={{ canDich: 8, daDich: 5, chuaDich: 3 }} />)
  expect(html).toContain('Đang dịch sang tiếng Anh')
  expect(html).toContain('Chờ dịch')
})

it('phân biệt chờ worker và dịch xong', () => {
  const html = renderToStaticMarkup(<TienDoDich so={{ daDich: 4, chuaDich: 1, loiDich: 1 }} />)
  expect(html).toContain('4/5')
  expect(html).toContain('15 phút')
  expect(renderToStaticMarkup(<TienDoDich so={{ daDich: 2, chuaDich: 0 }} />)).not.toContain('15 phút')
})
