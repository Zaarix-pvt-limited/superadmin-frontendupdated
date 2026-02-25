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
import { useNavigate } from 'react-router-dom'
import { Card } from '../components/ui/Card'
import { DataTable } from '../components/ui/DataTable'
import { Button } from '../components/ui/Button'
import { Skeleton } from '../components/ui/Skeleton'
import { useToast } from '../context/ToastContext'
import { analytics, revenueTrend, schoolGrowth, subscriptions, transactions } from '../data/mockData'

const statItems = [
  { key: 'totalSchools', label: 'Total Schools' },
  { key: 'activeSchools', label: 'Active Schools' },
  { key: 'expiredSchools', label: 'Expired Schools' },
  { key: 'revenue', label: 'Monthly Revenue', prefix: 'INR ' },
  { key: 'renewalAlerts', label: 'Renewal Alerts' },
]

const statMeta = {
  totalSchools: { accent: 'bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-200', trend: '+8% vs last month' },
  activeSchools: { accent: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200', trend: '+4 new this week' },
  expiredSchools: { accent: 'bg-rose-50 text-rose-700 dark:bg-rose-900/40 dark:text-rose-200', trend: '2 renewals pending' },
  revenue: { accent: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-200', trend: '+11% vs last month' },
  renewalAlerts: { accent: 'bg-amber-50 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200', trend: 'Needs follow-up' },
}

export function DashboardPage() {
  const navigate = useNavigate()
  const toast = useToast()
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

  const latestTransactions = useMemo(() => transactions.slice(0, 5), [])

  const topRevenue = useMemo(
    () => subscriptions.slice().sort((a, b) => b.amount - a.amount).slice(0, 4),
    [],
  )

  const wrapPdfLine = (line, maxChars = 95) => {
    if (line.length <= maxChars) return [line]

    const words = line.split(' ')
    const wrapped = []
    let current = ''

    for (const word of words) {
      const next = current ? `${current} ${word}` : word
      if (next.length <= maxChars) {
        current = next
      } else {
        if (current) wrapped.push(current)
        current = word
      }
    }

    if (current) wrapped.push(current)
    return wrapped.length ? wrapped : ['']
  }

  const buildPdfBlob = (lines) => {
    const escapePdfText = (value) => String(value)
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)')

    const pageWidth = 595
    const pageHeight = 842
    const margin = 50
    const lineHeight = 16
    const startY = pageHeight - 60
    const minY = 50

    const pages = [[]]
    let currentY = startY

    for (const line of lines) {
      const chunks = wrapPdfLine(line)

      for (const chunk of chunks) {
        if (currentY < minY) {
          pages.push([])
          currentY = startY
        }

        pages[pages.length - 1].push({ text: chunk, y: currentY })
        currentY -= lineHeight
      }
    }

    const objectCount = 2 + pages.length * 3
    const objects = new Array(objectCount + 1)

    const pageRefs = []
    for (let i = 0; i < pages.length; i += 1) {
      pageRefs.push(`${3 + i * 3} 0 R`)
    }

    objects[1] = '<< /Type /Catalog /Pages 2 0 R >>'
    objects[2] = `<< /Type /Pages /Kids [${pageRefs.join(' ')}] /Count ${pages.length} >>`

    for (let i = 0; i < pages.length; i += 1) {
      const pageObject = 3 + i * 3
      const contentObject = 4 + i * 3
      const fontObject = 5 + i * 3

      const textOps = ['BT', '/F1 12 Tf']
      for (const line of pages[i]) {
        textOps.push(`1 0 0 1 ${margin} ${line.y} Tm (${escapePdfText(line.text)}) Tj`)
      }
      textOps.push('ET')

      const stream = textOps.join('\n')
      objects[contentObject] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`
      objects[fontObject] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
      objects[pageObject] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Contents ${contentObject} 0 R /Resources << /Font << /F1 ${fontObject} 0 R >> >> >>`
    }

    const offsets = new Array(objectCount + 1).fill(0)
    let pdf = '%PDF-1.4\n'

    for (let i = 1; i <= objectCount; i += 1) {
      offsets[i] = pdf.length
      pdf += `${i} 0 obj\n${objects[i]}\nendobj\n`
    }

    const xrefStart = pdf.length
    pdf += `xref\n0 ${objectCount + 1}\n`
    pdf += '0000000000 65535 f \n'

    for (let i = 1; i <= objectCount; i += 1) {
      pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`
    }

    pdf += `trailer\n<< /Size ${objectCount + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`

    return new Blob([pdf], { type: 'application/pdf' })
  }

  const exportReport = () => {
    try {
      const now = new Date()
      const filename = `dashboard-report-${now.toISOString().slice(0, 10)}.pdf`

      const lines = [
        'ZAARIXEDGE DASHBOARD REPORT',
        `Generated: ${now.toLocaleString()}`,
        '',
        'Overview',
        `- Total Schools: ${analytics.totalSchools.toLocaleString()}`,
        `- Active Schools: ${analytics.activeSchools.toLocaleString()}`,
        `- Expired Schools: ${analytics.expiredSchools.toLocaleString()}`,
        `- Monthly Revenue: INR ${analytics.revenue.toLocaleString()}`,
        `- Renewal Alerts: ${analytics.renewalAlerts.toLocaleString()}`,
        '',
        'Top Revenue Schools',
        ...topRevenue.map((row, index) => `${index + 1}. ${row.school} | ${row.plan} | INR ${row.amount.toLocaleString()} | Renewal ${row.renewalDate}`),
        '',
        'Renewal Watchlist',
        ...renewalRows.slice(0, 12).map((row) => `- ${row.school} | ${row.plan} | ${row.status} | Renewal ${row.renewalDate}`),
        '',
        'Latest Transactions',
        ...latestTransactions.map((row) => `- ${row.date} | ${row.school} | INR ${row.amount.toLocaleString()} | ${row.method} | ${row.status}`),
      ]

      const blob = buildPdfBlob(lines)
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')

      link.href = url
      link.download = filename
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)

      toast.success('Dashboard PDF report exported.')
    } catch (error) {
      console.error('Failed to export dashboard PDF report', error)
      toast.error('Could not export PDF report.')
    }
  }

  return (
    <div className="space-y-5">
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Overview</p>
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">Executive Snapshot</h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-200">
            Last 30 days
          </span>
          <Button variant="secondary" onClick={exportReport}>Export Report</Button>
          <Button onClick={() => navigate('/schools/create')}>Add School</Button>
        </div>
      </section>

      <section className="grid gap-3 lg:grid-cols-4">
        <Card className="lg:col-span-3" title="Quick Actions" subtitle="Manage the admin panel faster">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <QuickAction
              title="Create Plan"
              subtitle="New pricing tier"
              onClick={() => navigate('/plans', { state: { openCreate: true } })}
            />
            <QuickAction title="Send Alert" subtitle="Notify all schools" onClick={() => navigate('/notifications')} />
            <QuickAction title="View Billing" subtitle="Subscriptions status" onClick={() => navigate('/billing')} />
            <QuickAction title="Add School" subtitle="Onboard a tenant" onClick={() => navigate('/schools/create')} />
          </div>
        </Card>
        <Card title="System Health" subtitle="Operational status">
          <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
            <div className="flex items-center justify-between">
              <span>API Uptime</span>
              <span className="rounded-full bg-emerald-50 px-2 py-1 text-xs text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200">99.98%</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Failed Renewals</span>
              <span className="rounded-full bg-rose-50 px-2 py-1 text-xs text-rose-700 dark:bg-rose-900/40 dark:text-rose-200">3 pending</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Alerts Sent</span>
              <span className="rounded-full bg-blue-50 px-2 py-1 text-xs text-blue-700 dark:bg-blue-900/40 dark:text-blue-200">12 today</span>
            </div>
          </div>
        </Card>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => {
          const meta = statMeta[card.key]
          return (
            <Card key={card.key} className="relative overflow-hidden">
              {loading ? (
                <>
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="mt-3 h-8 w-28" />
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-500 dark:text-slate-400">{card.label}</p>
                    <span className={`rounded-full px-2 py-1 text-xs ${meta.accent}`}>Live</span>
                  </div>
                  <h3 className="mt-3 text-2xl font-bold text-slate-900 dark:text-slate-100">{card.value}</h3>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{meta.trend}</p>
                </>
              )}
            </Card>
          )
        })}
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Card title="Revenue Trend" subtitle="Monthly recurring revenue and renewal pattern">
          {loading ? (
            <Skeleton className="h-72 w-full" />
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer>
                <LineChart data={revenueTrend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="revenue" stroke="#2563eb" strokeWidth={2.6} />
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
                <BarChart data={schoolGrowth} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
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

      <section className="grid gap-4 xl:grid-cols-2">
        <Card title="Top Revenue Schools" subtitle="Highest contributing subscriptions">
          {loading ? (
            <div className="space-y-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : (
            <div className="space-y-3">
              {topRevenue.map((row) => (
                <div key={row.school} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-800">
                  <div>
                    <p className="font-medium text-slate-900 dark:text-slate-100">{row.school}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{row.plan} plan • Renewal {row.renewalDate}</p>
                  </div>
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">INR {row.amount.toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </Card>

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
                    <p className="text-xs text-slate-500 dark:text-slate-400">{row.plan} plan • Renewal {row.renewalDate}</p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-1 text-xs font-semibold ${
                      row.status === 'Active'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200'
                        : 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-200'
                    }`}
                  >
                    {row.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </section>

      <Card title="Latest Transactions" subtitle="Recent payment activity from schools">
        {loading ? (
          <div className="space-y-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : (
          <DataTable
            columns={[
              { key: 'school', label: 'School' },
              { key: 'amount', label: 'Amount', render: (row) => `INR ${row.amount.toLocaleString()}` },
              { key: 'method', label: 'Method' },
              { key: 'status', label: 'Status' },
              { key: 'date', label: 'Date' },
            ]}
            rows={latestTransactions}
          />
        )}
      </Card>
    </div>
  )
}

function QuickAction({ title, subtitle, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded-lg border border-slate-200 p-3 text-left transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-800 dark:hover:bg-slate-900"
    >
      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
      <p className="mt-2 text-xs font-semibold text-blue-600 dark:text-blue-400">Open</p>
    </button>
  )
}





