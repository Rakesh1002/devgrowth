import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import type { AnalyticsDataPoint } from '@devgrowth/shared/schemas'

interface AnalyticsChartProps {
  data: AnalyticsDataPoint[]
}

export function AnalyticsChart({ data }: AnalyticsChartProps) {
  // Format data for Recharts
  const chartData = data.map((point) => ({
    date: formatDate(point.date),
    'Page Views': point.pageViews,
    'Unique Visitors': point.uniqueVisitors,
  }))

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={chartData}
          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#3f3f46" />
          <XAxis
            dataKey="date"
            stroke="#71717a"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="#71717a"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `${value}`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: '#18181b',
              border: '1px solid #3f3f46',
              borderRadius: '8px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
            }}
            labelStyle={{ color: '#e4e4e7' }}
            itemStyle={{ color: '#a1a1aa' }}
          />
          <Legend
            wrapperStyle={{ paddingTop: '20px' }}
            formatter={(value) => (
              <span className="text-zinc-400 text-sm">{value}</span>
            )}
          />
          <Line
            type="monotone"
            dataKey="Page Views"
            stroke="#8b5cf6"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: '#8b5cf6' }}
          />
          <Line
            type="monotone"
            dataKey="Unique Visitors"
            stroke="#d946ef"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: '#d946ef' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

function formatDate(dateString: string): string {
  // Handle different date formats (YYYY-MM-DD, YYYY-WXX, YYYY-MM)
  if (dateString.includes('-W')) {
    // Week format
    return dateString
  }

  try {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return dateString
  }
}

export default AnalyticsChart

