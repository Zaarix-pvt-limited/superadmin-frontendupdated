import { useMemo, useState } from 'react'
import { Card } from '../components/ui/Card'
import { DataTable } from '../components/ui/DataTable'
import { Input } from '../components/ui/Input'
import { transactions } from '../data/mockData'

const statusStyles = {
  Success: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200',
  Failed: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-200',
  Refunded: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200',
}

const methodStyles = {
  UPI: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-200',
  Card: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-200',
  NetBanking: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-200',
}

function toDateLabel(value) {
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value
  return parsed.toLocaleDateString()
}

export function TransactionsPage() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('All')
  const [method, setMethod] = useState('All')
  const [sortBy, setSortBy] = useState('date-desc')

  const filteredRows = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    const next = transactions.filter((item) => {
      const matchesQuery = !normalizedQuery
        || item.school.toLowerCase().includes(normalizedQuery)
        || item.id.toLowerCase().includes(normalizedQuery)

      const matchesStatus = status === 'All' || item.status === status
      const matchesMethod = method === 'All' || item.method === method

      return matchesQuery && matchesStatus && matchesMethod
    })

    const sorted = next.slice().sort((a, b) => {
      if (sortBy === 'amount-desc') return b.amount - a.amount
      if (sortBy === 'amount-asc') return a.amount - b.amount
      if (sortBy === 'date-asc') return new Date(a.date) - new Date(b.date)
      return new Date(b.date) - new Date(a.date)
    })

    return sorted
  }, [method, query, sortBy, status])

  const kpis = useMemo(() => {
    const totalVolume = filteredRows.reduce((sum, item) => sum + item.amount, 0)
    const successRows = filteredRows.filter((item) => item.status === 'Success')
    const failedRows = filteredRows.filter((item) => item.status === 'Failed')
    const refundedRows = filteredRows.filter((item) => item.status === 'Refunded')

    const settledAmount = successRows.reduce((sum, item) => sum + item.amount, 0)
    const failedAmount = failedRows.reduce((sum, item) => sum + item.amount, 0)
    const refundedAmount = refundedRows.reduce((sum, item) => sum + item.amount, 0)

    const successRate = filteredRows.length
      ? Math.round((successRows.length / filteredRows.length) * 100)
      : 0

    return {
      totalVolume,
      settledAmount,
      failedAmount,
      refundedAmount,
      successRate,
    }
  }, [filteredRows])

  const methodBreakdown = useMemo(() => {
    const methods = ['UPI', 'Card', 'NetBanking']

    return methods.map((channel) => {
      const items = filteredRows.filter((row) => row.method === channel)
      const volume = items.reduce((sum, row) => sum + row.amount, 0)
      const successCount = items.filter((row) => row.status === 'Success').length
      const successRate = items.length ? Math.round((successCount / items.length) * 100) : 0

      return {
        channel,
        count: items.length,
        volume,
        successRate,
      }
    })
  }, [filteredRows])

  return (
    <div className="space-y-4">
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Card title="Transaction Volume" subtitle="Current filtered dataset">
          <p className="text-2xl font-semibold text-slate-900 dark:text-slate-100">INR {kpis.totalVolume.toLocaleString()}</p>
        </Card>
        <Card title="Settled Amount" subtitle="Successful collections">
          <p className="text-2xl font-semibold text-emerald-700 dark:text-emerald-300">INR {kpis.settledAmount.toLocaleString()}</p>
        </Card>
        <Card title="Failed Exposure" subtitle="Pending recovery risk">
          <p className="text-2xl font-semibold text-rose-700 dark:text-rose-300">INR {kpis.failedAmount.toLocaleString()}</p>
        </Card>
        <Card title="Refunded" subtitle="Returned to schools">
          <p className="text-2xl font-semibold text-amber-700 dark:text-amber-300">INR {kpis.refundedAmount.toLocaleString()}</p>
        </Card>
        <Card title="Success Rate" subtitle="Share of successful payments">
          <p className="text-2xl font-semibold text-slate-900 dark:text-slate-100">{kpis.successRate}%</p>
        </Card>
      </section>

      <Card title="Transactions" subtitle="Monitor payment activity, settlement quality, and channel performance.">
        <div className="mb-4 grid gap-3 lg:grid-cols-4">
          <Input
            label="Search"
            placeholder="School name or transaction ID"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />

          <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Status
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
            >
              <option>All</option>
              <option>Success</option>
              <option>Failed</option>
              <option>Refunded</option>
            </select>
          </label>

          <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Method
            <select
              value={method}
              onChange={(event) => setMethod(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
            >
              <option>All</option>
              <option>UPI</option>
              <option>Card</option>
              <option>NetBanking</option>
            </select>
          </label>

          <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Sort
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="amount-desc">Amount High to Low</option>
              <option value="amount-asc">Amount Low to High</option>
            </select>
          </label>
        </div>

        <DataTable
          columns={[
            { key: 'id', label: 'Transaction ID' },
            { key: 'school', label: 'School' },
            {
              key: 'date',
              label: 'Date',
              render: (row) => toDateLabel(row.date),
            },
            {
              key: 'method',
              label: 'Method',
              render: (row) => (
                <span className={`rounded-full px-2 py-1 text-xs font-semibold ${methodStyles[row.method] || 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'}`}>
                  {row.method}
                </span>
              ),
            },
            {
              key: 'amount',
              label: 'Amount',
              render: (row) => `INR ${row.amount.toLocaleString()}`,
            },
            {
              key: 'status',
              label: 'Status',
              render: (row) => (
                <span className={`rounded-full px-2 py-1 text-xs font-semibold ${statusStyles[row.status] || 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'}`}>
                  {row.status}
                </span>
              ),
            },
            {
              key: 'settlement',
              label: 'Settlement',
              render: (row) => {
                if (row.status === 'Success') return 'Credited'
                if (row.status === 'Failed') return 'Pending Retry'
                return 'Reversed'
              },
            },
          ]}
          rows={filteredRows}
          emptyText="No transactions match current filters."
        />
      </Card>

      <Card title="Channel Performance" subtitle="Method-wise volume, count, and success ratio.">
        <div className="grid gap-3 md:grid-cols-3">
          {methodBreakdown.map((item) => (
            <div key={item.channel} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{item.channel}</p>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Transactions: {item.count}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Volume: INR {item.volume.toLocaleString()}</p>
              <div className="mt-3 h-2 rounded-full bg-slate-200 dark:bg-slate-700">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-emerald-500"
                  style={{ width: `${item.successRate}%` }}
                />
              </div>
              <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-300">Success rate: {item.successRate}%</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
