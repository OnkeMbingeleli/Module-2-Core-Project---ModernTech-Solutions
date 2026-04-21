import api from './api'

function normalizeLeave(leave) {
  return {
    id: Number(leave.employee_id),
    employeeId: Number(leave.employee_id),
    name: leave.name,
    date: leave.date,
    reason: leave.reason,
    status: leave.status
  }
}

function buildReason(data) {
  const endDateText = data.to ? ` End date: ${data.to}.` : ''
  const typeText = data.type ? `${data.type} leave.` : 'Leave request.'
  const detailText = data.reason?.trim() ? ` ${data.reason.trim()}` : ''
  return `${typeText}${endDateText}${detailText}`.trim()
}

export default {
  async getLeaves() {
    const rows = await api.get('/leave')
    return rows.map(normalizeLeave)
  },

  async createLeave(data) {
    return api.post('/leave', {
      employee_id: Number(data.employeeId),
      name: data.name,
      date: data.from,
      reason: buildReason(data),
      status: 'Pending'
    })
  },

  async updateLeave(id, data) {
    return api.patch(`/leave/${id}`, data)
  }
}
