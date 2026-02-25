import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { DataTable } from '../components/ui/DataTable'
import { schools as initialSchools } from '../data/mockData'
import { useDebounce } from '../utils/useDebounce'
import { useToast } from '../context/ToastContext'

const PAGE_SIZE = 5

function parseDate(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

function getCity(address = '') {
  const parts = address.split(',')
  return parts.length > 1 ? parts[parts.length - 1].trim() : address
}

function isExpiringSoon(expiryDate) {
  const date = parseDate(expiryDate)
  if (!date) return false
  const now = new Date()
  const diffDays = (date - now) / (1000 * 60 * 60 * 24)
  return diffDays <= 30
}

export function SchoolsPage() {
  const toast = useToast()
  const navigate = useNavigate()
  const fileInputRef = useRef(null)

  const [schools, setSchools] = useState(initialSchools)
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebounce(query, 250)
  const [statusFilter, setStatusFilter] = useState('All')
  const [planFilter, setPlanFilter] = useState('All')
  const [cityFilter, setCityFilter] = useState('All')
  const [expiryFrom, setExpiryFrom] = useState('')
  const [expiryTo, setExpiryTo] = useState('')
  const [sortBy, setSortBy] = useState('name')
  const [sortDir, setSortDir] = useState('asc')
  const [page, setPage] = useState(1)
  const [selectedIds, setSelectedIds] = useState([])

  const planOptions = useMemo(
    () => ['All', ...Array.from(new Set(schools.map((school) => school.plan)))],
    [schools],
  )

  const cityOptions = useMemo(
    () => ['All', ...Array.from(new Set(schools.map((school) => getCity(school.address))))],
    [schools],
  )

  const filtered = useMemo(() => {
    return schools
      .filter((school) => {
        const term = debouncedQuery.toLowerCase()
        const matchesQuery =
          !term ||
          school.name.toLowerCase().includes(term) ||
          school.ownerName.toLowerCase().includes(term) ||
          school.email.toLowerCase().includes(term) ||
          school.id.toLowerCase().includes(term) ||
          school.plan.toLowerCase().includes(term)
        const matchesStatus = statusFilter === 'All' || school.status === statusFilter
        const matchesPlan = planFilter === 'All' || school.plan === planFilter
        const matchesCity = cityFilter === 'All' || getCity(school.address) === cityFilter

        const fromDate = expiryFrom ? parseDate(expiryFrom) : null
        const toDate = expiryTo ? parseDate(expiryTo) : null
        const schoolExpiry = parseDate(school.expiryDate)
        const matchesFrom = !fromDate || (schoolExpiry && schoolExpiry >= fromDate)
        const matchesTo = !toDate || (schoolExpiry && schoolExpiry <= toDate)

        return matchesQuery && matchesStatus && matchesPlan && matchesCity && matchesFrom && matchesTo
      })
      .sort((a, b) => {
        const direction = sortDir === 'asc' ? 1 : -1
        const aValue =
          sortBy === 'expiry'
            ? parseDate(a.expiryDate)?.getTime() || 0
            : sortBy === 'status'
              ? a.status
              : sortBy === 'plan'
                ? a.plan
                : sortBy === 'city'
                  ? getCity(a.address)
                  : a.name
        const bValue =
          sortBy === 'expiry'
            ? parseDate(b.expiryDate)?.getTime() || 0
            : sortBy === 'status'
              ? b.status
              : sortBy === 'plan'
                ? b.plan
                : sortBy === 'city'
                  ? getCity(b.address)
                  : b.name

        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return direction * (aValue - bValue)
        }
        return direction * String(aValue).localeCompare(String(bValue))
      })
  }, [schools, debouncedQuery, statusFilter, planFilter, cityFilter, expiryFrom, expiryTo, sortBy, sortDir])

  const paginated = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE
    return filtered.slice(start, start + PAGE_SIZE)
  }, [filtered, page])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))

  const statusCounts = useMemo(
    () => ({
      active: schools.filter((school) => school.status === 'Active').length,
      suspended: schools.filter((school) => school.status === 'Suspended').length,
      expiringSoon: schools.filter((school) => isExpiringSoon(school.expiryDate)).length,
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
    const header = ['ID', 'School', 'Owner', 'Email', 'Plan', 'Status', 'Expiry Date', 'City']
    const rows = filtered.map((row) => [
      row.id,
      row.name,
      row.ownerName,
      row.email,
      row.plan,
      row.status,
      row.expiryDate,
      getCity(row.address),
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

  const importCsv = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      const text = String(reader.result || '')
      const [headerLine, ...lines] = text.split(/\r?\n/).filter(Boolean)
      if (!headerLine) return
      const headers = headerLine.split(',').map((item) => item.trim().toLowerCase())

      const rows = lines.map((line) => {
        const cols = line.split(',').map((item) => item.replaceAll('"', '').trim())
        const get = (key, fallback = '') => {
          const idx = headers.indexOf(key)
          return idx >= 0 ? cols[idx] || fallback : fallback
        }
        return {
          id: get('id', `SCH-${Math.floor(Math.random() * 9000) + 1000}`),
          name: get('school', get('name', 'New School')),
          ownerName: get('owner', get('ownername', 'Owner Name')),
          email: get('email', 'admin@school.com'),
          phone: get('phone', '+91-00000-00000'),
          address: get('address', 'Unknown, City'),
          plan: get('plan', 'Basic'),
          status: get('status', 'Active'),
          expiryDate: get('expiry date', get('expiry', '2026-12-31')),
        }
      })

      setSchools((prev) => [...rows, ...prev])
      toast.success(`Imported ${rows.length} schools.`)
    }
    reader.readAsText(file)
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
    { key: 'city', label: 'City', render: (row) => getCity(row.address) },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <span
          className={`rounded-full px-2 py-1 text-xs font-semibold ${
            row.status === 'Active'
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200'
              : 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-200'
          }`}
        >
          {row.status}
        </span>
      ),
    },
    {
      key: 'health',
      label: 'Health',
      render: (row) => (
        <span
          className={`rounded-full px-2 py-1 text-xs font-semibold ${
            isExpiringSoon(row.expiryDate)
              ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200'
              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-200'
          }`}
        >
          {isExpiringSoon(row.expiryDate) ? 'Expiring Soon' : 'Healthy'}
        </span>
      ),
    },
    { key: 'expiryDate', label: 'Expiry Date' },
        {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <details className="relative">
          <summary className="cursor-pointer list-none rounded-md bg-slate-100 px-2 py-1 text-xs dark:bg-slate-800">Actions</summary>
          <div className="absolute right-0 mt-2 min-w-32 rounded-lg border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-slate-900">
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
          <div className="flex flex-wrap gap-2">
            <input ref={fileInputRef} type="file" accept=".csv" onChange={importCsv} className="hidden" />
            <Button variant="secondary" onClick={exportCsv}>
              Export CSV
            </Button>
            <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
              Import CSV
            </Button>
            <Button onClick={() => navigate('/schools/create')}>Add School</Button>
          </div>
        }
      >
        <div className="mb-4 grid gap-2 sm:grid-cols-3">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-200">
            Active: {statusCounts.active}
          </div>
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-900 dark:bg-rose-900/40 dark:text-rose-200">
            Suspended: {statusCounts.suspended}
          </div>
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-700 dark:border-amber-900 dark:bg-amber-900/40 dark:text-amber-200">
            Expiring Soon: {statusCounts.expiringSoon}
          </div>
        </div>

        <div className="mb-4 flex flex-col gap-3">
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
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <span>Plan</span>
              <select
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
                value={planFilter}
                onChange={(event) => {
                  setPlanFilter(event.target.value)
                  setPage(1)
                }}
              >
                {planOptions.map((plan) => (
                  <option key={plan}>{plan}</option>
                ))}
              </select>
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <span>City</span>
              <select
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
                value={cityFilter}
                onChange={(event) => {
                  setCityFilter(event.target.value)
                  setPage(1)
                }}
              >
                {cityOptions.map((city) => (
                  <option key={city}>{city}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <span>Expiry From</span>
              <input
                type="date"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
                value={expiryFrom}
                onChange={(event) => {
                  setExpiryFrom(event.target.value)
                  setPage(1)
                }}
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <span>Expiry To</span>
              <input
                type="date"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
                value={expiryTo}
                onChange={(event) => {
                  setExpiryTo(event.target.value)
                  setPage(1)
                }}
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <span>Sort</span>
              <select
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
              >
                <option value="name">Name</option>
                <option value="expiry">Expiry</option>
                <option value="status">Status</option>
                <option value="plan">Plan</option>
                <option value="city">City</option>
              </select>
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
              <span>Order</span>
              <select
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-900"
                value={sortDir}
                onChange={(event) => setSortDir(event.target.value)}
              >
                <option value="asc">Asc</option>
                <option value="desc">Desc</option>
              </select>
            </label>
          </div>
        </div>

        <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <span className="rounded-full bg-emerald-100 px-2 py-1 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-200">Active</span>
          <span className="rounded-full bg-rose-100 px-2 py-1 text-rose-700 dark:bg-rose-900/40 dark:text-rose-200">Suspended</span>
          <span className="rounded-full bg-amber-100 px-2 py-1 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200">Expiring Soon</span>
          <span className="rounded-full bg-slate-100 px-2 py-1 text-slate-600 dark:bg-slate-800 dark:text-slate-200">Healthy</span>
        </div>

        <div className="mb-4 flex items-center gap-2">
          <span className="text-sm text-slate-500 dark:text-slate-400">Bulk:</span>
          <Button variant="secondary" onClick={() => onBulkAction('Activate')}>
            Activate
          </Button>
          <Button variant="secondary" onClick={() => onBulkAction('Suspend')}>
            Suspend
          </Button>
        </div>

        <DataTable columns={columns} rows={paginated} />

        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-slate-500 dark:text-slate-400">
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
