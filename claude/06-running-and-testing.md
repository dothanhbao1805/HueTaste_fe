# Chạy và kiểm tra

## Backend (cần chạy trước)
Thư mục `E:\Đồ án tốt nghiệp\Project\be` (chi tiết: `be/claude/07-testing-and-running.md`):
```powershell
.venv\Scripts\python -m uvicorn app.main:app --reload
```
- API: `http://localhost:8000/api/v1`, Swagger: `http://localhost:8000/docs`.
- Tạo admin đầu tiên:
```powershell
.venv\Scripts\python -m scripts.create_admin --email admin@example.com --password 12345678 --name "Admin"
```
- CORS: `CORS_ORIGINS` của backend đã có `http://localhost:5173`. Đổi port FE thì thêm origin vào `be/.env`.

## Frontend
```powershell
npm install
```
```powershell
Copy-Item .env.example .env
```
| Lệnh | Việc |
|---|---|
| `npm run dev` | dev server `http://localhost:5173` (port cố định, `strictPort`) |
| `npm run build` | type-check (`tsc --noEmit`) + build vào `dist/` |
| `npm test` | chạy vitest một lần |
| `npm run preview` | xem bản build |

## Test
- Vitest, môi trường node, file `*.test.ts` đặt cạnh code.
- Không gọi backend thật trong test: giả HTTP bằng `api.defaults.adapter` (xem `src/api/client.test.ts`); `localStorage` stub bằng `vi.stubGlobal`.
- Test cho logic (chuyển đổi dữ liệu, điều kiện bật nút, refresh token…). UI thuần antd không cần test.

## Kiểm tra thủ công trước khi báo xong
1. `npm run build` và `npm test` pass.
2. Backend chạy, đăng nhập bằng admin; thử luồng chính của trang vừa làm, cả trường hợp lỗi (409, 400…).
3. Kiểm tra trang ở độ rộng nhỏ (Sider tự thu gọn dưới breakpoint `lg`).
