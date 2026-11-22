# Rules cho Claude – Web Admin

Đọc theo thứ tự khi bắt đầu một phiên làm việc mới:

1. [01-project-overview.md](01-project-overview.md) – đề tài, thành phần, chức năng Admin, trạng thái từng trang, roadmap.
2. [02-architecture.md](02-architecture.md) – cấu trúc thư mục, luồng dữ liệu, auth + refresh token, routing.
3. [03-coding-conventions.md](03-coding-conventions.md) – đặt tên, TypeScript, lỗi, form/validate.
4. [04-api-integration.md](04-api-integration.md) – endpoint admin FE dùng, mã lỗi, phân trang ↔ antd Table.
5. [05-how-to-add-feature.md](05-how-to-add-feature.md) – checklist thêm trang (có ví dụ Danh mục).
6. [06-running-and-testing.md](06-running-and-testing.md) – chạy backend, tạo admin, chạy/ build/ test FE.
7. [07-ui-guidelines.md](07-ui-guidelines.md) – theme, bố cục trang, màu tag trạng thái, định dạng.

Khi user yêu cầu tính năng mới: tra tài liệu đồ án (`E:\Đồ án tốt nghiệp\Cac_chuc_nang_cua_tac_nhan.docx`) và rules backend (`E:\Đồ án tốt nghiệp\Project\be\claude\`) để lấy đúng tên field/endpoint, rồi làm theo `05-how-to-add-feature.md`. Cập nhật lại các file rules này nếu thay đổi kiến trúc hoặc thêm module.
