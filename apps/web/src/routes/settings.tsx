import { createFileRoute } from '@tanstack/react-router'
import { DashboardLayout } from '../components/DashboardLayout'
import { User, CreditCard, Key, Bell } from 'lucide-react'

export const Route = createFileRoute('/settings')({
  component: SettingsPage,
})

function SettingsPage() {
  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto">
        {/* Page header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-zinc-100">Settings</h1>
          <p className="mt-1 text-zinc-400">
            Manage your account and preferences.
          </p>
        </div>

        {/* Settings sections */}
        <div className="space-y-6">
          {/* Profile section */}
          <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-800 flex items-center gap-3">
              <User className="h-5 w-5 text-violet-400" />
              <h2 className="text-lg font-semibold text-zinc-200">Profile</h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">
                  Display Name
                </label>
                <input
                  type="text"
                  defaultValue="User"
                  className="w-full px-4 py-2.5 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-200 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  defaultValue="user@example.com"
                  className="w-full px-4 py-2.5 rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-200 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
                />
              </div>
              <button className="px-4 py-2 rounded-lg bg-violet-500 text-white text-sm font-medium hover:bg-violet-600 transition-colors">
                Save Changes
              </button>
            </div>
          </section>

          {/* Billing section */}
          <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-800 flex items-center gap-3">
              <CreditCard className="h-5 w-5 text-violet-400" />
              <h2 className="text-lg font-semibold text-zinc-200">
                Billing & Credits
              </h2>
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between p-4 rounded-lg bg-zinc-800/50 mb-4">
                <div>
                  <p className="text-sm text-zinc-400">Current Plan</p>
                  <p className="text-lg font-semibold text-zinc-200">
                    Free Plan
                  </p>
                </div>
                <button className="px-4 py-2 rounded-lg bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white text-sm font-medium hover:from-violet-600 hover:to-fuchsia-600 transition-all">
                  Upgrade to Pro
                </button>
              </div>
              <div className="flex items-center justify-between p-4 rounded-lg bg-zinc-800/50">
                <div>
                  <p className="text-sm text-zinc-400">Available Credits</p>
                  <p className="text-lg font-semibold text-zinc-200">
                    100 credits
                  </p>
                </div>
                <button className="px-4 py-2 rounded-lg bg-zinc-700 text-zinc-200 text-sm font-medium hover:bg-zinc-600 transition-colors">
                  Buy Credits
                </button>
              </div>
            </div>
          </section>

          {/* API Keys section */}
          <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-800 flex items-center gap-3">
              <Key className="h-5 w-5 text-violet-400" />
              <h2 className="text-lg font-semibold text-zinc-200">API Keys</h2>
            </div>
            <div className="p-6">
              <p className="text-sm text-zinc-400 mb-4">
                Use API keys to access DevGrowth from your own applications.
              </p>
              <button className="px-4 py-2 rounded-lg bg-zinc-700 text-zinc-200 text-sm font-medium hover:bg-zinc-600 transition-colors">
                Generate New Key
              </button>
            </div>
          </section>

          {/* Notifications section */}
          <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-800 flex items-center gap-3">
              <Bell className="h-5 w-5 text-violet-400" />
              <h2 className="text-lg font-semibold text-zinc-200">
                Notifications
              </h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-zinc-200">
                    Email notifications
                  </p>
                  <p className="text-xs text-zinc-500">
                    Receive updates about your projects
                  </p>
                </div>
                <button
                  role="switch"
                  aria-checked="true"
                  className="relative inline-flex h-6 w-11 items-center rounded-full bg-violet-500"
                >
                  <span className="inline-block h-4 w-4 translate-x-6 transform rounded-full bg-white transition" />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-zinc-200">
                    Marketing emails
                  </p>
                  <p className="text-xs text-zinc-500">
                    Tips and product updates
                  </p>
                </div>
                <button
                  role="switch"
                  aria-checked="false"
                  className="relative inline-flex h-6 w-11 items-center rounded-full bg-zinc-700"
                >
                  <span className="inline-block h-4 w-4 translate-x-1 transform rounded-full bg-white transition" />
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </DashboardLayout>
  )
}

