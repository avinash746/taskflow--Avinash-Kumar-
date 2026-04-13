import { Link } from 'react-router-dom'
import { MoreHorizontal, Pencil, Trash2, CheckSquare } from 'lucide-react'
import type { Project } from '@/types'
import { formatDate } from '@/lib/utils'
import { useState, useRef, useEffect } from 'react'

interface ProjectCardProps {
  project: Project
  onEdit: (project: Project) => void
  onDelete: (project: Project) => void
  isOwner: boolean
}

export function ProjectCard({ project, onEdit, onDelete, isOwner }: ProjectCardProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const taskCount = project.tasks?.length ?? 0
  const doneCount = project.tasks?.filter((t) => t.status === 'done').length ?? 0
  const progress = taskCount > 0 ? Math.round((doneCount / taskCount) * 100) : 0

  return (
    <div className="project-card">
      <div className="project-card-header">
        <Link to={`/projects/${project.id}`} className="project-card-link">
          <div className="project-card-icon">
            <CheckSquare size={18} />
          </div>
          <div className="project-card-info">
            <h3 className="project-card-name">{project.name}</h3>
            {project.description && (
              <p className="project-card-desc">{project.description}</p>
            )}
          </div>
        </Link>
        {isOwner && (
          <div className="project-card-menu" ref={menuRef}>
            <button
              className="icon-btn"
              onClick={(e) => { e.preventDefault(); setMenuOpen(!menuOpen) }}
            >
              <MoreHorizontal size={16} />
            </button>
            {menuOpen && (
              <div className="dropdown">
                <button
                  className="dropdown-item"
                  onClick={() => { setMenuOpen(false); onEdit(project) }}
                >
                  <Pencil size={14} /> Edit
                </button>
                <button
                  className="dropdown-item danger"
                  onClick={() => { setMenuOpen(false); onDelete(project) }}
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="project-card-footer">
        <div className="project-card-meta">
          <span className="project-card-tasks">
            {taskCount} {taskCount === 1 ? 'task' : 'tasks'}
          </span>
          <span className="project-card-date">Created {formatDate(project.created_at)}</span>
        </div>
        {taskCount > 0 && (
          <div className="project-progress">
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }} />
            </div>
            <span className="progress-label">{progress}%</span>
          </div>
        )}
      </div>
    </div>
  )
}
