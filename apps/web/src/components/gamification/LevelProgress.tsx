import { Star, Zap } from 'lucide-react'
import { cn } from '../../lib/utils'
import { LEVEL_THRESHOLDS, XP_REWARDS } from '@devgrowth/shared/schemas'

interface LevelProgressProps {
  level: number
  xp: number
  totalTasksCompleted: number
  className?: string
}

const LEVEL_TITLES: Record<number, string> = {
  1: 'Marketing Newbie',
  2: 'Growth Apprentice',
  3: 'Marketing Practitioner',
  4: 'Growth Specialist',
  5: 'Marketing Expert',
  6: 'Growth Master',
  7: 'Marketing Guru',
  8: 'Growth Wizard',
  9: 'Marketing Legend',
  10: 'Growth Unicorn',
}

const LEVEL_COLORS: Record<number, { primary: string; secondary: string; glow: string }> = {
  1: { primary: 'from-zinc-400 to-zinc-500', secondary: 'text-zinc-400', glow: 'shadow-zinc-500/20' },
  2: { primary: 'from-green-400 to-emerald-500', secondary: 'text-emerald-400', glow: 'shadow-emerald-500/20' },
  3: { primary: 'from-blue-400 to-cyan-500', secondary: 'text-cyan-400', glow: 'shadow-cyan-500/20' },
  4: { primary: 'from-purple-400 to-violet-500', secondary: 'text-violet-400', glow: 'shadow-violet-500/20' },
  5: { primary: 'from-amber-400 to-orange-500', secondary: 'text-orange-400', glow: 'shadow-orange-500/30' },
  6: { primary: 'from-rose-400 to-pink-500', secondary: 'text-pink-400', glow: 'shadow-pink-500/20' },
  7: { primary: 'from-indigo-400 to-purple-500', secondary: 'text-indigo-400', glow: 'shadow-indigo-500/20' },
  8: { primary: 'from-teal-400 to-cyan-500', secondary: 'text-teal-400', glow: 'shadow-teal-500/20' },
  9: { primary: 'from-orange-400 to-red-500', secondary: 'text-red-400', glow: 'shadow-red-500/30' },
  10: { primary: 'from-amber-300 via-yellow-400 to-amber-500', secondary: 'text-amber-400', glow: 'shadow-amber-500/50' },
}

export function LevelProgress({
  level,
  xp,
  totalTasksCompleted,
  className,
}: LevelProgressProps) {
  // Calculate XP progress to next level
  const currentLevelXP = LEVEL_THRESHOLDS[level - 1] || 0
  const nextLevelXP = LEVEL_THRESHOLDS[level] || LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1]
  const xpInCurrentLevel = xp - currentLevelXP
  const xpNeededForLevel = nextLevelXP - currentLevelXP
  const progress = Math.min(100, Math.round((xpInCurrentLevel / xpNeededForLevel) * 100))

  const levelColor = LEVEL_COLORS[Math.min(level, 10)]
  const title = LEVEL_TITLES[Math.min(level, 10)]

  return (
    <div
      className={cn(
        'rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 overflow-hidden',
        className
      )}
    >
      {/* Level Badge */}
      <div className="flex items-center gap-4 mb-4">
        <div
          className={cn(
            'relative flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br shadow-lg',
            levelColor.primary,
            levelColor.glow
          )}
        >
          {level >= 10 ? (
            <Star className="h-7 w-7 text-white animate-pulse" />
          ) : (
            <span className="text-2xl font-bold text-white">{level}</span>
          )}
          {level >= 5 && (
            <div className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-amber-500">
              <Star className="h-3 w-3 text-white" />
            </div>
          )}
        </div>

        <div className="flex-1">
          <h3 className={cn('font-bold text-lg', levelColor.secondary)}>
            Level {level}
          </h3>
          <p className="text-sm text-zinc-400">{title}</p>
        </div>

        <div className="text-right">
          <div className="flex items-center gap-1">
            <Zap className="h-4 w-4 text-violet-400" />
            <span className="text-lg font-bold text-violet-400">{xp}</span>
          </div>
          <p className="text-xs text-zinc-500">Total XP</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs">
          <span className="text-zinc-500">
            {xpInCurrentLevel} / {xpNeededForLevel} XP
          </span>
          <span className="text-zinc-400">Level {level + 1}</span>
        </div>
        <div className="h-2 rounded-full bg-zinc-800 overflow-hidden">
          <div
            className={cn(
              'h-full rounded-full bg-gradient-to-r transition-all duration-500',
              levelColor.primary
            )}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-zinc-800">
        <div className="text-center">
          <p className="text-lg font-bold text-zinc-200">{totalTasksCompleted}</p>
          <p className="text-xs text-zinc-500">Tasks Done</p>
        </div>
        <div className="text-center">
          <p className="text-lg font-bold text-zinc-200">+{XP_REWARDS.TASK_COMPLETE}</p>
          <p className="text-xs text-zinc-500">XP/Task</p>
        </div>
        <div className="text-center">
          <p className="text-lg font-bold text-zinc-200">{nextLevelXP - xp}</p>
          <p className="text-xs text-zinc-500">XP to Next</p>
        </div>
      </div>
    </div>
  )
}

