import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Card } from '../components/ui/Card'
import { DataTable } from '../components/ui/DataTable'
import { Tabs } from '../components/ui/Tabs'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import { schoolDetails, schools, plans as fallbackPlans } from '../data/mockData'
import { useToast } from '../context/ToastContext'
import api from '../api/axios'

const tabs = ['Overview', 'Admin Accounts', 'Usage Stats', 'Billing History', 'Activity Log', 'Notes']

const activitySeed = [
  { id: 'ACT-1', date: '2026-02-20', action: 'Plan upgraded to Growth', by: 'System' },
  { id: 'ACT-2', date: '2026-02-18', action: 'Admin password reset', by: 'Super Admin' },
  { id: 'ACT-3', date: '2026-02-15', action: 'Invoice paid', by: 'Billing Service' },
]

function normalizePlans(payload) {
  const list = Array.isArray(payload)
    ? payload
    : payload?.items || payload?.data || payload?.plans || []

  return list
    .map((plan, index) => ({
      id: String(plan.id || plan.planId || plan._id || `plan-${index + 1}`),
      name: plan.name || plan.planName || `Plan ${index + 1}`,
    }))
    .filter((plan) => plan.id)
}

function extractSchool(payload) {
  const raw = payload?.school || payload?.data || payload
  if (!raw || typeof raw !== 'object') return null

  return {
    id: raw.id || raw.schoolId || '',
    name: raw.name || raw.schoolName || '',
    ownerName: raw.ownerName || raw.owner || '',
    email: raw.email || '',
    phone: raw.phone || '',
    address: raw.address || '',
    plan: raw.plan || raw.planName || '',
    planId: raw.planId ? String(raw.planId) : '',
    expiryDate: raw.expiryDate || raw.expiry || '',
  }
}

function resolvePlanName(school, planOptions) {
  if (!school) return 'N/A'
  if (school.plan) return school.plan
  if (school.planName) return school.planName
  if (school.planId) {
    return planOptions.find((plan) => plan.id === String(school.planId))?.name || `Plan #${school.planId}`
  }
  return 'N/A'
}

export function SchoolDetailsPage() {
  const toast = useToast()
  const { id } = useParams()
  const [activeTab, setActiveTab] = useState(tabs[0])
  const [admins, setAdmins] = useState(schoolDetails.admins)
  const [activityLog, setActivityLog] = useState(activitySeed)
  const [notes, setNotes] = useState([])
  const [noteText, setNoteText] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [apiSchool, setApiSchool] = useState(null)

  const [planOptions, setPlanOptions] = useState(() => fallbackPlans.map((plan) => ({ id: String(plan.id), name: plan.name })))

  const fallbackSchool = useMemo(
    () => schools.find((item) => item.id === id) || schools[0],
    [id],
  )

  const effectiveSchool = apiSchool || fallbackSchool
  const displayPlan = resolvePlanName(effectiveSchool, planOptions)

  const [profile, setProfile] = useState(() => ({
    name: effectiveSchool.name,
    ownerName: effectiveSchool.ownerName,
    email: effectiveSchool.email,
    phone: effectiveSchool.phone,
    address: effectiveSchool.address,
    plan: resolvePlanName(effectiveSchool, planOptions),
  }))

  useEffect(() => {
    let ignore = false

    async function loadPlans() {
      try {
        const response = await api.get('/plans')
        const nextPlans = normalizePlans(response.data)
        if (!ignore && nextPlans.length) {
          setPlanOptions(nextPlans)
        }
      } catch {
        // keep fallback plan options
      }
    }

    async function loadSchool() {
      if (!id) return
      try {
        const response = await api.get(`/schools/${id}`)
        const nextSchool = extractSchool(response.data)
        if (!ignore && nextSchool) {
          setApiSchool(nextSchool)
        }
      } catch {
        // fallback to mock school data
      }
    }

    loadPlans()
    loadSchool()

    return () => {
      ignore = true
    }
  }, [id])

  useEffect(() => {
    setProfile({
      name: effectiveSchool.name,
      ownerName: effectiveSchool.ownerName,
      email: effectiveSchool.email,
      phone: effectiveSchool.phone,
      address: effectiveSchool.address,
      plan: resolvePlanName(effectiveSchool, planOptions),
    })
  }, [effectiveSchool, planOptions])

  const updateProfile = (key, value) => {
    setProfile((prev) => ({ ...prev, [key]: value }))
  }

  const saveProfile = () => {
    setIsEditing(false)
    toast.success('School profile updated (frontend only).')
    setActivityLog((prev) => [
      { id: `ACT-${Date.now()}`, date: new Date().toISOString().slice(0, 10), action: 'Profile updated', by: 'Super Admin' },
      ...prev,
    ])
  }

  const addNote = () => {
    if (!noteText.trim()) return
    setNotes((prev) => [
      { id: `NOTE-${Date.now()}`, text: noteText.trim(), date: new Date().toLocaleString() },
      ...prev,
    ])
    setNoteText('')
  }

  return (
    <Card
      title="School Details"
      subtitle={effectiveSchool ? `${effectiveSchool.name} • ${displayPlan} plan` : 'Tenant account deep-dive'}
      actions={
        activeTab === 'Overview' ? (
          isEditing ? (
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
              <Button onClick={saveProfile}>Save Profile</Button>
            </div>
          ) : (
            <Button onClick={() => setIsEditing(true)}>Edit Profile</Button>
          )
        ) : null
      }
    >
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      <div className="mt-4">
        {activeTab === 'Overview' ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {isEditing ? (
              <>
                <Input label="School Name" value={profile.name} onChange={(e) => updateProfile('name', e.target.value)} />
                <Input label="Owner Name" value={profile.ownerName} onChange={(e) => updateProfile('ownerName', e.target.value)} />
                <Input label="Contact Email" value={profile.email} onChange={(e) => updateProfile('email', e.target.value)} />
                <Input label="Phone" value={profile.phone} onChange={(e) => updateProfile('phone', e.target.value)} />
                <Input label="Address" value={profile.address} onChange={(e) => updateProfile('address', e.target.value)} />
                <label className="flex flex-col gap-1 text-sm text-slate-700 dark:text-slate-200">
                  <span className="font-medium">Plan</span>
                  <select
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
                    value={profile.plan}
                    onChange={(e) => updateProfile('plan', e.target.value)}
                  >
                    {planOptions.map((plan) => (
                      <option key={plan.id}>{plan.name}</option>
                    ))}
                  </select>
                </label>
              </>
            ) : (
              <>
                <Info label="School ID" value={effectiveSchool.id} />
                <Info label="School Name" value={profile.name} />
                <Info label="Owner Name" value={profile.ownerName} />
                <Info label="Contact Email" value={profile.email} />
                <Info label="Phone" value={profile.phone} />
                <Info label="Address" value={profile.address} />
                <Info label="Assigned Plan" value={profile.plan} />
                <Info label="Plan & Expiry" value={`${profile.plan} • ${effectiveSchool.expiryDate || 'N/A'}`} />
                <Info label="Login Credentials" value={schoolDetails.credentials} />
              </>
            )}
          </div>
        ) : null}

        {activeTab === 'Admin Accounts' ? (
          <DataTable
            columns={[
              { key: 'name', label: 'Name' },
              { key: 'email', label: 'Email' },
              {
                key: 'role',
                label: 'Role',
                render: (row) => (
                  <select
                    className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-600 dark:bg-slate-900"
                    value={row.role}
                    onChange={(event) => {
                      const nextRole = event.target.value
                      setAdmins((prev) => prev.map((admin) => (admin.email === row.email ? { ...admin, role: nextRole } : admin)))
                      toast.success(`Role updated to ${nextRole}.`)
                    }}
                  >
                    <option>Owner</option>
                    <option>Principal</option>
                    <option>Accounts Admin</option>
                    <option>Support Admin</option>
                  </select>
                ),
              },
              { key: 'lastLogin', label: 'Last Login' },
              {
                key: 'actions',
                label: 'Actions',
                render: (row) => (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      onClick={() => toast.success(`Password reset sent to ${row.email}.`)}
                    >
                      Reset Password
                    </button>
                    <button
                      type="button"
                      className="rounded-md bg-rose-100 px-2 py-1 text-xs text-rose-700 dark:bg-rose-900/40 dark:text-rose-200"
                      onClick={() => toast.info(`${row.email} login disabled.`)}
                    >
                      Disable Login
                    </button>
                  </div>
                ),
              },
            ]}
            rows={admins}
          />
        ) : null}

        {activeTab === 'Usage Stats' ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {schoolDetails.usage.map((item) => (
              <div
                key={item.metric}
                className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900"
              >
                <p className="text-sm text-slate-500 dark:text-slate-400">{item.metric}</p>
                <p className="mt-1 text-xl font-semibold text-slate-900 dark:text-slate-100">{item.value}</p>
              </div>
            ))}
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm text-slate-500 dark:text-slate-400">Student Count</p>
              <p className="mt-1 text-xl font-semibold text-slate-900 dark:text-slate-100">{schoolDetails.studentCount}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm text-slate-500 dark:text-slate-400">Teacher Count</p>
              <p className="mt-1 text-xl font-semibold text-slate-900 dark:text-slate-100">{schoolDetails.teacherCount}</p>
            </div>
          </div>
        ) : null}

        {activeTab === 'Billing History' ? (
          <DataTable
            columns={[
              { key: 'invoice', label: 'Invoice' },
              {
                key: 'amount',
                label: 'Amount',
                render: (row) => `INR ${row.amount.toLocaleString()}`,
              },
              { key: 'status', label: 'Status' },
              { key: 'date', label: 'Date' },
              {
                key: 'download',
                label: 'Download',
                render: (row) => (
                  <button
                    type="button"
                    className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    onClick={() => toast.info(`Downloading ${row.invoice}.`)}
                  >
                    Download
                  </button>
                ),
              },
            ]}
            rows={schoolDetails.billing}
          />
        ) : null}

        {activeTab === 'Activity Log' ? (
          <div className="space-y-3">
            {activityLog.map((item) => (
              <div key={item.id} className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                <p className="font-medium text-slate-900 dark:text-slate-100">{item.action}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{item.date} • {item.by}</p>
              </div>
            ))}
          </div>
        ) : null}

        {activeTab === 'Notes' ? (
          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Add Note
              <textarea
                rows={4}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
                value={noteText}
                onChange={(event) => setNoteText(event.target.value)}
              />
            </label>
            <Button onClick={addNote}>Add Note</Button>
            <div className="space-y-2">
              {notes.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">No notes added yet.</p>
              ) : (
                notes.map((note) => (
                  <div key={note.id} className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                    <p className="text-sm text-slate-700 dark:text-slate-200">{note.text}</p>
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{note.date}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : null}
      </div>
    </Card>
  )
}

function Info({ label, value }) {
  return (
    <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
      <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
      <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">{value}</p>
    </div>
  )
}




