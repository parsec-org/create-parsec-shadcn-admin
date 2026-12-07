import { useMemo } from 'react'
import type { CSSProperties } from 'react'
import { useIntl } from 'react-intl'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { CreditCard, DollarSign, ShoppingCart, Users } from 'lucide-react'

import { AppMain } from '@/components/layout/app-main'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const tooltipStyle: CSSProperties = {
  backgroundColor: 'var(--popover)',
  border: '1px solid var(--border)',
  borderRadius: '0.5rem',
  color: 'var(--popover-foreground)',
  fontSize: '0.75rem',
}

const stats = [
  {
    titleKey: 'dashboard.totalRevenue',
    value: '¥ 128,430',
    change: '+12.5%',
    icon: DollarSign,
    up: true,
  },
  { titleKey: 'dashboard.orders', value: '8,240', change: '+3.2%', icon: ShoppingCart, up: true },
  { titleKey: 'dashboard.newUsers', value: '1,260', change: '-1.8%', icon: Users, up: false },
  {
    titleKey: 'dashboard.avgOrderValue',
    value: '¥ 56.2',
    change: '+5.4%',
    icon: CreditCard,
    up: true,
  },
]

const revenueData = [
  { month: 1, revenue: 3200, orders: 420 },
  { month: 2, revenue: 4100, orders: 510 },
  { month: 3, revenue: 3800, orders: 480 },
  { month: 4, revenue: 5200, orders: 640 },
  { month: 5, revenue: 4900, orders: 600 },
  { month: 6, revenue: 6100, orders: 720 },
  { month: 7, revenue: 5800, orders: 690 },
  { month: 8, revenue: 7200, orders: 810 },
  { month: 9, revenue: 6800, orders: 760 },
  { month: 10, revenue: 8400, orders: 920 },
  { month: 11, revenue: 7900, orders: 880 },
  { month: 12, revenue: 9600, orders: 1040 },
]

const categoryData = [
  { nameKey: 'dashboard.category.electronics', sales: 4200 },
  { nameKey: 'dashboard.category.clothing', sales: 3100 },
  { nameKey: 'dashboard.category.home', sales: 2600 },
  { nameKey: 'dashboard.category.food', sales: 2200 },
  { nameKey: 'dashboard.category.beauty', sales: 1800 },
]

const channelData = [
  { nameKey: 'dashboard.channel.search', value: 400 },
  { nameKey: 'dashboard.channel.social', value: 300 },
  { nameKey: 'dashboard.channel.direct', value: 200 },
  { nameKey: 'dashboard.channel.email', value: 100 },
]

const PIE_COLORS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
]

export default function DashboardPage() {
  const intl = useIntl()

  const revenueChartData = useMemo(
    () =>
      revenueData.map((d) => ({
        ...d,
        month: intl.formatMessage({ id: 'chart.month' }, { month: d.month }),
      })),
    [intl],
  )
  const categoryChartData = useMemo(
    () => categoryData.map((d) => ({ ...d, name: intl.formatMessage({ id: d.nameKey }) })),
    [intl],
  )
  const channelChartData = useMemo(
    () =>
      channelData.map((d, i) => ({
        ...d,
        name: intl.formatMessage({ id: d.nameKey }),
        // recharts v3 推荐用数据项 fill 替代废弃的 Cell 组件
        fill: PIE_COLORS[i % PIE_COLORS.length],
      })),
    [intl],
  )

  return (
    <AppMain className="flex flex-1 flex-col gap-4 sm:gap-6">
      <div className="flex flex-col gap-4">
        {/* 统计卡片 */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((item) => (
            <Card key={item.titleKey} className="gap-4">
              <CardHeader className="flex-row items-center justify-between space-y-0 pb-0">
                <CardTitle className="text-sm font-medium">
                  {intl.formatMessage({ id: item.titleKey })}
                </CardTitle>
                <item.icon className="text-muted-foreground size-4" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{item.value}</div>
                <p className={`text-xs ${item.up ? 'text-emerald-500' : 'text-red-500'}`}>
                  {item.change} {intl.formatMessage({ id: 'dashboard.vsLastMonth' })}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* 收入趋势 */}
        <Card>
          <CardHeader>
            <CardTitle>{intl.formatMessage({ id: 'dashboard.revenueTrend' })}</CardTitle>
            <CardDescription>
              {intl.formatMessage({ id: 'dashboard.revenueTrendDesc' })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={revenueChartData}
                  margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
                  <YAxis tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    name={intl.formatMessage({ id: 'dashboard.revenue' })}
                    stroke="var(--chart-1)"
                    fill="url(#colorRevenue)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 lg:grid-cols-2">
          {/* 分类销售 */}
          <Card>
            <CardHeader>
              <CardTitle>{intl.formatMessage({ id: 'dashboard.categorySales' })}</CardTitle>
              <CardDescription>
                {intl.formatMessage({ id: 'dashboard.categorySalesDesc' })}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={categoryChartData}
                    margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 12 }}
                      stroke="var(--muted-foreground)"
                    />
                    <YAxis tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'var(--muted)' }} />
                    <Bar
                      dataKey="sales"
                      name={intl.formatMessage({ id: 'dashboard.sales' })}
                      fill="var(--chart-2)"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* 渠道分布 */}
          <Card>
            <CardHeader>
              <CardTitle>{intl.formatMessage({ id: 'dashboard.channelDistribution' })}</CardTitle>
              <CardDescription>
                {intl.formatMessage({ id: 'dashboard.channelDistributionDesc' })}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={channelChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={2}
                    />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppMain>
  )
}
