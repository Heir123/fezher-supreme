const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  'https://fezher-api.fietprojects.workers.dev'

const getOrganizationId = () => {
  try {
    const organizationData = localStorage.getItem('organizationData')

    if (!organizationData) {
      return null
    }

    const organization = JSON.parse(organizationData)

    return organization?.id || null
  } catch (error) {
    console.error('Failed to read organization data:', error)
    return null
  }
}

const request = async (endpoint, options = {}) => {
  try {
    const token = localStorage.getItem('authToken')
    const organizationId = getOrganizationId()

    const isFormData =
      typeof FormData !== 'undefined' &&
      options.body instanceof FormData

    const headers = {
      ...(!isFormData
        ? { 'Content-Type': 'application/json' }
        : {}),

      ...(token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {}),

      ...(organizationId
        ? {
            'X-Organization-ID': organizationId,
          }
        : {}),

      ...(options.headers || {}),
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: options.method || 'GET',
      headers,
      body: options.body
        ? isFormData
          ? options.body
          : JSON.stringify(options.body)
        : undefined,
    })

    let data

    try {
      data = await response.json()
    } catch {
      data = {}
    }

    if (!response.ok) {
      throw new Error(
        data.error || `API request failed (${response.status})`
      )
    }

    return data
  } catch (error) {
    console.error('API Error:', error)
    throw error
  }
}
export const loginUser = async (
  email,
  password,
  organizationSlug
) => {
  return request('/api/auth/login', {
    method: 'POST',
    body: {
      email,
      password,
      organizationSlug,
    },
  })
}

export const signupUser = async (
  orgName,
  orgSlug,
  adminName,
  adminEmail,
  adminPassword
) => {
  return request('/api/auth/signup', {
    method: 'POST',
    body: {
      orgName,
      orgSlug,
      adminName,
      adminEmail,
      adminPassword,
    },
  })
}

export const getOrganizations = async () => {
  return request('/api/organizations')
}

export const checkOrganization = async (slug) => {
  return request(
    `/api/organizations/slug/${encodeURIComponent(slug)}`
  )
}

export default request
