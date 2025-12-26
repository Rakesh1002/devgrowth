import { motion } from 'framer-motion'
import {
  ExternalLink,
  BookOpen,
  Loader2,
  X,
  MessageSquare,
  Search,
  Mail,
  Users,
  Share2,
  Megaphone,
  Globe,
  Target,
  DollarSign,
  Lightbulb,
} from 'lucide-react'
import { Button } from '../ui/button'
import { useResourcesForTask } from '../../lib/api-client'
import type { GtmResource } from '@devgrowth/shared/schemas'
import { cn } from '../../lib/utils'

interface ContextualResourcesProps {
  taskId: string
  onClose: () => void
}

const CATEGORY_CONFIG: Record<string, { icon: any; color: string }> = {
  reddit: { icon: MessageSquare, color: 'text-orange-400' },
  producthunt: { icon: Megaphone, color: 'text-amber-400' },
  seo: { icon: Search, color: 'text-emerald-400' },
  email: { icon: Mail, color: 'text-purple-400' },
  content: { icon: BookOpen, color: 'text-blue-400' },
  social: { icon: Share2, color: 'text-pink-400' },
  community: { icon: Users, color: 'text-teal-400' },
  sales: { icon: DollarSign, color: 'text-green-400' },
  pricing: { icon: DollarSign, color: 'text-yellow-400' },
  landing_pages: { icon: Globe, color: 'text-indigo-400' },
  idea_validation: { icon: Lightbulb, color: 'text-amber-400' },
  user_research: { icon: Users, color: 'text-cyan-400' },
  other: { icon: Target, color: 'text-zinc-400' },
}

const FUNNEL_STAGE_LABELS: Record<string, string> = {
  awareness: 'Awareness',
  interest: 'Interest',
  decision: 'Decision',
  action: 'Action',
}

export function ContextualResources({ taskId, onClose }: ContextualResourcesProps) {
  const { data, isLoading } = useResourcesForTask(taskId)

  const task = data?.data?.task
  const resources = data?.data?.resources || []

  if (isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 20 }}
        className="fixed right-0 top-0 bottom-0 w-96 bg-zinc-900 border-l border-zinc-800 shadow-2xl z-50 flex items-center justify-center"
      >
        <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="fixed right-0 top-0 bottom-0 w-96 bg-zinc-900 border-l border-zinc-800 shadow-2xl z-50 flex flex-col"
    >
      {/* Header */}
      <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-zinc-100">
            Helpful Resources
          </h2>
          {task && (
            <p className="text-sm text-zinc-400 truncate">{task.title}</p>
          )}
        </div>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Resources List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {resources.length === 0 ? (
          <div className="text-center py-8 text-zinc-500">
            <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No resources found for this task.</p>
            <p className="text-sm mt-1">
              Check back as we add more resources!
            </p>
          </div>
        ) : (
          resources.map((resource: GtmResource) => {
            const config = CATEGORY_CONFIG[resource.category] || CATEGORY_CONFIG.other
            const Icon = config.icon

            return (
              <motion.a
                key={resource.id}
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="block p-4 rounded-xl border border-zinc-800 bg-zinc-900/50 hover:border-zinc-700 hover:bg-zinc-800/50 transition-all group"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={cn(
                      'w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0',
                      'bg-zinc-800 group-hover:bg-zinc-700'
                    )}
                  >
                    <Icon className={cn('h-5 w-5', config.color)} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-medium text-zinc-100 group-hover:text-white line-clamp-2">
                        {resource.title}
                      </h3>
                      <ExternalLink className="h-4 w-4 text-zinc-500 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    {resource.description && (
                      <p className="text-sm text-zinc-400 mt-1 line-clamp-2">
                        {resource.description}
                      </p>
                    )}
                    <div className="flex items-center gap-2 mt-2">
                      <span className="px-2 py-0.5 text-xs rounded bg-zinc-800 text-zinc-300 capitalize">
                        {resource.category.replace('_', ' ')}
                      </span>
                      {resource.funnelStage && (
                        <span className="px-2 py-0.5 text-xs rounded bg-violet-500/10 text-violet-400">
                          {FUNNEL_STAGE_LABELS[resource.funnelStage]}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </motion.a>
            )
          })
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-zinc-800">
        <p className="text-xs text-zinc-500 text-center">
          Curated from top marketing resources
        </p>
      </div>
    </motion.div>
  )
}

