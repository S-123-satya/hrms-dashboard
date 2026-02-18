const BASE_URL = 'http://localhost:8000/api';

/**
 * Generic fetch wrapper with error handling.
 */
async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const config = {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  };

  const response = await fetch(url, config);

  if (!response.ok) {
    let errorMessage = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      errorMessage = body.detail || errorMessage;
    } catch {
      // unable to parse JSON error body
    }
    throw new Error(errorMessage);
  }

  return response.json();
}

/* ── Employee endpoints ─────────────────────────────────────── */

export function getEmployees() {
  return request('/employees');
}

export function getEmployee(employeeId) {
  return request(`/employees/${encodeURIComponent(employeeId)}`);
}

export function addEmployee(data) {
  return request('/employees', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function deleteEmployee(employeeId) {
  return request(`/employees/${encodeURIComponent(employeeId)}`, {
    method: 'DELETE',
  });
}

/* ── Attendance endpoints ───────────────────────────────────── */

export function getAttendance(employeeId, dateFrom, dateTo) {
  const params = new URLSearchParams();
  if (dateFrom) params.append('date_from', dateFrom);
  if (dateTo)   params.append('date_to', dateTo);
  const qs = params.toString() ? `?${params.toString()}` : '';
  return request(`/attendance/${encodeURIComponent(employeeId)}${qs}`);
}

export function markAttendance(data) {
  return request('/attendance', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function getAttendanceSummary() {
  return request('/attendance/summary');
}

export function getTodayCounts() {
  return request('/attendance/today-counts');
}
