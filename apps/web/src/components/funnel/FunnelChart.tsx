import { cn } from '../../lib/utils'
import { Eye, Lightbulb, Scale, MousePointerClick } from 'lucide-react'
import type { RoadmapTask, FunnelStage } from '@devgrowth/shared/schemas'

interface FunnelChartProps {
  tasks: RoadmapTask[]
  onStageClick?: (stage: FunnelStage) => void
  selectedStage?: FunnelStage
  className?: string
}

interface FunnelStageConfig {
  label: string
  description: string
  icon: React.ReactNode
  color: string
  bgGradient: string
}

const FUNNEL_STAGES: Record<FunnelStage, FunnelStageConfig> = {
  awareness: {
    label: 'Awareness',
    description: 'TOFU - Get discovered',
    icon: <Eye className="h-5 w-5" />,
    color: '#06b6d4',
    bgGradient: 'from-cyan-500/20 to-cyan-500/5',
  },
  interest: {
    label: 'Interest',
    description: 'MOFU - Capture attention',
    icon: <Lightbulb className="h-5 w-5" />,
    color: '#8b5cf6',
    bgGradient: 'from-violet-500/20 to-violet-500/5',
  },
  decision: {
    label: 'Decision',
    description: 'BOFU - Convince to buy',
    icon: <Scale className="h-5 w-5" />,
    color: '#f59e0b',
    bgGradient: 'from-amber-500/20 to-amber-500/5',
  },
  action: {
    label: 'Action',
    description: 'Convert & retain',
    icon: <MousePointerClick className="h-5 w-5" />,
    color: '#22c55e',
    bgGradient: 'from-emerald-500/20 to-emerald-500/5',
  },
}

export function FunnelChart({
  tasks,
  onStageClick,
  selectedStage,
  className,
}: FunnelChartProps) {
  // Count tasks per stage
  const stageCounts = tasks.reduce(
    (acc, task) => {
      if (task.funnelStage) {
        if (!acc[task.funnelStage]) {
          acc[task.funnelStage] = { total: 0, completed: 0 }
        }
        acc[task.funnelStage].total++
        if (task.completed) {
          acc[task.funnelStage].completed++
        }
      }
      return acc
    },
    {} as Record<string, { total: number; completed: number }>
  )

  const stages = Object.entries(FUNNEL_STAGES) as [FunnelStage, FunnelStageConfig][]
  const maxWidth = 100
  const minWidth = 40

  return (
    <div className={cn('space-y-2', className)}>
      {stages.map(([stage, config], index) => {
        const counts = stageCounts[stage] || { total: 0, completed: 0 }
        const progress = counts.total > 0 ? (counts.completed / counts.total) * 100 : 0
        const width = maxWidth - (index * (maxWidth - minWidth)) / (stages.length - 1)
        const isSelected = selectedStage === stage

        return (
          <div
            key={stage}
            className="flex flex-col items-center"
            style={{ paddingLeft: `${(100 - width) / 2}%`, paddingRight: `${(100 - width) / 2}%` }}
          >
            <button
              onClick={() => onStageClick?.(stage)}
              className={cn(
                'w-full relative rounded-xl p-4 transition-all duration-300',
                'border hover:shadow-lg cursor-pointer',
                `bg-gradient-to-b ${config.bgGradient}`,
                isSelected
                  ? 'border-2 shadow-lg'
                  : 'border-zinc-800 hover:border-zinc-700'
              )}
              style={{
                borderColor: isSelected ? config.color : undefined,
                boxShadow: isSelected ? `0 0 20px ${config.color}30` : undefined,
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-lg"
                    style={{ backgroundColor: `${config.color}30`, color: config.color }}
                  >
                    {config.icon}
                  </div>
                  <div className="text-left">
                    <h4 className="font-semibold text-zinc-200">{config.label}</h4>
                    <p className="text-xs text-zinc-500">{config.description}</p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-lg font-bold" style={{ color: config.color }}>
                    {counts.completed}/{counts.total}
                  </p>
                  <p className="text-xs text-zinc-500">tasks</p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mt-3 h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${progress}%`,
                    backgroundColor: config.color,
                  }}
                />
              </div>
            </button>

            {/* Arrow connector */}
            {index < stages.length - 1 && (
              <div className="py-1">
                <svg
                  className="h-4 w-4 text-zinc-700"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 16l-6-6h12l-6 6z" />
                </svg>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

