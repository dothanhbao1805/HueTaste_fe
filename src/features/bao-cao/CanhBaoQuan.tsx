import { WarningOutlined } from '@ant-design/icons'
import { Tag } from 'antd'
import type { ThongKeQuan } from './types'

export default function CanhBaoQuan({ stats }: { stats: ThongKeQuan }) {
  if (stats.canXemXet) return <Tag color="red" icon={<WarningOutlined />}>Cần ưu tiên · {stats.soNguoiBaoCao} người</Tag>
  if (stats.baoCaoNhieu) return <Tag color="orange" icon={<WarningOutlined />}>Báo cáo nhiều lần</Tag>
  return null
}
