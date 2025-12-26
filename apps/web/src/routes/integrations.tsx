import { useState, useEffect } from 'react'
import { createFileRoute, useSearch } from '@tanstack/react-router'
import {
  useIntegrations,
  useDisconnectIntegration,
  useTriggerSync,
} from '../lib/api-client'
import { INTEGRATION_PROVIDERS_METADATA, type IntegrationProvider } from '@devgrowth/shared/schemas'
import { IntegrationConnector } from '../components/integrations/IntegrationConnector'

// Category icons
const CATEGORY_ICONS: Record<string, string> = {
  analytics: '📊',
  payments: '💳',
  email: '📧',
  social: '🐦',
  support: '💬',
  community: '👥',
  development: '🛠️',
  productivity: '📝',
}

// Status colors
const STATUS_COLORS: Record<string, string> = {
  connected: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  disconnected: 'bg-zinc-500/20 text-zinc-400 border-zinc-500/30',
  error: 'bg-red-500/20 text-red-400 border-red-500/30',
  pending: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
}

export const Route = createFileRoute('/integrations')({
  component: IntegrationsPage,
  validateSearch: (search: Record<string, unknown>) => ({
    projectId: search.projectId as string | undefined,
    connected: search.connected as string | undefined,
  }),
})

function IntegrationsPage() {
  const { projectId, connected: connectedProvider } = useSearch({ from: '/integrations' })
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [connectingProvider, setConnectingProvider] = useState<IntegrationProvider | null>(null)
  const [showSuccessMessage, setShowSuccessMessage] = useState(false)

  const { data: integrationsData, isLoading, refetch } = useIntegrations()
  const disconnectMutation = useDisconnectIntegration()
  const syncMutation = useTriggerSync()

  // Show success message if just connected
  useEffect(() => {
    if (connectedProvider) {
      setShowSuccessMessage(true)
      refetch()
      const timer = setTimeout(() => setShowSuccessMessage(false), 5000)
      return () => clearTimeout(timer)
    }
  }, [connectedProvider, refetch])

  const integrations = integrationsData?.data?.integrations || []
  const availableProviders = integrationsData?.data?.available || []

  // Group available providers by category
  const providersByCategory = availableProviders.reduce((acc, provider) => {
    const meta = INTEGRATION_PROVIDERS_METADATA[provider.provider]
    const category = meta?.category || 'other'
    if (!acc[category]) acc[category] = []
    acc[category].push(provider)
    return acc
  }, {} as Record<string, typeof availableProviders>)

  const categories = Object.keys(providersByCategory)
  const filteredProviders = selectedCategory
    ? providersByCategory[selectedCategory] || []
    : availableProviders

  const handleConnect = (provider: IntegrationProvider) => {
    setConnectingProvider(provider)
  }

  const handleConnectionSuccess = () => {
    setConnectingProvider(null)
    setShowSuccessMessage(true)
    refetch()
    setTimeout(() => setShowSuccessMessage(false), 5000)
  }

  const handleDisconnect = async (integrationId: string) => {
    if (confirm('Are you sure you want to disconnect this integration?')) {
      try {
        await disconnectMutation.mutateAsync(integrationId)
      } catch (error) {
        console.error('Failed to disconnect:', error)
      }
    }
  }

  const handleSync = async (integrationId: string) => {
    try {
      await syncMutation.mutateAsync(integrationId)
    } catch (error) {
      console.error('Failed to sync:', error)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-amber-500" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">
            🔌 Integrations
          </h1>
          <p className="mt-3 text-zinc-400 text-lg max-w-2xl">
            Connect your business tools to get unified insights across traffic, revenue, and engagement.
          </p>
        </div>

        {/* Connected Integrations */}
        {integrations.length > 0 && (
          <section className="mb-16">
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <span className="text-emerald-400">●</span> Connected ({integrations.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {integrations.map((integration) => {
                const meta = INTEGRATION_PROVIDERS_METADATA[integration.provider]
                return (
                  <div
                    key={integration.id}
                    className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-5 hover:border-zinc-700 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <span className="text-3xl">{meta?.icon || '🔌'}</span>
                        <div>
                          <h3 className="font-semibold">{meta?.name || integration.provider}</h3>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full border ${
                              STATUS_COLORS[integration.status]
                            }`}
                          >
                            {integration.status}
                          </span>
                        </div>
                      </div>
                    </div>

                    {integration.lastSyncAt && (
                      <p className="text-xs text-zinc-500 mb-4">
                        Last sync: {new Date(integration.lastSyncAt).toLocaleString()}
                      </p>
                    )}

                    <div className="flex gap-2">
                      <button
                        onClick={() => handleSync(integration.id)}
                        disabled={syncMutation.isPending}
                        className="flex-1 px-3 py-1.5 text-sm bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors disabled:opacity-50"
                      >
                        {syncMutation.isPending ? 'Syncing...' : '🔄 Sync'}
                      </button>
                      <button
                        onClick={() => handleDisconnect(integration.id)}
                        disabled={disconnectMutation.isPending}
                        className="px-3 py-1.5 text-sm text-red-400 hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50"
                      >
                        Disconnect
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )}

        {/* Category Filter */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedCategory === null
                  ? 'bg-amber-500 text-zinc-900'
                  : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
              }`}
            >
              All
            </button>
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                  selectedCategory === category
                    ? 'bg-amber-500 text-zinc-900'
                    : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                }`}
              >
                <span>{CATEGORY_ICONS[category] || '📦'}</span>
                <span className="capitalize">{category}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Available Integrations */}
        <section>
          <h2 className="text-xl font-semibold mb-6">Available Integrations</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProviders.map((provider) => {
              const meta = INTEGRATION_PROVIDERS_METADATA[provider.provider]
              const isConnected = provider.connected
              const tierBadge =
                meta.tier === 'scale'
                  ? 'Scale'
                  : meta.tier === 'builder'
                  ? 'Builder'
                  : null

              return (
                <div
                  key={provider.provider}
                  className={`bg-zinc-900/50 border rounded-xl p-6 transition-all ${
                    isConnected
                      ? 'border-emerald-500/30 bg-emerald-500/5'
                      : 'border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <span className="text-4xl">{meta.icon}</span>
                      <div>
                        <h3 className="font-semibold text-lg">{meta.name}</h3>
                        <span className="text-xs text-zinc-500 capitalize">
                          {meta.category}
                        </span>
                      </div>
                    </div>
                    {tierBadge && (
                      <span className="text-xs px-2 py-1 bg-purple-500/20 text-purple-400 rounded-full">
                        {tierBadge}
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-zinc-400 mb-4 line-clamp-2">
                    {meta.description}
                  </p>

                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-500">
                      {meta.authType === 'oauth' ? '🔐 OAuth' : '🔑 API Key'}
                    </span>
                    {isConnected ? (
                      <span className="text-sm text-emerald-400 flex items-center gap-1">
                        <span>✓</span> Connected
                      </span>
                    ) : (
                      <button
                        onClick={() => handleConnect(provider.provider)}
                        className="px-4 py-1.5 text-sm bg-amber-500 hover:bg-amber-400 text-zinc-900 font-medium rounded-lg transition-colors"
                      >
                        Connect
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Success Message */}
        {showSuccessMessage && (
          <div className="fixed top-6 right-6 z-50 bg-emerald-500/20 border border-emerald-500/30 rounded-xl p-4 flex items-center gap-3 animate-in slide-in-from-top-5">
            <span className="text-2xl">✅</span>
            <div>
              <p className="font-medium text-emerald-400">Integration Connected!</p>
              <p className="text-sm text-zinc-400">Data sync has started in the background.</p>
            </div>
            <button
              onClick={() => setShowSuccessMessage(false)}
              className="ml-4 text-zinc-500 hover:text-zinc-300"
            >
              ✕
            </button>
          </div>
        )}

        {/* Integration Connector Modal */}
        {connectingProvider && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div 
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setConnectingProvider(null)}
            />
            {/* Modal */}
            <div className="relative z-10 animate-in zoom-in-95 fade-in duration-200">
              <IntegrationConnector
                provider={connectingProvider}
                projectId={projectId}
                onSuccess={handleConnectionSuccess}
                onCancel={() => setConnectingProvider(null)}
              />
            </div>
          </div>
        )}

        {/* Info Section */}
        <section className="mt-16 bg-gradient-to-br from-zinc-900 to-zinc-900/50 border border-zinc-800 rounded-2xl p-8">
          <h2 className="text-2xl font-bold mb-4">
            🚀 Why Connect Your Tools?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="text-3xl mb-3">📈</div>
              <h3 className="font-semibold mb-2">Unified Metrics</h3>
              <p className="text-sm text-zinc-400">
                See traffic, revenue, and engagement in one dashboard. No more switching between tabs.
              </p>
            </div>
            <div>
              <div className="text-3xl mb-3">🤖</div>
              <h3 className="font-semibold mb-2">AI Insights</h3>
              <p className="text-sm text-zinc-400">
                Get automatic recommendations based on your actual data. Know which channels convert best.
              </p>
            </div>
            <div>
              <div className="text-3xl mb-3">⚡</div>
              <h3 className="font-semibold mb-2">Smart Automation</h3>
              <p className="text-sm text-zinc-400">
                Trigger marketing actions automatically. Churn warning? Win-back email. Trial ending? Conversion nudge.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

