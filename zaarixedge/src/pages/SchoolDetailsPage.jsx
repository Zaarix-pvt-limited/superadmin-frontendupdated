import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Card } from '../components/ui/Card'
import { DataTable } from '../components/ui/DataTable'
import { Tabs } from '../components/ui/Tabs'
import { schoolDetails, schools } from '../data/mockData'
import { useToast } from '../context/ToastContext'

const tabs = ['Overview', 'Admin Accounts', 'Usage Stats', 'Billing History']

export function SchoolDetailsPage() {
  const toast = useToast()
  const { id } = useParams()
  const [activeTab, setActiveTab] = useState(tabs[0])

  const school = useMemo(
    () => schools.find((item) => item.id === id) || schools[0],
    [id],
  )

  return (
    <Card
      title="School Details"
      subtitle={school ? `${school.name} • ${school.plan} plan` : 'Tenant account deep-dive'}
    >
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      <div className="mt-4">
        {activeTab === 'Overview' ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Info label="School ID" value={school.id} />
            <Info label="School Name" value={school.name} />
            <Info label="Owner Name" value={school.ownerName} />
            <Info label="Contact Email" value={school.email} />
            <Info label="Phone" value={school.phone} />
            <Info label="Address" value={school.address} />
            <Info label="Plan & Expiry" value={`${school.plan} • ${school.expiryDate}`} />
            <Info label="Login Credentials" value={schoolDetails.credentials} />
          </div>
        ) : null}

        {activeTab === 'Admin Accounts' ? (
          <DataTable
            columns={[
              { key: 'name', label: 'Name' },
              { key: 'email', label: 'Email' },
              { key: 'role', label: 'Role' },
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
            rows={schoolDetails.admins}
          />
        ) : null}

        {activeTab === 'Usage Stats' ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {schoolDetails.usage.map((item) => (
              <div
                key={item.metric}
                className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900"
              >
                <p className="text-sm text-slate-500">{item.metric}</p>
                <p className="mt-1 text-xl font-semibold text-slate-900 dark:text-slate-100">{item.value}</p>
              </div>
            ))}
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm text-slate-500">Student Count</p>
              <p className="mt-1 text-xl font-semibold text-slate-900 dark:text-slate-100">{schoolDetails.studentCount}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm text-slate-500">Teacher Count</p>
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
      </div>
    </Card>
  )
}

function Info({ label, value }) {
  return (
    <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 font-semibold text-slate-900 dark:text-slate-100">{value}</p>
    </div>
  )
}
