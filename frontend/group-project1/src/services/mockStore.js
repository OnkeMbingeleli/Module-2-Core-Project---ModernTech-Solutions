import {
  defaultAttendance,
  defaultEmployees,
  defaultLeaveRequests,
  defaultReviews
} from '@/data/mockData'

const STORAGE_KEYS = {
  employees: 'moderntech-employees',
  attendance: 'moderntech-attendance',
  leaveRequests: 'moderntech-leave-requests',
  reviews: 'moderntech-reviews'
}

function clone(value) {
  return JSON.parse(JSON.stringify(value))
}

function seedValue(key) {
  if (key === STORAGE_KEYS.employees) return defaultEmployees
  if (key === STORAGE_KEYS.attendance) return defaultAttendance
  if (key === STORAGE_KEYS.leaveRequests) return defaultLeaveRequests
  if (key === STORAGE_KEYS.reviews) return defaultReviews
  return []
}

function ensureSeeded(key) {
  if (!localStorage.getItem(key)) {
    localStorage.setItem(key, JSON.stringify(seedValue(key)))
  }
}

function readCollection(key) {
  ensureSeeded(key)
  return clone(JSON.parse(localStorage.getItem(key) || '[]'))
}

function writeCollection(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
  return clone(value)
}

function nextId(items, field) {
  return items.reduce((max, item) => Math.max(max, Number(item[field]) || 0), 0) + 1
}

function findEmployeeByName(name, employees = readCollection(STORAGE_KEYS.employees)) {
  return employees.find(employee => employee.name.toLowerCase() === String(name).trim().toLowerCase())
}

function buildPayroll() {
  const employees = readCollection(STORAGE_KEYS.employees)
  const attendance = readCollection(STORAGE_KEYS.attendance)
  const leaveRequests = readCollection(STORAGE_KEYS.leaveRequests)

  return employees.map(employee => {
    const approvedLeaveDays = leaveRequests
      .filter(entry => entry.employeeId === employee.employeeId && entry.status === 'Approved')
      .reduce((total, entry) => {
        const start = new Date(entry.from)
        const end = new Date(entry.to)
        const dayCount = Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1
        return total + Math.max(dayCount, 0)
      }, 0)

    const hoursWorked = attendance
      .filter(entry => entry.employeeId === employee.employeeId)
      .reduce((total, entry) => {
        if (entry.status === 'Absent') return total
        if (entry.status === 'Late') return total + 6
        return total + 8
      }, 0)

    const effectiveHours = hoursWorked || 160
    const hourlyRate = Number(employee.salary) / 160
    const leaveDeductions = Number((approvedLeaveDays * hourlyRate * 8).toFixed(2))
    const finalSalary = Number(Math.max(employee.salary - leaveDeductions, 0).toFixed(2))

    return {
      employeeId: employee.employeeId,
      hoursWorked: effectiveHours,
      leaveDeductions,
      finalSalary
    }
  })
}

export function getEmployees() {
  return readCollection(STORAGE_KEYS.employees)
}

export function createEmployee(data) {
  const employees = readCollection(STORAGE_KEYS.employees)
  const employee = {
    employeeId: nextId(employees, 'employeeId'),
    name: data.name.trim(),
    position: data.position.trim(),
    department: data.department.trim(),
    salary: Number(data.salary),
    employmentHistory: data.employmentHistory?.trim() || 'Recently onboarded.',
    contact: data.contact.trim()
  }

  writeCollection(STORAGE_KEYS.employees, [...employees, employee])
  return employee
}

export function updateEmployee(id, data) {
  const employees = readCollection(STORAGE_KEYS.employees)
  const index = employees.findIndex(employee => Number(employee.employeeId) === Number(id))

  if (index === -1) {
    throw new Error('Employee not found')
  }

  const updated = {
    ...employees[index],
    ...data,
    salary: Number(data.salary ?? employees[index].salary)
  }

  employees[index] = updated
  writeCollection(STORAGE_KEYS.employees, employees)
  return updated
}

export function deleteEmployee(id) {
  const employeeId = Number(id)
  const employees = readCollection(STORAGE_KEYS.employees).filter(employee => Number(employee.employeeId) !== employeeId)
  const attendance = readCollection(STORAGE_KEYS.attendance).filter(entry => Number(entry.employeeId) !== employeeId)
  const leaveRequests = readCollection(STORAGE_KEYS.leaveRequests).filter(entry => Number(entry.employeeId) !== employeeId)
  const reviews = readCollection(STORAGE_KEYS.reviews).filter(entry => Number(entry.employeeId) !== employeeId)

  writeCollection(STORAGE_KEYS.employees, employees)
  writeCollection(STORAGE_KEYS.attendance, attendance)
  writeCollection(STORAGE_KEYS.leaveRequests, leaveRequests)
  writeCollection(STORAGE_KEYS.reviews, reviews)

  return { message: 'Employee deleted successfully' }
}

export function getAttendance() {
  return readCollection(STORAGE_KEYS.attendance)
}

export function markAttendance(data) {
  const attendance = readCollection(STORAGE_KEYS.attendance)
  const employees = readCollection(STORAGE_KEYS.employees)
  const employee = findEmployeeByName(data.employeeName, employees)

  if (!employee) {
    throw new Error('Employee not found')
  }

  const record = {
    id: nextId(attendance, 'id'),
    employeeId: employee.employeeId,
    employeeName: employee.name,
    name: employee.name,
    status: data.status,
    date: data.date || new Date().toISOString().slice(0, 10)
  }

  writeCollection(STORAGE_KEYS.attendance, [...attendance, record])
  return record
}

export function getLeaves() {
  return readCollection(STORAGE_KEYS.leaveRequests)
}

export function createLeave(data) {
  const leaveRequests = readCollection(STORAGE_KEYS.leaveRequests)
  const employee = findEmployeeByName(data.name)

  if (!employee) {
    throw new Error('Employee not found')
  }

  const leave = {
    id: nextId(leaveRequests, 'id'),
    employeeId: employee.employeeId,
    name: employee.name,
    type: data.type,
    from: data.from,
    to: data.to,
    date: `${data.from} to ${data.to}`,
    reason: data.reason,
    status: 'Pending'
  }

  writeCollection(STORAGE_KEYS.leaveRequests, [...leaveRequests, leave])
  return leave
}

export function updateLeave(id, data) {
  const leaveRequests = readCollection(STORAGE_KEYS.leaveRequests)
  const index = leaveRequests.findIndex(entry => Number(entry.id) === Number(id))

  if (index === -1) {
    throw new Error('Leave request not found')
  }

  leaveRequests[index] = {
    ...leaveRequests[index],
    ...data
  }

  writeCollection(STORAGE_KEYS.leaveRequests, leaveRequests)

  if (data.status === 'Approved') {
    const attendance = readCollection(STORAGE_KEYS.attendance)
    const leave = leaveRequests[index]
    const exists = attendance.some(entry =>
      entry.employeeId === leave.employeeId &&
      entry.date === leave.from &&
      entry.status === 'Leave Approved'
    )

    if (!exists) {
      attendance.push({
        id: nextId(attendance, 'id'),
        employeeId: leave.employeeId,
        employeeName: leave.name,
        name: leave.name,
        status: 'Leave Approved',
        date: leave.from
      })
      writeCollection(STORAGE_KEYS.attendance, attendance)
    }
  }

  return leaveRequests[index]
}

export function getReviews() {
  return readCollection(STORAGE_KEYS.reviews)
}

export function createReview(data) {
  const reviews = readCollection(STORAGE_KEYS.reviews)
  const employee = findEmployeeByName(data.employeeName)

  if (!employee) {
    throw new Error('Employee not found')
  }

  const review = {
    id: nextId(reviews, 'id'),
    employeeId: employee.employeeId,
    employeeName: employee.name,
    reviewText: data.reviewText.trim(),
    createdAt: new Date().toISOString()
  }

  writeCollection(STORAGE_KEYS.reviews, [review, ...reviews])
  return review
}

export function getPayroll() {
  return buildPayroll()
}

export function calculatePayroll(data) {
  const employees = readCollection(STORAGE_KEYS.employees)
  const employee = employees.find(entry => Number(entry.employeeId) === Number(data.employeeId))

  if (!employee) {
    throw new Error('Employee not found')
  }

  const hoursWorked = Number(data.hoursWorked)
  const leaveDeductions = Number(data.leaveDeductions || 0)
  const hourlyRate = Number(employee.salary) / 160
  const finalSalary = Number(Math.max((hourlyRate * hoursWorked) - leaveDeductions, 0).toFixed(2))

  return {
    employeeId: employee.employeeId,
    hoursWorked,
    leaveDeductions,
    finalSalary
  }
}

export function savePayroll(data) {
  return {
    ...data,
    savedAt: new Date().toISOString()
  }
}
