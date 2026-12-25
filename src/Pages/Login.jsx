import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getOrganizations } from '../lib/api'
import './Login.css'

function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [organizations, setOrganizations] = useState([])
  const [loadingOrganizations, setLoadingOrganizations] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    organization: '',
    remember: false,
  })

  useEffect(() => {
    const loadOrganizations = async () => {
      try {
        setLoadingOrganizations(true)
        setError('')

        const data = await getOrganizations()

        // Backend returns { organizations: [...] }
        // Support both array and object responses.
        setOrganizations(
          Array.isArray(data)
            ? data
            : Array.isArray(data?.organizations)
              ? data.organizations
              : []
        )
      } catch (err) {
        console.error('Failed to load organizations:', err)
        setError(
          'Unable to load organizations. Please refresh the page and try again.'
        )
      } finally {
        setLoadingOrganizations(false)
      }
    }

    loadOrganizations()
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!formData.organization) {
      setError('Please select your organization.')
      return
    }

    setLoading(true)
    setError('')

    try {
      const result = await login(
        formData.email,
        formData.password,
        formData.organization
      )

      if (result.success) {
        navigate('/dashboard')
      } else {
        setError(result.error || 'Login failed. Please try again.')
        setLoading(false)
      }
    } catch (err) {
      console.error('Login error:', err)
      setError('An error occurred. Please try again.')
      setLoading(false)
    }
  }

  const handleForgotPassword = () => {
    window.alert(
      'Password reset is not yet available. Please contact your platform administrator to reset your password.'
    )
  }

  return (
    <div className="login-container">
      <div className="login-left">
        <div className="login-brand">
          <div className="login-brand-icon">F</div>

          <span className="login-brand-name">
            Fezher <span className="login-brand-highlight">Supreme</span>
          </span>
        </div>

        <div className="login-welcome">
          <h1 className="login-title">Welcome back</h1>

          <p className="login-subtitle">
            Sign in to your account to continue
          </p>
        </div>

        {error && (
          <div className="login-error">
            <span>⚠️</span>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="login-form-group">
            <label className="login-label" htmlFor="organization">
              Organization
            </label>

            <select
              id="organization"
              className="login-input"
              value={formData.organization}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  organization: e.target.value,
                })
              }
              disabled={loadingOrganizations || loading}
              required
            >
              <option value="">
                {loadingOrganizations
                  ? 'Loading organizations...'
                  : 'Select your organization'}
              </option>

              {organizations.map((org) => (
                <option key={org.id} value={org.slug}>
                  {org.name}
                </option>
              ))}
            </select>

            {!loadingOrganizations && organizations.length === 0 && (
              <small className="login-hint">
                No organizations are currently available.
              </small>
            )}
          </div>

          <div className="login-form-group">
            <label className="login-label" htmlFor="email">
              Email Address
            </label>

            <input
              id="email"
              type="email"
              className="login-input"
              value={formData.email}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  email: e.target.value,
                })
              }
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="login-form-group">
            <label className="login-label" htmlFor="password">
              Password
            </label>

            <input
              id="password"
              type="password"
              className="login-input"
              value={formData.password}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  password: e.target.value,
                })
              }
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
          </div>

          <div className="login-remember-container">
            <label className="login-checkbox-wrapper">
              <input
                type="checkbox"
                className="login-checkbox"
                checked={formData.remember}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    remember: e.target.checked,
                  })
                }
              />

              <span className="login-remember-text">
                Remember me
              </span>
            </label>

            <button
              type="button"
              onClick={handleForgotPassword}
              className="login-forgot-link"
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                font: 'inherit',
                cursor: 'pointer',
              }}
            >
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            className="login-signin-btn"
            disabled={loading || loadingOrganizations}
          >
            {loading ? 'Signing in...' : 'Sign In →'}
          </button>
        </form>

        <div className="login-signup-container">
          <span className="login-signup-text">
            Don't have an account?{' '}
            <Link to="/signup" className="login-signup-link">
              Sign up
            </Link>
          </span>
        </div>

        <div className="login-footer-features">
          <span className="login-footer-feature">
            🔒 Secure & encrypted
          </span>

          <span className="login-footer-feature">
            ⚡ Fast performance
          </span>

          <span className="login-footer-feature">
            ✓ 24/7 support
          </span>
        </div>
      </div>

      <div className="login-right">
        <div className="login-right-decoration"></div>
        <div className="login-right-decoration2"></div>
        <div className="login-right-decoration3"></div>

        <div className="login-right-content">
          <div className="login-right-badge">
            <span>✦</span>
            Fezher Supreme Management Platform
          </div>

          <h2 className="login-right-title">
            Smarter business
            <br />
            management
          </h2>

          <p className="login-right-description">
            Streamline your operations, gain valuable insights, and make
            data-driven decisions with our comprehensive management platform.
          </p>

          <div className="login-right-stats">
            <div className="login-right-stat">
              <span className="login-right-stat-value">99.9%</span>
              <span className="login-right-stat-label">Uptime</span>
            </div>

            <div className="login-right-stat">
              <span className="login-right-stat-value">24/7</span>
              <span className="login-right-stat-label">Support</span>
            </div>

            <div className="login-right-stat">
              <span className="login-right-stat-value">Secure</span>
              <span className="login-right-stat-label">Encrypted</span>
            </div>
          </div>

          <hr className="login-right-divider" />

          <div className="login-right-footer">
            <span className="login-right-footer-item">
              🔒 Enterprise-grade security
            </span>

            <span className="login-right-footer-item">
              ⚡ GDPR compliant
            </span>

            <span className="login-right-footer-item">
              ✓ Multi-tenant support
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login