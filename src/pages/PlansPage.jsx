import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Modal } from '../components/ui/Modal'
import { Toggle } from '../components/ui/Toggle'
import { plans as initialPlans, schools, subscriptions } from '../data/mockData'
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

const featureOrder = ['attendance', 'payroll', 'analytics', 'sms']

const featureLabels = {
  attendance: 'Attendance',
  payroll: 'Payroll',
  analytics: 'Analytics',
  sms: 'SMS Alerts',
}

export function PlansPage() {
  const location = useLocation()
  const navigate = useNavigate()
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

  const averageMonthlyValue = useMemo(() => {
    if (!plans.length) return 0
    return Math.round(totalRevenuePotential / plans.length)
  }, [plans.length, totalRevenuePotential])

  const annualRunRate = useMemo(() => totalRevenuePotential * 12, [totalRevenuePotential])

  const planInsights = useMemo(() => {
    return plans.map((plan) => {
      const schoolsOnPlan = schools.filter((school) => school.plan === plan.name)
      const subsOnPlan = subscriptions.filter((subscription) => subscription.plan === plan.name)
      const activeSubs = subsOnPlan.filter((subscription) => subscription.status === 'Active')
      const upcomingSubs = subsOnPlan.filter((subscription) => subscription.status === 'Upcoming')
      const failedSubs = subsOnPlan.filter((subscription) => subscription.status === 'Failed')
      const enabledFeaturesCount = featureOrder.filter((feature) => plan.features[feature]).length
      const annualSavings = Math.max(Number(plan.monthlyPrice) * 12 - Number(plan.yearlyPrice), 0)
      const annualDiscountPercent = Number(plan.monthlyPrice) > 0
        ? Math.round((annualSavings / (Number(plan.monthlyPrice) * 12)) * 100)
        : 0

      return {
        ...plan,
        schoolsOnPlan: schoolsOnPlan.length,
        activeSubsCount: activeSubs.length,
        upcomingSubsCount: upcomingSubs.length,
        failedSubsCount: failedSubs.length,
        enabledFeaturesCount,
        featureCoveragePercent: Math.round((enabledFeaturesCount / featureOrder.length) * 100),
        monthlyPerStudent: Number(plan.studentLimit) > 0 ? Number(plan.monthlyPrice) / Number(plan.studentLimit) : 0,
        annualSavings,
        annualDiscountPercent,
      }
    })
  }, [plans])

  const popularPlanId = useMemo(() => {
    if (!planInsights.length) return ''
    return planInsights.slice().sort((a, b) => b.schoolsOnPlan - a.schoolsOnPlan)[0].id
  }, [planInsights])

  const openCreate = () => {
    setMode('create')
    setForm(emptyPlan)
    setErrors({})
    setIsModalOpen(true)
  }

  useEffect(() => {
    if (!location.state?.openCreate) return

    openCreate()
    navigate(location.pathname, { replace: true, state: null })
  }, [location.pathname, location.state, navigate])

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
        subtitle="Design tiers with clear limits, pricing, and enabled capabilities."
        actions={<Button onClick={openCreate}>Create Plan</Button>}
      >
        <div className="mb-4 grid gap-3 rounded-xl border border-slate-200 bg-gradient-to-r from-slate-50 to-blue-50 p-3 md:grid-cols-4 dark:border-slate-800 dark:from-slate-900 dark:to-slate-900/70">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Total plans</p>
            <p className="mt-1 text-xl font-semibold text-slate-900 dark:text-slate-100">{plans.length}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Potential monthly value</p>
            <p className="mt-1 text-xl font-semibold text-slate-900 dark:text-slate-100">INR {totalRevenuePotential.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Avg. plan value</p>
            <p className="mt-1 text-xl font-semibold text-slate-900 dark:text-slate-100">INR {averageMonthlyValue.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Annual run rate</p>
            <p className="mt-1 text-xl font-semibold text-slate-900 dark:text-slate-100">INR {annualRunRate.toLocaleString()}</p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {planInsights.map((plan, index) => {
            const enabledFeatures = featureOrder.filter((key) => plan.features[key])
            const disabledFeatures = featureOrder.filter((key) => !plan.features[key])

            return (
              <article
                key={plan.id}
                className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-500 via-cyan-500 to-emerald-500" />

                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100">{plan.name}</h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Plan ID: {plan.id || `plan-${index + 1}`}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    {plan.id === popularPlanId ? (
                      <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-900/30 dark:text-amber-200">Most Adopted</span>
                    ) : null}
                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-900/40 dark:text-blue-200">Active Tier</span>
                  </div>
                </div>

                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/70">
                  <p className="text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">Monthly</p>
                  <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">INR {plan.monthlyPrice.toLocaleString()}</p>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Yearly INR {plan.yearlyPrice.toLocaleString()} ({plan.annualDiscountPercent}% off, save INR {plan.annualSavings.toLocaleString()})</p>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Student limit</p>
                    <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-100">{plan.studentLimit.toLocaleString()}</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Storage</p>
                    <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-100">{plan.storageLimit} GB</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Live schools</p>
                    <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-100">{plan.schoolsOnPlan}</p>
                  </div>
                  <div className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Cost/student</p>
                    <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-100">INR {plan.monthlyPerStudent.toFixed(2)} / mo</p>
                  </div>
                </div>

                <div className="mt-4 rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Billing health</p>
                  <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
                    <div className="rounded-md bg-emerald-50 px-2 py-1 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-200">Active: {plan.activeSubsCount}</div>
                    <div className="rounded-md bg-blue-50 px-2 py-1 text-blue-700 dark:bg-blue-900/30 dark:text-blue-200">Upcoming: {plan.upcomingSubsCount}</div>
                    <div className="rounded-md bg-rose-50 px-2 py-1 text-rose-700 dark:bg-rose-900/30 dark:text-rose-200">Failed: {plan.failedSubsCount}</div>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    <span>Feature coverage</span>
                    <span>{plan.featureCoveragePercent}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700">
                    <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-blue-500" style={{ width: `${plan.featureCoveragePercent}%` }} />
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {enabledFeatures.map((key) => (
                      <span key={key} className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200">
                        {featureLabels[key]}
                      </span>
                    ))}
                    {disabledFeatures.map((key) => (
                      <span key={key} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                        {featureLabels[key]}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex gap-2">
                  <Button variant="secondary" className="flex-1" onClick={() => openEdit(plan)}>
                    Edit Plan
                  </Button>
                  <Button variant="danger" className="flex-1" onClick={() => remove(plan.id)}>
                    Delete
                  </Button>
                </div>
              </article>
            )
          })}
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
