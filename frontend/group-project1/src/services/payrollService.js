import api from './api'

function normalizePayroll(row) {
  return {
    id: Number(row.id),
    employeeId: Number(row.employee_id),
    hoursWorked: Number(row.hours_worked || 0),
    leaveDeductions: Number(row.leave_deductions || 0),
    finalSalary: Number(row.final_salary || 0)
  }
}

export default {
  async getPayroll() {
    const rows = await api.get('/payroll')
    return rows.map(normalizePayroll)
  }
}
