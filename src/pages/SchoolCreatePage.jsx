import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Toggle } from '../components/ui/Toggle'
import { plans as fallbackPlans } from '../data/mockData'
import { useToast } from '../context/ToastContext'
import { email as emailValidator, required } from '../utils/validators'
import api from '../api/axios'

function normalizePlans(payload) {
  const list = Array.isArray(payload)
    ? payload
    : payload?.items || payload?.data || payload?.plans || []

  return list
    .map((plan, index) => ({
      id: String(plan.id || plan.planId || plan._id || `plan-${index + 1}`),
      name: plan.name || plan.planName || `Plan ${index + 1}`,
      monthlyPrice: Number(plan.monthlyPrice ?? plan.priceMonthly ?? plan.monthly ?? 0),
    }))
    .filter((plan) => plan.id)
}

export function SchoolCreatePage() {
  const navigate = useNavigate()
  const toast = useToast()

  const fallbackPlanOptions = useMemo(
    () => fallbackPlans.map((plan) => ({ id: String(plan.id), name: plan.name, monthlyPrice: Number(plan.monthlyPrice) })),
    [],
  )

  const [planOptions, setPlanOptions] = useState(fallbackPlanOptions)
  const [plansLoading, setPlansLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    name: '',
    ownerName: '',
    email: '',
    phone: '',
    address: '',
    planId: fallbackPlanOptions[0]?.id || '',
    trial: true,
    customDomain: '',
  })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    let ignore = false

    async function loadPlans() {
      setPlansLoading(true)

      try {
        const response = await api.get('/plans')
        const nextPlans = normalizePlans(response.data)

        if (!ignore && nextPlans.length) {
          setPlanOptions(nextPlans)
          setForm((prev) => ({
            ...prev,
            planId: prev.planId && nextPlans.some((plan) => plan.id === prev.planId)
              ? prev.planId
              : nextPlans[0].id,
          }))
        }
      } catch {
        if (!ignore) {
          setPlanOptions(fallbackPlanOptions)
        }
      } finally {
        if (!ignore) setPlansLoading(false)
      }
    }

    loadPlans()
    return () => {
      ignore = true
    }
  }, [fallbackPlanOptions])

  const selectedPlan = useMemo(
    () => planOptions.find((plan) => plan.id === form.planId) || null,
    [form.planId, planOptions],
  )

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
      planId: required(form.planId),
    }
    setErrors(nextErrors)
    return !Object.values(nextErrors).some(Boolean)
  }

  const submit = async (event) => {
    event.preventDefault()
    if (!validate()) return

    const payload = {
      name: form.name.trim(),
      ownerName: form.ownerName.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      planId: form.planId,
      trial: form.trial,
      customDomain: form.customDomain.trim() || null,
    }

    setSubmitting(true)
    try {
      await api.post('/schools', payload)
      toast.success('School created successfully.')
    } catch {
      toast.info('API unavailable: request prepared with selected planId.')
    } finally {
      setSubmitting(false)
    }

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
            value={form.planId}
            onChange={(event) => update('planId', event.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
            disabled={plansLoading}
          >
            {planOptions.map((plan) => (
              <option key={plan.id} value={plan.id}>
                {plan.name} - INR {plan.monthlyPrice.toLocaleString()} / month
              </option>
            ))}
          </select>
          {errors.planId ? <span className="text-xs text-rose-600">{errors.planId}</span> : null}
          <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
            Selected `planId`: {form.planId || 'N/A'}
          </span>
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
          <Button type="submit" disabled={submitting || plansLoading}>
            {submitting ? 'Creating...' : 'Create School'}
          </Button>
          <span className="text-sm text-slate-500">
            {selectedPlan ? `Will send planId ${selectedPlan.id} to /schools.` : 'Plan will be sent as planId to /schools.'}
          </span>
        </div>
      </form>
    </Card>
  )
}
