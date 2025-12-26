import { useUnifiedMetrics, useIntegrations } from '../../lib/api-client'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'

interface UnifiedDashboardProps {
  projectId: string
}

export function UnifiedDashboard({ projectId }: UnifiedDashboardProps) {
  const { data, isLoading, error } = useUnifiedMetrics(projectId)
  const { data: integrationsData, isLoading: integrationsLoading } = useIntegrations()
  const [activeTab, setActiveTab] = useState<'overview' | 'revenue' | 'traffic' | 'engagement'>('overview')

  const connectedIntegrations = integrationsData?.data?.integrations?.filter(
    (i) => i.status === 'connected'
  ) || []
  
  const hasStripe = connectedIntegrations.some((i) => i.provider === 'stripe')
  const hasGA4 = connectedIntegrations.some((i) => i.provider === 'google_analytics')
  const hasPostHog = connectedIntegrations.some((i) => i.provider === 'posthog')

  if (isLoading || integrationsLoading) {
    return (
      <div className="animate-pulse space-y-6">
        <div className="grid grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-zinc-800 rounded-xl" />
          ))}
        </div>
        <div className="h-64 bg-zinc-800 rounded-xl" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 text-center">
        <p className="text-red-400">
          Failed to load metrics. Please check your integrations.
        </p>
      </div>
    )
  }

  const metrics = data?.data

  // Check if any data is available
  const hasTraffic = metrics?.traffic && metrics.traffic.visitors > 0
  const hasRevenue = metrics?.revenue && metrics.revenue.mrr > 0
  const hasEngagement = metrics?.engagement && metrics.engagement.mau > 0
  const hasEmail = metrics?.email && metrics.email.subscribers > 0
  const hasAnyData = hasTraffic || hasRevenue || hasEngagement || hasEmail

  // Show setup guide if no integrations connected
  if (connectedIntegrations.length === 0) {
    return (
      <div className="bg-gradient-to-br from-zinc-900 via-zinc-900 to-zinc-800 border border-zinc-700 rounded-2xl p-8 overflow-hidden relative">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl" />
        
        <div className="relative z-10">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-2xl mb-4">
              <span className="text-4xl">🚀</span>
            </div>
            <h3 className="text-2xl font-bold mb-2">Set Up Your Marketing OS</h3>
            <p className="text-zinc-400 max-w-lg mx-auto">
              Connect your tools to unlock unified analytics, AI-powered insights, and automated growth recommendations.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-10">
            <SetupCard
              icon="💳"
              title="Stripe"
              description="Track MRR, churn, LTV, and revenue trends"
              connected={false}
              priority={1}
              benefits={['Revenue analytics', 'Churn prediction', 'Customer segmentation']}
            />
            <SetupCard
              icon="📊"
              title="Google Analytics"
              description="Track traffic sources and user acquisition"
              connected={false}
              priority={2}
              benefits={['Traffic attribution', 'Source analysis', 'Conversion tracking']}
            />
            <SetupCard
              icon="🦔"
              title="PostHog"
              description="Track user behavior and engagement"
              connected={false}
              priority={3}
              benefits={['Session recording', 'Feature analytics', 'Retention metrics']}
            />
          </div>

          <div className="text-center">
            <Link
              to="/integrations"
              className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-zinc-900 font-semibold rounded-xl transition-all shadow-lg shadow-amber-500/20 hover:shadow-amber-500/30 hover:scale-105"
            >
              <span>Connect Your First Integration</span>
              <span className="text-lg">→</span>
            </Link>
            <p className="text-zinc-500 text-sm mt-4">Takes less than 2 minutes</p>
          </div>
        </div>
      </div>
    )
  }

  // Show syncing state if integrations connected but no data yet
  if (!hasAnyData) {
    return (
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-8">
        <div className="flex items-start gap-4 mb-8">
          <div className="w-12 h-12 bg-amber-500/20 rounded-xl flex items-center justify-center">
            <span className="text-2xl animate-pulse">⏳</span>
          </div>
          <div>
            <h3 className="text-xl font-semibold mb-1">Syncing Your Data...</h3>
            <p className="text-zinc-400">
              Your integrations are connected! Data typically appears within a few minutes.
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <SyncStatusCard
            icon="💳"
            title="Stripe"
            connected={hasStripe}
            syncing={hasStripe && !hasRevenue}
            complete={hasRevenue}
          />
          <SyncStatusCard
            icon="📊"
            title="Google Analytics"
            connected={hasGA4}
            syncing={hasGA4 && !hasTraffic}
            complete={hasTraffic}
          />
          <SyncStatusCard
            icon="🦔"
            title="PostHog"
            connected={hasPostHog}
            syncing={hasPostHog && !hasEngagement}
            complete={hasEngagement}
          />
        </div>

        <div className="bg-zinc-800/50 rounded-xl p-4 flex items-center gap-3">
          <span className="text-lg">💡</span>
          <p className="text-sm text-zinc-400">
            <span className="text-zinc-300 font-medium">Tip:</span> While your data syncs, you can 
            <Link to="/onboarding" className="text-amber-400 hover:text-amber-300 mx-1">complete your GTM strategy</Link>
            or explore the 
            <Link to="/resources" className="text-amber-400 hover:text-amber-300 mx-1">resource library</Link>.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex items-center gap-2 border-b border-zinc-800 pb-4">
        <TabButton 
          active={activeTab === 'overview'} 
          onClick={() => setActiveTab('overview')}
          icon="📈"
        >
          Overview
        </TabButton>
        {hasRevenue && (
          <TabButton 
            active={activeTab === 'revenue'} 
            onClick={() => setActiveTab('revenue')}
            icon="💰"
          >
            Revenue
          </TabButton>
        )}
        {hasTraffic && (
          <TabButton 
            active={activeTab === 'traffic'} 
            onClick={() => setActiveTab('traffic')}
            icon="👥"
          >
            Traffic
          </TabButton>
        )}
        {hasEngagement && (
          <TabButton 
            active={activeTab === 'engagement'} 
            onClick={() => setActiveTab('engagement')}
            icon="🎯"
          >
            Engagement
          </TabButton>
        )}
      </div>

      {activeTab === 'overview' && (
        <>
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <MetricCard
              icon="👥"
              label="Visitors"
              value={metrics?.traffic?.visitors || 0}
              change={metrics?.traffic?.visitorsChange}
              format="number"
              source="GA4"
              available={hasTraffic}
            />
            <MetricCard
              icon="💰"
              label="MRR"
              value={metrics?.revenue?.mrr || 0}
              change={metrics?.revenue?.mrrChange}
              format="currency"
              source="Stripe"
              available={hasRevenue}
            />
            <MetricCard
              icon="📊"
              label="Active Users"
              value={metrics?.engagement?.mau || 0}
              change={metrics?.engagement?.mauChange}
              format="number"
              source="PostHog"
              available={hasEngagement}
            />
            <MetricCard
              icon="🎯"
              label="Conversion"
              value={metrics?.funnel?.overallConversion || 0}
              format="percentage"
              source="Combined"
              available={hasTraffic && hasRevenue}
            />
          </div>

          {/* Funnel Visualization */}
          {metrics?.funnel && metrics.funnel.stages?.length > 0 && (
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
              <h3 className="font-semibold mb-6 flex items-center gap-2">
                <span>🎯</span> Acquisition Funnel
              </h3>
              <FunnelVisualization stages={metrics.funnel.stages} />
            </div>
          )}

          {/* Quick Insights */}
          <div className="grid md:grid-cols-2 gap-4">
            {hasRevenue && (
              <InsightCard
                type="revenue"
                title="Revenue Insight"
                icon="💡"
                metrics={{
                  mrr: metrics?.revenue?.mrr || 0,
                  churnRate: metrics?.revenue?.churnRate || 0,
                  ltv: metrics?.revenue?.ltv || 0,
                }}
              />
            )}
            {hasTraffic && (
              <InsightCard
                type="traffic"
                title="Traffic Insight"
                icon="🔍"
                metrics={{
                  visitors: metrics?.traffic?.visitors || 0,
                  bounceRate: metrics?.traffic?.bounceRate || 0,
                  topSource: metrics?.traffic?.topSource || 'Direct',
                }}
              />
            )}
          </div>
        </>
      )}

      {activeTab === 'revenue' && hasRevenue && (
        <RevenueTab metrics={metrics?.revenue} />
      )}

      {activeTab === 'traffic' && hasTraffic && (
        <TrafficTab metrics={metrics?.traffic} />
      )}

      {activeTab === 'engagement' && hasEngagement && (
        <EngagementTab metrics={metrics?.engagement} />
      )}
    </div>
  )
}

// Setup Card Component
interface SetupCardProps {
  icon: string
  title: string
  description: string
  connected: boolean
  priority?: number
  benefits?: string[]
}

function SetupCard({ icon, title, description, connected, priority, benefits }: SetupCardProps) {
  return (
    <div className={`relative bg-zinc-800/50 border rounded-xl p-6 transition-all ${
      connected ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-zinc-700 hover:border-zinc-600'
    }`}>
      {priority && !connected && (
        <div className="absolute -top-2 -right-2 w-6 h-6 bg-amber-500 rounded-full flex items-center justify-center text-xs font-bold text-zinc-900">
          {priority}
        </div>
      )}
      
      <div className="text-3xl mb-3">{icon}</div>
      <h4 className="font-semibold mb-1">{title}</h4>
      <p className="text-sm text-zinc-400 mb-4">{description}</p>
      
      {benefits && benefits.length > 0 && (
        <ul className="space-y-1">
          {benefits.map((benefit, i) => (
            <li key={i} className="text-xs text-zinc-500 flex items-center gap-2">
              <span className="text-emerald-400">✓</span>
              {benefit}
            </li>
          ))}
        </ul>
      )}
      
      {connected && (
        <div className="absolute top-4 right-4">
          <span className="text-emerald-400 text-xl">✓</span>
        </div>
      )}
    </div>
  )
}

// Sync Status Card
interface SyncStatusCardProps {
  icon: string
  title: string
  connected: boolean
  syncing: boolean
  complete: boolean
}

function SyncStatusCard({ icon, title, connected, syncing, complete }: SyncStatusCardProps) {
  return (
    <div className={`p-4 rounded-xl border transition-all ${
      complete 
        ? 'bg-emerald-500/10 border-emerald-500/30' 
        : connected 
          ? 'bg-amber-500/10 border-amber-500/30' 
          : 'bg-zinc-800/50 border-zinc-700/50'
    }`}>
      <div className="flex items-center gap-3">
        <span className={`text-2xl ${syncing ? 'animate-pulse' : ''}`}>{icon}</span>
        <div className="flex-1">
          <p className="font-medium">{title}</p>
          <p className="text-xs text-zinc-400">
            {complete ? 'Data synced' : syncing ? 'Syncing...' : connected ? 'Connected' : 'Not connected'}
          </p>
        </div>
        <div>
          {complete && <span className="text-emerald-400">✓</span>}
          {syncing && <span className="text-amber-400 animate-spin">⟳</span>}
          {!connected && (
            <Link to="/integrations" className="text-xs text-amber-400 hover:text-amber-300">
              Connect
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}

// Tab Button
interface TabButtonProps {
  active: boolean
  onClick: () => void
  icon: string
  children: React.ReactNode
}

function TabButton({ active, onClick, icon, children }: TabButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
        active 
          ? 'bg-amber-500/20 text-amber-400' 
          : 'text-zinc-400 hover:text-zinc-300 hover:bg-zinc-800/50'
      }`}
    >
      <span>{icon}</span>
      {children}
    </button>
  )
}

// Metric Card
interface MetricCardProps {
  icon: string
  label: string
  value: number
  change?: number
  format: 'number' | 'currency' | 'percentage'
  source: string
  available: boolean
}

function MetricCard({ icon, label, value, change, format, source, available }: MetricCardProps) {
  const formattedValue =
    format === 'currency'
      ? formatCurrency(value)
      : format === 'percentage'
        ? `${value.toFixed(1)}%`
        : formatNumber(value)

  if (!available) {
    return (
      <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-xl p-5 opacity-50">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xl">{icon}</span>
          <span className="text-xs text-zinc-500">{source}</span>
        </div>
        <div className="text-2xl font-bold text-zinc-600">—</div>
        <div className="text-sm text-zinc-600">{label}</div>
      </div>
    )
  }

  return (
    <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 hover:border-zinc-700 transition-colors">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xl">{icon}</span>
          <span className="text-xs text-zinc-500">{source}</span>
        </div>
        {change !== undefined && (
          <span className={`text-xs font-medium ${change >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
            {change >= 0 ? '↑' : '↓'} {Math.abs(change).toFixed(1)}%
          </span>
        )}
      </div>
      <div className="text-2xl font-bold">{formattedValue}</div>
      <div className="text-sm text-zinc-400">{label}</div>
    </div>
  )
}

// Funnel Visualization
interface FunnelStage {
  stage: string
  count: number
  conversionRate: number
}

function FunnelVisualization({ stages }: { stages: FunnelStage[] }) {
  const maxCount = Math.max(...stages.map(s => s.count))
  
  return (
    <div className="flex items-end justify-between gap-4 h-48">
      {stages.map((stage, index) => {
        const height = (stage.count / maxCount) * 100
        const colors = ['from-blue-500', 'from-purple-500', 'from-amber-500', 'from-emerald-500']
        
        return (
          <div key={stage.stage} className="flex-1 flex flex-col items-center">
            <div className="text-sm font-semibold mb-1">{formatNumber(stage.count)}</div>
            <div 
              className={`w-full bg-gradient-to-t ${colors[index % colors.length]} to-transparent rounded-t-lg transition-all duration-500`}
              style={{ height: `${height}%`, minHeight: '20px' }}
            />
            <div className="text-xs text-zinc-400 mt-2 capitalize text-center">{stage.stage}</div>
            {index < stages.length - 1 && (
              <div className="text-xs text-emerald-400 mt-1">{stage.conversionRate.toFixed(1)}% →</div>
            )}
          </div>
        )
      })}
    </div>
  )
}

// Insight Card
interface InsightCardProps {
  type: 'revenue' | 'traffic'
  title: string
  icon: string
  metrics: Record<string, number | string>
}

function InsightCard({ type, title, icon, metrics }: InsightCardProps) {
  const getInsight = () => {
    if (type === 'revenue') {
      const churnRate = metrics.churnRate as number
      if (churnRate > 5) {
        return {
          message: `Your churn rate of ${churnRate.toFixed(1)}% is above average. Consider implementing retention campaigns.`,
          action: 'View churn analysis',
          severity: 'warning' as const,
        }
      }
      return {
        message: `Your LTV of ${formatCurrency(metrics.ltv as number)} is healthy. Focus on acquisition to grow MRR.`,
        action: 'View growth tips',
        severity: 'success' as const,
      }
    }
    
    const bounceRate = metrics.bounceRate as number
    if (bounceRate > 60) {
      return {
        message: `Your bounce rate of ${bounceRate.toFixed(1)}% suggests visitors aren't finding what they need.`,
        action: 'View landing page tips',
        severity: 'warning' as const,
      }
    }
    return {
      message: `${metrics.topSource} is your top traffic source. Consider doubling down on this channel.`,
      action: 'View channel analysis',
      severity: 'success' as const,
    }
  }

  const insight = getInsight()
  
  return (
    <div className={`p-5 rounded-xl border ${
      insight.severity === 'warning' 
        ? 'bg-amber-500/5 border-amber-500/20' 
        : 'bg-emerald-500/5 border-emerald-500/20'
    }`}>
      <div className="flex items-start gap-3">
        <span className="text-xl">{icon}</span>
        <div className="flex-1">
          <h4 className="font-medium mb-1">{title}</h4>
          <p className="text-sm text-zinc-400 mb-3">{insight.message}</p>
          <button className={`text-xs font-medium ${
            insight.severity === 'warning' ? 'text-amber-400' : 'text-emerald-400'
          }`}>
            {insight.action} →
          </button>
        </div>
      </div>
    </div>
  )
}

// Revenue Tab
function RevenueTab({ metrics }: { metrics: any }) {
  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-4">
        <StatBlock label="MRR" value={formatCurrency(metrics?.mrr || 0)} icon="💰" />
        <StatBlock label="ARR" value={formatCurrency(metrics?.arr || 0)} icon="📈" />
        <StatBlock label="Customers" value={formatNumber(metrics?.customers || 0)} icon="👥" />
      </div>
      
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
          <h4 className="font-semibold mb-4">Key Metrics</h4>
          <div className="space-y-3">
            <MetricRow label="Churn Rate" value={`${(metrics?.churnRate || 0).toFixed(1)}%`} 
              status={(metrics?.churnRate || 0) < 5 ? 'good' : 'warning'} />
            <MetricRow label="LTV" value={formatCurrency(metrics?.ltv || 0)} />
            <MetricRow label="ARPU" value={formatCurrency((metrics?.mrr || 0) / Math.max(metrics?.customers || 1, 1))} />
          </div>
        </div>
        
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
          <h4 className="font-semibold mb-4">Recent Activity</h4>
          <p className="text-sm text-zinc-400">Revenue event history coming soon...</p>
        </div>
      </div>
    </div>
  )
}

// Traffic Tab
function TrafficTab({ metrics }: { metrics: any }) {
  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-4">
        <StatBlock label="Visitors" value={formatNumber(metrics?.visitors || 0)} icon="👥" />
        <StatBlock label="Page Views" value={formatNumber(metrics?.pageviews || 0)} icon="📄" />
        <StatBlock label="Avg. Session" value={formatDuration(metrics?.avgSessionDuration || 0)} icon="⏱️" />
      </div>
      
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
          <h4 className="font-semibold mb-4">Traffic Quality</h4>
          <div className="space-y-3">
            <MetricRow label="Bounce Rate" value={`${(metrics?.bounceRate || 0).toFixed(1)}%`} 
              status={(metrics?.bounceRate || 0) < 50 ? 'good' : 'warning'} />
            <MetricRow label="Pages/Session" value={(metrics?.pagesPerSession || 0).toFixed(1)} />
            <MetricRow label="Top Source" value={metrics?.topSource || 'Direct'} />
          </div>
        </div>
        
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
          <h4 className="font-semibold mb-4">Traffic Sources</h4>
          <p className="text-sm text-zinc-400">Source breakdown coming soon...</p>
        </div>
      </div>
    </div>
  )
}

// Engagement Tab
function EngagementTab({ metrics }: { metrics: any }) {
  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-4">
        <StatBlock label="DAU" value={formatNumber(metrics?.dau || 0)} icon="📊" />
        <StatBlock label="WAU" value={formatNumber(metrics?.wau || 0)} icon="📈" />
        <StatBlock label="MAU" value={formatNumber(metrics?.mau || 0)} icon="🎯" />
      </div>
      
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
          <h4 className="font-semibold mb-4">Engagement Health</h4>
          <div className="space-y-3">
            <MetricRow label="Retention Rate" value={`${(metrics?.retentionRate || 0).toFixed(1)}%`} 
              status={(metrics?.retentionRate || 0) > 40 ? 'good' : 'warning'} />
            <MetricRow label="Stickiness (DAU/MAU)" 
              value={`${((metrics?.dau || 0) / Math.max(metrics?.mau || 1, 1) * 100).toFixed(1)}%`} />
          </div>
        </div>
        
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
          <h4 className="font-semibold mb-4">Top Features</h4>
          <p className="text-sm text-zinc-400">Feature usage breakdown coming soon...</p>
        </div>
      </div>
    </div>
  )
}

// Helper Components
function StatBlock({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5">
      <div className="flex items-center gap-2 mb-2">
        <span>{icon}</span>
        <span className="text-sm text-zinc-400">{label}</span>
      </div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  )
}

function MetricRow({ label, value, status }: { label: string; value: string; status?: 'good' | 'warning' }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-zinc-400">{label}</span>
      <span className={`font-mono ${
        status === 'good' ? 'text-emerald-400' : status === 'warning' ? 'text-amber-400' : ''
      }`}>
        {value}
      </span>
    </div>
  )
}

// Formatting helpers
function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  return num.toLocaleString()
}

function formatCurrency(cents: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(cents / 100)
}

function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${minutes}:${secs.toString().padStart(2, '0')}`
}

export default UnifiedDashboard
