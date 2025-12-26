import { CheckCircle, Circle } from 'lucide-react'
import { cn } from '../../lib/utils'
import type { RoadmapTask } from '@devgrowth/shared/schemas'

interface TaskNodeProps {
  task: RoadmapTask
  isSelected?: boolean
  color: string
  onComplete: () => void
  onClick: () => void
}

export function TaskNode({
  task,
  isSelected,
  color,
  onComplete,
  onClick,
}: TaskNodeProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'relative rounded-lg p-2 cursor-pointer transition-all duration-200',
        'border hover:shadow-lg',
        task.completed
          ? 'opacity-60 border-zinc-800 bg-zinc-900/30'
          : 'bg-zinc-900/50 hover:bg-zinc-800/50',
        isSelected
          ? 'ring-2 ring-violet-500 border-violet-500/50'
          : 'border-zinc-800'
      )}
      style={{
        borderLeftColor: !task.completed ? color : undefined,
        borderLeftWidth: !task.completed ? '3px' : undefined,
      }}
    >
      {/* Complete Button */}
      <button
        onClick={(e) => {
          e.stopPropagation()
          onComplete()
        }}
        className="absolute -top-1 -right-1"
      >
        {task.completed ? (
          <CheckCircle className="h-5 w-5 text-emerald-400 bg-zinc-900 rounded-full" />
        ) : (
          <Circle className="h-5 w-5 text-zinc-600 hover:text-zinc-400 bg-zinc-900 rounded-full transition-colors" />
        )}
      </button>

      {/* Task Content */}
      <div className="pr-4">
        <p
          className={cn(
            'text-xs font-medium line-clamp-2',
            task.completed ? 'text-zinc-500 line-through' : 'text-zinc-200'
          )}
        >
          {task.title}
        </p>

        {/* Category indicator */}
        <div className="flex items-center gap-1 mt-1">
          <div
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: color }}
          />
          <span className="text-[10px] text-zinc-500 capitalize truncate">
            {task.category}
          </span>
        </div>
      </div>

      {/* Template indicator */}
      {task.template && (
        <div className="absolute bottom-1 right-1">
          <span className="text-[8px] px-1 py-0.5 rounded bg-violet-500/20 text-violet-400">
            TEMPLATE
          </span>
        </div>
      )}
    </div>
  )
}

