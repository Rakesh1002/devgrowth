import { Lock } from 'lucide-react'
import { cn } from '../../lib/utils'
import { ACHIEVEMENT_METADATA, type AchievementType } from '@devgrowth/shared/schemas'

interface AchievementBadgeProps {
  type: AchievementType
  unlocked: boolean
  unlockedAt?: Date | null
  size?: 'sm' | 'md' | 'lg'
  onClick?: () => void
  className?: string
}

export function AchievementBadge({
  type,
  unlocked,
  unlockedAt,
  size = 'md',
  onClick,
  className,
}: AchievementBadgeProps) {
  const metadata = ACHIEVEMENT_METADATA[type]

  const sizeStyles = {
    sm: 'h-12 w-12 text-lg',
    md: 'h-16 w-16 text-2xl',
    lg: 'h-20 w-20 text-3xl',
  }

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(date))
  }

  return (
    <button
      onClick={onClick}
      className={cn(
        'group flex flex-col items-center gap-2 p-3 rounded-xl transition-all',
        unlocked
          ? 'hover:bg-zinc-800/50 cursor-pointer'
          : 'opacity-50 cursor-default',
        className
      )}
      disabled={!onClick}
    >
      {/* Badge Icon */}
      <div
        className={cn(
          'relative flex items-center justify-center rounded-full transition-all',
          sizeStyles[size],
          unlocked
            ? 'bg-gradient-to-br from-amber-500/20 to-orange-500/20 border-2 border-amber-500/50 shadow-lg shadow-amber-500/20 group-hover:scale-110'
            : 'bg-zinc-800 border-2 border-zinc-700'
        )}
      >
        {unlocked ? (
          <span className="drop-shadow-lg">{metadata.icon}</span>
        ) : (
          <Lock className="h-5 w-5 text-zinc-600" />
        )}

        {/* Unlock glow effect */}
        {unlocked && (
          <div className="absolute inset-0 rounded-full bg-amber-500/10 animate-pulse" />
        )}
      </div>

      {/* Badge Info */}
      <div className="text-center">
        <p
          className={cn(
            'text-xs font-medium',
            unlocked ? 'text-zinc-200' : 'text-zinc-500'
          )}
        >
          {metadata.name}
        </p>
        {size !== 'sm' && (
          <p className="text-[10px] text-zinc-500 mt-0.5 max-w-[100px]">
            {unlocked && unlockedAt
              ? `Unlocked ${formatDate(unlockedAt)}`
              : metadata.description}
          </p>
        )}
      </div>
    </button>
  )
}

interface AchievementGridProps {
  achievements: Array<{
    type: AchievementType
    unlockedAt: Date | null
  }>
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function AchievementGrid({
  achievements,
  size = 'md',
  className,
}: AchievementGridProps) {
  // Create a map of unlocked achievements
  const unlockedMap = new Map(
    achievements.map((a) => [a.type, a.unlockedAt])
  )

  // Get all achievement types
  const allTypes = Object.keys(ACHIEVEMENT_METADATA) as AchievementType[]

  // Count stats
  const unlockedCount = achievements.filter((a) => a.unlockedAt).length
  const totalCount = allTypes.length

  return (
    <div className={className}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-zinc-200">Achievements</h3>
        <span className="text-sm text-zinc-500">
          {unlockedCount}/{totalCount} unlocked
        </span>
      </div>

      {/* Progress */}
      <div className="h-1.5 rounded-full bg-zinc-800 overflow-hidden mb-6">
        <div
          className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-500"
          style={{ width: `${(unlockedCount / totalCount) * 100}%` }}
        />
      </div>

      {/* Grid */}
      <div
        className={cn(
          'grid gap-2',
          size === 'sm' ? 'grid-cols-6' : size === 'md' ? 'grid-cols-4' : 'grid-cols-3'
        )}
      >
        {allTypes.map((type) => {
          const unlockedAt = unlockedMap.get(type)
          return (
            <AchievementBadge
              key={type}
              type={type}
              unlocked={!!unlockedAt}
              unlockedAt={unlockedAt}
              size={size}
            />
          )
        })}
      </div>
    </div>
  )
}

