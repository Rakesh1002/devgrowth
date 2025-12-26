import { Flame } from 'lucide-react'
import { cn } from '../../lib/utils'

interface StreakCounterProps {
  currentStreak: number
  longestStreak: number
  className?: string
}

export function StreakCounter({
  currentStreak,
  longestStreak,
  className,
}: StreakCounterProps) {
  // Determine streak "heat" level
  const getHeatLevel = (streak: number) => {
    if (streak >= 30) return 'epic'
    if (streak >= 14) return 'hot'
    if (streak >= 7) return 'warm'
    if (streak > 0) return 'starting'
    return 'cold'
  }

  const heatLevel = getHeatLevel(currentStreak)

  const heatStyles = {
    epic: {
      flame: 'text-amber-400 animate-pulse',
      bg: 'from-amber-500/30 to-orange-500/30',
      border: 'border-amber-500/50',
      text: 'text-amber-400',
    },
    hot: {
      flame: 'text-orange-400',
      bg: 'from-orange-500/20 to-red-500/20',
      border: 'border-orange-500/40',
      text: 'text-orange-400',
    },
    warm: {
      flame: 'text-yellow-400',
      bg: 'from-yellow-500/15 to-orange-500/15',
      border: 'border-yellow-500/30',
      text: 'text-yellow-400',
    },
    starting: {
      flame: 'text-zinc-400',
      bg: 'from-zinc-500/10 to-zinc-500/10',
      border: 'border-zinc-700',
      text: 'text-zinc-300',
    },
    cold: {
      flame: 'text-zinc-600',
      bg: 'from-zinc-800/50 to-zinc-800/50',
      border: 'border-zinc-800',
      text: 'text-zinc-500',
    },
  }

  const style = heatStyles[heatLevel]

  return (
    <div
      className={cn(
        'rounded-xl p-4 border bg-gradient-to-br',
        style.bg,
        style.border,
        className
      )}
    >
      <div className="flex items-center gap-4">
        {/* Flame Icon */}
        <div className="relative">
          <Flame className={cn('h-10 w-10', style.flame)} />
          {currentStreak >= 7 && (
            <Flame
              className={cn(
                'h-6 w-6 absolute -top-2 -right-1 opacity-60',
                style.flame
              )}
            />
          )}
          {currentStreak >= 14 && (
            <Flame
              className={cn(
                'h-4 w-4 absolute -top-3 left-0 opacity-40',
                style.flame
              )}
            />
          )}
        </div>

        {/* Streak Count */}
        <div className="flex-1">
          <div className="flex items-baseline gap-2">
            <span className={cn('text-3xl font-bold', style.text)}>
              {currentStreak}
            </span>
            <span className="text-sm text-zinc-500">day streak</span>
          </div>
          {longestStreak > currentStreak && (
            <p className="text-xs text-zinc-500 mt-1">
              Best: {longestStreak} days
            </p>
          )}
        </div>

        {/* Milestone Badge */}
        {currentStreak >= 7 && (
          <div
            className={cn(
              'px-3 py-1 rounded-full text-xs font-medium',
              currentStreak >= 30
                ? 'bg-amber-500/20 text-amber-400'
                : currentStreak >= 14
                  ? 'bg-orange-500/20 text-orange-400'
                  : 'bg-yellow-500/20 text-yellow-400'
            )}
          >
            {currentStreak >= 30
              ? '🔥 On Fire!'
              : currentStreak >= 14
                ? '🔥 Hot Streak!'
                : '🔥 Keep Going!'}
          </div>
        )}
      </div>

      {/* Streak Visual */}
      <div className="flex gap-1 mt-4">
        {Array.from({ length: 7 }, (_, i) => {
          const isActive = i < (currentStreak % 7 || (currentStreak >= 7 ? 7 : 0))
          return (
            <div
              key={i}
              className={cn(
                'flex-1 h-1.5 rounded-full transition-all',
                isActive ? 'bg-gradient-to-r from-orange-500 to-amber-500' : 'bg-zinc-800'
              )}
            />
          )
        })}
      </div>
      <p className="text-xs text-zinc-500 mt-2 text-center">
        {7 - (currentStreak % 7 || 7)} days to next milestone
      </p>
    </div>
  )
}

