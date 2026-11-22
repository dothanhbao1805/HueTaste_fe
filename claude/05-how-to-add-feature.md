# Cách thêm / làm một trang chức năng

## Checklist
1. Đọc API trong `04-api-integration.md`, đối chiếu `be/app/schemas/*.py` + `be/app/api/v1/endpoints/admin_*.py`.
2. `src/features/<ten>/types.ts`: type response/body khớp backend (comment nguồn schema).
3. `src/features/<ten>/api.ts`: hàm gọi `api` + hook `useQuery`/`useMutation`. Query key bắt đầu bằng tên feature.
4. `src/features/<ten>/<Ten>Page.tsx`: trang của feature (bố cục theo `07-ui-guidelines.md`).
5. Trang mới hoàn toàn: thêm route ở `src/router.tsx` + mục `MENU` ở `src/layouts/AdminLayout.tsx` (key = path).
6. Logic không tầm thường (chuyển đổi dữ liệu, kiểm tra điều kiện gửi form) → viết test vitest cạnh file (`*.test.ts`).
7. `npm run build` + `npm test` pass; chạy thử với backend thật (`06-running-and-testing.md`).
8. Cập nhật bảng trạng thái ở `01-project-overview.md` và `CLAUDE.md`; thêm vào `04-api-integration.md` nếu dùng endpoint mới.

## Ví dụ: Danh mục món ăn

> Đã làm thật: code đầy đủ ở `src/features/danh-muc/` (đọc file thật nếu khác với khung dưới đây).

`src/features/danh-muc/types.ts`
```ts
/** be/app/schemas/mon_an.py: DanhMucAdminOut */
export interface DanhMucAdminOut {
  idDanhMucMonAn: string
  tenDanhMuc: string
  moTa: string | null
  soMon: number
  ngayTao: string
  ngayCapNhat: string
}

/** TaoDanhMuc / CapNhatDanhMuc */
export interface DanhMucInput {
  tenDanhMuc: string
  moTa?: string | null
}
```

`src/features/danh-muc/api.ts`
```ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../../api/client'
import type { DanhMucAdminOut, DanhMucInput } from './types'

const KEY = ['danh-muc']

export function useDanhMucList() {
  return useQuery({
    queryKey: KEY,
    queryFn: () => api.get<DanhMucAdminOut[]>('/admin/danh-muc').then((r) => r.data),
  })
}

export function useLuuDanhMuc() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, body }: { id?: string; body: DanhMucInput }) =>
      id ? api.patch(`/admin/danh-muc/${id}`, body) : api.post('/admin/danh-muc', body),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  })
}

export function useXoaDanhMuc() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => api.delete(`/admin/danh-muc/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  })
}
```

`src/features/danh-muc/DanhMucPage.tsx` (khung)
```tsx
export default function DanhMucPage() {
  const { message } = App.useApp()
  const { data, isLoading, error } = useDanhMucList()
  const xoa = useXoaDanhMuc()
  const [editing, setEditing] = useState<DanhMucAdminOut | null | undefined>() // undefined = đóng modal, null = tạo mới

  if (error) return <Result status="error" title={getErrorMessage(error)} />

  return (
    <Card title="Danh mục món ăn" extra={<Button type="primary" onClick={() => setEditing(null)}>Thêm</Button>}>
      <Table rowKey="idDanhMucMonAn" loading={isLoading} dataSource={data} pagination={false}
        columns={[
          { title: 'Tên danh mục', dataIndex: 'tenDanhMuc' },
          { title: 'Mô tả', dataIndex: 'moTa' },
          { title: 'Số món', dataIndex: 'soMon', width: 100 },
          { title: '', width: 160, render: (_, r) => (
            <Space>
              <Button onClick={() => setEditing(r)}>Sửa</Button>
              <Popconfirm title="Xóa danh mục?" disabled={r.soMon > 0}
                onConfirm={() => xoa.mutate(r.idDanhMucMonAn, {
                  onSuccess: () => message.success('Đã xóa'),
                  onError: (e) => message.error(getErrorMessage(e)),
                })}>
                <Button danger disabled={r.soMon > 0}>Xóa</Button>
              </Popconfirm>
            </Space>
          ) },
        ]}
      />
      {editing !== undefined && <DanhMucFormModal danhMuc={editing} onClose={() => setEditing(undefined)} />}
    </Card>
  )
}
```
`DanhMucFormModal` dùng `Modal` + `Form` (`rules`: `tenDanhMuc` required, max 150; `moTa` max 2000), gọi `useLuuDanhMuc`; lỗi `DANH_MUC_EXISTS` → `form.setFields([{ name: 'tenDanhMuc', errors: [getErrorMessage(e)] }])`.

## Gợi ý cho từng trang còn lại
- **Người dùng:** bộ lọc `Input.Search` (q) + `Select` vaiTro/trangThai; Table phân trang server; cột trạng thái là `Tag`; nút Khóa/Mở có `Popconfirm`, ẩn với chính admin.
- **Thống kê:** `Segmented`/`Select` soNgay (7/30/90); hàng `Statistic` cho `tongQuan`; biểu đồ đường `goiYTheoNgay`; bảng/list `topMonGoiY` có ảnh.
- **Báo cáo:** `Tabs` CHO_XU_LY / DA_XU_LY; Table phân trang; mở `Drawer` chi tiết: thông tin quán + người báo cáo + mỗi món một `Radio.Group` VI_PHAM/KHONG_VI_PHAM, `Checkbox` anQuan, `Input.TextArea` ketQuaXuLy; nút Gửi chỉ bật khi đã chọn đủ mọi món.
- **Thu thập dữ liệu:** đã làm – xem `src/features/thu-thap/` (poll trạng thái bằng `refetchInterval` chỉ khi `dangChay`).
