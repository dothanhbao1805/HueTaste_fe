# Web Admin – Hệ thống gợi ý món ăn theo ngữ cảnh (TP Huế)

Vite + React 18 + TypeScript + Ant Design 5 + React Router 6 + TanStack Query 5 + axios. Chỉ dành cho **Admin**.
Backend: `E:\Đồ án tốt nghiệp\Project\be` (FastAPI). App user: `E:\bravo-company-2\HueTaste` (Android Kotlin).

**Trước khi sửa code, đọc các rules trong [`claude/`](claude/README.md).**

Quy tắc cốt lõi:
- **Backend là nguồn sự thật cho API.** Trước khi viết type/gọi API, tra `be/claude/05-api-guidelines.md` và `be/app/schemas/*.py`. Không bịa endpoint; thiếu API thì báo user, không tự giả lập.
- Admin **không** CRUD món ăn/địa điểm (do pipeline backend tạo). Admin chỉ: người dùng, danh mục, thống kê, báo cáo, thu thập dữ liệu.
- Field/query giữ đúng **camelCase tiếng Việt** như backend (`hoTen`, `trangThai`, `idDanhMucMonAn`). Thư mục feature kebab-case, file component PascalCase.
- Mọi request đi qua `api` trong `src/api/client.ts` (tự gắn token, tự refresh). Không tạo axios instance khác, không gọi `fetch`.
- Dữ liệu server dùng React Query (`useQuery`/`useMutation` trong `features/<x>/api.ts`), không copy vào `useState`. Sau mutate thì `invalidateQueries`.
- Dùng component antd trước khi tự viết. Thông báo bằng `App.useApp().message`; lỗi hiển thị qua `getErrorMessage` (`src/utils/error.ts`).
- Thao tác khóa/xóa/xử lý báo cáo phải có xác nhận (`Popconfirm`/`Modal.confirm`).
- Thêm trang: route trong `src/router.tsx` + mục `MENU` trong `src/layouts/AdminLayout.tsx` (xem `claude/05-how-to-add-feature.md`).
- Xong việc: `npm run build` (có type-check) và `npm test` phải pass. Thêm/đổi module ⇒ cập nhật `claude/*.md` (nhất là bảng trạng thái ở `01-project-overview.md`).
- Trang đã làm: Đăng nhập, Người dùng (`features/nguoi-dung` – mẫu trang danh sách có lọc + phân trang server), Danh mục (`features/danh-muc` – mẫu CRUD bằng Modal + Popconfirm), Báo cáo (`features/bao-cao` – Tabs + Drawer xử lý, logic dựng body tách ra `xuLy.ts` có test), Thống kê (`features/thong-ke` – `@ant-design/charts`, route lazy-load), Thu thập dữ liệu (`features/thu-thap` – poll `GET /admin/thu-thap/trang-thai` khi đang chạy, cảnh báo hết giờ, bảng món/quán của lần chạy + Drawer chi tiết chỉ xem). Đã đủ mọi trang Admin.
- Màn Dữ liệu ẩm thực (`features/du-lieu`, route `/du-lieu`) lấy danh sách món/quán theo mọi trạng thái từ `/admin/mon-an` và `/admin/dia-diem`. Admin chỉ xem, dùng lại drawer chi tiết từ `/admin/thu-thap/mon-an|dia-diem/{id}`.
- Thử thu thập trên DB thật: chỉ chạy `mon_an` với `soMon` nhỏ (gọi LLM/Serper tốn quota và ghi món mới vào DB).
- "Thêm vào hệ thống" ở thẻ món scan ghi món mới vào DB thật và tốn quota LLM/Serper: không bấm xác nhận khi chỉ thử UI.
- `@ant-design/charts`: không truyền prop `loading` (attachShadow 2 lần dưới StrictMode → văng lỗi); để `animate={false}` khi dữ liệu đổi theo bộ lọc. Trang dùng chart phải lazy-load trong `router.tsx` (thư viện ~1.5MB).
- Khi thử xử lý báo cáo trên DB thật: chỉ dùng báo cáo test và chọn `KHONG_VI_PHAM`, không ẩn quán — `VI_PHAM` gỡ món khỏi quán thật và không hoàn tác được.
- PATCH backend coi field `null` là "không đổi": muốn xóa trắng một field text thì gửi `''` (xem `DanhMucFormModal.tsx`).
- Lưu ý backend: `NguoiDungOut.email` là `EmailStr`, một bản ghi email domain đặc biệt (vd `.local`) làm `GET /admin/users` lỗi 500 (trình duyệt báo lỗi CORS/`ERR_FAILED`). Tạo tài khoản test bằng domain thật (vd `@huetaste.vn`).
