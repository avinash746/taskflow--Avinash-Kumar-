import type { TaskStatus } from '@/types'
import { cn } from '@/lib/utils'
import { X } from 'lucide-react'

interface TaskFiltersProps {
  statusFilter: TaskStatus | ''
  onStatusChange: (status: TaskStatus | '') => void
  assigneeFilter: string
  onAssigneeChange: (val: string) => void
  totalCount: number
  filteredCount: number
}

const STATUS_OPTIONS: { value: TaskStatus | ''; label: string }[] = [
  { value: '', label: 'All statuses' },
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
]

export function TaskFilters({
  statusFilter,
  onStatusChange,
  assigneeFilter,
  onAssigneeChange,
  totalCount,
  filteredCount,
}: TaskFiltersProps) {
  const hasFilters = statusFilter !== '' || assigneeFilter !== ''

  const clearAll = () => {
    onStatusChange('')
    onAssigneeChange('')
  }

  return (
    <div className="task-filters">
      <div className="filter-pills">
        {STATUS_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            className={cn('filter-pill', statusFilter === opt.value && 'filter-pill-active')}
            onClick={() => onStatusChange(opt.value)}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="filter-right">
        <input
          type="text"
          placeholder="Filter by assignee ID…"
          value={assigneeFilter}
          onChange={(e) => onAssigneeChange(e.target.value)}
          className="filter-input"
        />
        {hasFilters && (
          <button className="filter-clear" onClick={clearAll} title="Clear filters">
            <X size={14} /> Clear
          </button>
        )}
        <span className="filter-count">
          {hasFilters ? `${filteredCount} of ${totalCount}` : `${totalCount}`}{' '}
          {totalCount === 1 ? 'task' : 'tasks'}
        </span>
      </div>
    </div>
  )
}
