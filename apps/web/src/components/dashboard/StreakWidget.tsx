import { Flame, Trophy, Star, TrendingUp, Zap, Target } from 'lucide-react'
import { cn } from '../../lib/utils'
import { LEVEL_THRESHOLDS, ACHIEVEMENT_METADATA, type AchievementType } from '@devgrowth/shared/schemas'

interface StreakWidgetProps {
  currentStreak: number
  longestStreak: number
  level: number
  xp: number
  totalTasksCompleted: number
  recentAchievements?: Array<{
    type: AchievementType
    unlockedAt: string | null
  }>
}

export function StreakWidget({
  currentStreak,
  longestStreak,
  level,
  xp,
  totalTasksCompleted,
  recentAchievements = [],
}: StreakWidgetProps) {
  // Calculate XP progress to next level
  const currentLevelThreshold = level > 0 ? LEVEL_THRESHOLDS[level - 1] : 0
  const nextLevelThreshold = level < LEVEL_THRESHOLDS.length ? LEVEL_THRESHOLDS[level] : xp
  const xpInCurrentLevel = xp - currentLevelThreshold
  const xpRequiredForNextLevel = nextLevelThreshold - currentLevelThreshold
  const xpProgress = Math.min(100, (xpInCurrentLevel / xpRequiredForNextLevel) * 100)
  const xpToNextLevel = nextLevelThreshold - xp

  // Get streak flame color based on streak length
  const getFlameColor = () => {
    if (currentStreak >= 30) return 'text-violet-500'
    if (currentStreak >= 14) return 'text-orange-500'
    if (currentStreak >= 7) return 'text-amber-500'
    return 'text-zinc-400'
  }

  // Get streak message
  const getStreakMessage = () => {
    if (currentStreak === 0) return 'Start your streak today!'
    if (currentStreak < 7) return `${7 - currentStreak} days to 🏆 7-Day Streak`
    if (currentStreak < 14) return `${14 - currentStreak} days to 🔥 14-Day Streak`
    if (currentStreak < 30) return `${30 - currentStreak} days to ⚡ 30-Day Streak`
    return "You're on fire! Keep going!"
  }

  // Recent achievements to display (last 3)
  const displayAchievements = recentAchievements.slice(0, 3)

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 overflow-hidden">
      {/* Main stats */}
      <div className="p-6">
        <div className="grid grid-cols-2 gap-6">
          {/* Streak */}
          <div className="text-center">
            <div className="relative inline-flex items-center justify-center w-20 h-20 rounded-full bg-zinc-800/50">
              <Flame className={cn('h-10 w-10', getFlameColor())} />
              {currentStreak > 0 && (
                <div className="absolute -bottom-1 -right-1 flex items-center justify-center w-8 h-8 rounded-full bg-zinc-900 border-2 border-zinc-800">
                  <span className="text-sm font-bold text-zinc-100">{currentStreak}</span>
                </div>
              )}
            </div>
            <div className="mt-3">
              <div className="text-2xl font-bold text-zinc-100">{currentStreak} days</div>
              <div className="text-xs text-zinc-500">Current Streak</div>
            </div>
            <div className="mt-1 text-xs text-zinc-600">
              Best: {longestStreak} days
            </div>
          </div>

          {/* Level & XP */}
          <div className="text-center">
            <div className="relative inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-violet-500/20 to-fuchsia-500/20 border-2 border-violet-500/30">
              <Trophy className="h-8 w-8 text-violet-400" />
              <div className="absolute -bottom-1 -right-1 flex items-center justify-center w-8 h-8 rounded-full bg-violet-600 border-2 border-zinc-900">
                <span className="text-sm font-bold text-white">{level}</span>
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl font-bold text-zinc-100">Level {level}</div>
              <div className="text-xs text-zinc-500">{xp.toLocaleString()} XP</div>
            </div>
          </div>
        </div>

        {/* XP Progress bar */}
        <div className="mt-6">
          <div className="flex justify-between text-xs text-zinc-500 mb-1.5">
            <span className="flex items-center gap-1">
              <Star className="h-3.5 w-3.5 text-violet-400" />
              Progress to Level {level + 1}
            </span>
            <span>{xpToNextLevel} XP needed</span>
          </div>
          <div className="h-2.5 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full transition-all duration-500"
              style={{ width: `${xpProgress}%` }}
            />
          </div>
        </div>

        {/* Streak motivation */}
        <div className="mt-4 p-3 rounded-lg bg-zinc-800/50 border border-zinc-700/50">
          <p className="text-sm text-zinc-400 text-center">
            {getStreakMessage()}
          </p>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 divide-x divide-zinc-800 border-t border-zinc-800">
        <div className="p-4 text-center">
          <div className="flex items-center justify-center gap-1.5 text-zinc-400 mb-1">
            <Target className="h-4 w-4" />
            <span className="text-xs">Tasks Done</span>
          </div>
          <div className="text-xl font-bold text-zinc-100">{totalTasksCompleted}</div>
        </div>
        <div className="p-4 text-center">
          <div className="flex items-center justify-center gap-1.5 text-zinc-400 mb-1">
            <Zap className="h-4 w-4" />
            <span className="text-xs">Achievements</span>
          </div>
          <div className="text-xl font-bold text-zinc-100">{recentAchievements.length}</div>
        </div>
      </div>

      {/* Recent achievements */}
      {displayAchievements.length > 0 && (
        <div className="px-6 py-4 border-t border-zinc-800 bg-zinc-800/30">
          <div className="text-xs text-zinc-500 mb-3">Recent Achievements</div>
          <div className="flex items-center gap-2">
            {displayAchievements.map((achievement) => {
              const meta = ACHIEVEMENT_METADATA[achievement.type]
              return (
                <div
                  key={achievement.type}
                  className="group relative flex items-center justify-center w-10 h-10 rounded-full bg-violet-500/20 border border-violet-500/30"
                >
                  <span className="text-lg">{meta?.icon || '🏆'}</span>
                  {/* Tooltip */}
                  <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                    <div className="px-2 py-1 rounded bg-zinc-800 border border-zinc-700 text-xs text-zinc-200 whitespace-nowrap">
                      {meta?.name || achievement.type}
                    </div>
                  </div>
                </div>
              )
            })}
            {recentAchievements.length > 3 && (
              <div className="flex items-center justify-center w-10 h-10 rounded-full bg-zinc-800 text-xs text-zinc-400">
                +{recentAchievements.length - 3}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// Compact inline version for header/sidebar
export function StreakBadge({
  streak,
  level,
  xp,
}: {
  streak: number
  level: number
  xp: number
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-orange-500/20 border border-orange-500/30">
        <Flame className={cn('h-4 w-4', streak > 0 ? 'text-orange-500' : 'text-zinc-500')} />
        <span className="text-sm font-medium text-orange-400">{streak}</span>
      </div>
      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-violet-500/20 border border-violet-500/30">
        <Trophy className="h-4 w-4 text-violet-400" />
        <span className="text-sm font-medium text-violet-400">Lv.{level}</span>
      </div>
      <div className="text-xs text-zinc-500">
        {xp.toLocaleString()} XP
      </div>
    </div>
  )
}

