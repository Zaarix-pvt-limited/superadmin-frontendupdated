import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { useAuth } from '../../context/AuthContext'
import { email as emailValidator, minLength } from '../../utils/validators'

const DEMO_EMAIL = 'admin@zaarixedge.com'
const DEMO_PASSWORD = 'Password@123'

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
    if (!form.email.trim() && !form.password) {
      return true
    }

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

    const email = form.email.trim() || DEMO_EMAIL
    const password = form.password || DEMO_PASSWORD

    try {
      await login(email, password)
      navigate(from, { replace: true })
    } catch (error) {
      setMessage(error.message || 'Unable to login. Please try again.')
    }
  }

  return (
    <main className="login-stage">
      <div className="login-bg-anim" aria-hidden="true">
        <span className="login-orb orb-1" />
        <span className="login-orb orb-2" />
        <span className="login-orb orb-3" />
      </div>

      <div className="login-shell">
        <section className="login-copy">
          <p className="login-brand">Zaarix Edge</p>
          <h1 className="login-hero-title">Manage Every School From One Secure Hub</h1>
          <p className="login-hero-sub">Track subscriptions, monitor renewals, and keep operations running smoothly.</p>
          <p className="login-typing">Monitor schools • Control billing • Send alerts</p>
        </section>

        <section className="login-panel">
          <div className="login-panel-inner">
            <h2>Super Admin Login</h2>
            <p className="login-sub">Secure access to manage schools, subscriptions, and billing operations.</p>

            <form onSubmit={handleSubmit} className="login-form">
              <Input
                label="Email Address"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="admin@zaarixedge.com"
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

              <div className="login-row">
                <label className="login-remember">
                  <input
                    type="checkbox"
                    name="remember"
                    checked={form.remember}
                    onChange={handleChange}
                  />
                  Remember me
                </label>
                <button type="button" className="login-link">
                  Forgot Password?
                </button>
              </div>

              {message ? <p className="login-error">{message}</p> : null}

              <Button type="submit" disabled={loading} className="w-full">
                {loading ? 'Signing in...' : 'Login'}
              </Button>
            </form>

            <p className="login-foot">© 2026 Zaarix Edge</p>
          </div>
        </section>
      </div>
    </main>
  )
}
