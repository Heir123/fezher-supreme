import React, { useCallback, useEffect, useState } from 'react'
import { ShieldCheck, RefreshCw, Send, CheckCircle, XCircle } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import {
  getOrganizationUsers,
  getOrganizationUserPermissions,
  getOrganizationEntitledPermissionCatalogue,
  grantOrganizationUserPermission,
  revokeOrganizationUserPermission,
  getPermissionCatalogue,
  submitOrganizationPermissionRequest,
  getOrganizationPermissionRequests,
  getPlatformPermissionRequests,
  approvePlatformPermissionRequest,
  rejectPlatformPermissionRequest,
  getAdminOrganizations,
  getOrganizationAdminAssignmentCandidates,
  getOrganizationAdminAssignments,
  createOrganizationAdminAssignment,
  endOrganizationAdminAssignment,
} from '../../lib/api'

const panelStyle = {
  background: 'var(--card, #fff)',
  border: '1px solid var(--border, #e5e7eb)',
  borderRadius: 12,
  padding: 20,
  marginBottom: 20,
}

const inputStyle = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '10px 12px',
  border: '1px solid var(--border, #d1d5db)',
  borderRadius: 8,
  background: 'var(--background, #fff)',
  color: 'var(--text, #111827)',
  font: 'inherit',
}

const buttonStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  padding: '10px 14px',
  border: 0,
  borderRadius: 8,
  cursor: 'pointer',
  fontWeight: 600,
}

const dateText = value => {
  if (!value) return '-'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '-' : date.toLocaleString()
}

const errorMessage = error =>
  error?.message || 'The operation could not be completed.'

export default function AccessControl() {
  const {
    isPlatformSuperadmin,
    isOrganizationAdmin,
  } = useAuth()

  const [users, setUsers] = useState([])
  const [permissions, setPermissions] = useState([])
  const [organizationRequests, setOrganizationRequests] = useState([])
  const [platformRequests, setPlatformRequests] = useState([])

  // Platform-controlled organisation administrator appointments.
  const [adminOrganizations, setAdminOrganizations] = useState([])
  const [selectedAdminOrganizationId, setSelectedAdminOrganizationId] = useState('')
  const [adminAssignmentCandidates, setAdminAssignmentCandidates] = useState([])
  const [adminAssignments, setAdminAssignments] = useState([])
  const [appointmentTargetUserId, setAppointmentTargetUserId] = useState('')
  const [appointmentReason, setAppointmentReason] = useState('')
  const [appointmentEndReasons, setAppointmentEndReasons] = useState({})
  const [appointmentLoading, setAppointmentLoading] = useState(false)
  const [appointmentSubmitting, setAppointmentSubmitting] = useState(false)
  const [endingAssignmentId, setEndingAssignmentId] = useState('')

  const [targetUserId, setTargetUserId] = useState('')
  const [permissionKey, setPermissionKey] = useState('')
  const [requestReason, setRequestReason] = useState('')
  const [reviewReasons, setReviewReasons] = useState({})

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [decisionId, setDecisionId] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [permissionViewerUserId, setPermissionViewerUserId] = useState('')
  const [viewedUserPermissions, setViewedUserPermissions] = useState([])
  const [permissionViewerLoading, setPermissionViewerLoading] = useState(false)

  const [entitledPermissions, setEntitledPermissions] = useState([])
  const [entitlementActive, setEntitlementActive] = useState(false)
  const [entitlementLoadError, setEntitlementLoadError] = useState('')
  const [grantPermissionKey, setGrantPermissionKey] = useState('')
  const [grantReason, setGrantReason] = useState('')
  const [grantSubmitting, setGrantSubmitting] = useState(false)
  const [revokeReasons, setRevokeReasons] = useState({})
  const [revokingGrantId, setRevokingGrantId] = useState('')

  const loadUserPermissions = async userId => {
    setPermissionViewerUserId(userId)
    setViewedUserPermissions([])
    setRevokeReasons({})
    setGrantPermissionKey('')
    setGrantReason('')
    setError('')
    setSuccess('')

    if (!userId) return

    setPermissionViewerLoading(true)
    setError('')

    try {
      const result = await getOrganizationUserPermissions(userId)
      setViewedUserPermissions(result?.permissions || [])
    } catch (requestError) {
      setError(requestError.message || "The user's permissions could not be loaded")
    } finally {
      setPermissionViewerLoading(false)
    }
  }
  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')

    const jobs = []

    if (isOrganizationAdmin) {
      jobs.push(
        getOrganizationEntitledPermissionCatalogue()
          .then(result => {
            setEntitledPermissions(result?.permissions || [])
            setEntitlementActive(result?.entitlement_active === true)
            setEntitlementLoadError('')
          })
          .catch(entitlementError => {
            setEntitledPermissions([])
            setEntitlementActive(false)
            setEntitlementLoadError(errorMessage(entitlementError))
          })
      )

      jobs.push(
        Promise.all([
          getOrganizationUsers(),
          getPermissionCatalogue(),
          getOrganizationPermissionRequests(),
        ]).then(([userResult, permissionResult, requestResult]) => {
          const userRows = Array.isArray(userResult)
            ? userResult
            : userResult?.users || []

          setUsers(
            userRows.filter(user =>
              String(user.status || '').toLowerCase() === 'active'
            )
          )
          setPermissions(permissionResult?.permissions || [])
          setOrganizationRequests(requestResult?.requests || [])
        })
      )
    }

    if (isPlatformSuperadmin) {
      jobs.push(
        Promise.all([
          getPlatformPermissionRequests(),
          getAdminOrganizations(),
          getOrganizationAdminAssignments(),
        ]).then(([permissionResult, organizationResult, assignmentResult]) => {
          setPlatformRequests(permissionResult?.requests || [])

          const organizations = (organizationResult?.organizations || []).filter(
            org =>
              org.status === 'active' &&
              !org.deactivated_at &&
              !org.archived_at
          )
          setAdminOrganizations(organizations)

          setAdminAssignments(assignmentResult?.assignments || [])

          setSelectedAdminOrganizationId(current => {
            if (current && organizations.some(org => org.id === current)) {
              return current
            }

            return organizations[0]?.id || ''
          })
        })
      )
    }

    try {
      await Promise.all(jobs)
    } catch (loadError) {
      setError(errorMessage(loadError))
    } finally {
      setLoading(false)
    }
  }, [isOrganizationAdmin, isPlatformSuperadmin])

  useEffect(() => {
    loadData()
  }, [loadData])

  // Fetch candidates and appointment history for the selected organisation.
  // This effect only runs for platform superadmins.
  useEffect(() => {
    if (!isPlatformSuperadmin || !selectedAdminOrganizationId) {
      setAdminAssignmentCandidates([])
      return
    }

    let cancelled = false

    const loadOrganizationAppointments = async () => {
      setAppointmentLoading(true)

      try {
        const [candidateResult, assignmentResult] = await Promise.all([
          getOrganizationAdminAssignmentCandidates(selectedAdminOrganizationId),
          getOrganizationAdminAssignments(selectedAdminOrganizationId),
        ])

        if (cancelled) return

        setAdminAssignmentCandidates(candidateResult?.users || [])
        setAdminAssignments(assignmentResult?.assignments || [])
        setAppointmentTargetUserId('')
      } catch (loadError) {
        if (!cancelled) {
          setError(errorMessage(loadError))
          setAdminAssignmentCandidates([])
        }
      } finally {
        if (!cancelled) setAppointmentLoading(false)
      }
    }

    loadOrganizationAppointments()

    return () => {
      cancelled = true
    }
  }, [isPlatformSuperadmin, selectedAdminOrganizationId])

  const refreshOrganizationAppointments = async organizationId => {
    const [candidateResult, assignmentResult] = await Promise.all([
      getOrganizationAdminAssignmentCandidates(organizationId),
      getOrganizationAdminAssignments(organizationId),
    ])

    setAdminAssignmentCandidates(candidateResult?.users || [])
    const assignmentRows = assignmentResult?.assignments || []
    setAdminAssignments(assignmentRows)
    return assignmentRows
  }

  const appointOrganizationAdmin = async event => {
    event.preventDefault()
    setError('')
    setSuccess('')

    const reason = appointmentReason.trim()

    if (!selectedAdminOrganizationId || !appointmentTargetUserId || !reason) {
      setError('Select an organisation and user, and provide an appointment reason.')
      return
    }

    if (reason.length > 1000) {
      setError('The appointment reason cannot exceed 1000 characters.')
      return
    }

    const organizationId = selectedAdminOrganizationId
    const userId = appointmentTargetUserId

    setAppointmentSubmitting(true)

    try {
      await createOrganizationAdminAssignment(
        organizationId,
        userId,
        reason
      )

      setAppointmentReason('')
      setAppointmentTargetUserId('')

      await refreshOrganizationAppointments(organizationId)

      setSuccess('Organisation administrator appointment created and audited.')
    } catch (appointmentError) {
      // The Worker can return an error after the database function has
      // created the appointment but its secure readback has failed.
      // Refresh before allowing the user to retry.
      try {
        const refreshedAssignments =
          await refreshOrganizationAppointments(organizationId)

        const alreadyActive = refreshedAssignments.some(item =>
          item.organization_id === organizationId &&
          item.user_id === userId &&
          !item.ended_at
        )

        if (alreadyActive) {
          setSuccess(
            'An active appointment for this user is present. Check the appointment history before taking further action.'
          )
          setAppointmentTargetUserId('')
        } else {
          setError(
            errorMessage(appointmentError) +
            ' The appointment list was refreshed. Check it before retrying.'
          )
        }
      } catch {
        setError(
          errorMessage(appointmentError) +
          ' The appointment list could not be refreshed. Do not retry until the appointment status has been checked.'
        )
      }
    } finally {
      setAppointmentSubmitting(false)
    }
  }

  const endOrganizationAdminAppointment = async assignment => {
    const reason = (appointmentEndReasons[assignment.id] || '').trim()

    if (!reason) {
      setError('Enter a reason before ending this appointment.')
      return
    }

    if (reason.length > 1000) {
      setError('The ending reason cannot exceed 1000 characters.')
      return
    }

    setError('')
    setSuccess('')
    setEndingAssignmentId(assignment.id)

    try {
      await endOrganizationAdminAssignment(assignment.id, reason)

      setAppointmentEndReasons(current => {
        const next = { ...current }
        delete next[assignment.id]
        return next
      })

      await refreshOrganizationAppointments(selectedAdminOrganizationId)

      setSuccess('Organisation administrator appointment ended and audited.')
    } catch (endError) {
      setError(
        errorMessage(endError) +
        ' Refresh the appointment history before attempting this operation again.'
      )

      try {
        await refreshOrganizationAppointments(selectedAdminOrganizationId)
      } catch {
        // Preserve the original error and require a manual refresh.
      }
    } finally {
      setEndingAssignmentId('')
    }
  }

  const grantPermission = async event => {
    event.preventDefault()
    setError('')
    setSuccess('')

    const reason = grantReason.trim()

    if (!permissionViewerUserId || !grantPermissionKey || !reason) {
      setError('Select an employee and permission, and provide a grant reason.')
      return
    }

    if (reason.length > 1000) {
      setError('The grant reason cannot exceed 1000 characters.')
      return
    }

    setGrantSubmitting(true)

    try {
      await grantOrganizationUserPermission(
        permissionViewerUserId,
        grantPermissionKey,
        reason
      )

      setGrantPermissionKey('')
      setGrantReason('')

      const result = await getOrganizationUserPermissions(permissionViewerUserId)
      setViewedUserPermissions(result?.permissions || [])
      setSuccess('Employee permission granted and audited.')
    } catch (grantError) {
      setError(
        errorMessage(grantError) +
        ' Refresh the employee permission list before retrying.'
      )

      try {
        const result = await getOrganizationUserPermissions(permissionViewerUserId)
        setViewedUserPermissions(result?.permissions || [])
      } catch {
        // Preserve the original error; require a manual refresh.
      }
    } finally {
      setGrantSubmitting(false)
    }
  }

  const revokePermission = async grant => {
    const reason = (revokeReasons[grant.grant_id] || '').trim()

    if (!reason) {
      setError('Enter a reason before revoking this permission.')
      return
    }

    if (reason.length > 1000) {
      setError('The revocation reason cannot exceed 1000 characters.')
      return
    }

    setError('')
    setSuccess('')
    setRevokingGrantId(grant.grant_id)

    try {
      await revokeOrganizationUserPermission(grant.grant_id, reason)

      setRevokeReasons(current => {
        const next = { ...current }
        delete next[grant.grant_id]
        return next
      })

      const result = await getOrganizationUserPermissions(permissionViewerUserId)
      setViewedUserPermissions(result?.permissions || [])
      setSuccess('Employee permission revoked and audited.')
    } catch (revokeError) {
      setError(
        errorMessage(revokeError) +
        ' Refresh the employee permission list before retrying.'
      )

      try {
        const result = await getOrganizationUserPermissions(permissionViewerUserId)
        setViewedUserPermissions(result?.permissions || [])
      } catch {
        // Preserve the original error; require a manual refresh.
      }
    } finally {
      setRevokingGrantId('')
    }
  }

  const submitRequest = async event => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!targetUserId || !permissionKey || !requestReason.trim()) {
      setError('Select a user and permission, and provide a reason.')
      return
    }

    setSubmitting(true)
    try {
      await submitOrganizationPermissionRequest(
        targetUserId,
        permissionKey,
        requestReason.trim()
      )
      setRequestReason('')
      setSuccess('Permission request submitted for platform review.')
      const result = await getOrganizationPermissionRequests()
      setOrganizationRequests(result?.requests || [])
    } catch (submitError) {
      setError(errorMessage(submitError))
    } finally {
      setSubmitting(false)
    }
  }

  const decideRequest = async (requestId, decision) => {
    const reason = (reviewReasons[requestId] || '').trim()

    if (!reason) {
      setError('Enter a review reason before approving or rejecting.')
      return
    }

    setError('')
    setSuccess('')
    setDecisionId(requestId)

    try {
      if (decision === 'approve') {
        await approvePlatformPermissionRequest(requestId, reason)
        setSuccess('Request approved and permission granted.')
      } else {
        await rejectPlatformPermissionRequest(requestId, reason)
        setSuccess('Permission request rejected.')
      }

      setReviewReasons(current => {
        const next = { ...current }
        delete next[requestId]
        return next
      })

      const result = await getPlatformPermissionRequests()
      setPlatformRequests(result?.requests || [])
    } catch (decisionError) {
      setError(errorMessage(decisionError))
    } finally {
      setDecisionId('')
    }
  }

  if (!isPlatformSuperadmin && !isOrganizationAdmin) {
    return (
      <div style={panelStyle}>
        <h2>Access Control</h2>
        <p>You do not have access to this section.</p>
      </div>
    )
  }

  return (
    <div style={{ padding: 4, maxWidth: 1100, margin: '0 auto' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 12,
        flexWrap: 'wrap',
        marginBottom: 20,
      }}>
        <div>
          <h1 style={{ margin: '0 0 6px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShieldCheck size={26} />
            Access Control
          </h1>
          <p style={{ margin: 0, opacity: 0.7 }}>
            Permission requests and platform approval workflow.
          </p>
        </div>
        <button
          type="button"
          style={{ ...buttonStyle, background: '#e5e7eb', color: '#111827' }}
          onClick={loadData}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div role="alert" style={{
          ...panelStyle,
          borderColor: '#dc2626',
          color: '#b91c1c',
          marginBottom: 12,
        }}>
          {error}
        </div>
      )}

      {success && (
        <div role="status" style={{
          ...panelStyle,
          borderColor: '#16a34a',
          color: '#15803d',
          marginBottom: 12,
        }}>
          {success}
        </div>
      )}

      {loading && <p>Loading access-control information...</p>}

      {!loading && isOrganizationAdmin && (
        <>
          <section style={panelStyle}>
            <h2 style={{ marginTop: 0 }}>Employee permission viewer</h2>
            <p style={{ opacity: 0.7 }}>
              View active permissions assigned to employees in this organisation.
            </p>

            <label htmlFor="cac-view-user">Organisation employee</label>
            <select
              id="cac-view-user"
              value={permissionViewerUserId}
              onChange={event => loadUserPermissions(event.target.value)}
              style={{ ...inputStyle, margin: '6px 0 14px' }}
            >
              <option value="">Select an employee</option>
              {users.map(user => (
                <option key={user.id} value={user.id}>
                  {user.name || user.email || user.id}
                  {user.email && user.name ? ` (${user.email})` : ''}
                </option>
              ))}
            </select>

            {permissionViewerLoading && <p>Loading employee permissions...</p>}

            {permissionViewerUserId && (
              <div style={{
                borderTop: '1px solid var(--border, #e5e7eb)',
                paddingTop: 16,
                marginTop: 8,
              }}>
                <h3 style={{ marginTop: 0 }}>Grant an organisation permission</h3>
                <p style={{ opacity: 0.7 }}>
                  Only permissions included in this organisation's effective subscription are available.
                  Each grant is recorded in the permission audit log.
                </p>

                {entitlementLoadError ? (
                  <p role="alert" style={{ color: '#b91c1c' }}>
                    Subscription entitlements could not be verified.
                    Permission granting is unavailable until this can be checked.
                    Details: {entitlementLoadError}
                  </p>
                ) : !entitlementActive || entitledPermissions.length === 0 ? (
                  <p role="status" style={{ color: '#92400e' }}>
                    No active subscription entitlement or no entitled modules are available.
                    A platform administrator must assign or activate an eligible subscription plan
                    before permissions can be granted.
                  </p>
                ) : (
                  <form onSubmit={grantPermission}>
                    <label htmlFor="cac-grant-permission">Entitled permission</label>
                    <select
                      id="cac-grant-permission"
                      value={grantPermissionKey}
                      onChange={event => setGrantPermissionKey(event.target.value)}
                      style={{ ...inputStyle, margin: '6px 0 14px' }}
                      required
                    >
                      <option value="">Select an entitled permission</option>
                      {entitledPermissions.map(permission => (
                        <option
                          key={permission.id}
                          value={permission.permission_key}
                        >
                          {permission.module_name} - {permission.permission_name}
                          {' '}({permission.permission_key})
                        </option>
                      ))}
                    </select>

                    <label htmlFor="cac-grant-reason">Grant reason</label>
                    <textarea
                      id="cac-grant-reason"
                      value={grantReason}
                      onChange={event => setGrantReason(event.target.value)}
                      maxLength={1000}
                      rows={3}
                      required
                      style={{ ...inputStyle, margin: '6px 0 14px' }}
                      placeholder="Explain the employee's business need for this permission."
                    />

                    <button
                      type="submit"
                      disabled={grantSubmitting || !grantPermissionKey || !grantReason.trim()}
                      style={{
                        ...buttonStyle,
                        background: '#2563eb',
                        color: '#fff',
                        opacity: grantSubmitting ? 0.65 : 1,
                      }}
                    >
                      {grantSubmitting ? 'Granting...' : 'Grant permission'}
                    </button>
                  </form>
                )}
              </div>
            )}

            {!permissionViewerLoading && permissionViewerUserId && (
              <div style={{ marginTop: 24 }}>
                <h3>Active employee permissions</h3>
                {viewedUserPermissions.length === 0 ? (
                  <p>No active permissions are assigned to this employee.</p>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 760 }}>
                      <thead>
                        <tr style={{ textAlign: 'left', borderBottom: '1px solid #d1d5db' }}>
                          <th style={{ padding: 10 }}>Module</th>
                          <th style={{ padding: 10 }}>Permission</th>
                          <th style={{ padding: 10 }}>Granted</th>
                          <th style={{ padding: 10 }}>Reason</th>
                          <th style={{ padding: 10 }}>Revocation</th>
                        </tr>
                      </thead>
                      <tbody>
                        {viewedUserPermissions.map(grant => (
                          <tr key={grant.grant_id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                            <td style={{ padding: 10 }}>{grant.module_name}</td>
                            <td style={{ padding: 10 }}>
                              <strong>{grant.permission_name}</strong>
                              <div style={{ fontSize: 12, opacity: 0.7 }}>
                                {grant.permission_key}
                              </div>
                            </td>
                            <td style={{ padding: 10 }}>{dateText(grant.granted_at)}</td>
                            <td style={{ padding: 10 }}>{grant.reason || '-'}</td>
                            <td style={{ padding: 10, minWidth: 190 }}>
                              <textarea
                                aria-label={`Revocation reason for ${grant.permission_name}`}
                                value={revokeReasons[grant.grant_id] || ''}
                                onChange={event => setRevokeReasons(current => ({
                                  ...current,
                                  [grant.grant_id]: event.target.value,
                                }))}
                                maxLength={1000}
                                rows={2}
                                placeholder="Reason for revocation"
                                style={{ ...inputStyle, marginBottom: 8 }}
                              />
                              <button
                                type="button"
                                disabled={
                                  revokingGrantId === grant.grant_id ||
                                  !String(revokeReasons[grant.grant_id] || '').trim()
                                }
                                onClick={() => revokePermission(grant)}
                                style={{
                                  ...buttonStyle,
                                  background: '#b91c1c',
                                  color: '#fff',
                                  opacity: revokingGrantId === grant.grant_id ? 0.65 : 1,
                                }}
                              >
                                {revokingGrantId === grant.grant_id ? 'Revoking...' : 'Revoke'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </section>
          <section style={panelStyle}>
            <h2 style={{ marginTop: 0 }}>Submit a permission request</h2>
            <p style={{ opacity: 0.7 }}>
              Requests are sent to platform superadmins for review.
            </p>

            <form onSubmit={submitRequest}>
              <label htmlFor="cac-target-user">Organisation user</label>
              <select
                id="cac-target-user"
                value={targetUserId}
                onChange={event => setTargetUserId(event.target.value)}
                style={{ ...inputStyle, margin: '6px 0 14px' }}
                required
              >
                <option value="">Select a user</option>
                {users.map(user => (
                  <option key={user.id} value={user.id}>
                    {user.name || user.email || user.id}
                    {user.email && user.name ? ` (${user.email})` : ''}
                  </option>
                ))}
              </select>

              <label htmlFor="cac-permission">Permission</label>
              <select
                id="cac-permission"
                value={permissionKey}
                onChange={event => setPermissionKey(event.target.value)}
                style={{ ...inputStyle, margin: '6px 0 14px' }}
                required
              >
                <option value="">Select a permission</option>
                {permissions.map(permission => (
                  <option
                    key={permission.id}
                    value={permission.permission_key}
                  >
                    {permission.module_name} - {permission.permission_name}
                    {' '}({permission.permission_key})
                  </option>
                ))}
              </select>

              <label htmlFor="cac-request-reason">Business justification</label>
              <textarea
                id="cac-request-reason"
                value={requestReason}
                onChange={event => setRequestReason(event.target.value)}
                maxLength={1000}
                rows={4}
                required
                placeholder="Explain why this user needs the permission."
                style={{ ...inputStyle, margin: '6px 0 14px', resize: 'vertical' }}
              />

              <button
                type="submit"
                disabled={submitting}
                style={{
                  ...buttonStyle,
                  background: '#4f46e5',
                  color: '#fff',
                  opacity: submitting ? 0.6 : 1,
                }}
              >
                <Send size={16} />
                {submitting ? 'Submitting...' : 'Submit request'}
              </button>
            </form>
          </section>

          <section style={panelStyle}>
            <h2 style={{ marginTop: 0 }}>Organisation request history</h2>
            {organizationRequests.length === 0 ? (
              <p>No permission requests found.</p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 650 }}>
                  <thead>
                    <tr style={{ textAlign: 'left', borderBottom: '1px solid #d1d5db' }}>
                      <th style={{ padding: 10 }}>User</th>
                      <th style={{ padding: 10 }}>Permission</th>
                      <th style={{ padding: 10 }}>Status</th>
                      <th style={{ padding: 10 }}>Requested</th>
                      <th style={{ padding: 10 }}>Review reason</th>
                    </tr>
                  </thead>
                  <tbody>
                    {organizationRequests.map(item => (
                      <tr key={item.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                        <td style={{ padding: 10 }}>{item.target_user_id}</td>
                        <td style={{ padding: 10 }}>
                          <strong>{item.permission_name}</strong>
                          <div style={{ fontSize: 12, opacity: 0.7 }}>
                            {item.permission_key}
                          </div>
                        </td>
                        <td style={{ padding: 10 }}>{item.status}</td>
                        <td style={{ padding: 10 }}>{dateText(item.created_at)}</td>
                        <td style={{ padding: 10 }}>{item.review_reason || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {!loading && isPlatformSuperadmin && (
        <section style={panelStyle}>
          <h2 style={{ marginTop: 0 }}>Organisation Administrator Appointments</h2>

          <p style={{ opacity: 0.7 }}>
            Appoint and manage organisation administrators. Every appointment
            and termination requires a reason and is audited.
          </p>

          <form onSubmit={appointOrganizationAdmin}>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
              Organisation
            </label>

            <select
              value={selectedAdminOrganizationId}
              onChange={event => {
                setSelectedAdminOrganizationId(event.target.value)
                setAppointmentTargetUserId('')
                setError('')
              }}
              style={inputStyle}
              disabled={appointmentSubmitting || adminOrganizations.length === 0}
            >
              <option value="">Select an organisation</option>
              {adminOrganizations.map(org => (
                <option key={org.id} value={org.id}>
                  {org.name} {org.status ? `(${org.status})` : ''}
                </option>
              ))}
            </select>

            <label style={{ display: 'block', fontWeight: 600, marginTop: 14, marginBottom: 6 }}>
              Eligible active organisation user
            </label>

            <select
              value={appointmentTargetUserId}
              onChange={event => setAppointmentTargetUserId(event.target.value)}
              style={inputStyle}
              disabled={
                appointmentLoading ||
                appointmentSubmitting ||
                !selectedAdminOrganizationId
              }
            >
              <option value="">
                {appointmentLoading
                  ? 'Loading eligible users...'
                  : 'Select a user'}
              </option>

              {adminAssignmentCandidates
                .filter(user => !adminAssignments.some(item =>
                  item.user_id === user.id && !item.ended_at
                ))
                .map(user => (
                  <option key={user.id} value={user.id}>
                    {user.name || user.email || user.id}
                    {user.email && user.name ? ` - ${user.email}` : ''}
                  </option>
                ))}
            </select>

            <label style={{ display: 'block', fontWeight: 600, marginTop: 14, marginBottom: 6 }}>
              Appointment reason
            </label>

            <textarea
              value={appointmentReason}
              onChange={event => setAppointmentReason(event.target.value)}
              placeholder="Explain why this user is being appointed."
              maxLength={1000}
              rows={3}
              style={{ ...inputStyle, resize: 'vertical' }}
              disabled={appointmentSubmitting}
            />

            <button
              type="submit"
              disabled={
                appointmentSubmitting ||
                appointmentLoading ||
                !selectedAdminOrganizationId ||
                !appointmentTargetUserId ||
                !appointmentReason.trim()
              }
              style={{
                ...buttonStyle,
                marginTop: 12,
                background: '#15803d',
                color: '#fff',
                opacity: appointmentSubmitting ? 0.6 : 1,
              }}
            >
              <CheckCircle size={16} />
              {appointmentSubmitting ? 'Processing...' : 'Appoint Organisation Administrator'}
            </button>
          </form>

          <div style={{
            borderTop: '1px solid var(--border, #e5e7eb)',
            marginTop: 22,
            paddingTop: 18,
          }}>
            <h3 style={{ marginTop: 0 }}>Appointment history</h3>

            {appointmentLoading ? (
              <p>Loading appointment history...</p>
            ) : adminAssignments.length === 0 ? (
              <p>No appointments found for this organisation.</p>
            ) : (
              adminAssignments.map(item => (
                <article
                  key={item.id}
                  style={{
                    border: '1px solid var(--border, #e5e7eb)',
                    borderRadius: 10,
                    padding: 16,
                    marginTop: 12,
                  }}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                    flexWrap: 'wrap',
                  }}>
                    <strong>
                      {item.user_name || item.user_email || item.user_id}
                    </strong>

                    <span style={{
                      padding: '4px 9px',
                      borderRadius: 20,
                      fontSize: 12,
                      fontWeight: 700,
                      background: item.ended_at ? '#fee2e2' : '#dcfce7',
                      color: item.ended_at ? '#991b1b' : '#166534',
                    }}>
                      {item.ended_at ? 'Ended' : 'Active'}
                    </span>
                  </div>

                  {item.user_email && (
                    <p style={{ margin: '6px 0' }}>{item.user_email}</p>
                  )}

                  <p style={{ margin: '8px 0' }}>
                    <strong>Organisation:</strong>{' '}
                    {item.organization_name || '-'}
                  </p>

                  <p style={{ margin: '6px 0' }}>
                    <strong>Appointed by:</strong>{' '}
                    {item.assigned_by_name || item.assigned_by || '-'}
                  </p>

                  <p style={{ margin: '6px 0' }}>
                    <strong>Appointment date:</strong>{' '}
                    {dateText(item.assigned_at)}
                  </p>

                  <p style={{ margin: '6px 0' }}>
                    <strong>Appointment reason:</strong>{' '}
                    {item.reason || '-'}
                  </p>

                  {item.ended_at && (
                    <>
                      <p style={{ margin: '6px 0' }}>
                        <strong>Ended by:</strong>{' '}
                        {item.ended_by_name || item.ended_by || '-'}
                      </p>

                      <p style={{ margin: '6px 0' }}>
                        <strong>End date:</strong>{' '}
                        {dateText(item.ended_at)}
                      </p>

                      <p style={{ margin: '6px 0' }}>
                        <strong>Termination reason:</strong>{' '}
                        {item.termination_reason || 'Not available'}
                      </p>
                    </>
                  )}

                  {!item.ended_at && (
                    <div style={{ marginTop: 14 }}>
                      <label style={{ display: 'block', fontWeight: 600, marginBottom: 6 }}>
                        Reason for ending appointment
                      </label>

                      <textarea
                        value={appointmentEndReasons[item.id] || ''}
                        onChange={event => setAppointmentEndReasons(current => ({
                          ...current,
                          [item.id]: event.target.value,
                        }))}
                        placeholder="Enter the reason for ending this appointment."
                        maxLength={1000}
                        rows={2}
                        style={{ ...inputStyle, resize: 'vertical' }}
                        disabled={!!endingAssignmentId}
                      />

                      <button
                        type="button"
                        disabled={
                          !!endingAssignmentId ||
                          !(appointmentEndReasons[item.id] || '').trim()
                        }
                        onClick={() => endOrganizationAdminAppointment(item)}
                        style={{
                          ...buttonStyle,
                          marginTop: 10,
                          background: '#b91c1c',
                          color: '#fff',
                          opacity: endingAssignmentId ? 0.6 : 1,
                        }}
                      >
                        <XCircle size={16} />
                        {endingAssignmentId === item.id
                          ? 'Ending appointment...'
                          : 'End Appointment'}
                      </button>
                    </div>
                  )}
                </article>
              ))
            )}
          </div>
        </section>
      )}

      {!loading && isPlatformSuperadmin && (
        <section style={panelStyle}>
          <h2 style={{ marginTop: 0 }}>Platform approval queue</h2>
          <p style={{ opacity: 0.7 }}>
            Review pending permission requests across organisations.
          </p>

          {platformRequests.length === 0 ? (
            <p>No pending permission requests.</p>
          ) : (
            platformRequests.map(item => (
              <article
                key={item.id}
                style={{
                  border: '1px solid #e5e7eb',
                  borderRadius: 10,
                  padding: 16,
                  marginTop: 14,
                }}
              >
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                }}>
                  <div>
                    <h3 style={{ margin: '0 0 8px' }}>
                      {item.permission_name}
                    </h3>
                    <p style={{ margin: '4px 0' }}>
                      <strong>Module:</strong> {item.module_name}
                    </p>
                    <p style={{ margin: '4px 0' }}>
                      <strong>Permission key:</strong> {item.permission_key}
                    </p>
                    <p style={{ margin: '4px 0' }}>
                      <strong>Organisation ID:</strong> {item.organization_id}
                    </p>
                    <p style={{ margin: '4px 0' }}>
                      <strong>Target user ID:</strong> {item.target_user_id}
                    </p>
                    <p style={{ margin: '4px 0' }}>
                      <strong>Requested by:</strong> {item.requested_by}
                    </p>
                    <p style={{ margin: '4px 0' }}>
                      <strong>Submitted:</strong> {dateText(item.created_at)}
                    </p>
                    <p style={{ margin: '10px 0 4px' }}>
                      <strong>Business justification</strong>
                    </p>
                    <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                      {item.request_reason}
                    </p>
                  </div>
                </div>

                <label htmlFor={`review-${item.id}`} style={{ display: 'block', marginTop: 16 }}>
                  Review reason
                </label>
                <textarea
                  id={`review-${item.id}`}
                  rows={3}
                  maxLength={1000}
                  value={reviewReasons[item.id] || ''}
                  onChange={event => setReviewReasons(current => ({
                    ...current,
                    [item.id]: event.target.value,
                  }))}
                  placeholder="Record the reason for your decision."
                  style={{ ...inputStyle, marginTop: 6, resize: 'vertical' }}
                />

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
                  <button
                    type="button"
                    disabled={!!decisionId}
                    onClick={() => decideRequest(item.id, 'approve')}
                    style={{
                      ...buttonStyle,
                      background: '#15803d',
                      color: '#fff',
                      opacity: decisionId ? 0.6 : 1,
                    }}
                  >
                    <CheckCircle size={16} />
                    {decisionId === item.id ? 'Processing...' : 'Approve'}
                  </button>

                  <button
                    type="button"
                    disabled={!!decisionId}
                    onClick={() => decideRequest(item.id, 'reject')}
                    style={{
                      ...buttonStyle,
                      background: '#b91c1c',
                      color: '#fff',
                      opacity: decisionId ? 0.6 : 1,
                    }}
                  >
                    <XCircle size={16} />
                    Reject
                  </button>
                </div>
              </article>
            ))
          )}
        </section>
      )}
    </div>
  )
}
