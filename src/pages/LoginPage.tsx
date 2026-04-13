import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { CheckSquare, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { authApi } from '@/lib/api'
import { getErrorMessage } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useToast } from '@/context/ToastContext'

interface LoginPageProps {
  mode?: 'login' | 'register'
}

export function LoginPage({ mode = 'login' }: LoginPageProps) {
  const navigate = useNavigate()
  const { login } = useAuth()
  const { toast } = useToast()

  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const isRegister = mode === 'register'

  const validate = () => {
    const e: Record<string, string> = {}
    if (isRegister && !form.name.trim()) e.name = 'Name is required'
    if (!form.email.trim()) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email'
    if (!form.password) e.password = 'Password is required'
    else if (form.password.length < 6) e.password = 'At least 6 characters'
    return e
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setErrors({})
    setLoading(true)
    try {
      const res = isRegister
        ? await authApi.register({ name: form.name, email: form.email, password: form.password })
        : await authApi.login({ email: form.email, password: form.password })
      login(res.data.token, res.data.user)
      toast(`Welcome${isRegister ? '' : ' back'}, ${res.data.user.name}!`, 'success')
      navigate('/projects')
    } catch (err: unknown) {
      const msg = getErrorMessage(err)
      toast(msg, 'error')
      // surface field errors from API
      const apiErr = err as { response?: { data?: { fields?: Record<string, string> } } }
      if (apiErr.response?.data?.fields) {
        setErrors(apiErr.response.data.fields)
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <CheckSquare size={28} strokeWidth={2.5} />
          <span>TaskFlow</span>
        </div>

        <div className="auth-header">
          <h1 className="auth-title">{isRegister ? 'Create an account' : 'Welcome back'}</h1>
          <p className="auth-subtitle">
            {isRegister ? 'Start managing tasks with your team.' : 'Sign in to your workspace.'}
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {isRegister && (
            <Input
              label="Full name"
              type="text"
              placeholder="Jane Doe"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              error={errors.name}
              autoComplete="name"
            />
          )}
          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            error={errors.email}
            autoComplete="email"
          />
          <div className="field password-field">
            <label className="field-label" htmlFor="password">Password</label>
            <div className="password-wrapper">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder={isRegister ? 'Min. 6 characters' : '••••••••'}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className={`field-input ${errors.password ? 'field-input-error' : ''}`}
                autoComplete={isRegister ? 'new-password' : 'current-password'}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <p className="field-error">{errors.password}</p>}
          </div>

          <Button type="submit" loading={loading} className="auth-submit">
            {isRegister ? 'Create account' : 'Sign in'}
          </Button>
        </form>

        <p className="auth-switch">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <Link to={isRegister ? '/login' : '/register'}>
            {isRegister ? 'Sign in' : 'Create one'}
          </Link>
        </p>
      </div>
    </div>
  )
}
