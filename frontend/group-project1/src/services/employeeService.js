import api from './api'

function normalizeEmployee(employee) {
  return {
    employeeId: Number(employee.employee_id),
    name: employee.name,
    position: employee.position,
    department: employee.department,
    salary: Number(employee.salary || 0),
    employmentHistory: employee.employment_history || '',
    contact: employee.contact || ''
  }
}

export default {
  async getEmployees() {
    const rows = await api.get('/employees')
    return rows.map(normalizeEmployee)
  },

  async createEmployee(data) {
    const payload = await api.post('/employees', {
      name: data.name?.trim(),
      position: data.position?.trim(),
      department: data.department?.trim(),
      salary: Number(data.salary),
      employment_history: data.employmentHistory?.trim(),
      contact: data.contact?.trim()
    })

    return payload
  }
}
