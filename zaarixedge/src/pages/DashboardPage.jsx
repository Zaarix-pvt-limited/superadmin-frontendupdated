import { useEffect, useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card } from '../components/ui/Card'
import { Skeleton } from '../components/ui/Skeleton'
import { analytics, revenueTrend, schoolGrowth, subscriptions } from '../data/mockData'

const statItems = [
  { key: 'totalSchools', label: 'Total Schools' },
  { key: 'activeSchools', label: 'Active Schools' },
  { key: 'expiredSchools', label: 'Expired Schools' },
  { key: 'revenue', label: 'Monthly Revenue', prefix: 'INR ' },
  { key: 'renewalAlerts', label: 'Renewal Alerts' },
]

export function DashboardPage() {
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 900)
    return () => clearTimeout(timer)
  }, [])

  const cards = useMemo(
    () =>
      statItems.map((item) => ({
        ...item,
        value: item.prefix
          ? `${item.prefix}${analytics[item.key].toLocaleString()}`
          : analytics[item.key].toLocaleString(),
      })),
    [],
  )

  const renewalRows = useMemo(
    () => subscriptions.filter((subscription) => subscription.status !== 'Active').concat(
      subscriptions.filter((subscription) => subscription.status === 'Active').slice(0, 3),
    ),
    [],
  )

  return (
    <div className="space-y-5">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => (
          <Card key={card.key}>
            {loading ? (
              <>
                <Skeleton className="h-4 w-24" />
                <Skeleton className="mt-3 h-8 w-28" />
              </>
            ) : (
              <>
                <p className="text-sm text-slate-500 dark:text-slate-400">{card.label}</p>
                <h3 className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">{card.value}</h3>
              </>
            )}
          </Card>
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Card title="Revenue Trend" subtitle="Monthly recurring revenue and renewal pattern">
          {loading ? (
            <Skeleton className="h-72 w-full" />
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer>
                <LineChart data={revenueTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2.2} />
                  <Line type="monotone" dataKey="renewals" stroke="#16a34a" strokeWidth={2.2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card title="School Growth" subtitle="Quarterly acquisition vs churn">
          {loading ? (
            <Skeleton className="h-72 w-full" />
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer>
                <BarChart data={schoolGrowth}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                  <XAxis dataKey="quarter" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="newSchools" fill="#2563eb" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="churnedSchools" fill="#ef4444" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </section>

      <Card title="Renewal Watchlist" subtitle="Schools requiring follow-up for subscription continuity">
        {loading ? (
          <div className="space-y-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : (
          <div className="space-y-2">
            {renewalRows.map((row) => (
              <div
                key={`${row.school}-${row.renewalDate}`}
                className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-800"
              >
                <div>
                  <p className="font-medium text-slate-900 dark:text-slate-100">{row.school}</p>
                  <p className="text-xs text-slate-500">{row.plan} plan • Renewal {row.renewalDate}</p>
                </div>
                <span
                  className={`rounded-full px-2 py-1 text-xs font-semibold ${
                    row.status === 'Active'
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300'
                      : 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300'
                  }`}
                >
                  {row.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
