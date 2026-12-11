import { Avatar, Button, Layout, Menu, Space, Typography, theme } from 'antd'
import {
  AppstoreOutlined,
  CloudDownloadOutlined,
  DashboardOutlined,
  FlagOutlined,
  LogoutOutlined,
  ShopOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import ChuongBaoCao from '../features/bao-cao/ChuongBaoCao'

// key = path trong router.tsx
const MENU = [
  { key: '/', icon: <DashboardOutlined />, label: 'Thống kê' },
  { key: '/nguoi-dung', icon: <TeamOutlined />, label: 'Người dùng' },
  { key: '/danh-muc', icon: <AppstoreOutlined />, label: 'Danh mục món ăn' },
  { key: '/du-lieu', icon: <ShopOutlined />, label: 'Dữ liệu ẩm thực' },
  { key: '/bao-cao', icon: <FlagOutlined />, label: 'Báo cáo' },
  { key: '/thu-thap', icon: <CloudDownloadOutlined />, label: 'Thu thập dữ liệu' },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { token } = theme.useToken()
  const selected = MENU.find((m) => m.key !== '/' && pathname.startsWith(m.key))?.key ?? '/'

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* nút mở menu trên mobile nằm trong vùng header trống, không đè nội dung */}
      <Layout.Sider theme="light" breakpoint="lg" collapsedWidth={0} zeroWidthTriggerStyle={{ top: 12 }}>
        <Typography.Title level={4} style={{ color: token.colorPrimary, margin: 0, padding: 16 }}>
          HueTaste Admin
        </Typography.Title>
        <Menu mode="inline" selectedKeys={[selected]} items={MENU} onClick={({ key }) => navigate(key)} />
      </Layout.Sider>
      <Layout>
        <Layout.Header
          style={{
            background: token.colorBgContainer,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            lineHeight: token.lineHeight,
            paddingInline: 24,
          }}
        >
          <Space align="center">
            <ChuongBaoCao idAdmin={user?.idNguoiDung} />
            <Avatar src={user?.anhDaiDien} icon={<UserOutlined />} />
            <Typography.Text ellipsis title={user?.hoTen} style={{ maxWidth: 'min(144px, 16vw)' }}>
              {user?.hoTen}
            </Typography.Text>
            <Button icon={<LogoutOutlined />} onClick={logout}>
              Đăng xuất
            </Button>
          </Space>
        </Layout.Header>
        <Layout.Content style={{ margin: 24 }}>
          <Outlet />
        </Layout.Content>
      </Layout>
    </Layout>
  )
}
