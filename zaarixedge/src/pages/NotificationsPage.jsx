import { useState } from 'react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { DataTable } from '../components/ui/DataTable'
import { Toggle } from '../components/ui/Toggle'
import { useToast } from '../context/ToastContext'
import { required } from '../utils/validators'

export function NotificationsPage() {
  const toast = useToast()
  const [form, setForm] = useState({ title: '', message: '', audience: 'All Schools' })
  const [channels, setChannels] = useState({ email: true, sms: false })
  const [error, setError] = useState('')
  const [history, setHistory] = useState([])

  const send = () => {
    const titleError = required(form.title.trim())
    const messageError = required(form.message.trim())

    if (titleError || messageError) {
      setError('Title and message are required.')
      toast.error('Please fill title and message.')
      return
    }

    setHistory((prev) => [
      {
        id: `NTF-${Date.now()}`,
        title: form.title,
        audience: form.audience,
        channels: `${channels.email ? 'Email' : ''}${channels.email && channels.sms ? ' + ' : ''}${channels.sms ? 'SMS' : ''}`,
        sentAt: new Date().toLocaleString(),
      },
      ...prev,
    ])

    setForm({ title: '', message: '', audience: 'All Schools' })
    setError('')
    toast.success('Notification sent.')
  }

  const sendExpiryAlerts = () => {
    toast.info('Expiry alerts triggered for schools with upcoming renewals.')
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[1.1fr,1fr]">
      <Card title="Send Global Notification" subtitle="Broadcast operational notices to all tenants">
        <div className="space-y-3">
          <Input
            label="Title"
            value={form.title}
            onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
          />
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
          </label>

          <div className="grid gap-2 sm:grid-cols-2">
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
          </div>

          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Message
            <textarea
              rows={5}
              value={form.message}
              onChange={(event) => setForm((prev) => ({ ...prev, message: event.target.value }))}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
            />
          </label>

          {error ? <p className="text-sm text-rose-600">{error}</p> : null}

          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={send}>Send Notification</Button>
            <Button variant="secondary" onClick={sendExpiryAlerts}>
              Send Expiry Alerts
            </Button>
          </div>
        </div>
      </Card>

      <Card title="Recent Alerts">
        <DataTable
          columns={[
            { key: 'title', label: 'Title' },
            { key: 'audience', label: 'Audience' },
            { key: 'channels', label: 'Channels' },
            { key: 'sentAt', label: 'Sent At' },
          ]}
          rows={history}
          emptyText="No alerts sent yet."
        />
      </Card>
    </div>
  )
}
