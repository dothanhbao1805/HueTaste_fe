# Kiến trúc

## Cấu trúc thư mục
```
src/
├─ main.tsx              # Providers: ConfigProvider(theme, vi_VN) > AntApp > QueryClientProvider > AuthProvider > RouterProvider
├─ router.tsx            # Khai báo route
├─ api/
│  ├─ client.ts          # axios instance `api` (baseURL từ VITE_API_BASE_URL, Bearer token, auto refresh)
│  ├─ client.test.ts     # test logic refresh
│  └─ types.ts           # type dùng chung: Page<T>, Message, ApiError, NguoiDungOut, TokenOut
├─ auth/
│  ├─ tokenStorage.ts    # localStorage: accessToken, refreshToken, nguoiDung
│  ├─ AuthContext.tsx    # AuthProvider + useAuth(): { user, login, logout }
│  └─ RequireAuth.tsx    # chặn route khi chưa đăng nhập
├─ layouts/AdminLayout.tsx  # Sider menu + Header (tên admin, Đăng xuất) + <Outlet/>
├─ features/<ten-feature>/  # mỗi chức năng 1 thư mục (kebab-case)
│  ├─ api.ts             # hàm gọi API + hook React Query của feature
│  ├─ types.ts           # type khớp schema backend của feature
│  └─ <Ten>Page.tsx      # trang (+ component con, vd <Ten>FormModal.tsx)
├─ components/           # component dùng chung nhiều feature (NotFound…)
└─ utils/error.ts        # getErrorMessage, getErrorCode
```
Chỉ đưa vào `components/` hoặc `api/types.ts` khi **≥ 2 feature** dùng; còn lại để trong feature.

## Luồng dữ liệu
```
<Ten>Page.tsx  →  hook trong features/<x>/api.ts (useQuery/useMutation)  →  api (src/api/client.ts)  →  Backend /api/v1
```
- Page không gọi `api` trực tiếp, luôn qua hook của feature.
- Cache server state do React Query giữ; query key dạng `['<feature>', params]` (vd `['nguoi-dung', { q, page, size }]`).
- Mutation thành công → `queryClient.invalidateQueries({ queryKey: ['<feature>'] })` + `message.success`.

## Xác thực
- Đăng nhập: `POST /auth/admin/login` (user không phải admin → 403 `NOT_ADMIN`). Lưu `accessToken`, `refreshToken`, `nguoiDung` vào localStorage.
- Mở app có token → `GET /users/me` xác nhận phiên (không phải admin/bị khóa → đăng xuất).
- `client.ts`: request gắn `Authorization: Bearer <accessToken>`. Response 401 (trừ `/auth/*`) → gọi `POST /auth/refresh` **một lần dùng chung** cho mọi request đang lỗi, lưu token mới, gửi lại request. Refresh lỗi → xóa token, `onLogout()` (AuthProvider xóa cache React Query + `user = null`) → `RequireAuth` chuyển về `/login`.
- Access token 30 phút, refresh token 7 ngày (theo backend).

## Routing
- `/login` công khai; mọi route khác nằm trong `RequireAuth > AdminLayout`.
- Route ↔ menu: `path` trong `router.tsx` trùng `key` của `MENU` trong `AdminLayout.tsx`.
- `*` → `NotFound`.

## Thư viện thêm ngoài khung cơ bản
| Thư viện | Dùng ở | Lý do |
|---|---|---|
| `dayjs` | định dạng ngày | antd đã dùng sẵn, cài trực tiếp để import an toàn |
| `@ant-design/charts` | `features/thong-ke` | biểu đồ lượt gợi ý theo ngày, cùng hệ antd. Nặng ~1.5MB nên route Thống kê lazy-load (`lazy` trong `router.tsx`) |

## Biến môi trường
`.env` (copy từ `.env.example`): `VITE_API_BASE_URL=http://localhost:8000/api/v1`. Dùng qua `import.meta.env.VITE_API_BASE_URL`, chỉ đọc trong `client.ts`.
