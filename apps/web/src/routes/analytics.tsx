import { createFileRoute } from '@tanstack/react-router'
import { DashboardLayout } from '../components/DashboardLayout'
import { AnalyticsChart } from '../components/AnalyticsChart'
import { useProjects, useAnalytics } from '../lib/api-client'
import { useState } from 'react'
import { Calendar, TrendingUp, Users, Eye } from 'lucide-react'

export const Route = createFileRoute('/analytics')({
  component: AnalyticsPage,
})

function AnalyticsPage() {
  const { data: projectsData } = useProjects()
  const projects = projectsData?.data || []

  const [selectedProject, setSelectedProject] = useState<string>('')
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d'>('30d')

  const endDate = new Date()
  const startDate = new Date()
  startDate.setDate(
    startDate.getDate() -
      (dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90)
  )

  const { data: analyticsData, isLoading } = useAnalytics({
    projectId: selectedProject,
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
    groupBy: dateRange === '7d' ? 'day' : dateRange === '30d' ? 'day' : 'week',
  })

  const analytics = analyticsData?.data

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto">
        {/* Page header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-zinc-100">Analytics</h1>
          <p className="mt-1 text-zinc-400">
            Track page views and visitor engagement for your projects.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="flex-1">
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              Project
            </label>
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-200 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
            >
              <option value="">Select a project...</option>
              {projects.map((project: any) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-2">
              Date Range
            </label>
            <div className="flex rounded-lg overflow-hidden border border-zinc-700">
              {(['7d', '30d', '90d'] as const).map((range) => (
                <button
                  key={range}
                  onClick={() => setDateRange(range)}
                  className={`px-4 py-2.5 text-sm font-medium transition-colors ${
                    dateRange === range
                      ? 'bg-violet-500 text-white'
                      : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {range === '7d'
                    ? 'Last 7 days'
                    : range === '30d'
                      ? 'Last 30 days'
                      : 'Last 90 days'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {!selectedProject ? (
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-12 text-center">
            <Calendar className="h-12 w-12 text-zinc-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-zinc-300 mb-2">
              Select a project
            </h3>
            <p className="text-zinc-500">
              Choose a project to view its analytics data.
            </p>
          </div>
        ) : isLoading ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="h-24 rounded-xl bg-zinc-800/50 animate-pulse"
                />
              ))}
            </div>
            <div className="h-80 rounded-xl bg-zinc-800/50 animate-pulse" />
          </div>
        ) : (
          <>
            {/* Stats cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <StatCard
                icon={<Eye className="h-5 w-5" />}
                label="Total Page Views"
                value={analytics?.totalPageViews?.toLocaleString() || '0'}
              />
              <StatCard
                icon={<Users className="h-5 w-5" />}
                label="Unique Visitors"
                value={analytics?.totalUniqueVisitors?.toLocaleString() || '0'}
              />
              <StatCard
                icon={<TrendingUp className="h-5 w-5" />}
                label="Avg. Views/Day"
                value={
                  analytics?.dataPoints?.length
                    ? Math.round(
                        analytics.totalPageViews / analytics.dataPoints.length
                      ).toLocaleString()
                    : '0'
                }
              />
            </div>

            {/* Chart */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
              <h3 className="text-lg font-semibold text-zinc-200 mb-4">
                Traffic Over Time
              </h3>
              {analytics?.dataPoints?.length ? (
                <AnalyticsChart data={analytics.dataPoints} />
              ) : (
                <div className="h-64 flex items-center justify-center">
                  <p className="text-zinc-500">No data available</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  )
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
      <div className="flex items-center gap-3 mb-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/20 text-violet-400">
          {icon}
        </div>
        <span className="text-sm text-zinc-400">{label}</span>
      </div>
      <span className="text-3xl font-bold text-zinc-100">{value}</span>
    </div>
  )
}

