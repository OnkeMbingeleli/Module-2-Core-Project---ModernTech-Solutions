import api from './api'

function normalizeAttendance(record) {
  return {
    id: Number(record.id),
    employeeId: Number(record.employee_id),
    date: record.attendance_date,
    status: record.status
  }
}

export default {
  async getAttendance() {
    const rows = await api.get('/attendance')
    return rows.map(normalizeAttendance)
  },

  async markAttendance(data) {
    return api.post('/attendance', {
      employee_id: Number(data.employeeId),
      attendance_date: data.date,
      status: data.status
    })
  }
}
