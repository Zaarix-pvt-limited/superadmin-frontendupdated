import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { DataTable } from '../components/ui/DataTable'
import { Toggle } from '../components/ui/Toggle'
import { useToast } from '../context/ToastContext'
import { schools, subscriptions } from '../data/mockData'
import { required } from '../utils/validators'

const templates = [
  {
    id: 'billing-reminder',
    label: 'Billing Reminder',
    title: 'Subscription renewal reminder',
    message: 'Your subscription will renew soon. Please ensure payment method is updated.',
    audience: 'All Schools',
    priority: 'Normal',
    channels: { email: true, sms: false, inApp: true },
  },
  {
    id: 'payment-failed',
    label: 'Payment Failed',
    title: 'Action required: payment failed',
    message: 'We could not process your renewal payment. Please retry to avoid service interruption.',
    audience: 'Expired Schools',
    priority: 'High',
    channels: { email: true, sms: true, inApp: true },
  },
  {
    id: 'maintenance',
    label: 'Maintenance Notice',
    title: 'Scheduled maintenance window',
    message: 'Platform maintenance is planned this weekend. Access may be limited for 20 minutes.',
    audience: 'All Schools',
    priority: 'Normal',
    channels: { email: true, sms: false, inApp: true },
  },
]

export function NotificationsPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const toast = useToast()
  const [form, setForm] = useState({
    title: '',
    message: '',
    audience: 'All Schools',
    priority: 'Normal',
  })
  const [channels, setChannels] = useState({ email: true, sms: false, inApp: true })
  const [delivery, setDelivery] = useState({ mode: 'instant', scheduledAt: '' })
  const [error, setError] = useState('')
  const [history, setHistory] = useState([])
  const [historyFilter, setHistoryFilter] = useState('All')

  const audienceStats = useMemo(() => {
    const expiredCount = schools.filter((school) => school.status !== 'Active').length
    const enterpriseCount = schools.filter((school) => school.plan === 'Enterprise').length
    const trialCount = schools.filter((school) => school.plan === 'Basic').length

    return {
      'All Schools': schools.length,
      'Expired Schools': expiredCount,
      'Trial Schools': trialCount,
      'Enterprise Schools': enterpriseCount,
    }
  }, [])

  const summary = useMemo(() => {
    const sent = history.filter((item) => item.status === 'Sent').length
    const scheduled = history.filter((item) => item.status === 'Scheduled').length
    const highPriority = history.filter((item) => item.priority === 'High').length

    return {
      total: history.length,
      sent,
      scheduled,
      highPriority,
    }
  }, [history])

  const filteredHistory = useMemo(() => {
    if (historyFilter === 'All') return history
    return history.filter((item) => item.status === historyFilter)
  }, [history, historyFilter])

  const applyTemplate = (template) => {
    setForm((prev) => ({
      ...prev,
      title: template.title,
      message: template.message,
      audience: template.audience,
      priority: template.priority,
    }))
    setChannels(template.channels)
    setError('')
    toast.info(`Template applied: ${template.label}`)
  }

  const clearComposer = () => {
    setForm({ title: '', message: '', audience: 'All Schools', priority: 'Normal' })
    setChannels({ email: true, sms: false, inApp: true })
    setDelivery({ mode: 'instant', scheduledAt: '' })
    setError('')
  }

  useEffect(() => {
    const prefill = location.state?.prefill
    if (!prefill) return

    setForm((prev) => ({
      ...prev,
      title: prefill.title || '',
      message: prefill.message || '',
      audience: prefill.audience || 'All Schools',
      priority: prefill.priority || 'Normal',
    }))

    if (prefill.channels) {
      setChannels((prev) => ({
        ...prev,
        ...prefill.channels,
      }))
    }

    setDelivery({ mode: 'instant', scheduledAt: '' })
    setError('')

    if (prefill.source === 'billing') {
      toast.info('Billing reminder draft loaded.')
    }

    navigate(location.pathname, { replace: true, state: null })
  }, [location.pathname, location.state, navigate, toast])

  const getChannelLabel = () => {
    return [
      channels.email ? 'Email' : null,
      channels.sms ? 'SMS' : null,
      channels.inApp ? 'In-App' : null,
    ].filter(Boolean).join(' + ')
  }

  const send = () => {
    const titleError = required(form.title.trim())
    const messageError = required(form.message.trim())

    if (titleError || messageError) {
      setError('Title and message are required.')
      toast.error('Please fill title and message.')
      return
    }

    if (!channels.email && !channels.sms && !channels.inApp) {
      setError('Select at least one channel.')
      toast.error('Please select a delivery channel.')
      return
    }

    if (delivery.mode === 'scheduled') {
      if (!delivery.scheduledAt) {
        setError('Scheduled date/time is required.')
        toast.error('Choose date and time for scheduled notification.')
        return
      }

      const selectedTime = new Date(delivery.scheduledAt)
      if (Number.isNaN(selectedTime.getTime()) || selectedTime <= new Date()) {
        setError('Scheduled time must be in the future.')
        toast.error('Select a future schedule time.')
        return
      }
    }

    const recipients = audienceStats[form.audience] || 0
    const status = delivery.mode === 'scheduled' ? 'Scheduled' : 'Sent'
    const now = new Date()

    setHistory((prev) => [
      {
        id: `NTF-${Date.now()}`,
        title: form.title,
        audience: form.audience,
        priority: form.priority,
        channels: getChannelLabel(),
        recipients,
        status,
        sentAt: delivery.mode === 'scheduled' ? new Date(delivery.scheduledAt).toLocaleString() : now.toLocaleString(),
        createdAt: now.toISOString(),
      },
      ...prev,
    ])

    clearComposer()
    if (status === 'Scheduled') {
      toast.success('Notification scheduled successfully.')
    } else {
      toast.success('Notification sent successfully.')
    }
  }

  const sendExpiryAlerts = () => {
    const now = new Date()
    const failedRenewals = subscriptions.filter((item) => item.status === 'Failed').length

    setHistory((prev) => [
      {
        id: `NTF-${Date.now()}`,
        title: 'Renewal expiry alert',
        audience: 'Expired Schools',
        priority: 'High',
        channels: 'Email + SMS + In-App',
        recipients: audienceStats['Expired Schools'],
        status: 'Sent',
        sentAt: now.toLocaleString(),
        createdAt: now.toISOString(),
      },
      ...prev,
    ])

    toast.info(`Expiry alerts sent. Failed renewals in queue: ${failedRenewals}`)
  }

  const clearHistory = () => {
    setHistory([])
    toast.info('Notification history cleared.')
  }

  return (
    <div className="space-y-4">
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Card title="Total Campaigns" subtitle="All notifications created">
          <p className="text-2xl font-semibold text-slate-900 dark:text-slate-100">{summary.total}</p>
        </Card>
        <Card title="Sent" subtitle="Delivered immediately">
          <p className="text-2xl font-semibold text-emerald-700 dark:text-emerald-300">{summary.sent}</p>
        </Card>
        <Card title="Scheduled" subtitle="Queued for later delivery">
          <p className="text-2xl font-semibold text-blue-700 dark:text-blue-300">{summary.scheduled}</p>
        </Card>
        <Card title="High Priority" subtitle="Requires close monitoring">
          <p className="text-2xl font-semibold text-rose-700 dark:text-rose-300">{summary.highPriority}</p>
        </Card>
      </section>

      <div className="grid gap-4 xl:grid-cols-[1.25fr,1fr]">
        <Card title="Send Global Notification" subtitle="Broadcast operational notices to all tenants with controls.">
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Quick Templates</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {templates.map((template) => (
                  <Button key={template.id} variant="secondary" className="!px-3 !py-1.5 !text-xs" onClick={() => applyTemplate(template)}>
                    {template.label}
                  </Button>
                ))}
              </div>
            </div>

            <Input
              label="Title"
              value={form.title}
              onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                Audience
                <select
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
                  value={form.audience}
                  onChange={(event) => setForm((prev) => ({ ...prev, audience: event.target.value }))}
                >
                  <option>All Schools</option>
                  <option>Expired Schools</option>
                  <option>Trial Schools</option>
                  <option>Enterprise Schools</option>
                </select>
                <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
                  Estimated recipients: {audienceStats[form.audience] || 0}
                </span>
              </label>

              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                Priority
                <select
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
                  value={form.priority}
                  onChange={(event) => setForm((prev) => ({ ...prev, priority: event.target.value }))}
                >
                  <option>Low</option>
                  <option>Normal</option>
                  <option>High</option>
                </select>
              </label>
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-slate-700 dark:text-slate-200">Channels</p>
              <div className="grid gap-2 sm:grid-cols-3">
                <Toggle
                  label="Email"
                  checked={channels.email}
                  onChange={(value) => setChannels((prev) => ({ ...prev, email: value }))}
                />
                <Toggle
                  label="SMS"
                  checked={channels.sms}
                  onChange={(value) => setChannels((prev) => ({ ...prev, sms: value }))}
                />
                <Toggle
                  label="In-App"
                  checked={channels.inApp}
                  onChange={(value) => setChannels((prev) => ({ ...prev, inApp: value }))}
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-[1fr,1fr]">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                Delivery
                <select
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
                  value={delivery.mode}
                  onChange={(event) => setDelivery((prev) => ({ ...prev, mode: event.target.value }))}
                >
                  <option value="instant">Send Now</option>
                  <option value="scheduled">Schedule</option>
                </select>
              </label>

              {delivery.mode === 'scheduled' ? (
                <Input
                  label="Schedule Date & Time"
                  type="datetime-local"
                  value={delivery.scheduledAt}
                  onChange={(event) => setDelivery((prev) => ({ ...prev, scheduledAt: event.target.value }))}
                />
              ) : (
                <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                  Notification will be sent immediately after confirmation.
                </div>
              )}
            </div>

            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Message
              <textarea
                rows={6}
                value={form.message}
                onChange={(event) => setForm((prev) => ({ ...prev, message: event.target.value }))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
              />
              <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
                {form.message.trim().length} characters
              </span>
            </label>

            {error ? <p className="text-sm text-rose-600">{error}</p> : null}

            <div className="flex flex-wrap items-center gap-2">
              <Button onClick={send}>{delivery.mode === 'scheduled' ? 'Schedule Notification' : 'Send Notification'}</Button>
              <Button variant="secondary" onClick={sendExpiryAlerts}>
                Send Expiry Alerts
              </Button>
              <Button variant="ghost" onClick={clearComposer}>
                Reset
              </Button>
            </div>
          </div>
        </Card>

        <div className="space-y-4">
          <Card title="Audience Coverage" subtitle="Current tenant distribution by group">
            <div className="space-y-2 text-sm">
              {Object.entries(audienceStats).map(([label, count]) => (
                <div key={label} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-800">
                  <span className="text-slate-600 dark:text-slate-300">{label}</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{count}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Message Preview" subtitle="Current draft delivery snapshot">
            <div className="space-y-2 text-sm">
              <p><span className="font-medium text-slate-700 dark:text-slate-200">Title:</span> {form.title || 'No title'}</p>
              <p><span className="font-medium text-slate-700 dark:text-slate-200">Audience:</span> {form.audience}</p>
              <p><span className="font-medium text-slate-700 dark:text-slate-200">Priority:</span> {form.priority}</p>
              <p><span className="font-medium text-slate-700 dark:text-slate-200">Channels:</span> {getChannelLabel() || 'None selected'}</p>
              <p><span className="font-medium text-slate-700 dark:text-slate-200">Delivery:</span> {delivery.mode === 'scheduled' ? `Scheduled (${delivery.scheduledAt || 'not set'})` : 'Send now'}</p>
              <div className="rounded-lg bg-slate-50 p-3 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {form.message || 'Draft message will appear here.'}
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Card
        title="Recent Alerts"
        subtitle="Track campaigns, status, and recipient coverage."
        actions={
          <div className="flex items-center gap-2">
            <select
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900"
              value={historyFilter}
              onChange={(event) => setHistoryFilter(event.target.value)}
            >
              <option>All</option>
              <option>Sent</option>
              <option>Scheduled</option>
            </select>
            <Button variant="ghost" onClick={clearHistory}>Clear</Button>
          </div>
        }
      >
        <DataTable
          columns={[
            { key: 'title', label: 'Title' },
            { key: 'audience', label: 'Audience' },
            { key: 'priority', label: 'Priority' },
            { key: 'channels', label: 'Channels' },
            { key: 'recipients', label: 'Recipients' },
            { key: 'status', label: 'Status' },
            { key: 'sentAt', label: 'Sent At' },
          ]}
          rows={filteredHistory}
          emptyText="No alerts sent yet."
        />
      </Card>
    </div>
  )
}

