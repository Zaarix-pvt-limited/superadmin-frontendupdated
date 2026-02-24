import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { DataTable } from '../components/ui/DataTable'
import { schools as initialSchools } from '../data/mockData'
import { useDebounce } from '../utils/useDebounce'
import { useToast } from '../context/ToastContext'

const PAGE_SIZE = 5

export function SchoolsPage() {
  const toast = useToast()
  const navigate = useNavigate()
  const [schools, setSchools] = useState(initialSchools)
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounce(query, 250)
  const [statusFilter, setStatusFilter] = useState('All')
  const [page, setPage] = useState(1)
  const [selectedIds, setSelectedIds] = useState([])

  const filtered = useMemo(() => {
    return schools.filter((school) => {
      const term = debouncedQuery.toLowerCase()
      const matchesQuery =
        !term ||
        school.name.toLowerCase().includes(term) ||
        school.ownerName.toLowerCase().includes(term) ||
        school.email.toLowerCase().includes(term) ||
        school.id.toLowerCase().includes(term) ||
        school.plan.toLowerCase().includes(term)
      const matchesStatus = statusFilter === 'All' || school.status === statusFilter
      return matchesQuery && matchesStatus
    })
  }, [schools, debouncedQuery, statusFilter])

  const paginated = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE
    return filtered.slice(start, start + PAGE_SIZE)
  }, [filtered, page])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))

  const statusCounts = useMemo(
    () => ({
      active: schools.filter((school) => school.status === 'Active').length,
      suspended: schools.filter((school) => school.status === 'Suspended').length,
    }),
    [schools],
  )

  const toggleAllVisible = () => {
    const allVisibleIds = paginated.map((school) => school.id)
    const isAllSelected = allVisibleIds.every((id) => selectedIds.includes(id))

    setSelectedIds((prev) => {
      if (isAllSelected) {
        return prev.filter((id) => !allVisibleIds.includes(id))
      }
      return Array.from(new Set([...prev, ...allVisibleIds]))
    })
  }

  const toggleOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((current) => current !== id) : [...prev, id],
    )
  }

  const onBulkAction = (action) => {
    if (!selectedIds.length) {
      toast.info('Please select at least one school.')
      return
    }

    if (action === 'Suspend') {
      setSchools((prev) =>
        prev.map((school) =>
          selectedIds.includes(school.id) ? { ...school, status: 'Suspended' } : school,
        ),
      )
      toast.success('Selected schools suspended.')
    }

    if (action === 'Activate') {
      setSchools((prev) =>
        prev.map((school) =>
          selectedIds.includes(school.id) ? { ...school, status: 'Active' } : school,
        ),
      )
      toast.success('Selected schools activated.')
    }

    setSelectedIds([])
  }

  const exportCsv = () => {
    const header = ['ID', 'School', 'Owner', 'Email', 'Plan', 'Status', 'Expiry Date']
    const rows = filtered.map((row) => [
      row.id,
      row.name,
      row.ownerName,
      row.email,
      row.plan,
      row.status,
      row.expiryDate,
    ])

    const csv = [header, ...rows]
      .map((line) => line.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(','))
      .join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'schools-export.csv'
    link.click()
    URL.revokeObjectURL(url)
    toast.info('CSV exported.')
  }

  const columns = [
    {
      key: 'select',
      label: (
        <input
          type="checkbox"
          onChange={toggleAllVisible}
          checked={paginated.length > 0 && paginated.every((item) => selectedIds.includes(item.id))}
          aria-label="Select all"
        />
      ),
      render: (row) => (
        <input
          type="checkbox"
          checked={selectedIds.includes(row.id)}
          onChange={() => toggleOne(row.id)}
          aria-label={`Select ${row.name}`}
        />
      ),
    },
    { key: 'name', label: 'School Name' },
    { key: 'ownerName', label: 'Owner Name' },
    { key: 'email', label: 'Email' },
    { key: 'plan', label: 'Plan' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <span
          className={`rounded-full px-2 py-1 text-xs font-semibold ${
            row.status === 'Active'
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300'
              : 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300'
          }`}
        >
          {row.status}
        </span>
      ),
    },
    { key: 'expiryDate', label: 'Expiry Date' },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <details className="relative">
          <summary className="cursor-pointer list-none rounded-md bg-slate-100 px-2 py-1 text-xs dark:bg-slate-800">
            Actions
          </summary>
          <div className="absolute right-0 mt-2 min-w-28 rounded-lg border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-slate-900">
            <Link
              to={`/schools/${row.id}`}
              className="block rounded-md px-2 py-1 text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              View
            </Link>
            <button
              type="button"
              className="block w-full rounded-md px-2 py-1 text-left text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              onClick={() => {
                setSchools((prev) =>
                  prev.map((school) =>
                    school.id === row.id
                      ? { ...school, status: school.status === 'Active' ? 'Suspended' : 'Active' }
                      : school,
                  ),
                )
                toast.info(row.status === 'Active' ? 'School suspended.' : 'School activated.')
              }}
            >
              {row.status === 'Active' ? 'Suspend' : 'Activate'}
            </button>
            <button
              type="button"
              className="block w-full rounded-md px-2 py-1 text-left text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              onClick={() => {
                setSchools((prev) => prev.filter((school) => school.id !== row.id))
                toast.success('School deleted.')
              }}
            >
              Delete
            </button>
          </div>
        </details>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      <Card
        title="Schools Management"
        subtitle="Search, filter and manage tenant schools"
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={exportCsv}>
              Export CSV
            </Button>
            <Button onClick={() => navigate('/schools/create')}>Add School</Button>
          </div>
        }
      >
        <div className="mb-4 grid gap-2 sm:grid-cols-3">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
            Active: {statusCounts.active}
          </div>
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300">
            Suspended: {statusCounts.suspended}
          </div>
        </div>

        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row">
            <Input
              className="sm:max-w-xs"
              placeholder="Search by school, owner, email or ID"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setPage(1)
              }}
            />
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <span>Status</span>
              <select
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value)
                  setPage(1)
                }}
              >
                <option>All</option>
                <option>Active</option>
                <option>Suspended</option>
              </select>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-500">Bulk:</span>
            <Button variant="secondary" onClick={() => onBulkAction('Activate')}>
              Activate
            </Button>
            <Button variant="secondary" onClick={() => onBulkAction('Suspend')}>
              Suspend
            </Button>
          </div>
        </div>

        <DataTable columns={columns} rows={paginated} />

        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-slate-500">
            Showing {paginated.length} of {filtered.length} records • Page {page} of {pageCount}
          </p>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              disabled={page === 1}
              onClick={() => setPage((prev) => prev - 1)}
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              disabled={page === pageCount}
              onClick={() => setPage((prev) => prev + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
