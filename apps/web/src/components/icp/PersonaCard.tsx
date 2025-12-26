import { useState } from 'react'
import {
  User,
  Briefcase,
  Building2,
  Target,
  Flag,
  MessageSquare,
  ShieldAlert,
  Star,
  Pencil,
  Trash2,
  Check,
  X,
} from 'lucide-react'
import { Button } from '../ui/button'
import { cn } from '../../lib/utils'
import type { IcpProfile } from '@devgrowth/shared/schemas'

interface PersonaCardProps {
  persona: IcpProfile
  onUpdate?: (updates: Partial<IcpProfile>) => void
  onDelete?: () => void
  onSetPrimary?: () => void
  className?: string
}

// Avatar colors based on persona name
const avatarColors = [
  'from-violet-500 to-fuchsia-500',
  'from-emerald-500 to-cyan-500',
  'from-orange-500 to-rose-500',
  'from-blue-500 to-indigo-500',
  'from-amber-500 to-orange-500',
]

function getAvatarColor(name: string): string {
  const index = name.charCodeAt(0) % avatarColors.length
  return avatarColors[index]
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

interface InfoRowProps {
  icon: React.ReactNode
  label: string
  value: string | string[] | null
  isEditing: boolean
  editValue: string
  onEditChange: (value: string) => void
  isList?: boolean
}

function InfoRow({
  icon,
  label,
  value,
  isEditing,
  editValue,
  onEditChange,
  isList,
}: InfoRowProps) {
  if (!isEditing && !value) return null

  const displayValue = Array.isArray(value) ? value.join(', ') : value

  return (
    <div className="flex gap-3">
      <div className="flex-shrink-0 mt-0.5">{icon}</div>
      <div className="flex-1 min-w-0">
        <span className="text-xs text-zinc-500 uppercase tracking-wide">
          {label}
        </span>
        {isEditing ? (
          <textarea
            value={editValue}
            onChange={(e) => onEditChange(e.target.value)}
            className="w-full mt-1 p-2 text-sm rounded-lg bg-zinc-800 border border-zinc-700 text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-violet-500 resize-none"
            placeholder={isList ? 'Enter items separated by commas' : `Enter ${label.toLowerCase()}`}
            rows={isList ? 2 : 1}
          />
        ) : (
          <p className="text-sm text-zinc-300 mt-0.5">{displayValue}</p>
        )}
      </div>
    </div>
  )
}

export function PersonaCard({
  persona,
  onUpdate,
  onDelete,
  onSetPrimary,
  className,
}: PersonaCardProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValues, setEditValues] = useState({
    name: persona.name,
    role: persona.role || '',
    companySize: persona.companySize || '',
    painPoints: persona.painPoints?.join(', ') || '',
    goals: persona.goals?.join(', ') || '',
    channels: persona.channels?.join(', ') || '',
    objections: persona.objections?.join(', ') || '',
  })

  const handleSave = () => {
    if (onUpdate) {
      onUpdate({
        name: editValues.name,
        role: editValues.role || null,
        companySize: editValues.companySize || null,
        painPoints: editValues.painPoints
          ? editValues.painPoints.split(',').map((s) => s.trim())
          : null,
        goals: editValues.goals
          ? editValues.goals.split(',').map((s) => s.trim())
          : null,
        channels: editValues.channels
          ? editValues.channels.split(',').map((s) => s.trim())
          : null,
        objections: editValues.objections
          ? editValues.objections.split(',').map((s) => s.trim())
          : null,
      })
    }
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditValues({
      name: persona.name,
      role: persona.role || '',
      companySize: persona.companySize || '',
      painPoints: persona.painPoints?.join(', ') || '',
      goals: persona.goals?.join(', ') || '',
      channels: persona.channels?.join(', ') || '',
      objections: persona.objections?.join(', ') || '',
    })
    setIsEditing(false)
  }

  return (
    <div
      className={cn(
        'relative rounded-xl border-2 p-6 transition-all duration-300',
        persona.isPrimary
          ? 'border-violet-500 bg-violet-500/5'
          : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700',
        className
      )}
    >
      {/* Primary badge */}
      {persona.isPrimary && (
        <div className="absolute -top-3 left-4 px-3 py-1 rounded-full bg-violet-500 text-white text-xs font-medium">
          <Star className="h-3 w-3 inline mr-1" />
          Primary ICP
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-4">
          {/* Avatar */}
          <div
            className={cn(
              'h-14 w-14 rounded-full flex items-center justify-center text-white font-bold text-lg bg-gradient-to-br',
              getAvatarColor(persona.name)
            )}
          >
            {getInitials(persona.name)}
          </div>

          <div>
            {isEditing ? (
              <input
                value={editValues.name}
                onChange={(e) =>
                  setEditValues({ ...editValues, name: e.target.value })
                }
                className="text-lg font-bold bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-1 text-zinc-100"
                placeholder="Persona name"
              />
            ) : (
              <h3 className="text-lg font-bold text-zinc-100">{persona.name}</h3>
            )}
            {(persona.role || isEditing) && (
              isEditing ? (
                <input
                  value={editValues.role}
                  onChange={(e) =>
                    setEditValues({ ...editValues, role: e.target.value })
                  }
                  className="text-sm bg-zinc-800 border border-zinc-700 rounded-lg px-2 py-1 text-zinc-400 mt-1"
                  placeholder="Role / Title"
                />
              ) : (
                <p className="text-sm text-zinc-400">{persona.role}</p>
              )
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          {isEditing ? (
            <>
              <Button size="icon-sm" variant="ghost" onClick={handleCancel}>
                <X className="h-4 w-4" />
              </Button>
              <Button
                size="icon-sm"
                onClick={handleSave}
                className="bg-violet-600 hover:bg-violet-700"
              >
                <Check className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <>
              {onSetPrimary && !persona.isPrimary && (
                <Button
                  size="icon-sm"
                  variant="ghost"
                  onClick={onSetPrimary}
                  title="Set as primary"
                >
                  <Star className="h-4 w-4" />
                </Button>
              )}
              {onUpdate && (
                <Button
                  size="icon-sm"
                  variant="ghost"
                  onClick={() => setIsEditing(true)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
              )}
              {onDelete && (
                <Button
                  size="icon-sm"
                  variant="ghost"
                  onClick={onDelete}
                  className="text-red-400 hover:text-red-300"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Info grid */}
      <div className="space-y-4">
        {(persona.companySize || isEditing) && (
          <InfoRow
            icon={<Building2 className="h-4 w-4 text-zinc-500" />}
            label="Company Size"
            value={persona.companySize}
            isEditing={isEditing}
            editValue={editValues.companySize}
            onEditChange={(v) =>
              setEditValues({ ...editValues, companySize: v })
            }
          />
        )}

        {(persona.painPoints?.length || isEditing) && (
          <InfoRow
            icon={<Target className="h-4 w-4 text-rose-500" />}
            label="Pain Points"
            value={persona.painPoints}
            isEditing={isEditing}
            editValue={editValues.painPoints}
            onEditChange={(v) =>
              setEditValues({ ...editValues, painPoints: v })
            }
            isList
          />
        )}

        {(persona.goals?.length || isEditing) && (
          <InfoRow
            icon={<Flag className="h-4 w-4 text-emerald-500" />}
            label="Goals"
            value={persona.goals}
            isEditing={isEditing}
            editValue={editValues.goals}
            onEditChange={(v) => setEditValues({ ...editValues, goals: v })}
            isList
          />
        )}

        {(persona.channels?.length || isEditing) && (
          <InfoRow
            icon={<MessageSquare className="h-4 w-4 text-blue-500" />}
            label="Where They Hang Out"
            value={persona.channels}
            isEditing={isEditing}
            editValue={editValues.channels}
            onEditChange={(v) => setEditValues({ ...editValues, channels: v })}
            isList
          />
        )}

        {(persona.objections?.length || isEditing) && (
          <InfoRow
            icon={<ShieldAlert className="h-4 w-4 text-amber-500" />}
            label="Common Objections"
            value={persona.objections}
            isEditing={isEditing}
            editValue={editValues.objections}
            onEditChange={(v) =>
              setEditValues({ ...editValues, objections: v })
            }
            isList
          />
        )}
      </div>
    </div>
  )
}

