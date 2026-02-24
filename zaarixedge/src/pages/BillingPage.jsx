import { Card } from '../components/ui/Card'
import { DataTable } from '../components/ui/DataTable'
import { subscriptions } from '../data/mockData'

export function BillingPage() {
  const active = subscriptions.filter((item) => item.status === 'Active')
  const upcoming = subscriptions.filter((item) => item.status === 'Upcoming')
  const failed = subscriptions.filter((item) => item.status === 'Failed')

  const columns = [
    { key: 'school', label: 'School' },
    { key: 'plan', label: 'Plan' },
    {
      key: 'amount',
      label: 'Amount',
      render: (row) => `INR ${row.amount.toLocaleString()}`,
    },
    { key: 'status', label: 'Status' },
    { key: 'renewalDate', label: 'Renewal Date' },
  ]

  return (
    <div className="space-y-4">
      <section className="grid gap-4 lg:grid-cols-3">
        <Card title="Active Subscriptions" subtitle={`${active.length} schools are active`}>
          <p className="text-3xl font-semibold text-slate-900 dark:text-slate-100">{active.length}</p>
        </Card>
        <Card title="Upcoming Renewals" subtitle="Renewals due in the next cycle">
          <p className="text-3xl font-semibold text-slate-900 dark:text-slate-100">{upcoming.length}</p>
        </Card>
        <Card title="Failed Renewals" subtitle="Require immediate attention">
          <p className="text-3xl font-semibold text-slate-900 dark:text-slate-100">{failed.length}</p>
        </Card>
      </section>

      <Card title="Active Subscriptions" subtitle="Currently billed schools">
        <DataTable columns={columns} rows={active} />
      </Card>

      <Card title="Upcoming Renewals" subtitle="Subscriptions nearing expiry">
        <DataTable columns={columns} rows={upcoming} emptyText="No upcoming renewals." />
      </Card>

      <Card title="Failed Renewals" subtitle="Failed payments to follow up">
        <DataTable columns={columns} rows={failed} emptyText="No failed renewals." />
      </Card>
    </div>
  )
}
