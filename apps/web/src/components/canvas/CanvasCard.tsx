import { useState } from 'react'
import { cn } from '../../lib/utils'
import { Pencil, Check, X, Sparkles, Loader2 } from 'lucide-react'
import { Button } from '../ui/button'

interface CanvasCardProps {
  title: string
  icon: React.ReactNode
  content: string | null
  placeholder: string
  color: string
  onSave: (content: string) => void
  onGenerate?: () => void
  isGenerating?: boolean
  isLocked?: boolean
  className?: string
}

export function CanvasCard({
  title,
  icon,
  content,
  placeholder,
  color,
  onSave,
  onGenerate,
  isGenerating,
  isLocked,
  className,
}: CanvasCardProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(content || '')

  const handleSave = () => {
    onSave(editValue)
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditValue(content || '')
    setIsEditing(false)
  }

  return (
    <div
      className={cn(
        'relative group rounded-xl border-2 p-4 transition-all duration-300',
        'hover:shadow-lg hover:shadow-violet-500/10',
        isLocked
          ? 'opacity-50 cursor-not-allowed'
          : 'cursor-pointer',
        className
      )}
      style={{
        borderColor: content ? color : 'rgb(63 63 70)',
        backgroundColor: content ? `${color}10` : 'transparent',
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-lg"
            style={{ backgroundColor: `${color}20`, color }}
          >
            {icon}
          </div>
          <h3 className="font-semibold text-zinc-200 text-sm">{title}</h3>
        </div>

        {!isLocked && !isEditing && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {onGenerate && (
              <Button
                size="icon-sm"
                variant="ghost"
                onClick={(e) => {
                  e.stopPropagation()
                  onGenerate()
                }}
                disabled={isGenerating}
                className="h-7 w-7"
              >
                {isGenerating ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5 text-violet-400" />
                )}
              </Button>
            )}
            <Button
              size="icon-sm"
              variant="ghost"
              onClick={(e) => {
                e.stopPropagation()
                setEditValue(content || '')
                setIsEditing(true)
              }}
              className="h-7 w-7"
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
      </div>

      {/* Content */}
      {isEditing ? (
        <div className="space-y-2">
          <textarea
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            className="w-full min-h-[80px] p-2 text-sm rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-violet-500 resize-none"
            placeholder={placeholder}
            autoFocus
            onClick={(e) => e.stopPropagation()}
          />
          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={(e) => {
                e.stopPropagation()
                handleCancel()
              }}
              className="h-7 px-2"
            >
              <X className="h-3.5 w-3.5" />
            </Button>
            <Button
              size="sm"
              onClick={(e) => {
                e.stopPropagation()
                handleSave()
              }}
              className="h-7 px-2 bg-violet-600 hover:bg-violet-700"
            >
              <Check className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      ) : (
        <div
          className={cn(
            'text-sm min-h-[60px]',
            content ? 'text-zinc-300' : 'text-zinc-500 italic'
          )}
          onClick={() => !isLocked && setIsEditing(true)}
        >
          {content || placeholder}
        </div>
      )}

      {/* Completion indicator */}
      {content && !isEditing && (
        <div className="absolute top-2 right-2">
          <div
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: color }}
          />
        </div>
      )}
    </div>
  )
}

