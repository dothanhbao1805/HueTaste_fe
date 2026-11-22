# UI guidelines

## Theme
Khai báo ở `src/main.tsx` (`ConfigProvider theme`), màu lấy từ app Android HueTaste (`HueTaste/app/src/main/res/values/colors.xml`):
| Token antd | Giá trị | Ghi chú |
|---|---|---|
| `colorPrimary`, `colorLink` | `#C8452B` | đỏ gạch – màu chính |
| `colorBgLayout` | `#FCF9F8` | nền layout |
| `borderRadius` | 8 | |
| (dự phòng) secondary | `#7D5700` / container `#FDC254` | dùng cho điểm nhấn, biểu đồ series 2 |

Không hard-code màu trong component; lấy qua `theme.useToken()` hoặc thêm token vào `main.tsx`. Locale antd: `vi_VN`.

## Bố cục trang
- Mỗi trang bọc trong một `Card` có `title` = tên chức năng, nút hành động chính ở `extra`.
- Trang danh sách: hàng bộ lọc (`Space wrap` gồm `Input.Search`, `Select`) → `Table` → phân trang ở chân Table. Mẫu: `src/features/nguoi-dung/NguoiDungPage.tsx`.
- Responsive: ô có `width` cố định thêm `maxWidth: '100%'`; Table nhiều cột dùng `scroll={{ x: ... }}` để không tràn ngang trang.
- Chi tiết/sửa: `Modal` cho form ngắn (danh mục), `Drawer` (width 640) cho nội dung dài (báo cáo).
- Loading: `Table loading` / `Skeleton`; lỗi tải: `Result status="error"`; rỗng: `Empty` (Table tự có).
- Thông báo: `App.useApp().message` (thành công/thất bại), không dùng `alert`.

## Tag trạng thái
| Giá trị | Nhãn | Màu `Tag` |
|---|---|---|
| `active` (người dùng) | Hoạt động | `green` |
| `blocked` | Đã khóa | `red` |
| `admin` / `user` (vaiTro) | Quản trị / Người dùng | `gold` / `default` |
| `CHO_XU_LY` | Chờ xử lý | `orange` |
| `DA_XU_LY` | Đã xử lý | `green` |
| `VI_PHAM` | Vi phạm | `red` |
| `KHONG_VI_PHAM` | Không vi phạm | `green` |
| `hidden` (quán) | Đã ẩn | `default` |

Map nhãn/màu đặt trong `types.ts` của feature (vd `export const TRANG_THAI_TAG: Record<TrangThaiNguoiDung, {label, color}>`); dùng ≥ 2 feature thì chuyển ra `src/components/`.

## Định dạng
- Ngày giờ: `DD/MM/YYYY HH:mm`, ngày: `DD/MM/YYYY` — dùng `dayjs` (đã cài): `dayjs(v).format('DD/MM/YYYY HH:mm')`.
- Tiền: `toLocaleString('vi-VN') + ' đ'`.
- Số liệu thống kê: `Statistic` của antd.
- Văn bản giao diện: tiếng Việt có dấu.
