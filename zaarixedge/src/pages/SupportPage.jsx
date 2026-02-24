import { useState } from 'react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { useToast } from '../context/ToastContext'
import { required } from '../utils/validators'

const faqs = [
  {
    question: 'How do I upgrade a school plan?',
    answer: 'Open Schools → select the school → Billing History tab → Upgrade plan.',
  },
  {
    question: 'How are renewals calculated?',
    answer: 'Renewals are based on the plan cycle and expiry date shown in Billing.',
  },
  {
    question: 'Where can I update payment gateway keys?',
    answer: 'Settings → Payment Gateway Keys.',
  },
]

export function SupportPage() {
  const toast = useToast()
  const [form, setForm] = useState({ subject: '', message: '' })
  const [error, setError] = useState('')

  const submit = (event) => {
    event.preventDefault()
    const subjectError = required(form.subject.trim())
    const messageError = required(form.message.trim())
    if (subjectError || messageError) {
      setError('Subject and message are required.')
      return
    }
    setError('')
    setForm({ subject: '', message: '' })
    toast.success('Support request submitted.')
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[1.2fr,1fr]">
      <Card title="Submit a Support Request" subtitle="Reach the Sharpmind ERP support team.">
        <form onSubmit={submit} className="space-y-3">
          <Input
            label="Subject"
            value={form.subject}
            onChange={(event) => setForm((prev) => ({ ...prev, subject: event.target.value }))}
          />
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Message
            <textarea
              rows={6}
              value={form.message}
              onChange={(event) => setForm((prev) => ({ ...prev, message: event.target.value }))}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
            />
          </label>
          {error ? <p className="text-sm text-rose-600">{error}</p> : null}
          <Button type="submit">Send Request</Button>
        </form>
      </Card>

      <Card title="FAQs">
        <div className="space-y-3">
          {faqs.map((faq) => (
            <div key={faq.question} className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
              <p className="font-medium text-slate-900 dark:text-slate-100">{faq.question}</p>
              <p className="mt-1 text-sm text-slate-500">{faq.answer}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
