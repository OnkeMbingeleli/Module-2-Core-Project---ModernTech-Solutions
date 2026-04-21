export const defaultEmployees = [
  {
    employeeId: 101,
    name: 'Sibongile Nkosi',
    position: 'HR Generalist',
    department: 'Human Resources',
    salary: 32000,
    employmentHistory: 'Joined in 2022 and supports onboarding, employee records, and policy administration.',
    contact: 'sibongile.nkosi@moderntech.local'
  },
  {
    employeeId: 102,
    name: 'Lungile Moyo',
    position: 'Software Engineer',
    department: 'Engineering',
    salary: 42000,
    employmentHistory: 'Joined in 2021 and helps deliver healthcare platform features for enterprise clients.',
    contact: 'lungile.moyo@moderntech.local'
  },
  {
    employeeId: 103,
    name: 'Thabo Molefe',
    position: 'Payroll Specialist',
    department: 'Finance',
    salary: 36000,
    employmentHistory: 'Joined in 2020 and manages payroll processing, payslip reviews, and salary reporting.',
    contact: 'thabo.molefe@moderntech.local'
  },
  {
    employeeId: 104,
    name: 'Zanele Khumalo',
    position: 'Regional HR Manager',
    department: 'Human Resources',
    salary: 48000,
    employmentHistory: 'Joined in 2019 and oversees multi-team HR operations and performance cycles.',
    contact: 'zanele.khumalo@moderntech.local'
  }
]

export const defaultAttendance = [
  {
    id: 1,
    employeeId: 101,
    employeeName: 'Sibongile Nkosi',
    name: 'Sibongile Nkosi',
    status: 'Present',
    date: '2026-04-18'
  },
  {
    id: 2,
    employeeId: 102,
    employeeName: 'Lungile Moyo',
    name: 'Lungile Moyo',
    status: 'Remote',
    date: '2026-04-18'
  },
  {
    id: 3,
    employeeId: 103,
    employeeName: 'Thabo Molefe',
    name: 'Thabo Molefe',
    status: 'Present',
    date: '2026-04-18'
  }
]

export const defaultLeaveRequests = [
  {
    id: 1,
    employeeId: 101,
    name: 'Sibongile Nkosi',
    type: 'Vacation',
    from: '2026-05-05',
    to: '2026-05-07',
    date: '2026-05-05 to 2026-05-07',
    reason: 'Family travel',
    status: 'Pending'
  }
]

export const defaultReviews = [
  {
    id: 1,
    employeeId: 102,
    employeeName: 'Lungile Moyo',
    reviewText: 'Consistently delivers sprint work on time and communicates blockers early.',
    createdAt: '2026-04-12T08:30:00.000Z'
  },
  {
    id: 2,
    employeeId: 104,
    employeeName: 'Zanele Khumalo',
    reviewText: 'Provides strong leadership across remote and in-office HR operations.',
    createdAt: '2026-04-15T10:15:00.000Z'
  }
]
