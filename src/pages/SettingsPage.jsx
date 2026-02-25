import { useState } from 'react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { defaultSettings } from '../data/mockData'
import { useToast } from '../context/ToastContext'

export function SettingsPage() {
  const toast = useToast()
  const [settings, setSettings] = useState(defaultSettings)
  const [logoPreview, setLogoPreview] = useState('')
  const [saved, setSaved] = useState(false)

  const update = (section, key, value) => {
    setSaved(false)
    setSettings((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value,
      },
    }))
  }

  const onLogoUpload = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      setLogoPreview(String(reader.result))
    }
    reader.readAsDataURL(file)
  }

  const saveSettings = () => {
    setSaved(true)
    toast.success('Settings saved successfully.')
  }

  return (
    <div className="space-y-4">
      <Card title="Settings" subtitle="Manage integrations and tenant branding from one place">
        <div className="grid gap-4 xl:grid-cols-2">
          <section className="space-y-3 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100">Payment Gateway Keys</h3>
            <Input
              label="Razorpay Key"
              value={settings.payment.razorpayKey}
              onChange={(event) => update('payment', 'razorpayKey', event.target.value)}
            />
            <Input
              label="Stripe Key"
              value={settings.payment.stripeKey}
              onChange={(event) => update('payment', 'stripeKey', event.target.value)}
            />
          </section>

          <section className="space-y-3 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100">SMTP Configuration</h3>
            <Input
              label="Host"
              value={settings.smtp.host}
              onChange={(event) => update('smtp', 'host', event.target.value)}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Port"
                value={settings.smtp.port}
                onChange={(event) => update('smtp', 'port', event.target.value)}
              />
              <Input
                label="User"
                value={settings.smtp.user}
                onChange={(event) => update('smtp', 'user', event.target.value)}
              />
            </div>
            <Input
              label="Password"
              type="password"
              value={settings.smtp.pass}
              onChange={(event) => update('smtp', 'pass', event.target.value)}
            />
          </section>

          <section className="space-y-3 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100">SMS API</h3>
            <Input
              label="Provider"
              value={settings.sms.provider}
              onChange={(event) => update('sms', 'provider', event.target.value)}
            />
            <Input
              label="API Key"
              value={settings.sms.apiKey}
              onChange={(event) => update('sms', 'apiKey', event.target.value)}
            />
          </section>

          <section className="space-y-3 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100">Branding</h3>
            <Input
              label="App Name"
              value={settings.branding.appName}
              onChange={(event) => update('branding', 'appName', event.target.value)}
            />
            <Input
              label="Primary Color"
              value={settings.branding.primaryColor}
              onChange={(event) => update('branding', 'primaryColor', event.target.value)}
            />
            <Input
              label="Support Email"
              value={settings.branding.supportEmail}
              onChange={(event) => update('branding', 'supportEmail', event.target.value)}
            />
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Logo Upload
              <input
                type="file"
                accept="image/*"
                onChange={onLogoUpload}
                className="mt-1 block w-full text-sm text-slate-700 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-2 dark:text-slate-200 dark:file:bg-slate-800"
              />
            </label>
            {logoPreview ? (
              <img src={logoPreview} alt="Logo preview" className="h-16 w-16 rounded-lg border border-slate-200 object-contain p-1 dark:border-slate-700" />
            ) : null}
          </section>
        </div>

        <div className="mt-5 flex items-center gap-3">
          <Button onClick={saveSettings}>Save Settings</Button>
          {saved ? <span className="text-sm text-emerald-600">Settings saved successfully.</span> : null}
        </div>
      </Card>
    </div>
  )
}
