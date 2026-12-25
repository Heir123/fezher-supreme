import React, {
  createContext,
  useState,
  useContext,
  useEffect,
} from 'react'
import { useNavigate } from 'react-router-dom'
import { loginUser } from '../lib/api'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [organization, setOrganization] = useState(null)
  const [loading, setLoading] = useState(true)

  const navigate = useNavigate()

  useEffect(() => {
    const checkAuth = () => {
      try {
        const token = localStorage.getItem('authToken')
        const userData = localStorage.getItem('userData')
        const orgData = localStorage.getItem(
          'organizationData'
        )

        if (token && userData && orgData) {
          const parsedUser = JSON.parse(userData)
          const parsedOrganization = JSON.parse(orgData)

          if (
            !parsedUser ||
            typeof parsedUser !== 'object' ||
            !parsedOrganization?.id
          ) {
            throw new Error('Incomplete authentication session')
          }

          setUser(parsedUser)
          setOrganization(parsedOrganization)
        } else {
          localStorage.removeItem('authToken')
          localStorage.removeItem('userData')
          localStorage.removeItem('organizationData')

          setUser(null)
          setOrganization(null)
        }
      } catch (error) {
        console.log('Auth check: No valid session')

        localStorage.removeItem('authToken')
        localStorage.removeItem('userData')
        localStorage.removeItem('organizationData')

        setUser(null)
        setOrganization(null)
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [])

  const login = async (
    email,
    password,
    organizationSlug
  ) => {
    try {
      const data = await loginUser(
        email,
        password,
        organizationSlug
      )

      if (!data?.token) {
        throw new Error('Login succeeded but no authentication token was returned.')
      }

      if (!data?.user) {
        throw new Error('Login succeeded but no user information was returned.')
      }

      if (!data?.organization?.id) {
        throw new Error(
          'Login succeeded but no organization information was returned.'
        )
      }

      localStorage.setItem(
        'authToken',
        data.token
      )

      localStorage.setItem(
        'userData',
        JSON.stringify(data.user)
      )

      localStorage.setItem(
        'organizationData',
        JSON.stringify(data.organization)
      )

      setUser(data.user)
      setOrganization(data.organization)

      return {
        success: true,
        user: data.user,
        organization: data.organization,
      }
    } catch (error) {
      console.error('Login failed:', error)

      return {
        success: false,
        error:
          error.message ||
          'Login failed. Please try again.',
      }
    }
  }

  const logout = () => {
    localStorage.removeItem('authToken')
    localStorage.removeItem('userData')
    localStorage.removeItem('organizationData')

    setUser(null)
    setOrganization(null)

    navigate('/login')
  }

  const value = {
    user,
    organization,
    loading,
    login,
    logout,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'superadmin',
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth must be used within an AuthProvider'
    )
  }

  return context
}

export default AuthContext
