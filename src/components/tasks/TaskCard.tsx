import { useState, useRef, useEffect } from 'react'
import { MoreHorizontal, Pencil, Trash2, Calendar, User } from 'lucide-react'
import type { Task, TaskStatus } from '@/types'
import { StatusBadge, PriorityBadge } from '@/components/ui/Badge'
import { formatDate, isOverdue, getInitials, cn } from '@/lib/utils'

interface TaskCardProps {
  task: Task
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
  onStatusChange: (task: Task, status: TaskStatus) => void
}

const STATUS_CYCLE: TaskStatus[] = ['todo', 'in_progress', 'done']

export function TaskCard({ task, onEdit, onDelete, onStatusChange }: TaskCardProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const nextStatus = () => {
    const idx = STATUS_CYCLE.indexOf(task.status)
    return STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length]
  }

  const overdue = isOverdue(task.due_date) && task.status !== 'done'

  return (
    <div className={cn('task-card', task.status === 'done' && 'task-card-done')}>
      <div className="task-card-top">
        <button
          className="task-status-toggle"
          onClick={() => onStatusChange(task, nextStatus())}
          title={`Mark as ${nextStatus()}`}
        >
          <StatusBadge status={task.status} />
        </button>
        <div className="task-card-menu" ref={menuRef}>
          <button className="icon-btn" onClick={() => setMenuOpen(!menuOpen)}>
            <MoreHorizontal size={15} />
          </button>
          {menuOpen && (
            <div className="dropdown">
              <button className="dropdown-item" onClick={() => { setMenuOpen(false); onEdit(task) }}>
                <Pencil size={13} /> Edit
              </button>
              <button className="dropdown-item danger" onClick={() => { setMenuOpen(false); onDelete(task) }}>
                <Trash2 size={13} /> Delete
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="task-card-body" onClick={() => onEdit(task)} role="button" tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onEdit(task)}>
        <h4 className={cn('task-title', task.status === 'done' && 'task-title-done')}>
          {task.title}
        </h4>
        {task.description && (
          <p className="task-description">{task.description}</p>
        )}
      </div>

      <div className="task-card-footer">
        <PriorityBadge priority={task.priority} />
        <div className="task-meta">
          {task.due_date && (
            <span className={cn('task-due', overdue && 'task-due-overdue')}>
              <Calendar size={12} />
              {formatDate(task.due_date)}
            </span>
          )}
          {task.assignee_id && (
            <span className="task-assignee" title={task.assignee?.name || task.assignee_id}>
              <User size={12} />
              {task.assignee ? getInitials(task.assignee.name) : '?'}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
