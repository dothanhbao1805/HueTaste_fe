import { createBrowserRouter } from 'react-router-dom'
import RequireAuth from './auth/RequireAuth'
import NotFound from './components/NotFound'
import LoginPage from './features/auth/LoginPage'
import BaoCaoPage from './features/bao-cao/BaoCaoPage'
import DanhMucPage from './features/danh-muc/DanhMucPage'
import DuLieuPage from './features/du-lieu/DuLieuPage'
import NguoiDungPage from './features/nguoi-dung/NguoiDungPage'
import ThuThapPage from './features/thu-thap/ThuThapPage'
import AdminLayout from './layouts/AdminLayout'

// Thêm trang mới: thêm route ở đây + mục MENU trong layouts/AdminLayout.tsx
export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          // tải riêng: @ant-design/charts nặng, không để làm chậm trang đăng nhập
          { index: true, lazy: async () => ({ Component: (await import('./features/thong-ke/ThongKePage')).default }) },
          { path: 'nguoi-dung', element: <NguoiDungPage /> },
          { path: 'danh-muc', element: <DanhMucPage /> },
          { path: 'du-lieu', element: <DuLieuPage /> },
          { path: 'bao-cao', element: <BaoCaoPage /> },
          { path: 'thu-thap', element: <ThuThapPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFound /> },
])
