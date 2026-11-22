# Quy ước code

## Đặt tên
- Thư mục feature: kebab-case tiếng Việt không dấu, khớp route (`nguoi-dung`, `danh-muc`, `bao-cao`, `thong-ke`, `thu-thap`).
- Component/trang: PascalCase, đuôi `Page` cho trang (`DanhMucPage.tsx`), `Modal` cho modal (`DanhMucFormModal.tsx`).
- Hook: `useXxx` (`useDanhMucList`, `useTaoDanhMuc`).
- Type/field API: **giữ nguyên tên backend** (`DanhMucAdminOut`, `tenDanhMuc`, `idDanhMucMonAn`). Không đổi sang tiếng Anh, không đổi camelCase → snake_case.

## TypeScript
- `strict` bật; không dùng `any` (dùng `unknown` rồi thu hẹp).
- Type response viết tay theo `be/app/schemas/*.py`, ghi comment nguồn (vd `/** be/app/schemas/mon_an.py: DanhMucAdminOut */`).
- UUID và datetime từ backend là `string`.
- Enum backend viết thành union string literal (`type TrangThaiBaoCao = 'CHO_XU_LY' | 'DA_XU_LY'`).

## Xử lý lỗi
- Backend trả `{code, message}` (message tiếng Việt, hiển thị được ngay). Dùng `getErrorMessage(err)` cho `message.error`.
- Cần xử lý riêng theo mã → `getErrorCode(err)` (vd `DANH_MUC_IN_USE` → báo "Danh mục còn món, không xóa được").
- Lỗi query trên trang: dùng `Result`/`Alert` của antd với `getErrorMessage(error)`; không để trang trắng.
- Không `console.log` để lại trong code.

## Form & validate
- Dùng `Form` của antd; `rules` khớp ràng buộc backend (vd `tenDanhMuc` bắt buộc, 1–150 ký tự; `moTa` ≤ 2000; mật khẩu ≥ 8).
- Lỗi 422 `VALIDATION_ERROR` có `errors[{field, message}]` — `getErrorMessage` đã ghép sẵn; có thể map vào `form.setFields` nếu cần.
- PATCH chỉ gửi field thay đổi/được phép (backend dùng field `None` = không đổi).

## An toàn thao tác
- Khóa/mở người dùng, xóa danh mục, xử lý báo cáo, kích hoạt thu thập: luôn có `Popconfirm` hoặc `Modal.confirm`.
- Không cho admin tự khóa chính mình ở UI (ẩn nút khi `idNguoiDung === user.idNguoiDung`).
- Không lưu dữ liệu nhạy cảm nào ngoài 3 key trong `tokenStorage`.

## Khác
- Không thêm thư viện khi antd/React Query/axios đã làm được. Thêm thư viện mới ⇒ ghi lý do vào `02-architecture.md`.
- Comment chỉ để giải thích *vì sao*, viết tiếng Việt.
