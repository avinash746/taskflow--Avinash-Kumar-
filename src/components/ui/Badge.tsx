import type { TaskStatus, TaskPriority } from '@/types'
import { cn } from '@/lib/utils'

interface StatusBadgeProps {
  status: TaskStatus
}

const statusConfig: Record<TaskStatus, { label: string; className: string }> = {
  todo: { label: 'To Do', className: 'badge-todo' },
  in_progress: { label: 'In Progress', className: 'badge-inprogress' },
  done: { label: 'Done', className: 'badge-done' },
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status]
  return <span className={cn('badge', config.className)}>{config.label}</span>
}

interface PriorityBadgeProps {
  priority: TaskPriority
}

const priorityConfig: Record<TaskPriority, { label: string; className: string }> = {
  low: { label: 'Low', className: 'badge-low' },
  medium: { label: 'Medium', className: 'badge-medium' },
  high: { label: 'High', className: 'badge-high' },
}

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  const config = priorityConfig[priority]
  return <span className={cn('badge', config.className)}>{config.label}</span>
}
