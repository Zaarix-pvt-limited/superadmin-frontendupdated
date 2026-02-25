import { useMemo, useState } from 'react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import { useToast } from '../context/ToastContext'
import { subscriptions } from '../data/mockData'

const statusStyles = {
  Active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200',
  Upcoming: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-200',
  Failed: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-200',
}

const laneStyles = {
  Active: 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-900/40 dark:bg-emerald-950/20',
  Upcoming: 'border-blue-200 bg-blue-50/60 dark:border-blue-900/40 dark:bg-blue-950/20',
  Failed: 'border-rose-200 bg-rose-50/60 dark:border-rose-900/40 dark:bg-rose-950/20',
}

function daysUntil(dateValue) {
  const target = new Date(dateValue)
  if (Number.isNaN(target.getTime())) return null

  const now = new Date()
  const ms = target.setHours(0, 0, 0, 0) - now.setHours(0, 0, 0, 0)
  return Math.ceil(ms / (1000 * 60 * 60 * 24))
}

function renewalLabel(dateValue) {
  const days = daysUntil(dateValue)
  if (days === null) return 'Unknown'
  if (days < 0) return `${Math.abs(days)}d overdue`
  if (days === 0) return 'Due today'
  if (days <= 15) return `Due in ${days}d`
  return `${days}d left`
}

function toDateLabel(value) {
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value
  return parsed.toLocaleDateString()
}

export function BillingPage() {
  const toast = useToast()
  const [query, setQuery] = useState('')
  const [plan, setPlan] = useState('All')
  const [completedQueueKeys, setCompletedQueueKeys] = useState([])
  const [notifyItem, setNotifyItem] = useState(null)
  const [notifyDraft, setNotifyDraft] = useState({
    title: '',
    message: '',
    channel: 'Email + In-App',
  })

  const filteredRows = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return subscriptions
      .filter((item) => {
        const matchesQuery = !normalizedQuery || item.school.toLowerCase().includes(normalizedQuery)
        const matchesPlan = plan === 'All' || item.plan === plan
        return matchesQuery && matchesPlan
      })
      .slice()
      .sort((a, b) => new Date(a.renewalDate) - new Date(b.renewalDate))
  }, [plan, query])

  const kpis = useMemo(() => {
    const active = filteredRows.filter((item) => item.status === 'Active')
    const upcoming = filteredRows.filter((item) => item.status === 'Upcoming')
    const failed = filteredRows.filter((item) => item.status === 'Failed')

    const totalMRR = filteredRows.reduce((sum, item) => sum + item.amount, 0)
    const activeMRR = active.reduce((sum, item) => sum + item.amount, 0)
    const atRiskAmount = [...upcoming, ...failed].reduce((sum, item) => sum + item.amount, 0)

    const collectionRate = totalMRR ? Math.round((activeMRR / totalMRR) * 100) : 0

    return {
      totalMRR,
      activeMRR,
      atRiskAmount,
      collectionRate,
    }
  }, [filteredRows])

  const planMix = useMemo(() => {
    const planNames = ['Basic', 'Growth', 'Enterprise']

    return planNames.map((name) => {
      const rows = filteredRows.filter((item) => item.plan === name)
      const amount = rows.reduce((sum, item) => sum + item.amount, 0)
      const success = rows.filter((item) => item.status === 'Active').length
      const risk = rows.filter((item) => item.status !== 'Active').length

      return {
        name,
        count: rows.length,
        amount,
        success,
        risk,
        share: kpis.totalMRR ? Math.round((amount / kpis.totalMRR) * 100) : 0,
      }
    })
  }, [filteredRows, kpis.totalMRR])

  const actionQueue = useMemo(() => {
    return filteredRows
      .filter((row) => row.status !== 'Active')
      .filter((row) => !completedQueueKeys.includes(`${row.school}-${row.renewalDate}`))
      .slice(0, 6)
      .map((row) => ({
        ...row,
        queueKey: `${row.school}-${row.renewalDate}`,
        action: row.status === 'Failed' ? 'Retry Collection' : 'Send Renewal Reminder',
        priority: row.status === 'Failed' ? 'High' : 'Medium',
      }))
  }, [completedQueueKeys, filteredRows])

  const openNotifyModal = (item) => {
    setNotifyItem(item)
    setNotifyDraft({
      title: item.status === 'Failed' ? `Payment failed: ${item.school}` : `Renewal reminder: ${item.school}`,
      message: item.status === 'Failed'
        ? `Your payment for ${item.plan} plan failed. Please retry immediately to avoid service interruption.`
        : `Your ${item.plan} plan renews on ${toDateLabel(item.renewalDate)}. Please ensure payment details are updated.`,
      channel: item.status === 'Failed' ? 'Email + SMS + In-App' : 'Email + In-App',
    })
  }

  const closeNotifyModal = () => {
    setNotifyItem(null)
    setNotifyDraft({ title: '', message: '', channel: 'Email + In-App' })
  }

  const sendSchoolNotification = () => {
    if (!notifyItem) return

    if (!notifyDraft.title.trim() || !notifyDraft.message.trim()) {
      toast.error('Title and message are required.')
      return
    }

    toast.success(`Notification sent to ${notifyItem.school} via ${notifyDraft.channel}.`)
    closeNotifyModal()
  }

  const handleMarkDone = (item) => {
    setCompletedQueueKeys((prev) => [...prev, item.queueKey])
    toast.success(`Action completed for ${item.school}.`)
  }

  return (
    <>
      <div className="space-y-4">
        <section className="rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-900 via-slate-800 to-blue-900 p-5 text-white shadow-lg dark:border-slate-700">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-blue-200">Billing Command Center</p>
              <h2 className="mt-2 text-2xl font-semibold">Renewal and Collection Pulse</h2>
              <p className="mt-1 text-sm text-slate-200">Focused on renewal risk, plan contribution, and immediate follow-ups.</p>
            </div>
            <div className="min-w-56 rounded-xl border border-white/20 bg-white/10 p-3 backdrop-blur">
              <p className="text-xs text-blue-100">Collection Efficiency</p>
              <p className="mt-1 text-3xl font-bold">{kpis.collectionRate}%</p>
              <div className="mt-2 h-2 rounded-full bg-white/20">
                <div className="h-full rounded-full bg-emerald-300" style={{ width: `${kpis.collectionRate}%` }} />
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/20 bg-white/10 p-3">
              <p className="text-xs text-blue-100">Total Monthly Book</p>
              <p className="mt-1 text-xl font-semibold">INR {kpis.totalMRR.toLocaleString()}</p>
            </div>
            <div className="rounded-xl border border-white/20 bg-white/10 p-3">
              <p className="text-xs text-blue-100">Collected MRR</p>
              <p className="mt-1 text-xl font-semibold text-emerald-200">INR {kpis.activeMRR.toLocaleString()}</p>
            </div>
            <div className="rounded-xl border border-white/20 bg-white/10 p-3">
              <p className="text-xs text-blue-100">At Risk Exposure</p>
              <p className="mt-1 text-xl font-semibold text-rose-200">INR {kpis.atRiskAmount.toLocaleString()}</p>
            </div>
          </div>
        </section>

        <Card title="Renewal Radar" subtitle="Status lanes to track who is safe, upcoming, and in trouble.">
          <div className="mb-4 grid gap-3 md:grid-cols-[1fr,220px]">
            <Input
              label="Search School"
              placeholder="Type school name"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Plan Scope
              <select
                value={plan}
                onChange={(event) => setPlan(event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
              >
                <option>All</option>
                <option>Basic</option>
                <option>Growth</option>
                <option>Enterprise</option>
              </select>
            </label>
          </div>

          <div className="grid gap-3 xl:grid-cols-3">
            {['Active', 'Upcoming', 'Failed'].map((lane) => {
              const rows = filteredRows.filter((row) => row.status === lane)

              return (
                <div key={lane} className={`rounded-xl border p-3 ${laneStyles[lane]}`}>
                  <div className="mb-2 flex items-center justify-between">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{lane}</p>
                    <span className={`rounded-full px-2 py-1 text-xs font-semibold ${statusStyles[lane]}`}>{rows.length}</span>
                  </div>

                  <div className="space-y-2">
                    {rows.length ? rows.map((row) => (
                      <article key={`${lane}-${row.school}`} className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{row.school}</p>
                          <span className="text-xs text-slate-500 dark:text-slate-400">{row.plan}</span>
                        </div>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">MRR INR {row.amount.toLocaleString()}</p>
                        <div className="mt-2 flex items-center justify-between">
                          <span className="text-xs text-slate-500 dark:text-slate-400">{toDateLabel(row.renewalDate)}</span>
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{renewalLabel(row.renewalDate)}</span>
                        </div>
                      </article>
                    )) : (
                      <p className="rounded-lg border border-dashed border-slate-300 px-3 py-4 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">No records</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </Card>

        <div className="grid gap-4 xl:grid-cols-[1.1fr,1fr]">
          <Card title="Immediate Action Queue" subtitle="Top accounts needing billing follow-up.">
            <div className="space-y-3">
              {actionQueue.length ? actionQueue.map((item) => (
                <div key={item.queueKey} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{item.school}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{item.plan} • Renewal {toDateLabel(item.renewalDate)}</p>
                    </div>
                    <span className={`rounded-full px-2 py-1 text-xs font-semibold ${item.priority === 'High' ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-200' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200'}`}>
                      {item.priority}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-medium text-slate-700 dark:text-slate-300">{item.action}</p>
                    <div className="flex gap-2">
                      <Button variant="secondary" className="!px-3 !py-1.5 !text-xs" onClick={() => openNotifyModal(item)}>Notify</Button>
                      <Button className="!px-3 !py-1.5 !text-xs" onClick={() => handleMarkDone(item)}>Mark Done</Button>
                    </div>
                  </div>
                </div>
              )) : (
                <p className="rounded-lg border border-dashed border-slate-300 px-3 py-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">No urgent actions for current filters.</p>
              )}
            </div>
          </Card>

          <Card title="Plan Revenue Matrix" subtitle="Tier contribution and risk split.">
            <div className="space-y-3">
              {planMix.map((item) => (
                <div key={item.name} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{item.name}</p>
                    <span className="text-xs text-slate-500 dark:text-slate-400">{item.share}% share</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">MRR INR {item.amount.toLocaleString()} • {item.count} subscriptions</p>

                  <div className="mt-3 h-2 rounded-full bg-slate-200 dark:bg-slate-700">
                    <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-blue-500" style={{ width: `${item.share}%` }} />
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-md bg-emerald-50 px-2 py-1 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200">Stable: {item.success}</div>
                    <div className="rounded-md bg-rose-50 px-2 py-1 text-rose-700 dark:bg-rose-900/30 dark:text-rose-200">Risk: {item.risk}</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <Modal
        isOpen={Boolean(notifyItem)}
        title={notifyItem ? `Notify ${notifyItem.school}` : 'Notify School'}
        onClose={closeNotifyModal}
        onConfirm={sendSchoolNotification}
        confirmText="Send Notification"
      >
        <div className="space-y-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-800">
            <p className="font-medium text-slate-900 dark:text-slate-100">{notifyItem?.school}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{notifyItem ? `${notifyItem.plan} • Renewal ${toDateLabel(notifyItem.renewalDate)}` : ''}</p>
          </div>

          <Input
            label="Title"
            value={notifyDraft.title}
            onChange={(event) => setNotifyDraft((prev) => ({ ...prev, title: event.target.value }))}
          />

          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Channel
            <select
              value={notifyDraft.channel}
              onChange={(event) => setNotifyDraft((prev) => ({ ...prev, channel: event.target.value }))}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
            >
              <option>Email</option>
              <option>In-App</option>
              <option>Email + In-App</option>
              <option>Email + SMS + In-App</option>
            </select>
          </label>

          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Message
            <textarea
              rows={5}
              value={notifyDraft.message}
              onChange={(event) => setNotifyDraft((prev) => ({ ...prev, message: event.target.value }))}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
            />
          </label>
        </div>
      </Modal>
    </>
  )
}
