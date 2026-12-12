import { useEffect, useMemo, useState } from 'react'
import { AuthContext } from './authContext'
import api from '../services/api'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('dwv-token')))

  useEffect(() => {
    if (!localStorage.getItem('dwv-token')) return
    api.get('/auth/profile')
      .then(({ data }) => setUser(data.user))
      .catch(() => {
        localStorage.removeItem('dwv-token')
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [])

  const authenticate = (data) => {
    localStorage.setItem('dwv-token', data.token)
    setUser(data.user)
  }

  const logout = () => {
    localStorage.removeItem('dwv-token')
    setUser(null)
  }

  const value = useMemo(() => ({ user, loading, authenticate, logout, setUser }), [user, loading])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
