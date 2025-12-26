import { useState } from 'react'
import {
  CheckCircle,
  Circle,
  ChevronLeft,
  ChevronRight,
  Calendar,
} from 'lucide-react'
import { cn } from '../../lib/utils'
import { TaskNode } from './TaskNode'
import type { RoadmapTask, RoadmapCategory } from '@devgrowth/shared/schemas'

interface TimelineViewProps {
  tasks: RoadmapTask[]
  onCompleteTask: (taskId: string, completed: boolean) => void
  onSelectTask: (task: RoadmapTask) => void
  selectedTaskId?: string
  className?: string
}

const WEEK_LABELS = ['Week 1', 'Week 2', 'Week 3', 'Week 4']
const WEEK_DESCRIPTIONS = [
  'Quick Wins & Setup',
  'Content Foundation',
  'Community & Outreach',
  'Launch & Scale',
]

const CATEGORY_COLORS: Record<RoadmapCategory, string> = {
  reddit: '#f97316',
  producthunt: '#f59e0b',
  seo: '#22c55e',
  email: '#3b82f6',
  content: '#a855f7',
  social: '#ec4899',
  community: '#06b6d4',
  other: '#71717a',
}

export function TimelineView({
  tasks,
  onCompleteTask,
  onSelectTask,
  selectedTaskId,
  className,
}: TimelineViewProps) {
  const [currentWeek, setCurrentWeek] = useState(1)

  // Group tasks by day
  const tasksByDay = tasks.reduce(
    (acc, task) => {
      if (!acc[task.day]) acc[task.day] = []
      acc[task.day].push(task)
      return acc
    },
    {} as Record<number, RoadmapTask[]>
  )

  // Get days for current week
  const weekStart = (currentWeek - 1) * 7 + 1
  const weekEnd = currentWeek * 7
  const daysInWeek = Array.from({ length: 7 }, (_, i) => weekStart + i)

  // Calculate week progress
  const weekTasks = tasks.filter(
    (t) => t.day >= weekStart && t.day <= weekEnd
  )
  const weekCompleted = weekTasks.filter((t) => t.completed).length
  const weekProgress =
    weekTasks.length > 0
      ? Math.round((weekCompleted / weekTasks.length) * 100)
      : 0

  return (
    <div className={cn('space-y-6', className)}>
      {/* Week Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentWeek((w) => Math.max(1, w - 1))}
          disabled={currentWeek === 1}
          className={cn(
            'flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
            currentWeek === 1
              ? 'text-zinc-600 cursor-not-allowed'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
          )}
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </button>

        <div className="text-center">
          <h3 className="text-lg font-bold text-zinc-100">
            {WEEK_LABELS[currentWeek - 1]}
          </h3>
          <p className="text-sm text-zinc-500">
            {WEEK_DESCRIPTIONS[currentWeek - 1]}
          </p>
        </div>

        <button
          onClick={() => setCurrentWeek((w) => Math.min(4, w + 1))}
          disabled={currentWeek === 4}
          className={cn(
            'flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
            currentWeek === 4
              ? 'text-zinc-600 cursor-not-allowed'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
          )}
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Week Progress */}
      <div className="flex items-center gap-4 p-4 rounded-xl bg-zinc-900/50 border border-zinc-800">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-zinc-400">Week Progress</span>
            <span className="text-sm font-medium text-zinc-300">
              {weekCompleted}/{weekTasks.length} tasks
            </span>
          </div>
          <div className="h-2 rounded-full bg-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all duration-500"
              style={{ width: `${weekProgress}%` }}
            />
          </div>
        </div>
        <div className="text-2xl font-bold text-violet-400">{weekProgress}%</div>
      </div>

      {/* Week Dots Navigation */}
      <div className="flex justify-center gap-2">
        {[1, 2, 3, 4].map((week) => {
          const weekTasksCount = tasks.filter(
            (t) => t.day > (week - 1) * 7 && t.day <= week * 7
          )
          const completedCount = weekTasksCount.filter((t) => t.completed).length
          const isComplete = completedCount === weekTasksCount.length && weekTasksCount.length > 0

          return (
            <button
              key={week}
              onClick={() => setCurrentWeek(week)}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-lg transition-all',
                week === currentWeek
                  ? 'bg-violet-500/20 border border-violet-500/30'
                  : 'hover:bg-zinc-800'
              )}
            >
              {isComplete ? (
                <CheckCircle className="h-4 w-4 text-emerald-400" />
              ) : (
                <Circle className="h-4 w-4 text-zinc-500" />
              )}
              <span
                className={cn(
                  'text-sm font-medium',
                  week === currentWeek ? 'text-violet-300' : 'text-zinc-500'
                )}
              >
                W{week}
              </span>
            </button>
          )
        })}
      </div>

      {/* Timeline Grid */}
      <div className="relative">
        {/* Timeline Line */}
        <div className="absolute top-10 left-0 right-0 h-1 bg-zinc-800 rounded-full" />
        <div
          className="absolute top-10 left-0 h-1 bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full transition-all duration-500"
          style={{ width: `${weekProgress}%` }}
        />

        {/* Day Columns */}
        <div className="grid grid-cols-7 gap-2">
          {daysInWeek.map((day) => {
            const dayTasks = tasksByDay[day] || []
            const allCompleted = dayTasks.length > 0 && dayTasks.every((t) => t.completed)

            return (
              <div key={day} className="space-y-2">
                {/* Day Header */}
                <div className="text-center pb-6">
                  <div
                    className={cn(
                      'inline-flex items-center justify-center h-8 w-8 rounded-full border-2 text-sm font-medium transition-all',
                      allCompleted
                        ? 'border-emerald-500 bg-emerald-500/20 text-emerald-400'
                        : dayTasks.length > 0
                          ? 'border-violet-500 bg-violet-500/20 text-violet-300'
                          : 'border-zinc-700 bg-zinc-800 text-zinc-500'
                    )}
                  >
                    {day}
                  </div>
                </div>

                {/* Day Tasks */}
                <div className="space-y-2 min-h-[120px]">
                  {dayTasks.map((task) => (
                    <TaskNode
                      key={task.id}
                      task={task}
                      isSelected={task.id === selectedTaskId}
                      color={CATEGORY_COLORS[task.category]}
                      onComplete={() => onCompleteTask(task.id, !task.completed)}
                      onClick={() => onSelectTask(task)}
                    />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Category Legend */}
      <div className="flex flex-wrap justify-center gap-4 pt-4">
        {Object.entries(CATEGORY_COLORS).map(([category, color]) => (
          <div key={category} className="flex items-center gap-2">
            <div
              className="h-3 w-3 rounded"
              style={{ backgroundColor: color }}
            />
            <span className="text-xs text-zinc-500 capitalize">{category}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

