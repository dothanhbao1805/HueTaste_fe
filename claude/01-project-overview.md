# Tổng quan dự án

**Đề tài:** Xây dựng hệ thống gợi ý món ăn dựa trên ngữ cảnh người dùng tại thành phố Huế.

**Thành phần:**
| Thành phần | Công nghệ | Vị trí |
|---|---|---|
| Backend API | FastAPI + MySQL | `E:\Đồ án tốt nghiệp\Project\be` |
| App người dùng | Android Kotlin | `E:\bravo-company-2\HueTaste` |
| **Web Admin (repo này)** | React + TS + Ant Design | `E:\Đồ án tốt nghiệp\Project\fe` |

**Tài liệu gốc:** `E:\Đồ án tốt nghiệp\Cac_chuc_nang_cua_tac_nhan.docx` (chức năng từng tác nhân + thiết kế bảng).

## Chức năng Admin (theo tài liệu) và trạng thái
| # | Chức năng | Route | Bảng DB liên quan | Trạng thái |
|---|---|---|---|---|
| 1 | Đăng nhập | `/login` | NguoiDung | ✅ Đã làm |
| 2 | Quản lý danh sách người dùng (tìm, lọc, khóa/mở) | `/nguoi-dung` | NguoiDung | ✅ Đã làm (chưa có trang chi tiết; danh sách đã đủ field) |
| 3 | Cập nhật danh mục món ăn (CRUD) | `/danh-muc` | DanhMucMonAn | ✅ Đã làm |
| 4 | Xem thống kê tổng quan | `/` | (tổng hợp) | ✅ Đã làm |
| 5 | Duyệt báo cáo từ người dùng | `/bao-cao` | BaoCao, ChiTietBaoCao, MonAn, DiaDiem | ✅ Đã làm |
| + | Tra cứu toàn bộ món ăn và địa điểm (tìm, lọc, phân trang, xem chi tiết) | `/du-lieu` | MonAn, DiaDiem, DanhMucMonAn | ✅ Đã làm |
| + | Thu thập dữ liệu (kích hoạt pipeline) + món scan không lưu (bỏ qua/khôi phục/thêm vào hệ thống) | `/thu-thap` | – | ✅ Đã làm (có API trạng thái `GET /admin/thu-thap/trang-thai` thêm ở backend) |

Cập nhật cột **Trạng thái** mỗi khi làm xong một trang.

## Nghiệp vụ cần nhớ
- Món ăn/địa điểm do pipeline backend tự thu thập (LLM + Wikipedia + Serper). **Admin không thêm/sửa/xóa món hoặc quán.**
- Duyệt báo cáo: một báo cáo là về **một quán** kèm danh sách **món** bị báo sai. Admin chấm từng món `VI_PHAM` (món bị gỡ khỏi quán) hoặc `KHONG_VI_PHAM`, phải chấm đủ mọi món; có thể tick `anQuan` để ẩn quán; ghi `ketQuaXuLy` gửi người báo cáo. Đã xử lý thì không xử lý lại (409).
- Xóa danh mục còn món → 409 `DANH_MUC_IN_USE`; trùng tên → 409 `DANH_MUC_EXISTS`.
- Khóa người dùng: `trangThai` `active` ↔ `blocked`; user bị khóa không đăng nhập được.

## Roadmap
1. ~~Quản lý người dùng~~ → 2. ~~Danh mục~~ → 3. ~~Thống kê~~ → 4. ~~Duyệt báo cáo~~ → 5. ~~Thu thập dữ liệu~~. Tất cả trang Admin đã xong.
Ngoài phạm vi hiện tại: đa ngôn ngữ, deploy.
