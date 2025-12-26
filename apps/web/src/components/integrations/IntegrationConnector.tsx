import { useState } from 'react'
import { useConnectIntegration, useGetOAuthUrl, useTriggerSync } from '../../lib/api-client'
import type { IntegrationProvider } from '@devgrowth/shared/schemas'

interface IntegrationConnectorProps {
  provider: IntegrationProvider
  projectId?: string
  onSuccess?: () => void
  onCancel?: () => void
}

// Provider metadata for display
const PROVIDER_CONFIG: Record<IntegrationProvider, {
  name: string
  icon: string
  description: string
  authType: 'oauth' | 'api_key'
  color: string
  fields?: { key: string; label: string; placeholder: string; type?: string }[]
  helpUrl?: string
}> = {
  stripe: {
    name: 'Stripe',
    icon: '💳',
    description: 'Track revenue, MRR, churn, and customer data',
    authType: 'api_key',
    color: 'from-purple-500 to-indigo-600',
    fields: [
      { key: 'api_key', label: 'Secret API Key', placeholder: 'sk_live_...', type: 'password' },
    ],
    helpUrl: 'https://dashboard.stripe.com/apikeys',
  },
  google_analytics: {
    name: 'Google Analytics 4',
    icon: '📊',
    description: 'Track website traffic, sources, and conversions',
    authType: 'oauth',
    color: 'from-amber-500 to-orange-500',
  },
  posthog: {
    name: 'PostHog',
    icon: '🦔',
    description: 'Track user behavior, sessions, and feature usage',
    authType: 'api_key',
    color: 'from-blue-500 to-cyan-500',
    fields: [
      { key: 'api_key', label: 'Project API Key', placeholder: 'phc_...' },
      { key: 'project_id', label: 'Project ID (optional)', placeholder: '12345' },
    ],
    helpUrl: 'https://posthog.com/docs/api',
  },
  github: {
    name: 'GitHub',
    icon: '🐙',
    description: 'Track development activity and releases',
    authType: 'oauth',
    color: 'from-zinc-600 to-zinc-800',
  },
  twitter: {
    name: 'Twitter/X',
    icon: '🐦',
    description: 'Track social engagement and mentions',
    authType: 'oauth',
    color: 'from-sky-400 to-blue-500',
  },
  convertkit: {
    name: 'ConvertKit',
    icon: '✉️',
    description: 'Track email subscribers and campaigns',
    authType: 'api_key',
    color: 'from-rose-500 to-pink-600',
    fields: [
      { key: 'api_key', label: 'API Key', placeholder: 'Your API key' },
      { key: 'api_secret', label: 'API Secret', placeholder: 'Your API secret', type: 'password' },
    ],
    helpUrl: 'https://app.convertkit.com/account/edit#api',
  },
  resend: {
    name: 'Resend',
    icon: '📨',
    description: 'Track transactional email delivery',
    authType: 'api_key',
    color: 'from-zinc-700 to-zinc-900',
    fields: [
      { key: 'api_key', label: 'API Key', placeholder: 're_...' },
    ],
    helpUrl: 'https://resend.com/api-keys',
  },
  plausible: {
    name: 'Plausible',
    icon: '📈',
    description: 'Privacy-friendly website analytics',
    authType: 'api_key',
    color: 'from-indigo-500 to-purple-600',
    fields: [
      { key: 'api_key', label: 'API Key', placeholder: 'Your API key' },
      { key: 'site_id', label: 'Site ID', placeholder: 'example.com' },
    ],
    helpUrl: 'https://plausible.io/docs/stats-api',
  },
}

export function IntegrationConnector({ 
  provider, 
  projectId, 
  onSuccess, 
  onCancel 
}: IntegrationConnectorProps) {
  const [step, setStep] = useState<'info' | 'connect' | 'success'>('info')
  const [formData, setFormData] = useState<Record<string, string>>({})
  const [error, setError] = useState<string | null>(null)
  
  const connectMutation = useConnectIntegration()
  const oauthMutation = useGetOAuthUrl()
  const syncMutation = useTriggerSync()
  
  const config = PROVIDER_CONFIG[provider]
  
  const handleOAuthConnect = async () => {
    try {
      setError(null)
      // Use the backend callback URL for OAuth redirect
      // The backend will exchange the code and redirect back to /integrations?connected=<provider>
      const backendCallbackUrl = `${window.location.origin}/api/integrations/callback/${provider}${projectId ? `?projectId=${projectId}` : ''}`
      
      const result = await oauthMutation.mutateAsync({
        provider,
        projectId,
        redirectUrl: backendCallbackUrl,
      })
      
      if (result.data?.authUrl) {
        // Redirect to OAuth provider
        window.location.href = result.data.authUrl
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start OAuth flow')
    }
  }
  
  const handleApiKeyConnect = async () => {
    try {
      setError(null)
      
      // Validate required fields
      const missingFields = config.fields?.filter(f => !formData[f.key] && !f.label.includes('optional'))
      if (missingFields && missingFields.length > 0) {
        setError(`Please fill in: ${missingFields.map(f => f.label).join(', ')}`)
        return
      }
      
      await connectMutation.mutateAsync({
        provider,
        projectId,
        credentials: formData,
      })
      
      setStep('success')
      
      // Trigger initial sync if we have the integration ID
      // Note: In production, this would be done via the response
      
      if (onSuccess) {
        setTimeout(onSuccess, 2000)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect integration')
    }
  }
  
  const handleConnect = () => {
    if (config.authType === 'oauth') {
      handleOAuthConnect()
    } else {
      handleApiKeyConnect()
    }
  }

  return (
    <div className="bg-zinc-900 border border-zinc-700 rounded-2xl overflow-hidden max-w-lg w-full">
      {/* Header */}
      <div className={`bg-gradient-to-r ${config.color} p-6`}>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center">
            <span className="text-3xl">{config.icon}</span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{config.name}</h2>
            <p className="text-white/80 text-sm">{config.description}</p>
          </div>
        </div>
      </div>
      
      {/* Content */}
      <div className="p-6">
        {step === 'info' && (
          <div className="space-y-6">
            <div className="space-y-3">
              <h3 className="font-semibold">What you'll get:</h3>
              <ul className="space-y-2 text-sm text-zinc-400">
                {provider === 'stripe' && (
                  <>
                    <li className="flex items-center gap-2"><span className="text-emerald-400">✓</span> Real-time MRR & ARR tracking</li>
                    <li className="flex items-center gap-2"><span className="text-emerald-400">✓</span> Customer churn monitoring</li>
                    <li className="flex items-center gap-2"><span className="text-emerald-400">✓</span> Revenue event webhooks</li>
                    <li className="flex items-center gap-2"><span className="text-emerald-400">✓</span> LTV calculations</li>
                  </>
                )}
                {provider === 'google_analytics' && (
                  <>
                    <li className="flex items-center gap-2"><span className="text-emerald-400">✓</span> Traffic source attribution</li>
                    <li className="flex items-center gap-2"><span className="text-emerald-400">✓</span> Page view analytics</li>
                    <li className="flex items-center gap-2"><span className="text-emerald-400">✓</span> Conversion tracking</li>
                    <li className="flex items-center gap-2"><span className="text-emerald-400">✓</span> User acquisition insights</li>
                  </>
                )}
                {provider === 'posthog' && (
                  <>
                    <li className="flex items-center gap-2"><span className="text-emerald-400">✓</span> User behavior tracking</li>
                    <li className="flex items-center gap-2"><span className="text-emerald-400">✓</span> Feature usage analytics</li>
                    <li className="flex items-center gap-2"><span className="text-emerald-400">✓</span> Session recordings</li>
                    <li className="flex items-center gap-2"><span className="text-emerald-400">✓</span> Retention cohorts</li>
                  </>
                )}
              </ul>
            </div>
            
            <div className="bg-zinc-800/50 rounded-xl p-4">
              <p className="text-xs text-zinc-500">
                <span className="text-zinc-400 font-medium">🔒 Privacy:</span> We only read the data needed for analytics. 
                We never modify your {config.name} data or share it with third parties.
              </p>
            </div>
            
            <button
              onClick={() => setStep('connect')}
              className={`w-full py-3 bg-gradient-to-r ${config.color} text-white font-semibold rounded-xl hover:opacity-90 transition-opacity`}
            >
              Continue to Connect
            </button>
          </div>
        )}
        
        {step === 'connect' && (
          <div className="space-y-6">
            {config.authType === 'oauth' ? (
              <div className="text-center space-y-4">
                <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mx-auto">
                  <span className="text-3xl">{config.icon}</span>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Connect with {config.name}</h3>
                  <p className="text-sm text-zinc-400">
                    You'll be redirected to {config.name} to authorize access.
                  </p>
                </div>
                
                {error && (
                  <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-sm text-red-400">
                    {error}
                  </div>
                )}
                
                <button
                  onClick={handleConnect}
                  disabled={oauthMutation.isPending}
                  className={`w-full py-3 bg-gradient-to-r ${config.color} text-white font-semibold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50`}
                >
                  {oauthMutation.isPending ? 'Connecting...' : `Connect with ${config.name}`}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Enter your API credentials</h3>
                  {config.helpUrl && (
                    <p className="text-sm text-zinc-400">
                      Find your credentials in your{' '}
                      <a 
                        href={config.helpUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-amber-400 hover:text-amber-300"
                      >
                        {config.name} dashboard →
                      </a>
                    </p>
                  )}
                </div>
                
                {config.fields?.map((field) => (
                  <div key={field.key}>
                    <label className="block text-sm font-medium mb-2">{field.label}</label>
                    <input
                      type={field.type || 'text'}
                      placeholder={field.placeholder}
                      value={formData[field.key] || ''}
                      onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                      className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
                    />
                  </div>
                ))}
                
                {error && (
                  <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-sm text-red-400">
                    {error}
                  </div>
                )}
                
                <button
                  onClick={handleConnect}
                  disabled={connectMutation.isPending}
                  className={`w-full py-3 bg-gradient-to-r ${config.color} text-white font-semibold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50`}
                >
                  {connectMutation.isPending ? 'Connecting...' : 'Connect Integration'}
                </button>
              </div>
            )}
            
            <button
              onClick={() => setStep('info')}
              className="w-full py-2 text-zinc-400 hover:text-zinc-300 text-sm"
            >
              ← Go Back
            </button>
          </div>
        )}
        
        {step === 'success' && (
          <div className="text-center space-y-6 py-4">
            <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto">
              <span className="text-4xl">✓</span>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-2">Successfully Connected!</h3>
              <p className="text-zinc-400">
                {config.name} is now syncing your data. This may take a few minutes.
              </p>
            </div>
            <div className="bg-zinc-800/50 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <span className="text-xl animate-spin">⟳</span>
                <div className="text-left">
                  <p className="font-medium">Initial sync in progress</p>
                  <p className="text-sm text-zinc-400">Data will appear in your dashboard shortly</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Footer */}
      {step !== 'success' && onCancel && (
        <div className="border-t border-zinc-800 p-4">
          <button
            onClick={onCancel}
            className="w-full py-2 text-zinc-400 hover:text-zinc-300"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  )
}

// Quick connect card for the integrations page
interface QuickConnectCardProps {
  provider: IntegrationProvider
  connected: boolean
  lastSynced?: string
  onConnect: () => void
  onDisconnect?: () => void
}

export function QuickConnectCard({ 
  provider, 
  connected, 
  lastSynced, 
  onConnect, 
  onDisconnect 
}: QuickConnectCardProps) {
  const config = PROVIDER_CONFIG[provider]
  
  if (!config) return null
  
  return (
    <div className={`bg-zinc-900/50 border rounded-xl p-5 transition-all ${
      connected ? 'border-emerald-500/30' : 'border-zinc-800 hover:border-zinc-700'
    }`}>
      <div className="flex items-start gap-4">
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${config.color} flex items-center justify-center`}>
          <span className="text-2xl">{config.icon}</span>
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold">{config.name}</h3>
            {connected && (
              <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full">
                Connected
              </span>
            )}
          </div>
          <p className="text-sm text-zinc-400 truncate">{config.description}</p>
          {connected && lastSynced && (
            <p className="text-xs text-zinc-500 mt-1">
              Last synced: {new Date(lastSynced).toLocaleString()}
            </p>
          )}
        </div>
        
        <div>
          {connected ? (
            <button
              onClick={onDisconnect}
              className="text-xs text-zinc-400 hover:text-red-400 transition-colors"
            >
              Disconnect
            </button>
          ) : (
            <button
              onClick={onConnect}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-zinc-900 text-sm font-medium rounded-lg transition-colors"
            >
              Connect
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default IntegrationConnector
