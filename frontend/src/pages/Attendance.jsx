import { useState, useEffect } from 'react';
import {
  getEmployees,
  getAttendance,
  markAttendance,
} from '../services/api';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import StatusBadge from '../components/StatusBadge';
import ToastContainer, { useToast } from '../components/Toast';

export default function Attendance() {
  const [employees, setEmployees] = useState([]);
  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [empLoading, setEmpLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showMarkModal, setShowMarkModal] = useState(false);
  const [form, setForm] = useState({
    employee_id: '',
    date: new Date().toISOString().slice(0, 10),
    status: 'Present',
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const { toasts, addToast } = useToast();

  // Load employees
  useEffect(() => {
    async function load() {
      try {
        setEmpLoading(true);
        const data = await getEmployees();
        setEmployees(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setEmpLoading(false);
      }
    }
    load();
  }, []);

  // Load attendance when employee or date filter changes
  useEffect(() => {
    if (!selectedEmpId) {
      setRecords([]);
      return;
    }
    fetchAttendance();
  }, [selectedEmpId, dateFrom, dateTo]);

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAttendance(selectedEmpId, dateFrom || undefined, dateTo || undefined);
      setRecords(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleMark = async (e) => {
    e.preventDefault();
    const errors = {};
    if (!form.employee_id) errors.employee_id = 'Select an employee';
    if (!form.date) errors.date = 'Date is required';
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      setSubmitting(true);
      await markAttendance(form);
      setShowMarkModal(false);
      setFormErrors({});
      addToast('Attendance marked successfully');
      // Refresh if viewing the same employee
      if (form.employee_id === selectedEmpId) {
        fetchAttendance();
      }
    } catch (err) {
      setFormErrors({ submit: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const presentCount = records.filter((r) => r.status === 'Present').length;
  const absentCount = records.filter((r) => r.status === 'Absent').length;

  return (
    <div>
      <ToastContainer toasts={toasts} />

      <div className="page-header">
        <div className="page-header-left">
          <h2>Attendance</h2>
          <p>Track and manage employee attendance</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            setForm({
              employee_id: selectedEmpId || '',
              date: new Date().toISOString().slice(0, 10),
              status: 'Present',
            });
            setFormErrors({});
            setShowMarkModal(true);
          }}
        >
          + Mark Attendance
        </button>
      </div>

      {empLoading ? (
        <LoadingSpinner message="Loading employees..." />
      ) : (
        <>
          {/* Filters */}
          <div className="filter-bar">
            <select
              className="form-control"
              value={selectedEmpId}
              onChange={(e) => setSelectedEmpId(e.target.value)}
              style={{ minWidth: '220px' }}
            >
              <option value="">-- Select Employee --</option>
              {employees.map((emp) => (
                <option key={emp.employee_id} value={emp.employee_id}>
                  {emp.full_name} ({emp.employee_id})
                </option>
              ))}
            </select>

            <input
              type="date"
              className="form-control"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              placeholder="From"
              title="Date from"
            />
            <input
              type="date"
              className="form-control"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              placeholder="To"
              title="Date to"
            />

            {(dateFrom || dateTo) && (
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setDateFrom('');
                  setDateTo('');
                }}
              >
                Clear Filters
              </button>
            )}
          </div>

          {/* Stats mini cards */}
          {selectedEmpId && records.length > 0 && (
            <div className="stat-cards" style={{ marginBottom: 'var(--space-5)' }}>
              <div className="stat-card">
                <div className="stat-card-icon green">✓</div>
                <div className="stat-card-info">
                  <h3>{presentCount}</h3>
                  <p>Present Days</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-card-icon red">✗</div>
                <div className="stat-card-info">
                  <h3>{absentCount}</h3>
                  <p>Absent Days</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-card-icon blue">📊</div>
                <div className="stat-card-info">
                  <h3>
                    {records.length > 0
                      ? Math.round((presentCount / records.length) * 100)
                      : 0}
                    %
                  </h3>
                  <p>Attendance Rate</p>
                </div>
              </div>
            </div>
          )}

          {/* Content */}
          {error && <div className="error-alert">⚠ {error}</div>}

          {!selectedEmpId ? (
            <div className="card">
              <EmptyState
                icon="📋"
                title="Select an employee"
                message="Choose an employee from the dropdown above to view their attendance records."
              />
            </div>
          ) : loading ? (
            <LoadingSpinner message="Loading attendance records..." />
          ) : records.length === 0 ? (
            <div className="card">
              <EmptyState
                icon="📋"
                title="No attendance records"
                message="No attendance records found for this employee. Click 'Mark Attendance' to add one."
              />
            </div>
          ) : (
            <div className="card">
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Day</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((r) => {
                      const dateObj = new Date(r.date + 'T00:00:00');
                      return (
                        <tr key={r.id}>
                          <td style={{ fontWeight: 600 }}>
                            {dateObj.toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </td>
                          <td style={{ color: 'var(--gray-500)' }}>
                            {dateObj.toLocaleDateString('en-US', { weekday: 'long' })}
                          </td>
                          <td>
                            <StatusBadge status={r.status} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* Mark Attendance Modal */}
      <Modal
        isOpen={showMarkModal}
        title="Mark Attendance"
        onClose={() => setShowMarkModal(false)}
      >
        <form onSubmit={handleMark}>
          <div className="modal-body">
            {formErrors.submit && (
              <div className="error-alert">⚠ {formErrors.submit}</div>
            )}

            <div className="form-group">
              <label>Employee *</label>
              <select
                id="select-employee"
                className={`form-control ${formErrors.employee_id ? 'error' : ''}`}
                value={form.employee_id}
                onChange={(e) => setForm({ ...form, employee_id: e.target.value })}
              >
                <option value="">-- Select Employee --</option>
                {employees.map((emp) => (
                  <option key={emp.employee_id} value={emp.employee_id}>
                    {emp.full_name} ({emp.employee_id})
                  </option>
                ))}
              </select>
              {formErrors.employee_id && (
                <div className="form-error">{formErrors.employee_id}</div>
              )}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Date *</label>
                <input
                  id="input-attendance-date"
                  type="date"
                  className={`form-control ${formErrors.date ? 'error' : ''}`}
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
                {formErrors.date && (
                  <div className="form-error">{formErrors.date}</div>
                )}
              </div>
              <div className="form-group">
                <label>Status *</label>
                <select
                  id="select-status"
                  className="form-control"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                </select>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowMarkModal(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Saving...' : 'Mark Attendance'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
