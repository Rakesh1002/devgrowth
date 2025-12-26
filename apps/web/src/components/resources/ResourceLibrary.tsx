import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  ExternalLink,
  Search,
  Filter,
  Loader2,
  BookOpen,
  MessageSquare,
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
import { Input } from '../ui/input'
import { useResources, useResourceCategories } from '../../lib/api-client'
import type { GtmResource, ResourceCategory, FunnelStage } from '@devgrowth/shared/schemas'
import { cn } from '../../lib/utils'

const CATEGORY_CONFIG: Record<string, { icon: any; color: string; label: string }> = {
  reddit: { icon: MessageSquare, color: 'text-orange-400', label: 'Reddit' },
  producthunt: { icon: Megaphone, color: 'text-amber-400', label: 'Product Hunt' },
  seo: { icon: Search, color: 'text-emerald-400', label: 'SEO' },
  email: { icon: Mail, color: 'text-purple-400', label: 'Email' },
  content: { icon: BookOpen, color: 'text-blue-400', label: 'Content' },
  social: { icon: Share2, color: 'text-pink-400', label: 'Social' },
  community: { icon: Users, color: 'text-teal-400', label: 'Community' },
  sales: { icon: DollarSign, color: 'text-green-400', label: 'Sales' },
  pricing: { icon: DollarSign, color: 'text-yellow-400', label: 'Pricing' },
  landing_pages: { icon: Globe, color: 'text-indigo-400', label: 'Landing Pages' },
  idea_validation: { icon: Lightbulb, color: 'text-amber-400', label: 'Validation' },
  user_research: { icon: Users, color: 'text-cyan-400', label: 'User Research' },
  other: { icon: Target, color: 'text-zinc-400', label: 'Other' },
}

const FUNNEL_STAGES = [
  { value: 'awareness', label: 'Awareness', color: 'bg-blue-500' },
  { value: 'interest', label: 'Interest', color: 'bg-emerald-500' },
  { value: 'decision', label: 'Decision', color: 'bg-amber-500' },
  { value: 'action', label: 'Action', color: 'bg-red-500' },
]

export function ResourceLibrary() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<ResourceCategory | ''>('')
  const [selectedFunnelStage, setSelectedFunnelStage] = useState<FunnelStage | ''>('')

  const { data: categoriesData } = useResourceCategories()
  const categories = categoriesData?.data || []

  const { data: resourcesData, isLoading } = useResources({
    category: selectedCategory || undefined,
    funnelStage: selectedFunnelStage || undefined,
    search: searchQuery || undefined,
    limit: 50,
  })
  const resources = resourcesData?.data || []

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-zinc-100 mb-2">Resource Library</h1>
        <p className="text-zinc-400">
          Curated marketing resources to help you grow your product.
        </p>
      </div>

      {/* Filters */}
      <div className="mb-8 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-500" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search resources..."
            className="pl-10"
          />
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedCategory('')}
            className={cn(
              'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
              !selectedCategory
                ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30'
                : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
            )}
          >
            All
          </button>
          {categories.map(({ category, count }) => {
            const config = CATEGORY_CONFIG[category] || CATEGORY_CONFIG.other
            const Icon = config.icon
            const isSelected = selectedCategory === category

            return (
              <button
                key={category}
                onClick={() => setSelectedCategory(isSelected ? '' : (category as ResourceCategory))}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                  isSelected
                    ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30'
                    : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'
                )}
              >
                <Icon className={cn('h-4 w-4', config.color)} />
                <span>{config.label}</span>
                <span className="text-xs text-zinc-500">({count})</span>
              </button>
            )
          })}
        </div>

        {/* Funnel Stage Filter */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-zinc-500">Funnel Stage:</span>
          <div className="flex gap-2">
            <button
              onClick={() => setSelectedFunnelStage('')}
              className={cn(
                'px-2 py-1 rounded text-xs font-medium transition-colors',
                !selectedFunnelStage
                  ? 'bg-zinc-700 text-zinc-200'
                  : 'text-zinc-400 hover:text-zinc-200'
              )}
            >
              All
            </button>
            {FUNNEL_STAGES.map((stage) => (
              <button
                key={stage.value}
                onClick={() =>
                  setSelectedFunnelStage(
                    selectedFunnelStage === stage.value ? '' : (stage.value as FunnelStage)
                  )
                }
                className={cn(
                  'flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium transition-colors',
                  selectedFunnelStage === stage.value
                    ? 'bg-zinc-700 text-zinc-200'
                    : 'text-zinc-400 hover:text-zinc-200'
                )}
              >
                <span className={cn('w-2 h-2 rounded-full', stage.color)} />
                {stage.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Resources Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
        </div>
      ) : resources.length === 0 ? (
        <div className="text-center py-16">
          <BookOpen className="h-16 w-16 mx-auto mb-4 text-zinc-600" />
          <h3 className="text-xl font-semibold text-zinc-300 mb-2">
            No resources found
          </h3>
          <p className="text-zinc-500">
            Try adjusting your filters or search query.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {resources.map((resource: GtmResource, index: number) => {
            const config =
              CATEGORY_CONFIG[resource.category] || CATEGORY_CONFIG.other
            const Icon = config.icon

            return (
              <motion.a
                key={resource.id}
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="group p-4 rounded-xl border border-zinc-800 bg-zinc-900/50 hover:border-zinc-700 hover:bg-zinc-800/50 transition-all"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-zinc-800 group-hover:bg-zinc-700 flex items-center justify-center flex-shrink-0">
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
                    <div className="flex flex-wrap items-center gap-1.5 mt-3">
                      <span className="px-2 py-0.5 text-xs rounded bg-zinc-800 text-zinc-300">
                        {config.label}
                      </span>
                      {resource.funnelStage && (
                        <span className="px-2 py-0.5 text-xs rounded bg-violet-500/10 text-violet-400 capitalize">
                          {resource.funnelStage}
                        </span>
                      )}
                      {resource.tags?.slice(0, 2).map((tag: string) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 text-xs rounded bg-zinc-800/50 text-zinc-500"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.a>
            )
          })}
        </div>
      )}
    </div>
  )
}

