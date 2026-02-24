import { Card } from '../components/ui/Card'
import { DataTable } from '../components/ui/DataTable'
import { transactions } from '../data/mockData'

export function TransactionsPage() {
  return (
    <Card title="Transactions" subtitle="Payment activity and settlement outcomes">
      <DataTable
        columns={[
          { key: 'school', label: 'School' },
          {
            key: 'amount',
            label: 'Amount',
            render: (row) => `INR ${row.amount.toLocaleString()}`,
          },
          { key: 'date', label: 'Date' },
          { key: 'status', label: 'Status' },
          { key: 'method', label: 'Payment Method' },
        ]}
        rows={transactions}
      />
    </Card>
  )
}
