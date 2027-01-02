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

export const getPlatformAuthority = async () => {
  return request('/api/platform/authority')
}
export const getOrganizationAuthority = async () => {
  return request('/api/organization/authority')
}

export const getPermissionCatalogue = async () => {
  return request('/api/permissions/catalogue')
}

export const getOrganizationUsers = async () => {
  return request('/api/users')
}
export const getOrganizationUserPermissions = async userId => {
  return request(`/api/organization/users/${encodeURIComponent(userId)}/permissions`)
}

export const submitOrganizationPermissionRequest = async (
  targetUserId,
  permissionKey,
  reason
) => {
  return request('/api/organization-permission-requests', {
    method: 'POST',
    body: {
      target_user_id: targetUserId,
      permission_key: permissionKey,
      reason,
    },
  })
}

export const getOrganizationPermissionRequests = async () => {
  return request('/api/organization-permission-requests')
}

export const getPlatformPermissionRequests = async () => {
  return request('/api/platform/organization-permission-requests')
}

export const approvePlatformPermissionRequest = async (
  requestId,
  reviewReason
) => {
  return request(
    `/api/platform/organization-permission-requests/${encodeURIComponent(requestId)}/approve`,
    {
      method: 'POST',
      body: { review_reason: reviewReason },
    }
  )
}

export const rejectPlatformPermissionRequest = async (
  requestId,
  reviewReason
) => {
  return request(
    `/api/platform/organization-permission-requests/${encodeURIComponent(requestId)}/reject`,
    {
      method: 'POST',
      body: { review_reason: reviewReason },
    }
  )
}

export const getOrganizationEntitledPermissionCatalogue = async () => {
  return request('/api/organization/permissions/entitled-catalogue')
}

export const grantOrganizationUserPermission = async (
  userId,
  permissionKey,
  reason
) => {
  return request(
    `/api/organization/users/${encodeURIComponent(userId)}/permissions`,
    {
      method: 'POST',
      body: {
        permission_key: permissionKey,
        reason,
      },
    }
  )
}

export const revokeOrganizationUserPermission = async (
  grantId,
  reason
) => {
  return request(
    `/api/organization/permissions/${encodeURIComponent(grantId)}/revoke`,
    {
      method: 'POST',
      body: { reason },
    }
  )
}
export const getAdminOrganizations = async () => {
  return request('/api/admin/organizations')
}

export const getOrganizationAdminAssignmentCandidates = async (
  organizationId
) => {
  return request(
    `/api/organization-admin-assignment-candidates?organization_id=${encodeURIComponent(organizationId)}`
  )
}

export const getOrganizationAdminAssignments = async (organizationId) => {
  const query = organizationId
    ? `?organization_id=${encodeURIComponent(organizationId)}`
    : ''

  return request(`/api/organization-admin-assignments${query}`)
}

export const createOrganizationAdminAssignment = async (
  organizationId,
  userId,
  reason
) => {
  return request('/api/organization-admin-assignments', {
    method: 'POST',
    body: {
      organization_id: organizationId,
      user_id: userId,
      reason,
    },
  })
}

export const endOrganizationAdminAssignment = async (
  assignmentId,
  reason
) => {
  return request(
    `/api/organization-admin-assignments/${encodeURIComponent(assignmentId)}/end`,
    {
      method: 'PATCH',
      body: { reason },
    }
  )
}

export default request
