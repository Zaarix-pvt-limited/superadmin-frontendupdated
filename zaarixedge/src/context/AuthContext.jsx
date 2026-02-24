import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('sm_token'))
  const [user, setUser] = useState(() => {
    const cached = localStorage.getItem('sm_user')
    return cached ? JSON.parse(cached) : null
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const forceLogout = () => {
      setToken(null)
      setUser(null)
      localStorage.removeItem('sm_token')
      localStorage.removeItem('sm_user')
    }

    window.addEventListener('auth:unauthorized', forceLogout)
    return () => window.removeEventListener('auth:unauthorized', forceLogout)
  }, [])

  async function login(email, password) {
    const nextEmail = email.trim().toLowerCase()

    if (!validateEmail(nextEmail)) {
      throw new Error('Please enter a valid email address.')
    }

    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters long.')
    }

    setLoading(true)

    try {
      let payload
      try {
        const response = await api.post('/auth/login', { email: nextEmail, password })
        payload = response.data
      } catch {
        if (nextEmail !== 'admin@sharpmind.com' || password !== 'Password@123') {
          throw new Error('Invalid credentials. Try admin@sharpmind.com / Password@123')
        }

        payload = {
          token: `demo-jwt-${Date.now()}`,
          user: { name: 'Super Admin', email: nextEmail, role: 'super_admin' },
        }
      }

      localStorage.setItem('sm_token', payload.token)
      localStorage.setItem('sm_user', JSON.stringify(payload.user))
      setToken(payload.token)
      setUser(payload.user)
      return payload
    } finally {
      setLoading(false)
    }
  }

  function logout() {
    setToken(null)
    setUser(null)
    localStorage.removeItem('sm_token')
    localStorage.removeItem('sm_user')
  }

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      isAuthenticated: Boolean(token),
      login,
      logout,
    }),
    [token, user, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
