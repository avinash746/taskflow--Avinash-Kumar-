import { Link, useNavigate } from 'react-router-dom'
import { LogOut, CheckSquare, ChevronDown } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { getInitials } from '@/lib/utils'
import { useState, useRef, useEffect } from 'react'

export function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/projects" className="navbar-brand">
          <CheckSquare size={20} strokeWidth={2.5} />
          <span>TaskFlow</span>
        </Link>

        <div className="navbar-right" ref={ref}>
          <button className="user-menu-trigger" onClick={() => setOpen(!open)}>
            <div className="avatar">
              {user ? getInitials(user.name) : '?'}
            </div>
            <span className="user-name">{user?.name}</span>
            <ChevronDown size={14} className={`chevron ${open ? 'open' : ''}`} />
          </button>

          {open && (
            <div className="user-dropdown">
              <div className="dropdown-header">
                <p className="dropdown-name">{user?.name}</p>
                <p className="dropdown-email">{user?.email}</p>
              </div>
              <div className="dropdown-divider" />
              <button className="dropdown-item danger" onClick={handleLogout}>
                <LogOut size={14} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
