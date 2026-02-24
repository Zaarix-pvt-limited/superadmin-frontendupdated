import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { useAuth } from '../../context/AuthContext'
import { email as emailValidator, minLength } from '../../utils/validators'

export function LoginPage() {
  const { login, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [form, setForm] = useState({ email: '', password: '', twoFactor: '', remember: true })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')

  const from = location.state?.from || '/dashboard'

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
    setErrors((prev) => ({ ...prev, [name]: '' }))
    setMessage('')
  }

  const validate = () => {
    const nextErrors = {
      email: emailValidator(form.email.trim().toLowerCase()),
      password: minLength(form.password, 6),
    }

    setErrors(nextErrors)
    return !nextErrors.email && !nextErrors.password
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!validate()) return

    try {
      await login(form.email, form.password)
      navigate(from, { replace: true })
    } catch (error) {
      setMessage(error.message || 'Unable to login. Please try again.')
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-slate-100 px-4 py-8 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">SharpMind ERP</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">Super Admin Login</h1>
        <p className="mt-1 text-sm text-slate-500">Sign in to access multi-school SaaS control panel.</p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <Input
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="admin@sharpmind.com"
            error={errors.email}
          />
          <Input
            label="Password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Enter password"
            error={errors.password}
          />
          <Input
            label="2FA Code (optional)"
            name="twoFactor"
            value={form.twoFactor}
            onChange={handleChange}
            placeholder="123456"
          />

          <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              name="remember"
              checked={form.remember}
              onChange={handleChange}
            />
            Remember me
          </label>

          {message ? <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">{message}</p> : null}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>

        <p className="mt-4 text-xs text-slate-500">
          Demo credentials: admin@sharpmind.com / Password@123. JWT is stored using secure cookies in production.
        </p>
      </div>
    </main>
  )
}
