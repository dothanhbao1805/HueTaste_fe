# Tích hợp API backend

> Nguồn sự thật: `E:\Đồ án tốt nghiệp\Project\be\claude\05-api-guidelines.md` và `be/app/schemas/*.py`. Bảng dưới chỉ là bản tóm tắt phần Admin dùng — nếu lệch thì **tin backend** và sửa lại file này.
> Swagger khi backend đang chạy: `http://localhost:8000/docs`.

## Quy ước chung
- Base URL: `http://localhost:8000/api/v1` (biến `VITE_API_BASE_URL`). Ảnh upload phục vụ ngoài `/api/v1` (`http://localhost:8000/uploads/...`), backend thường trả URL tuyệt đối.
- Header: `Authorization: Bearer <accessToken>` (client.ts tự gắn).
- Lỗi: `{code, message}`; 422: `{code:"VALIDATION_ERROR", message, errors:[{field, message}]}`.
- HTTP: 201 tạo, 202 đã nhận (chạy nền), 400 nghiệp vụ, 401 token, 403 quyền/bị khóa, 404, 409 trùng/xung đột.
- Phân trang: query `page` (≥1), `size` (1–100) → `Page<T> = {items, total, page, size}`.

## Endpoint Admin
| Chức năng | Method & Path | Body / Query | Response |
|---|---|---|---|
| Đăng nhập | `POST /auth/admin/login` | `{email, matKhau}` | `TokenOut` |
| Refresh | `POST /auth/refresh` | `{refreshToken}` | `TokenOut` |
| Thông tin admin | `GET /users/me` | – | `NguoiDungOut` |
| DS người dùng | `GET /admin/users` | `q` (email/họ tên), `vaiTro` (`user\|admin`), `trangThai` (`active\|blocked`), `page`, `size` | `Page<NguoiDungOut>` |
| Chi tiết người dùng | `GET /admin/users/{idNguoiDung}` | – | `NguoiDungOut` |
| Khóa/mở | `PATCH /admin/users/{idNguoiDung}/status` | `{trangThai}` | `NguoiDungOut` |
| DS danh mục | `GET /admin/danh-muc` | – (không phân trang) | `DanhMucAdminOut[]` |
| DS món ăn | `GET /admin/mon-an` | `q` (tên món), `idDanhMucMonAn`, `trangThai`, `page`, `size` | `Page<MonAnAdminOut>` |
| DS địa điểm | `GET /admin/dia-diem` | `q` (tên hoặc địa chỉ), `trangThai`, `page`, `size` | `Page<DiaDiemAdminOut>` |
| Tạo danh mục | `POST /admin/danh-muc` | `{tenDanhMuc (1–150), moTa? (≤2000)}` | 201 `DanhMucAdminOut` |
| Sửa danh mục | `PATCH /admin/danh-muc/{idDanhMucMonAn}` | `{tenDanhMuc?, moTa?}` | `DanhMucAdminOut` |
| Xóa danh mục | `DELETE /admin/danh-muc/{idDanhMucMonAn}` | – | `Message` |
| Thống kê | `GET /admin/thong-ke` | `soNgay` (1–90, mặc định 7) | `ThongKeOut` |
| DS báo cáo | `GET /admin/bao-cao` | `trangThai` (`CHO_XU_LY\|DA_XU_LY`), `page`, `size` | `Page<BaoCaoOut>` |
| Đếm báo cáo chờ | `GET /admin/bao-cao/cho-xu-ly` | – | `{soChoXuLy}` |
| Sự kiện báo cáo | `GET /admin/bao-cao/su-kien` | `sau` (ID SSE cuối nếu kết nối lại), Authorization Bearer | SSE `dong_bo`, `bao_cao_moi`, `bao_cao_da_xu_ly` |
| Chi tiết báo cáo | `GET /admin/bao-cao/{idBaoCao}` | – | `BaoCaoOut` |
| Xử lý báo cáo | `POST /admin/bao-cao/{idBaoCao}/xu-ly` | `{chiTiet:[{idChiTietBaoCao, ketQua: VI_PHAM\|KHONG_VI_PHAM}], anQuan, ketQuaXuLy?}` | `BaoCaoOut` |
| Thu thập dữ liệu | POST /admin/thu-thap | soMon: 1–5 với tat_ca, 1–10 với mon_an; bỏ trống dùng mức tối đa | 202; đang chạy → 409 THU_THAP_DANG_CHAY. Lượt admin tối đa 5 phút, gồm tra dinh dưỡng. |
| Trạng thái thu thập | GET /admin/thu-thap/trang-thai | – | dangChay, lanCuoi; giaiDoan có thu_thap và dinh_duong. ketQua báo monAn, diaDiem, dinhDuong, hetGio và lỗi nếu có. |
| Kết quả thu thập | `GET /admin/thu-thap/ket-qua` | – | `{monAn: [{idMonAn, tenMon, hinhAnh, tenDanhMuc, trangThai, moi}], diaDiem: [{idDiaDiem, tenDiaDiem, diaChi, anhUrl, trangThai, moi}]}` – món/quán lần chạy gần nhất đã tạo mới/cập nhật |
| Chi tiết món/quán (admin) | `GET /admin/thu-thap/mon-an/{id}`, `/dia-diem/{id}` | – | như chi tiết công khai + `trangThai`; xem được món/quán `unverified`/`hidden` |
| Món scan không lưu | `GET /admin/scan/mon-khong-luu` | `daBoQua` (true: xem món đã bỏ qua) | `[{tenMon, soLanScan, soNguoiScan, lanCuoi}]` |
| Bỏ qua/khôi phục món scan | `PUT /admin/scan/mon-khong-luu/bo-qua` | `{tenMon, boQua}` | `Message`; không có trong danh sách → 404 `MON_SCAN_NOT_FOUND` |
| Thêm món scan vào hệ thống | `POST /admin/scan/mon-khong-luu/them` | `{tenMon}` | 201 `{idMonAn, tenMon, trangThai, daTonTai, soLuotScanDaGan}` – tạo món `unverified`, tìm hiểu nền; món đã có → `daTonTai=true`, không đổi trạng thái |

Kết nối SSE trong `AdminLayout` dùng Axios fetch adapter để gửi Bearer token và giữ cùng cơ chế refresh. Sự kiện chỉ mang `idBaoCao`. React Query tải lại bộ đếm, danh sách, chi tiết đang mở và thống kê. Toast mở `/bao-cao?idBaoCao=...`. Khi triển khai, áp dụng migration backend `0015` trước và cho phép proxy chuyển tiếp SSE không đệm.

## Schema chính (tóm tắt)
- `MonAnAdminOut`: `idMonAn, tenMon, hinhAnh?, tenDanhMuc?, trangThai`. `DiaDiemAdminOut`: `idDiaDiem, tenDiaDiem, diaChi?, anhUrl?, trangThai`. Bỏ qua bộ lọc trạng thái để xem cả `active`, `unverified` và `hidden`.
- `NguoiDungOut`: `idNguoiDung, email, hoTen, anhDaiDien?, vaiTro, trangThai, ngayTao, ngayCapNhat` (đã có trong `src/api/types.ts`).
- `DanhMucAdminOut`: `idDanhMucMonAn, tenDanhMuc, moTa?, soMon, ngayTao, ngayCapNhat`.
- `ThongKeOut`: `soNgay, tongQuan{nguoiDung, nguoiDungMoi, monAn, diaDiem, danhGia, baoCaoChoXuLy, luotGoiY}, goiYTheoNgay[{ngay, soLuot}], topMonGoiY[{idMonAn, tenMon, hinhAnh?, soLanGoiY}]`.
- `BaoCaoOut`: `idBaoCao, diaDiem{idDiaDiem, tenDiaDiem, trangThai}, nguoiBaoCao{idNguoiDung, hoTen, email}?, lyDo, moTa?, trangThai, ketQuaXuLy?, xuLyLuc?, ngayTao, chiTiet[{idChiTietBaoCao, monAn{idMonAn, tenMon}, ketQuaXuLy: CHO_XU_LY|VI_PHAM|KHONG_VI_PHAM}]`.

## Mã lỗi cần xử lý riêng
| Code | HTTP | Ở đâu | Gợi ý UI |
|---|---|---|---|
| `NOT_ADMIN` | 403 | đăng nhập / mọi route admin | báo lỗi, ở lại trang login |
| `ACCOUNT_BLOCKED` | 403 | mọi request | đăng xuất |
| `INVALID_TOKEN`, `UNAUTHORIZED` | 401 | mọi request | client.ts tự refresh/đăng xuất |
| `CANNOT_CHANGE_SELF` | 400 | khóa chính mình | ẩn nút với chính admin |
| `USER_NOT_FOUND` | 404 | users | – |
| `DANH_MUC_EXISTS` | 409 | tạo/sửa danh mục | lỗi ở field `tenDanhMuc` |
| `DANH_MUC_IN_USE` | 409 | xóa danh mục | báo còn món (`soMon > 0` → disable nút xóa) |
| `DANH_MUC_NOT_FOUND`, `BAO_CAO_NOT_FOUND` | 404 | – | refetch danh sách |
| `BAO_CAO_DA_XU_LY` | 409 | xử lý báo cáo | refetch, báo đã có người xử lý |
| `KET_QUA_KHONG_KHOP` | 400 | xử lý báo cáo | bắt buộc chọn kết quả cho mọi món trước khi gửi |
| `THU_THAP_DANG_CHAY` | 409 | bắt đầu thu thập | `message.warning`, khóa form khi `dangChay` |

## Phân trang ↔ antd Table
```tsx
const [params, setParams] = useState({ page: 1, size: 20 })
const { data, isLoading } = useNguoiDungList(params)

<Table
  rowKey="idNguoiDung"
  loading={isLoading}
  dataSource={data?.items}
  pagination={{
    current: params.page,
    pageSize: params.size,
    total: data?.total,
    onChange: (page, size) => setParams((p) => ({ ...p, page, size })),
  }}
/>
```
Đổi bộ lọc → reset `page: 1`. Dùng `placeholderData: keepPreviousData` trong `useQuery` để bảng không nháy khi chuyển trang.

## Không có API (đừng làm)
Thêm/sửa/xóa món ăn, địa điểm, nguyên liệu, sở thích, chế độ ăn; xóa người dùng; đổi vai trò. Cần thì đề xuất user thêm ở backend trước.
