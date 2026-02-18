import { useState, useEffect } from 'react';
import { getEmployees, addEmployee, deleteEmployee } from '../services/api';
import Modal from '../components/Modal';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import ToastContainer, { useToast } from '../components/Toast';

const initialForm = { employee_id: '', full_name: '', email: '', department: '' };

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { toasts, addToast } = useToast();

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getEmployees();
      setEmployees(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const validateForm = () => {
    const errors = {};
    if (!form.employee_id.trim()) errors.employee_id = 'Employee ID is required';
    if (!form.full_name.trim()) errors.full_name = 'Full name is required';
    if (!form.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      errors.email = 'Invalid email format';
    }
    if (!form.department.trim()) errors.department = 'Department is required';
    return errors;
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      setSubmitting(true);
      await addEmployee(form);
      setShowAddModal(false);
      setForm(initialForm);
      setFormErrors({});
      addToast('Employee added successfully');
      fetchEmployees();
    } catch (err) {
      setFormErrors({ submit: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedEmployee) return;
    try {
      setSubmitting(true);
      await deleteEmployee(selectedEmployee.employee_id);
      setShowDeleteModal(false);
      setSelectedEmployee(null);
      addToast('Employee deleted successfully');
      fetchEmployees();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredEmployees = employees.filter((emp) => {
    const q = searchQuery.toLowerCase();
    return (
      emp.employee_id.toLowerCase().includes(q) ||
      emp.full_name.toLowerCase().includes(q) ||
      emp.email.toLowerCase().includes(q) ||
      emp.department.toLowerCase().includes(q)
    );
  });

  return (
    <div>
      <ToastContainer toasts={toasts} />

      <div className="page-header">
        <div className="page-header-left">
          <h2>Employees</h2>
          <p>Manage your organization's employees</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => {
            setForm(initialForm);
            setFormErrors({});
            setShowAddModal(true);
          }}
        >
          + Add Employee
        </button>
      </div>

      {/* Search */}
      <div className="filter-bar">
        <div className="search-input">
          <span className="search-input-icon">🔍</span>
          <input
            type="text"
            className="form-control"
            placeholder="Search employees..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '40px' }}
          />
        </div>
        <span style={{ color: 'var(--gray-500)', fontSize: '0.85rem' }}>
          {filteredEmployees.length} employee{filteredEmployees.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Content */}
      {loading ? (
        <LoadingSpinner message="Loading employees..." />
      ) : error ? (
        <div className="error-alert">⚠ {error}</div>
      ) : employees.length === 0 ? (
        <div className="card">
          <EmptyState
            icon="👤"
            title="No employees found"
            message="Click 'Add Employee' to add your first team member."
          />
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((emp) => (
                  <tr key={emp.employee_id}>
                    <td style={{ fontWeight: 600 }}>{emp.employee_id}</td>
                    <td>{emp.full_name}</td>
                    <td style={{ color: 'var(--gray-500)' }}>{emp.email}</td>
                    <td>
                      <span className="badge badge-dept">{emp.department}</span>
                    </td>
                    <td style={{ color: 'var(--gray-500)' }}>
                      {new Date(emp.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => {
                          setSelectedEmployee(emp);
                          setShowDeleteModal(true);
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Employee Modal */}
      <Modal
        isOpen={showAddModal}
        title="Add New Employee"
        onClose={() => setShowAddModal(false)}
      >
        <form onSubmit={handleAdd}>
          <div className="modal-body">
            {formErrors.submit && (
              <div className="error-alert">⚠ {formErrors.submit}</div>
            )}

            <div className="form-row">
              <div className="form-group">
                <label>Employee ID *</label>
                <input
                  id="input-employee-id"
                  type="text"
                  className={`form-control ${formErrors.employee_id ? 'error' : ''}`}
                  placeholder="e.g. EMP001"
                  value={form.employee_id}
                  onChange={(e) => setForm({ ...form, employee_id: e.target.value })}
                />
                {formErrors.employee_id && (
                  <div className="form-error">{formErrors.employee_id}</div>
                )}
              </div>
              <div className="form-group">
                <label>Department *</label>
                <input
                  id="input-department"
                  type="text"
                  className={`form-control ${formErrors.department ? 'error' : ''}`}
                  placeholder="e.g. Engineering"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                />
                {formErrors.department && (
                  <div className="form-error">{formErrors.department}</div>
                )}
              </div>
            </div>

            <div className="form-group">
              <label>Full Name *</label>
              <input
                id="input-full-name"
                type="text"
                className={`form-control ${formErrors.full_name ? 'error' : ''}`}
                placeholder="e.g. John Doe"
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              />
              {formErrors.full_name && (
                <div className="form-error">{formErrors.full_name}</div>
              )}
            </div>

            <div className="form-group">
              <label>Email Address *</label>
              <input
                id="input-email"
                type="email"
                className={`form-control ${formErrors.email ? 'error' : ''}`}
                placeholder="e.g. john@company.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              {formErrors.email && (
                <div className="form-error">{formErrors.email}</div>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowAddModal(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Adding...' : 'Add Employee'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        title="Delete Employee"
        onClose={() => setShowDeleteModal(false)}
      >
        <div className="modal-body">
          <p className="confirm-text">
            Are you sure you want to delete{' '}
            <strong>{selectedEmployee?.full_name}</strong> ({selectedEmployee?.employee_id})?
            <br />
            This will also remove all their attendance records.
          </p>
        </div>
        <div className="modal-footer">
          <button
            className="btn btn-secondary"
            onClick={() => setShowDeleteModal(false)}
          >
            Cancel
          </button>
          <button
            className="btn btn-danger"
            onClick={handleDelete}
            disabled={submitting}
          >
            {submitting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
