import { App, Button, Card, Form, Input, Typography } from 'antd'
import { LockOutlined, MailOutlined } from '@ant-design/icons'
import { useMutation } from '@tanstack/react-query'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { getErrorMessage } from '../../utils/error'

interface LoginForm {
  email: string
  matKhau: string
}

export default function LoginPage() {
  const { user, login } = useAuth()
  const { message } = App.useApp()
  const location = useLocation()
  const mutation = useMutation({
    mutationFn: (v: LoginForm) => login(v.email, v.matKhau),
    onError: (err) => message.error(getErrorMessage(err)),
  })

  if (user) {
    const from = (location.state as { from?: string } | null)?.from ?? '/'
    return <Navigate to={from} replace />
  }

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 16 }}>
      <Card style={{ width: '100%', maxWidth: 400 }}>
        <Typography.Title level={3} style={{ textAlign: 'center' }}>
          HueTaste Admin
        </Typography.Title>
        <Form<LoginForm> layout="vertical" onFinish={(v) => mutation.mutate(v)} requiredMark={false}>
          <Form.Item
            name="email"
            label="Email"
            rules={[{ required: true, type: 'email', message: 'Nhập email hợp lệ' }]}
          >
            <Input prefix={<MailOutlined />} autoComplete="username" autoFocus />
          </Form.Item>
          <Form.Item name="matKhau" label="Mật khẩu" rules={[{ required: true, message: 'Nhập mật khẩu' }]}>
            <Input.Password prefix={<LockOutlined />} autoComplete="current-password" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={mutation.isPending}>
            Đăng nhập
          </Button>
        </Form>
      </Card>
    </div>
  )
}
