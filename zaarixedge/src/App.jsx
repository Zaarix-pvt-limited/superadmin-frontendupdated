import './App.css'

function App() {
  const menuItems = [
    'Dashboard',
    'Students',
    'Teachers',
    'Courses',
    'Fees',
    'Reports',
    'Settings',
  ]

  const stats = [
    { title: 'Total Students', value: '2,840', trend: '+12% this month' },
    { title: 'Active Teachers', value: '124', trend: '+4 new this week' },
    { title: 'Courses Running', value: '38', trend: '5 pending review' },
    { title: 'Collection (INR)', value: '18.4L', trend: '+8.6% vs last month' },
  ]

  const recentAdmissions = [
    { name: 'Aarav Sharma', program: 'Data Science', status: 'Approved' },
    { name: 'Meera Kapoor', program: 'Commerce', status: 'Pending' },
    { name: 'Rohan Verma', program: 'NEET', status: 'Approved' },
    { name: 'Sana Khan', program: 'UPSC', status: 'Interview' },
  ]

  return (
    <div className="admin-shell">
      <aside className="sidebar">
        <div className="brand">
          <p className="brand-tag">SharpMind ERP</p>
          <h1>Super Admin</h1>
        </div>
        <nav>
          <ul>
            {menuItems.map((item, index) => (
              <li key={item}>
                <button type="button" className={index === 0 ? 'active' : ''}>
                  {item}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <main className="content">
        <header className="topbar">
          <div>
            <p className="kicker">Overview</p>
            <h2>Welcome back, Admin</h2>
          </div>
          <div className="profile-pill">
            <span className="dot" />
            Live System Healthy
          </div>
        </header>

        <section className="stats-grid">
          {stats.map((stat) => (
            <article key={stat.title} className="stat-card">
              <p>{stat.title}</p>
              <h3>{stat.value}</h3>
              <small>{stat.trend}</small>
            </article>
          ))}
        </section>

        <section className="panels">
          <article className="panel">
            <div className="panel-head">
              <h3>Recent Admissions</h3>
              <button type="button">View all</button>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Program</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentAdmissions.map((student) => (
                    <tr key={student.name}>
                      <td>{student.name}</td>
                      <td>{student.program}</td>
                      <td>
                        <span className={`status ${student.status.toLowerCase()}`}>
                          {student.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>

          <article className="panel">
            <div className="panel-head">
              <h3>Quick Actions</h3>
            </div>
            <div className="actions">
              <button type="button">Add New Student</button>
              <button type="button">Create Batch</button>
              <button type="button">Assign Teacher</button>
              <button type="button">Generate Fee Report</button>
            </div>
          </article>
        </section>
      </main>
    </div>
  )
}

export default App
