import { Link, useRouterState } from '@tanstack/react-router'
import {
  LayoutDashboard,
  PenSquare,
  Settings,
  BarChart3,
  Menu,
  X,
  Sparkles,
  ChevronLeft,
  BookOpen,
  Rocket,
  Map,
  Flame,
  Trophy,
  Terminal,
} from 'lucide-react'
import { useState } from 'react'
import { cn } from '../lib/utils'
import { useUserProgress } from '../lib/api-client'

interface DashboardLayoutProps {
  children: React.ReactNode
}

interface NavItem {
  label: string
  href: string
  icon: React.ReactNode
  badge?: string
}

const navItems: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: <LayoutDashboard className="h-5 w-5" />,
  },
  {
    label: 'Editor',
    href: '/editor',
    icon: <PenSquare className="h-5 w-5" />,
  },
  {
    label: 'Resources',
    href: '/resources',
    icon: <BookOpen className="h-5 w-5" />,
  },
  {
    label: 'Analytics',
    href: '/analytics',
    icon: <BarChart3 className="h-5 w-5" />,
  },
]

const toolItems: NavItem[] = [
  {
    label: 'Reddit Post',
    href: '/tools/reddit-post',
    icon: <Rocket className="h-4 w-4" />,
    badge: 'Free',
  },
  {
    label: 'Headline Grader',
    href: '/tools/headline-grader',
    icon: <Terminal className="h-4 w-4" />,
    badge: 'Free',
  },
]

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const routerState = useRouterState()
  const currentPath = routerState.location.pathname

  // Fetch user progress for header
  const { data: progressData } = useUserProgress()
  const userProgress = progressData?.data

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex flex-col bg-zinc-900/95 border-r border-zinc-800 transition-all duration-300 ease-in-out',
          sidebarCollapsed ? 'w-16' : 'w-64',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Logo */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-zinc-800">
          {!sidebarCollapsed && (
            <Link to="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-bold bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                DevGrowth
              </span>
            </Link>
          )}

          {sidebarCollapsed && (
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 mx-auto">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
          )}

          {/* Mobile close button */}
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 rounded-md hover:bg-zinc-800 text-zinc-400"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {/* Main nav */}
          {navItems.map((item) => {
            const isActive = currentPath.startsWith(item.href)
            return (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-gradient-to-r from-violet-500/20 to-fuchsia-500/20 text-violet-300 border border-violet-500/30'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50'
                )}
                onClick={() => setSidebarOpen(false)}
              >
                <span className={cn(isActive && 'text-violet-400')}>
                  {item.icon}
                </span>
                {!sidebarCollapsed && <span>{item.label}</span>}
              </Link>
            )
          })}

          {/* Tools section */}
          {!sidebarCollapsed && (
            <>
              <div className="pt-4 pb-2">
                <span className="px-3 text-xs font-semibold text-zinc-600 uppercase tracking-wider">
                  Free Tools
                </span>
              </div>
              {toolItems.map((item) => {
                const isActive = currentPath === item.href
                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                      isActive
                        ? 'bg-zinc-800 text-zinc-200'
                        : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50'
                    )}
                    onClick={() => setSidebarOpen(false)}
                  >
                    {item.icon}
                    <span className="flex-1">{item.label}</span>
                    {item.badge && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-400">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                )
              })}
            </>
          )}
        </nav>

        {/* Collapse button - desktop only */}
        <div className="hidden lg:block px-3 py-4 border-t border-zinc-800">
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 transition-colors"
          >
            <ChevronLeft
              className={cn(
                'h-4 w-4 transition-transform',
                sidebarCollapsed && 'rotate-180'
              )}
            />
            {!sidebarCollapsed && <span>Collapse</span>}
          </button>
        </div>

        {/* User info */}
        {!sidebarCollapsed && (
          <div className="px-3 py-4 border-t border-zinc-800">
            <Link
              to="/settings"
              className="flex items-center gap-3 px-3 py-2 rounded-lg bg-zinc-800/50 hover:bg-zinc-800 transition-colors"
            >
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white text-sm font-medium">
                U
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-zinc-200 truncate">User</p>
                <p className="text-xs text-zinc-500 truncate">Free Plan</p>
              </div>
              <Settings className="h-4 w-4 text-zinc-500" />
            </Link>
          </div>
        )}
      </aside>

      {/* Main content */}
      <div
        className={cn(
          'transition-all duration-300',
          sidebarCollapsed ? 'lg:pl-16' : 'lg:pl-64'
        )}
      >
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-xl px-4 lg:px-6">
          {/* Mobile menu button */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-md hover:bg-zinc-800 text-zinc-400"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Streak & Level display */}
          {userProgress && (
            <div className="hidden md:flex items-center gap-3">
              {/* Streak */}
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-orange-500/10 border border-orange-500/20">
                <Flame
                  className={cn(
                    'h-4 w-4',
                    userProgress.currentStreak > 0
                      ? 'text-orange-500'
                      : 'text-zinc-500'
                  )}
                />
                <span className="text-sm font-medium text-orange-400">
                  {userProgress.currentStreak}
                </span>
              </div>

              {/* Level */}
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-violet-500/10 border border-violet-500/20">
                <Trophy className="h-4 w-4 text-violet-400" />
                <span className="text-sm font-medium text-violet-400">
                  Lv.{userProgress.level}
                </span>
              </div>

              {/* XP */}
              <span className="text-xs text-zinc-500">
                {userProgress.xp.toLocaleString()} XP
              </span>
            </div>
          )}

          {/* Credits display */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-zinc-800/50 border border-zinc-700">
            <Sparkles className="h-4 w-4 text-violet-400" />
            <span className="text-sm text-zinc-300">
              <span className="font-medium">100</span>{' '}
              <span className="text-zinc-500">credits</span>
            </span>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 lg:p-6">{children}</main>
      </div>
    </div>
  )
}

export default DashboardLayout
