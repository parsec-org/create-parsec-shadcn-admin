import { useMemo } from 'react'
import type { CSSProperties } from 'react'
import { useIntl } from 'react-intl'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AppMain } from '@/components/layout/app-main'

const tooltipStyle: CSSProperties = {
  backgroundColor: 'var(--popover)',
  border: '1px solid var(--border)',
  borderRadius: '0.5rem',
  color: 'var(--popover-foreground)',
  fontSize: '0.75rem',
}

const trafficData = [
  { month: 1, pv: 4200, uv: 1800 },
  { month: 2, pv: 5100, uv: 2100 },
  { month: 3, pv: 4800, uv: 2000 },
  { month: 4, pv: 6400, uv: 2600 },
  { month: 5, pv: 6000, uv: 2450 },
  { month: 6, pv: 7200, uv: 2900 },
  { month: 7, pv: 6900, uv: 2800 },
  { month: 8, pv: 8100, uv: 3300 },
  { month: 9, pv: 7600, uv: 3100 },
  { month: 10, pv: 9200, uv: 3700 },
  { month: 11, pv: 8800, uv: 3500 },
  { month: 12, pv: 10400, uv: 4200 },
]

const funnelData = [
  { stepKey: 'analytics.step.visit', value: 10000 },
  { stepKey: 'analytics.step.register', value: 4200 },
  { stepKey: 'analytics.step.trial', value: 2600 },
  { stepKey: 'analytics.step.pay', value: 1200 },
]

export default function AnalyticsPage() {
  const intl = useIntl()

  const trafficChartData = useMemo(
    () =>
      trafficData.map((d) => ({
        ...d,
        month: intl.formatMessage({ id: 'chart.month' }, { month: d.month }),
      })),
    [intl],
  )
  const funnelChartData = useMemo(
    () => funnelData.map((d) => ({ ...d, step: intl.formatMessage({ id: d.stepKey }) })),
    [intl],
  )

  return (
    <AppMain className="flex flex-1 flex-col gap-4 sm:gap-6">
      <div className="flex flex-col gap-4">
        <Card>
          <CardHeader>
            <CardTitle>{intl.formatMessage({ id: 'analytics.trafficTrend' })}</CardTitle>
            <CardDescription>
              {intl.formatMessage({ id: 'analytics.trafficTrendDesc' })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={trafficChartData}
                  margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
                  <YAxis tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line
                    type="monotone"
                    dataKey="pv"
                    name={intl.formatMessage({ id: 'analytics.pv' })}
                    stroke="var(--chart-1)"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="uv"
                    name={intl.formatMessage({ id: 'analytics.uv' })}
                    stroke="var(--chart-2)"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{intl.formatMessage({ id: 'analytics.funnel' })}</CardTitle>
            <CardDescription>{intl.formatMessage({ id: 'analytics.funnelDesc' })}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={funnelChartData}
                  layout="vertical"
                  margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis type="number" tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" />
                  <YAxis
                    type="category"
                    dataKey="step"
                    tick={{ fontSize: 12 }}
                    stroke="var(--muted-foreground)"
                    width={72}
                  />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'var(--muted)' }} />
                  <Bar
                    dataKey="value"
                    name={intl.formatMessage({ id: 'analytics.people' })}
                    fill="var(--chart-3)"
                    radius={[0, 4, 4, 0]}
                    barSize={24}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppMain>
  )
}
