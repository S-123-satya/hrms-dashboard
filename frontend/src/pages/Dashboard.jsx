import { useState, useEffect } from 'react';
import { getTodayCounts, getAttendanceSummary, getEmployees } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [counts, setCounts] = useState(null);
  const [summary, setSummary] = useState([]);
  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const [countsData, summaryData, employeesData] = await Promise.all([
          getTodayCounts(),
          getAttendanceSummary(),
          getEmployees(),
        ]);
        setCounts(countsData);
        setSummary(summaryData);
        setEmployees(employeesData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <LoadingSpinner message="Loading dashboard..." />;

  if (error) {
    return (
      <div>
        <div className="page-header">
          <div className="page-header-left">
            <h2>Dashboard</h2>
            <p>Overview of your HRMS data</p>
          </div>
        </div>
        <div className="error-alert">⚠ {error}</div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h2>Dashboard</h2>
          <p>Overview of your HR management system</p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="stat-cards">
        <div className="stat-card">
          <div className="stat-card-icon purple">👥</div>
          <div className="stat-card-info">
            <h3>{counts?.total_employees ?? 0}</h3>
            <p>Total Employees</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon green">✓</div>
          <div className="stat-card-info">
            <h3>{counts?.present_today ?? 0}</h3>
            <p>Present Today</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon red">✗</div>
          <div className="stat-card-info">
            <h3>{counts?.absent_today ?? 0}</h3>
            <p>Absent Today</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon blue">📊</div>
          <div className="stat-card-info">
            <h3>
              {counts?.total_employees
                ? Math.round(
                    (counts.present_today / counts.total_employees) * 100
                  )
                : 0}
              %
            </h3>
            <p>Attendance Rate</p>
          </div>
        </div>
      </div>

      {/* Attendance Summary Table */}
      <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="card-body">
          <h3 style={{ marginBottom: 'var(--space-4)', fontWeight: 600, fontSize: '1rem' }}>
            Attendance Summary
          </h3>
          {summary.length === 0 ? (
            <EmptyState
              icon="📋"
              title="No attendance records"
              message="Mark attendance for employees to see the summary here."
            />
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Employee ID</th>
                    <th>Name</th>
                    <th>Department</th>
                    <th>Present Days</th>
                    <th>Absent Days</th>
                    <th>Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.map((s) => {
                    const total = s.total_present + s.total_absent;
                    const rate = total > 0 ? Math.round((s.total_present / total) * 100) : 0;
                    return (
                      <tr key={s.employee_id}>
                        <td style={{ fontWeight: 600 }}>{s.employee_id}</td>
                        <td>{s.full_name}</td>
                        <td><span className="badge badge-dept">{s.department}</span></td>
                        <td>
                          <StatusBadge status="Present" /> {s.total_present}
                        </td>
                        <td>
                          <StatusBadge status="Absent" /> {s.total_absent}
                        </td>
                        <td style={{ fontWeight: 600 }}>{rate}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Recent Employees */}
      <div className="card">
        <div className="card-body">
          <h3 style={{ marginBottom: 'var(--space-4)', fontWeight: 600, fontSize: '1rem' }}>
            Recent Employees
          </h3>
          {employees.length === 0 ? (
            <EmptyState
              icon="👤"
              title="No employees yet"
              message="Add your first employee to get started."
            />
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Employee ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Department</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.slice(0, 5).map((emp) => (
                    <tr key={emp.employee_id}>
                      <td style={{ fontWeight: 600 }}>{emp.employee_id}</td>
                      <td>{emp.full_name}</td>
                      <td style={{ color: 'var(--gray-500)' }}>{emp.email}</td>
                      <td><span className="badge badge-dept">{emp.department}</span></td>
                      <td style={{ color: 'var(--gray-500)' }}>
                        {new Date(emp.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
