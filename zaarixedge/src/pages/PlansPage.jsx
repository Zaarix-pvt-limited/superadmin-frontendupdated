import { useMemo, useState } from 'react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import { Toggle } from '../components/ui/Toggle'
import { plans as initialPlans } from '../data/mockData'
import { useToast } from '../context/ToastContext'
import { required } from '../utils/validators'

const emptyPlan = {
  id: '',
  name: '',
  monthlyPrice: '',
  yearlyPrice: '',
  studentLimit: '',
  storageLimit: '',
  features: {
    attendance: true,
    payroll: false,
    analytics: false,
    sms: true,
  },
}

export function PlansPage() {
  const toast = useToast()
  const [plans, setPlans] = useState(initialPlans)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [mode, setMode] = useState('create')
  const [form, setForm] = useState(emptyPlan)
  const [errors, setErrors] = useState({})

  const totalRevenuePotential = useMemo(
    () => plans.reduce((sum, plan) => sum + Number(plan.monthlyPrice), 0),
    [plans],
  )

  const openCreate = () => {
    setMode('create')
    setForm(emptyPlan)
    setErrors({})
    setIsModalOpen(true)
  }

  const openEdit = (plan) => {
    setMode('edit')
    setForm({
      ...plan,
      monthlyPrice: String(plan.monthlyPrice),
      yearlyPrice: String(plan.yearlyPrice),
      studentLimit: String(plan.studentLimit),
      storageLimit: String(plan.storageLimit),
    })
    setErrors({})
    setIsModalOpen(true)
  }

  const validate = () => {
    const nextErrors = {
      name: required(form.name.trim()),
      monthlyPrice: Number(form.monthlyPrice) > 0 ? '' : 'Monthly price must be greater than zero.',
      yearlyPrice: Number(form.yearlyPrice) > 0 ? '' : 'Yearly price must be greater than zero.',
      studentLimit: Number(form.studentLimit) > 0 ? '' : 'Student limit must be greater than zero.',
      storageLimit: Number(form.storageLimit) > 0 ? '' : 'Storage limit must be greater than zero.',
    }
    setErrors(nextErrors)
    return !Object.values(nextErrors).some(Boolean)
  }

  const save = () => {
    if (!validate()) return

    const normalized = {
      ...form,
      id: form.id || `plan-${form.name.toLowerCase().replace(/\s+/g, '-')}`,
      monthlyPrice: Number(form.monthlyPrice),
      yearlyPrice: Number(form.yearlyPrice),
      studentLimit: Number(form.studentLimit),
      storageLimit: Number(form.storageLimit),
    }

    if (mode === 'create') {
      setPlans((prev) => [...prev, normalized])
      toast.success('Plan created successfully.')
    } else {
      setPlans((prev) => prev.map((plan) => (plan.id === normalized.id ? normalized : plan)))
      toast.success('Plan updated successfully.')
    }

    setIsModalOpen(false)
  }

  const remove = (id) => {
    setPlans((prev) => prev.filter((plan) => plan.id !== id))
    toast.info('Plan deleted.')
  }

  const setFeature = (key, value) => {
    setForm((prev) => ({
      ...prev,
      features: {
        ...prev.features,
        [key]: value,
      },
    }))
  }

  return (
    <div className="space-y-4">
      <Card
        title="Subscription Plans"
        subtitle={`Total potential monthly value: INR ${totalRevenuePotential.toLocaleString()}`}
        actions={<Button onClick={openCreate}>Create Plan</Button>}
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {plans.map((plan) => (
            <article key={plan.id} className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{plan.name}</h3>
              <p className="mt-1 text-sm text-slate-500">INR {plan.monthlyPrice.toLocaleString()} / month</p>
              <p className="text-sm text-slate-500">INR {plan.yearlyPrice.toLocaleString()} / year</p>
              <p className="mt-1 text-sm text-slate-500">Student limit: {plan.studentLimit}</p>
              <p className="text-sm text-slate-500">Storage limit: {plan.storageLimit} GB</p>

              <ul className="mt-3 space-y-1 text-sm text-slate-700 dark:text-slate-300">
                {Object.entries(plan.features).map(([feature, enabled]) => (
                  <li key={feature}>{enabled ? 'Enabled' : 'Disabled'}: {feature}</li>
                ))}
              </ul>

              <div className="mt-4 flex gap-2">
                <Button variant="secondary" onClick={() => openEdit(plan)}>
                  Edit
                </Button>
                <Button variant="danger" onClick={() => remove(plan.id)}>
                  Delete
                </Button>
              </div>
            </article>
          ))}
        </div>
      </Card>

      <Modal
        isOpen={isModalOpen}
        title={mode === 'create' ? 'Create Plan' : 'Edit Plan'}
        onClose={() => setIsModalOpen(false)}
        onConfirm={save}
        confirmText={mode === 'create' ? 'Create' : 'Update'}
      >
        <div className="space-y-3">
          <Input
            label="Plan Name"
            value={form.name}
            onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
            error={errors.name}
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Monthly Price (INR)"
              type="number"
              value={form.monthlyPrice}
              onChange={(event) => setForm((prev) => ({ ...prev, monthlyPrice: event.target.value }))}
              error={errors.monthlyPrice}
            />
            <Input
              label="Yearly Price (INR)"
              type="number"
              value={form.yearlyPrice}
              onChange={(event) => setForm((prev) => ({ ...prev, yearlyPrice: event.target.value }))}
              error={errors.yearlyPrice}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Student Limit"
              type="number"
              value={form.studentLimit}
              onChange={(event) => setForm((prev) => ({ ...prev, studentLimit: event.target.value }))}
              error={errors.studentLimit}
            />
            <Input
              label="Storage Limit (GB)"
              type="number"
              value={form.storageLimit}
              onChange={(event) => setForm((prev) => ({ ...prev, storageLimit: event.target.value }))}
              error={errors.storageLimit}
            />
          </div>

          <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
            <p className="mb-3 text-sm font-medium text-slate-700 dark:text-slate-200">Feature Toggles</p>
            <div className="grid gap-2 sm:grid-cols-2">
              <Toggle
                label="Attendance"
                checked={form.features.attendance}
                onChange={(value) => setFeature('attendance', value)}
              />
              <Toggle
                label="Payroll"
                checked={form.features.payroll}
                onChange={(value) => setFeature('payroll', value)}
              />
              <Toggle
                label="Analytics"
                checked={form.features.analytics}
                onChange={(value) => setFeature('analytics', value)}
              />
              <Toggle
                label="SMS"
                checked={form.features.sms}
                onChange={(value) => setFeature('sms', value)}
              />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  )
}
