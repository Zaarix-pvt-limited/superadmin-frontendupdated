import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Toggle } from '../components/ui/Toggle'
import { plans } from '../data/mockData'
import { useToast } from '../context/ToastContext'
import { email as emailValidator, required } from '../utils/validators'

const initialForm = {
  name: '',
  ownerName: '',
  email: '',
  phone: '',
  address: '',
  plan: plans[0]?.name || '',
  trial: true,
  customDomain: '',
}

export function SchoolCreatePage() {
  const navigate = useNavigate()
  const toast = useToast()
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: '' }))
  }

  const validate = () => {
    const nextErrors = {
      name: required(form.name.trim()),
      ownerName: required(form.ownerName.trim()),
      email: emailValidator(form.email.trim()),
      phone: required(form.phone.trim()),
      address: required(form.address.trim()),
      plan: required(form.plan),
    }
    setErrors(nextErrors)
    return !Object.values(nextErrors).some(Boolean)
  }

  const submit = (event) => {
    event.preventDefault()
    if (!validate()) return

    toast.success('School created (POST /api/schools).')
    navigate('/schools')
  }

  return (
    <Card
      title="Add School"
      subtitle="Create a new tenant school and assign the correct subscription plan."
      actions={
        <Button variant="secondary" onClick={() => navigate('/schools')}>
          Back to Schools
        </Button>
      }
    >
      <form onSubmit={submit} className="grid gap-4 lg:grid-cols-2">
        <Input
          label="School Name"
          value={form.name}
          onChange={(event) => update('name', event.target.value)}
          error={errors.name}
        />
        <Input
          label="Owner Name"
          value={form.ownerName}
          onChange={(event) => update('ownerName', event.target.value)}
          error={errors.ownerName}
        />
        <Input
          label="Email"
          type="email"
          value={form.email}
          onChange={(event) => update('email', event.target.value)}
          error={errors.email}
        />
        <Input
          label="Phone"
          value={form.phone}
          onChange={(event) => update('phone', event.target.value)}
          error={errors.phone}
        />
        <Input
          label="Address"
          value={form.address}
          onChange={(event) => update('address', event.target.value)}
          error={errors.address}
          className="lg:col-span-2"
        />

        <label className="lg:col-span-2">
          <span className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">Plan</span>
          <select
            value={form.plan}
            onChange={(event) => update('plan', event.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
          >
            {plans.map((plan) => (
              <option key={plan.id} value={plan.name}>
                {plan.name} - INR {plan.monthlyPrice.toLocaleString()} / month
              </option>
            ))}
          </select>
          {errors.plan ? <span className="text-xs text-rose-600">{errors.plan}</span> : null}
        </label>

        <div className="lg:col-span-2">
          <Toggle label="Trial Toggle" checked={form.trial} onChange={(value) => update('trial', value)} />
          <p className="mt-1 text-xs text-slate-500">Enable trial access for this school before billing starts.</p>
        </div>

        <Input
          label="Custom Domain (optional)"
          value={form.customDomain}
          onChange={(event) => update('customDomain', event.target.value)}
          placeholder="admin.yourschool.edu"
          className="lg:col-span-2"
        />

        <div className="flex flex-wrap items-center gap-3 lg:col-span-2">
          <Button type="submit">Create School</Button>
          <span className="text-sm text-slate-500">Will POST to `/api/schools`.</span>
        </div>
      </form>
    </Card>
  )
}
