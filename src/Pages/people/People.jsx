import React, { useEffect, useMemo, useState } from 'react'
import {
  Users,
  Search,
  Plus,
  Pencil,
  Eye,
  UserX,
  RefreshCw,
  X,
  AlertCircle,
  CheckCircle,
  Mail,
  Phone,
  Filter,
  UserCheck,
  Building2,
  UserRound,
  Settings2,
  ArrowUp,
  ArrowDown,
  Tag,
  Save,
} from 'lucide-react'
import request from '../../lib/api'
import { useSocket } from '../../context/SocketContext'

const CONTACT_SLOT_CONFIG = [
  { key: 'parent_guardian_1', title: 'Parent / Guardian 1' },
  { key: 'parent_guardian_2', title: 'Parent / Guardian 2' },
  { key: 'next_of_kin', title: 'Next of Kin' },
]

function createEmptyContacts() {
  return Object.fromEntries(
    CONTACT_SLOT_CONFIG.map(({ key }) => [
      key,
      {
        full_name: '',
        relationship: '',
        phone: '',
        alternative_phone: '',
        email: '',
        address: '',
        is_emergency_contact: false,
      },
    ])
  )
}

const EMPTY_FORM = {
  entity_kind: 'Individual',
  organization_name: '',
  reference_number: '',
  first_name: '',
  last_name: '',
  person_type_ids: [],
  primary_person_type_id: '',
  email: '',
  phone: '',
  date_of_birth: '',
  gender: '',
  address: '',
  role: '',
  start_date: '',
  status: 'Active',
  notes: '',
  contacts: createEmptyContacts(),
}

const inputClass =
  'w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-gray-600 dark:bg-gray-900 dark:text-white dark:focus:ring-blue-900/40'

const labelClass =
  'block space-y-1.5 text-sm font-medium text-gray-700 dark:text-gray-300'

function formatDate(value) {
  if (!value) return '—'

  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`)

  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleDateString()
}

function getPersonName(person) {
  if (person.entity_kind === 'Organization') {
    return person.organization_name || 'Unnamed organization'
  }

  return `${person.first_name || ''} ${person.last_name || ''}`.trim() || 'Unnamed person'
}

function getPersonTypeNames(person) {
  if (Array.isArray(person.person_types) && person.person_types.length > 0) {
    return person.person_types
      .map((type) => type.display_name)
      .filter(Boolean)
  }

  return person.primary_person_type || person.person_type
    ? [person.primary_person_type || person.person_type]
    : ['Unassigned']
}

function People() {
  const { on, off } = useSocket()
  const [people, setPeople] = useState([])
  const [personTypes, setPersonTypes] = useState([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savingType, setSavingType] = useState(false)
  const [deactivatingId, setDeactivatingId] = useState(null)
  const [deactivatingTypeId, setDeactivatingTypeId] = useState(null)

  const [searchTerm, setSearchTerm] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('Active')
  const [entityFilter, setEntityFilter] = useState('all')

  const [showModal, setShowModal] = useState(false)
  const [showTypeManager, setShowTypeManager] = useState(false)
  const [editingPerson, setEditingPerson] = useState(null)
  const [viewingPerson, setViewingPerson] = useState(null)
  const [formData, setFormData] = useState({ ...EMPTY_FORM })
  const [personTypesChanged, setPersonTypesChanged] = useState(false)

  const [typeName, setTypeName] = useState('')
  const [editingType, setEditingType] = useState(null)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const activeTypes = useMemo(
    () => personTypes
      .filter((type) => type.is_active)
      .sort((a, b) => (
        Number(a.sort_order || 0) - Number(b.sort_order || 0) ||
        String(a.display_name).localeCompare(String(b.display_name))
      )),
    [personTypes]
  )

  const orderedTypes = useMemo(
    () => [...personTypes].sort((a, b) => (
      Number(a.sort_order || 0) - Number(b.sort_order || 0) ||
      String(a.display_name).localeCompare(String(b.display_name))
    )),
    [personTypes]
  )

  const loadPeople = async () => {
    const data = await request('/api/people')
    setPeople(Array.isArray(data) ? data : [])
  }

  const loadPersonTypes = async () => {
    let data = await request('/api/organization-person-types')
    let rows = Array.isArray(data?.person_types)
      ? data.person_types
      : []

    if (rows.length === 0) {
      await request('/api/organization-person-types/initialize', {
        method: 'POST',
        body: {},
      })

      data = await request('/api/organization-person-types')
      rows = Array.isArray(data?.person_types)
        ? data.person_types
        : []
    }

    setPersonTypes(rows)
    return rows
  }

  const loadData = async () => {
    try {
      setLoading(true)
      setError('')

      await loadPersonTypes()
      await loadPeople()
    } catch (err) {
      console.error('Failed to load People directory:', err)
      setError(err.message || 'Failed to load People directory.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    const handleDataChanged = (data) => {
      if (data?.resource !== "people") return

      loadPeople().catch((err) => {
        console.error("Failed to refresh People after a real-time update:", err)
      })
    }

    on("data_changed", handleDataChanged)

    return () => {
      off("data_changed", handleDataChanged)
    }
  }, [on, off])

  const filteredPeople = useMemo(() => {
    const search = searchTerm.trim().toLowerCase()

    return people.filter((person) => {
      const fullName = getPersonName(person).toLowerCase()
      const typeNames = getPersonTypeNames(person)

      const matchesSearch =
        !search ||
        fullName.includes(search) ||
        String(person.reference_number || '').toLowerCase().includes(search) ||
        String(person.email || '').toLowerCase().includes(search) ||
        String(person.phone || '').toLowerCase().includes(search) ||
        String(person.role || '').toLowerCase().includes(search)

      const matchesType =
        typeFilter === 'all' ||
        (
          Array.isArray(person.person_types) &&
          person.person_types.some((type) => type.id === typeFilter)
        ) ||
        (
          typeNames.some((name) => name.toLowerCase() ===
            activeTypes.find((type) => type.id === typeFilter)?.display_name?.toLowerCase())
        )

      const matchesStatus =
        statusFilter === 'all' || person.status === statusFilter

      const matchesEntity =
        entityFilter === 'all' || person.entity_kind === entityFilter

      return matchesSearch && matchesType && matchesStatus && matchesEntity
    })
  }, [
    people,
    searchTerm,
    typeFilter,
    statusFilter,
    entityFilter,
    activeTypes,
  ])

  const activeCount = people.filter(
    (person) => person.status === 'Active'
  ).length

  const inactiveCount = people.filter(
    (person) => person.status === 'Inactive'
  ).length

  const individualCount = people.filter(
    (person) => person.entity_kind !== 'Organization'
  ).length

  const organizationCount = people.filter(
    (person) => person.entity_kind === 'Organization'
  ).length

  const updateField = (field, value) => {
    if (field === 'primary_person_type_id') {
      setPersonTypesChanged(true)
    }

    setFormData((current) => ({
      ...current,
      [field]: value,
      ...(field === 'entity_kind' && value === 'Organization'
        ? { contacts: createEmptyContacts() }
        : {}),
    }))
  }

  const updateContactField = (slot, field, value) => {
    setFormData((current) => ({
      ...current,
      contacts: {
        ...(current.contacts || createEmptyContacts()),
        [slot]: {
          ...(current.contacts?.[slot] || createEmptyContacts()[slot]),
          [field]: value,
        },
      },
    }))
  }

  const openCreateModal = () => {
    setEditingPerson(null)
    setPersonTypesChanged(false)
    setFormData({ ...EMPTY_FORM })
    setError('')
    setSuccess('')
    setShowModal(true)
  }

  const openEditModal = (person) => {
    const assignedTypes = Array.isArray(person.person_types)
      ? person.person_types.filter((type) => type.is_active !== false)
      : []

    const selectedIds = assignedTypes.map((type) => type.id)
    const primaryType = assignedTypes.find((type) => type.is_primary)

    setEditingPerson(person)
    setPersonTypesChanged(false)
    setFormData({
      ...EMPTY_FORM,
      entity_kind: person.entity_kind || 'Individual',
      organization_name: person.organization_name || '',
      reference_number: person.reference_number || '',
      first_name: person.first_name || '',
      last_name: person.last_name || '',
      person_type_ids: selectedIds,
      primary_person_type_id: primaryType?.id || '',
      email: person.email || '',
      phone: person.phone || '',
      date_of_birth: person.date_of_birth
        ? String(person.date_of_birth).slice(0, 10)
        : '',
      gender: person.gender || '',
      address: person.address || '',
      role: person.role || '',
      start_date: person.start_date
        ? String(person.start_date).slice(0, 10)
        : '',
      status: person.status || 'Active',
      notes: person.notes || '',
      contacts: (Array.isArray(person.contacts) ? person.contacts : [])
        .reduce((result, contact) => {
          if (Object.prototype.hasOwnProperty.call(result, contact.contact_type)) {
            result[contact.contact_type] = {
              ...result[contact.contact_type],
              full_name: contact.full_name || '',
              relationship: contact.relationship || '',
              phone: contact.phone || '',
              alternative_phone: contact.alternative_phone || '',
              email: contact.email || '',
              address: contact.address || '',
              is_emergency_contact: contact.is_emergency_contact === true,
            }
          }
          return result
        }, createEmptyContacts()),
    })

    setError('')
    setSuccess('')
    setShowModal(true)
  }

  const closeModal = () => {
    if (saving) return
    setShowModal(false)
    setEditingPerson(null)
    setPersonTypesChanged(false)
    setFormData({ ...EMPTY_FORM })
  }

  const togglePersonType = (typeId, checked) => {
    setPersonTypesChanged(true)

    setFormData((current) => {
      const selected = checked
        ? [...current.person_type_ids, typeId]
        : current.person_type_ids.filter((id) => id !== typeId)

      let primary = current.primary_person_type_id

      if (!selected.includes(primary)) {
        primary = selected[0] || ''
      }

      return {
        ...current,
        person_type_ids: selected,
        primary_person_type_id: primary,
      }
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (formData.entity_kind === 'Individual') {
      if (!formData.first_name.trim() || !formData.last_name.trim()) {
        setError('First name and last name are required for an individual.')
        return
      }
    } else if (!formData.organization_name.trim()) {
      setError('Organization name is required.')
      return
    }

    const contacts = formData.entity_kind === 'Individual'
      ? CONTACT_SLOT_CONFIG.flatMap(({ key, title }) => {
          const contact = formData.contacts?.[key] || {}
          const normalized = {
            contact_type: key,
            full_name: String(contact.full_name || '').trim(),
            relationship: String(contact.relationship || '').trim(),
            phone: String(contact.phone || '').trim(),
            alternative_phone: String(contact.alternative_phone || '').trim(),
            email: String(contact.email || '').trim(),
            address: String(contact.address || '').trim(),
            is_emergency_contact: key === 'next_of_kin'
              && contact.is_emergency_contact === true,
          }

          const hasDetails = [
            normalized.full_name,
            normalized.relationship,
            normalized.phone,
            normalized.alternative_phone,
            normalized.email,
            normalized.address,
          ].some(Boolean) || normalized.is_emergency_contact

          if (!hasDetails) return []

          if (!normalized.full_name) {
            setError(`${title}: full name is required when contact details are entered.`)
            return null
          }

          if (normalized.full_name.length > 200
            || normalized.relationship.length > 100
            || normalized.phone.length > 50
            || normalized.alternative_phone.length > 50
            || normalized.email.length > 254
            || normalized.address.length > 1000) {
            setError(`${title}: one or more contact fields exceed the allowed length.`)
            return null
          }

          if (
            normalized.email
            && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized.email)
          ) {
            setError(`${title}: enter a valid email address.`)
            return null
          }

          return [normalized]
        })
      : []

    if (contacts.includes(null)) return

    const shouldSubmitPersonTypes = !editingPerson || personTypesChanged

    if (shouldSubmitPersonTypes && formData.person_type_ids.length === 0) {
      setError('Select at least one person type.')
      return
    }

    if (shouldSubmitPersonTypes && (
      !formData.primary_person_type_id ||
      !formData.person_type_ids.includes(formData.primary_person_type_id)
    )) {
      setError('Choose one primary type from your selected types.')
      return
    }

    const payload = {
      entity_kind: formData.entity_kind,
      organization_name: formData.entity_kind === 'Organization'
        ? formData.organization_name.trim()
        : null,
      first_name: formData.entity_kind === 'Individual'
        ? formData.first_name.trim()
        : null,
      last_name: formData.entity_kind === 'Individual'
        ? formData.last_name.trim()
        : null,
      contacts,
      ...(shouldSubmitPersonTypes
        ? {
            person_type_ids: formData.person_type_ids,
            primary_person_type_id: formData.primary_person_type_id,
          }
        : {}),
      reference_number: formData.reference_number.trim() || null,
      email: formData.email.trim() || null,
      phone: formData.phone.trim() || null,
      date_of_birth: formData.entity_kind === 'Individual'
        ? formData.date_of_birth || null
        : null,
      gender: formData.entity_kind === 'Individual'
        ? formData.gender || null
        : null,
      address: formData.address.trim() || null,
      role: formData.role.trim() || null,
      start_date: formData.start_date || null,
      status: formData.status,
      notes: formData.notes.trim() || null,
    }

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      if (editingPerson) {
        await request(`/api/people/${editingPerson.id}`, {
          method: 'PUT',
          body: payload,
        })
        setSuccess('Record updated successfully.')
      } else {
        await request('/api/people', {
          method: 'POST',
          body: payload,
        })
        setSuccess('Record created successfully.')
      }

      setShowModal(false)
      setEditingPerson(null)
      setPersonTypesChanged(false)
      setFormData({ ...EMPTY_FORM })

      await loadPeople()
    } catch (err) {
      console.error('Failed to save record:', err)
      setError(err.message || 'Failed to save record.')
    } finally {
      setSaving(false)
    }
  }

  const handleDeactivate = async (person) => {
    const name = getPersonName(person)

    if (!window.confirm(
      `Deactivate ${name}?\n\nThe record and its historical attendance or transaction references will be preserved.`
    )) {
      return
    }

    try {
      setDeactivatingId(person.id)
      setError('')
      setSuccess('')

      await request(`/api/people/${person.id}`, {
        method: 'DELETE',
      })

      setSuccess(`${name} has been deactivated.`)
      await loadPeople()
    } catch (err) {
      console.error('Failed to deactivate record:', err)
      setError(err.message || 'Failed to deactivate record.')
    } finally {
      setDeactivatingId(null)
    }
  }

  const resetTypeForm = () => {
    setTypeName('')
    setEditingType(null)
  }

  const handleSaveType = async (event) => {
    event.preventDefault()

    const displayName = typeName.trim()

    if (!displayName) {
      setError('Enter a person type name.')
      return
    }

    try {
      setSavingType(true)
      setError('')
      setSuccess('')

      if (editingType) {
        await request(`/api/organization-person-types/${editingType.id}`, {
          method: 'PUT',
          body: {
            display_name: displayName,
          },
        })
        setSuccess('Person type renamed successfully.')
      } else {
        await request('/api/organization-person-types', {
          method: 'POST',
          body: {
            display_name: displayName,
          },
        })
        setSuccess('Person type created successfully.')
      }

      resetTypeForm()
      await loadPersonTypes()
      await loadPeople()
    } catch (err) {
      console.error('Failed to save person type:', err)
      setError(err.message || 'Failed to save person type.')
    } finally {
      setSavingType(false)
    }
  }

  const handleMoveType = async (type, direction) => {
    const active = [...activeTypes]
    const index = active.findIndex((item) => item.id === type.id)
    const nextIndex = index + direction

    if (index < 0 || nextIndex < 0 || nextIndex >= active.length) return

    const reordered = [...active]
    const [moving] = reordered.splice(index, 1)
    reordered.splice(nextIndex, 0, moving)

    try {
      setError('')
      setSuccess('')

      await Promise.all(
        reordered.map((item, position) => request(
          `/api/organization-person-types/${item.id}`,
          {
            method: 'PUT',
            body: {
              sort_order: (position + 1) * 10,
            },
          }
        ))
      )

      await loadPersonTypes()
      setSuccess('Person type order updated.')
    } catch (err) {
      console.error('Failed to reorder person types:', err)
      setError(err.message || 'Failed to reorder person types.')
      await loadPersonTypes()
    }
  }

  const handleDeactivateType = async (type) => {
    if (!window.confirm(
      `Deactivate the "${type.display_name}" type?\n\nThe API will prevent deactivation if any People records are still assigned to it.`
    )) {
      return
    }

    try {
      setDeactivatingTypeId(type.id)
      setError('')
      setSuccess('')

      await request(`/api/organization-person-types/${type.id}/deactivate`, {
        method: 'PATCH',
      })

      setSuccess(`${type.display_name} has been deactivated.`)
      await loadPersonTypes()
    } catch (err) {
      console.error('Failed to deactivate person type:', err)
      setError(err.message || 'Unable to deactivate this type.')
    } finally {
      setDeactivatingTypeId(null)
    }
  }

  const statusBadge = (status) => (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
        status === 'Active'
          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
          : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
      }`}
    >
      {status || 'Unknown'}
    </span>
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              People
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Central directory for individuals and organizations
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => {
              setShowTypeManager((current) => !current)
              setError('')
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
          >
            <Settings2 className="h-4 w-4" />
            Person Types
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            disabled={activeTypes.length === 0}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            Add Record
          </button>
        </div>
      </div>

      {error && !showModal && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-300">
          <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-900/20 dark:text-emerald-300">
          <CheckCircle className="mt-0.5 h-5 w-5 flex-shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {showTypeManager && (
        <section className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white">
                <Tag className="h-5 w-5 text-blue-600" />
                Organization Person Types
              </h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Configure the types used to classify records in this directory
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowTypeManager(false)}
              className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
              title="Close person type manager"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form
            onSubmit={handleSaveType}
            className="mb-5 flex flex-col gap-2 sm:flex-row"
          >
            <input
              value={typeName}
              onChange={(event) => setTypeName(event.target.value)}
              placeholder="Enter a person type, e.g. Customer"
              maxLength={80}
              className={inputClass}
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={savingType || !typeName.trim()}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {savingType
                  ? <RefreshCw className="h-4 w-4 animate-spin" />
                  : <Save className="h-4 w-4" />}
                {editingType ? 'Save Name' : 'Add Type'}
              </button>
              {editingType && (
                <button
                  type="button"
                  onClick={resetTypeForm}
                  className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 dark:border-gray-600 dark:text-gray-300"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          {orderedTypes.length === 0 ? (
            <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-500 dark:bg-gray-900 dark:text-gray-400">
              No person types are configured yet.
            </p>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {orderedTypes.map((type) => {
                const activeIndex = activeTypes.findIndex(
                  (item) => item.id === type.id
                )

                return (
                  <div
                    key={type.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                        <Tag className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">
                          {type.display_name}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {type.type_key}
                          {!type.is_active && ' · Inactive'}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      {type.is_active && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleMoveType(type, -1)}
                            disabled={activeIndex <= 0}
                            title="Move up"
                            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-30 dark:hover:bg-gray-700"
                          >
                            <ArrowUp className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveType(type, 1)}
                            disabled={activeIndex === activeTypes.length - 1}
                            title="Move down"
                            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-30 dark:hover:bg-gray-700"
                          >
                            <ArrowDown className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingType(type)
                              setTypeName(type.display_name)
                              setError('')
                            }}
                            title="Rename type"
                            className="rounded-lg p-2 text-gray-500 hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-blue-900/30 dark:hover:text-blue-300"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeactivateType(type)}
                            disabled={deactivatingTypeId === type.id}
                            title="Deactivate type"
                            className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-700 disabled:opacity-50 dark:hover:bg-red-900/30 dark:hover:text-red-300"
                          >
                            {deactivatingTypeId === type.id
                              ? <RefreshCw className="h-4 w-4 animate-spin" />
                              : <UserX className="h-4 w-4" />}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Total Records', value: people.length, icon: Users, color: 'text-blue-600' },
          { label: 'Individuals', value: individualCount, icon: UserRound, color: 'text-indigo-600' },
          { label: 'Organizations', value: organizationCount, icon: Building2, color: 'text-violet-600' },
          { label: 'Active / Inactive', value: `${activeCount} / ${inactiveCount}`, icon: UserCheck, color: 'text-emerald-600' },
        ].map((item) => {
          const Icon = item.icon

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  {item.label}
                </p>
                <Icon className={`h-5 w-5 ${item.color}`} />
              </div>
              <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                {item.value}
              </p>
            </div>
          )
        })}
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search name, reference, email or phone..."
              className={`${inputClass} pl-10`}
            />
          </div>

          <div className="relative">
            <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <select
              value={typeFilter}
              onChange={(event) => setTypeFilter(event.target.value)}
              className={`${inputClass} appearance-none pl-10`}
            >
              <option value="all">All Person Types</option>
              {activeTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.display_name}
                </option>
              ))}
            </select>
          </div>

          <select
            value={entityFilter}
            onChange={(event) => setEntityFilter(event.target.value)}
            className={inputClass}
          >
            <option value="all">All Entity Types</option>
            <option value="Individual">Individuals</option>
            <option value="Organization">Organizations</option>
          </select>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className={inputClass}
          >
            <option value="all">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4 dark:border-gray-700">
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Central Directory
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Showing {filteredPeople.length} of {people.length} records
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 p-12 text-sm text-gray-500 dark:text-gray-400">
            <RefreshCw className="h-5 w-5 animate-spin" />
            Loading directory...
          </div>
        ) : filteredPeople.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <Users className="mx-auto h-10 w-10 text-gray-300 dark:text-gray-600" />
            <h3 className="mt-3 font-semibold text-gray-900 dark:text-white">
              No records found
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {people.length === 0
                ? 'Add your first individual or organization to begin building the directory.'
                : 'Try changing your search or filters.'}
            </p>
            {people.length === 0 && (
              <button
                type="button"
                onClick={openCreateModal}
                disabled={activeTypes.length === 0}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                Add Record
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500 dark:bg-gray-900/60 dark:text-gray-400">
                <tr>
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Entity</th>
                  <th className="px-5 py-3">Reference</th>
                  <th className="px-5 py-3">Person Types</th>
                  <th className="px-5 py-3">Contact</th>
                  <th className="px-5 py-3">Start Date</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {filteredPeople.map((person) => {
                  const types = Array.isArray(person.person_types)
                    ? person.person_types
                    : []

                  return (
                    <tr
                      key={person.id}
                      className="hover:bg-gray-50/70 dark:hover:bg-gray-700/30"
                    >
                      <td className="px-5 py-4">
                        <div className="font-semibold text-gray-900 dark:text-white">
                          {getPersonName(person)}
                        </div>
                        {person.role && (
                          <div className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                            {person.role}
                          </div>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700 dark:bg-gray-700 dark:text-gray-200">
                          {person.entity_kind === 'Organization'
                            ? <Building2 className="h-3.5 w-3.5" />
                            : <UserRound className="h-3.5 w-3.5" />}
                          {person.entity_kind || 'Individual'}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
                        {person.reference_number || '—'}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex max-w-xs flex-wrap gap-1.5">
                          {types.length > 0 ? types.map((type) => (
                            <span
                              key={type.id}
                              className={`rounded-lg px-2 py-1 text-xs font-medium ${
                                type.is_primary
                                  ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200'
                                  : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                              }`}
                              title={type.is_primary ? 'Primary type' : 'Additional type'}
                            >
                              {type.display_name}
                              {type.is_primary ? ' · Primary' : ''}
                            </span>
                          )) : (
                            <span className="rounded-lg bg-gray-100 px-2 py-1 text-xs text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                              {person.primary_person_type || person.person_type || 'Unassigned'}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        {person.email && (
                          <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
                            <Mail className="h-3.5 w-3.5 text-gray-400" />
                            {person.email}
                          </div>
                        )}
                        {person.phone && (
                          <div className="mt-1 flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
                            <Phone className="h-3.5 w-3.5 text-gray-400" />
                            {person.phone}
                          </div>
                        )}
                        {!person.email && !person.phone && '—'}
                      </td>

                      <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
                        {formatDate(person.start_date)}
                      </td>

                      <td className="px-5 py-4">
                        {statusBadge(person.status)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setViewingPerson(person)}
                            title="View profile"
                            className="rounded-lg p-2 text-gray-500 hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-blue-900/30 dark:hover:text-blue-300"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(person)}
                            title="Edit record"
                            className="rounded-lg p-2 text-gray-500 hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-blue-900/30 dark:hover:text-blue-300"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          {person.status === 'Active' && (
                            <button
                              type="button"
                              onClick={() => handleDeactivate(person)}
                              disabled={deactivatingId === person.id}
                              title="Deactivate record"
                              className="rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-700 disabled:opacity-50 dark:hover:bg-red-900/30 dark:hover:text-red-300"
                            >
                              {deactivatingId === person.id
                                ? <RefreshCw className="h-4 w-4 animate-spin" />
                                : <UserX className="h-4 w-4" />}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/50 p-4 sm:items-center">
          <div className="my-6 w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-800">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700">
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  {editingPerson ? 'Edit Directory Record' : 'Add Directory Record'}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Create one identity and assign all relevant person types
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-700 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="max-h-[70vh] space-y-5 overflow-y-auto p-6">
                {error && (
                  <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-300">
                    <AlertCircle className="h-5 w-5 flex-shrink-0" />
                    {error}
                  </div>
                )}

                <section className="space-y-3">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                    Identity
                  </h3>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className={labelClass}>
                      Entity Type *
                      <select
                        required
                        value={formData.entity_kind}
                        onChange={(event) => updateField('entity_kind', event.target.value)}
                        className={inputClass}
                      >
                        <option value="Individual">Individual</option>
                        <option value="Organization">Organization</option>
                      </select>
                    </label>

                    <label className={labelClass}>
                      Reference Number
                      <input
                        value={formData.reference_number}
                        onChange={(event) => updateField('reference_number', event.target.value)}
                        placeholder="Reference, membership or account number"
                        className={inputClass}
                      />
                    </label>

                    {formData.entity_kind === 'Individual' ? (
                      <>
                        <label className={labelClass}>
                          First Name *
                          <input
                            required
                            value={formData.first_name}
                            onChange={(event) => updateField('first_name', event.target.value)}
                            className={inputClass}
                          />
                        </label>

                        <label className={labelClass}>
                          Last Name *
                          <input
                            required
                            value={formData.last_name}
                            onChange={(event) => updateField('last_name', event.target.value)}
                            className={inputClass}
                          />
                        </label>
                      </>
                    ) : (
                      <label className={`${labelClass} sm:col-span-2`}>
                        Organization Name *
                        <input
                          required
                          value={formData.organization_name}
                          onChange={(event) => updateField('organization_name', event.target.value)}
                          placeholder="Registered or trading name"
                          className={inputClass}
                        />
                      </label>
                    )}
                  </div>
                </section>

                <section className="space-y-3 border-t border-gray-100 pt-5 dark:border-gray-700">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                      Person Types *
                    </h3>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      Select every type that applies. Choose one primary type for the directory.
                    </p>
                  </div>

                  {activeTypes.length === 0 ? (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-900/50 dark:bg-amber-900/20 dark:text-amber-200">
                      No active person types are available. Close this form and create a type in Person Types.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {activeTypes.map((type) => {
                        const checked = formData.person_type_ids.includes(type.id)
                        const primary = formData.primary_person_type_id === type.id

                        return (
                          <div
                            key={type.id}
                            className={`rounded-xl border p-3 ${
                              checked
                                ? 'border-blue-300 bg-blue-50/60 dark:border-blue-800 dark:bg-blue-900/20'
                                : 'border-gray-200 dark:border-gray-700'
                            }`}
                          >
                            <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-800 dark:text-gray-200">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(event) => togglePersonType(type.id, event.target.checked)}
                                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                              />
                              <span className="font-medium">{type.display_name}</span>
                            </label>

                            {checked && (
                              <label className="mt-2 flex cursor-pointer items-center gap-2 text-xs text-blue-700 dark:text-blue-300">
                                <input
                                  type="radio"
                                  name="primary_person_type"
                                  checked={primary}
                                  onChange={() => updateField('primary_person_type_id', type.id)}
                                  className="h-3.5 w-3.5 border-gray-300 text-blue-600 focus:ring-blue-500"
                                />
                                Primary type
                              </label>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </section>

                <section className="space-y-3 border-t border-gray-100 pt-5 dark:border-gray-700">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                    Contact Information
                  </h3>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className={labelClass}>
                      Email
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(event) => updateField('email', event.target.value)}
                        className={inputClass}
                      />
                    </label>

                    <label className={labelClass}>
                      Phone
                      <input
                        value={formData.phone}
                        onChange={(event) => updateField('phone', event.target.value)}
                        className={inputClass}
                      />
                    </label>

                    <label className={`${labelClass} sm:col-span-2`}>
                      Address
                      <textarea
                        rows={2}
                        value={formData.address}
                        onChange={(event) => updateField('address', event.target.value)}
                        className={inputClass}
                      />
                    </label>
                  </div>
                </section>

                {formData.entity_kind === 'Individual' && (
                  <section className="space-y-3 border-t border-gray-100 pt-5 dark:border-gray-700">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                      Individual Details
                    </h3>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <label className={labelClass}>
                        Date of Birth
                        <input
                          type="date"
                          value={formData.date_of_birth}
                          onChange={(event) => updateField('date_of_birth', event.target.value)}
                          className={inputClass}
                        />
                      </label>

                      <label className={labelClass}>
                        Gender
                        <select
                          value={formData.gender}
                          onChange={(event) => updateField('gender', event.target.value)}
                          className={inputClass}
                        >
                          <option value="">Not specified</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                          <option value="Prefer not to say">Prefer not to say</option>
                        </select>
                      </label>
                    </div>
                  </section>
                )}

                {formData.entity_kind === 'Individual' && (
                  <section className="space-y-4 border-t border-gray-100 pt-5 dark:border-gray-700">
                    <div>
                      <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                        Parent / Guardian and Next of Kin
                      </h3>
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        These details are optional. A full name is required when adding contact information.
                      </p>
                    </div>

                    {CONTACT_SLOT_CONFIG.map(({ key, title }) => {
                      const contact = formData.contacts?.[key] || {}

                      return (
                        <div
                          key={key}
                          className="space-y-3 rounded-xl border border-gray-200 p-4 dark:border-gray-700"
                        >
                          <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                            {title}
                          </h4>

                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <label className={labelClass}>
                              Full Name
                              <input
                                value={contact.full_name || ''}
                                maxLength={200}
                                onChange={(event) => updateContactField(key, 'full_name', event.target.value)}
                                className={inputClass}
                              />
                            </label>

                            <label className={labelClass}>
                              Relationship
                              <input
                                value={contact.relationship || ''}
                                maxLength={100}
                                placeholder="e.g. Mother, Father, Grandparent, Guardian"
                                onChange={(event) => updateContactField(key, 'relationship', event.target.value)}
                                className={inputClass}
                              />
                            </label>

                            <label className={labelClass}>
                              Phone
                              <input
                                value={contact.phone || ''}
                                maxLength={50}
                                onChange={(event) => updateContactField(key, 'phone', event.target.value)}
                                className={inputClass}
                              />
                            </label>

                            <label className={labelClass}>
                              Alternative Phone
                              <input
                                value={contact.alternative_phone || ''}
                                maxLength={50}
                                onChange={(event) => updateContactField(key, 'alternative_phone', event.target.value)}
                                className={inputClass}
                              />
                            </label>

                            <label className={labelClass}>
                              Email
                              <input
                                type="email"
                                value={contact.email || ''}
                                maxLength={254}
                                onChange={(event) => updateContactField(key, 'email', event.target.value)}
                                className={inputClass}
                              />
                            </label>

                            <label className={`${labelClass} sm:col-span-2`}>
                              Address
                              <textarea
                                rows={2}
                                maxLength={1000}
                                value={contact.address || ''}
                                onChange={(event) => updateContactField(key, 'address', event.target.value)}
                                className={inputClass}
                              />
                            </label>

                            {key === 'next_of_kin' && (
                              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300 sm:col-span-2">
                                <input
                                  type="checkbox"
                                  checked={contact.is_emergency_contact === true}
                                  onChange={(event) => updateContactField(key, 'is_emergency_contact', event.target.checked)}
                                  className="h-4 w-4 rounded border-gray-300"
                                />
                                Designate as an Emergency Contact
                              </label>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </section>
                )}

                <section className="space-y-3 border-t border-gray-100 pt-5 dark:border-gray-700">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                    Additional Information
                  </h3>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className={labelClass}>
                      Role / Position
                      <input
                        value={formData.role}
                        onChange={(event) => updateField('role', event.target.value)}
                        placeholder="e.g. Manager, Grade 5, Volunteer"
                        className={inputClass}
                      />
                    </label>

                    <label className={labelClass}>
                      Start Date
                      <input
                        type="date"
                        value={formData.start_date}
                        onChange={(event) => updateField('start_date', event.target.value)}
                        className={inputClass}
                      />
                    </label>

                    <label className={labelClass}>
                      Status
                      <select
                        value={formData.status}
                        onChange={(event) => updateField('status', event.target.value)}
                        className={inputClass}
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                    </label>
                  </div>

                  <label className={labelClass}>
                    Notes
                    <textarea
                      rows={3}
                      value={formData.notes}
                      onChange={(event) => updateField('notes', event.target.value)}
                      className={inputClass}
                    />
                  </label>
                </section>
              </div>

              <div className="flex flex-col-reverse gap-2 border-t border-gray-200 bg-gray-50 px-6 py-4 dark:border-gray-700 dark:bg-gray-900/50 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || activeTypes.length === 0}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && <RefreshCw className="h-4 w-4 animate-spin" />}
                  {saving
                    ? 'Saving...'
                    : editingPerson
                      ? 'Save Changes'
                      : 'Add Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewingPerson && (
        <div className="fixed inset-0 z-[110] flex items-start justify-center overflow-y-auto bg-black/50 p-4 sm:items-center">
          <div className="my-6 w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-800">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700">
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  Person Profile
                </h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  {getPersonName(viewingPerson)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingPerson(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700"
                title="Close profile"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[75vh] space-y-6 overflow-y-auto p-6">
              <section className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                  Personal Information
                </h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {[
                    ['Entity', viewingPerson.entity_kind || 'Individual'],
                    ['Reference Number', viewingPerson.reference_number],
                    ['First Name', viewingPerson.first_name],
                    ['Last Name', viewingPerson.last_name],
                    ['Organization Name', viewingPerson.organization_name],
                    ['Email', viewingPerson.email],
                    ['Phone', viewingPerson.phone],
                    ['Date of Birth', formatDate(viewingPerson.date_of_birth)],
                    ['Gender', viewingPerson.gender],
                    ['Address', viewingPerson.address],
                    ['Role / Position', viewingPerson.role],
                    ['Start Date', formatDate(viewingPerson.start_date)],
                    ['Status', viewingPerson.status],
                  ].filter(([, value]) => value).map(([label, value]) => (
                    <div key={label} className="min-w-0">
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</p>
                      <p className="mt-1 break-words text-sm text-gray-900 dark:text-white">{value}</p>
                    </div>
                  ))}
                </div>
                {Array.isArray(viewingPerson.person_types) && viewingPerson.person_types.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Person Types</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {viewingPerson.person_types.map((type) => (
                        <span key={type.id} className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs text-gray-700 dark:bg-gray-700 dark:text-gray-200">
                          {type.display_name}{type.is_primary ? ' · Primary' : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {viewingPerson.notes && (
                  <div>
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Notes</p>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-gray-900 dark:text-white">{viewingPerson.notes}</p>
                  </div>
                )}
              </section>

              {viewingPerson.entity_kind !== 'Organization' && (
                <section className="space-y-4 border-t border-gray-100 pt-5 dark:border-gray-700">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                    Parent / Guardian and Next of Kin
                  </h3>
                  {Array.isArray(viewingPerson.contacts) && viewingPerson.contacts.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                      {viewingPerson.contacts.map((contact) => {
                        const title = CONTACT_SLOT_CONFIG.find(
                          (slot) => slot.key === contact.contact_type
                        )?.title || 'Additional Contact'

                        return (
                          <div key={contact.contact_type} className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                              <h4 className="text-sm font-semibold text-gray-900 dark:text-white">{title}</h4>
                              {contact.contact_type === 'next_of_kin' && contact.is_emergency_contact && (
                                <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 dark:bg-red-900/30 dark:text-red-300">
                                  Emergency Contact
                                </span>
                              )}
                            </div>
                            <div className="space-y-2">
                              {[
                                ['Full Name', contact.full_name],
                                ['Relationship', contact.relationship],
                                ['Phone', contact.phone],
                                ['Alternative Phone', contact.alternative_phone],
                                ['Email', contact.email],
                                ['Address', contact.address],
                              ].filter(([, value]) => value).map(([label, value]) => (
                                <div key={label}>
                                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</p>
                                  <p className="mt-0.5 break-words text-sm text-gray-900 dark:text-white">{value}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      No parent, guardian or next-of-kin contacts have been recorded.
                    </p>
                  )}
                </section>
              )}
            </div>

            <div className="flex justify-end border-t border-gray-200 bg-gray-50 px-6 py-4 dark:border-gray-700 dark:bg-gray-900/50">
              <button
                type="button"
                onClick={() => setViewingPerson(null)}
                className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default People
