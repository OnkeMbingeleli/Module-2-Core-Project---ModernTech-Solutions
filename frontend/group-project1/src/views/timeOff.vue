<script setup>
import { computed, onMounted, ref } from 'vue'
import attendanceService from '@/services/attendanceService'
import leaveService from '@/services/leaveService'
import employeeService from '@/services/employeeService'

const attendanceData = ref([])
const leaveRequests = ref([])
const employees = ref([])
const activeTab = ref('attendance')
const loading = ref(false)
const message = ref('')
const error = ref('')

const leaveForm = ref({
  employeeId: '',
  type: 'Vacation',
  from: '',
  to: '',
  reason: ''
})

const attendanceForm = ref({
  employeeId: '',
  date: '',
  status: 'Present'
})

const employeeOptions = computed(() => employees.value)

const employeeNameById = computed(() => {
  return new Map(employees.value.map((employee) => [Number(employee.employeeId), employee.name]))
})

const attendanceRows = computed(() => {
  return attendanceData.value.map((record) => ({
    ...record,
    name: employeeNameById.value.get(Number(record.employeeId)) || `Employee #${record.employeeId}`
  }))
})

const leaveRows = computed(() => {
  return leaveRequests.value.map((record) => ({
    ...record,
    id: Number(record.employeeId),
    name: record.name || employeeNameById.value.get(Number(record.employeeId)) || `Employee #${record.employeeId}`
  }))
})

function resetMessages() {
  message.value = ''
  error.value = ''
}

async function loadEmployees() {
  employees.value = await employeeService.getEmployees()

  if (!leaveForm.value.employeeId && employees.value.length > 0) {
    leaveForm.value.employeeId = String(employees.value[0].employeeId)
  }

  if (!attendanceForm.value.employeeId && employees.value.length > 0) {
    attendanceForm.value.employeeId = String(employees.value[0].employeeId)
  }
}

async function loadAttendance() {
  attendanceData.value = await attendanceService.getAttendance()
}

async function loadLeaves() {
  leaveRequests.value = await leaveService.getLeaves()
}

async function loadData() {
  loading.value = true
  resetMessages()

  try {
    await loadEmployees()
    await Promise.all([loadAttendance(), loadLeaves()])
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load time-off data.'
  } finally {
    loading.value = false
  }
}

function getEmployeeName(employeeId) {
  return employeeNameById.value.get(Number(employeeId)) || ''
}

async function submitAttendance() {
  resetMessages()

  if (!attendanceForm.value.employeeId || !attendanceForm.value.date) {
    error.value = 'Please select an employee and attendance date.'
    return
  }

  try {
    await attendanceService.markAttendance({
      employeeId: attendanceForm.value.employeeId,
      date: attendanceForm.value.date,
      status: attendanceForm.value.status
    })

    attendanceForm.value.date = ''
    attendanceForm.value.status = 'Present'
    await loadAttendance()
    message.value = 'Attendance recorded successfully.'
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to record attendance.'
  }
}

async function submitLeave() {
  resetMessages()

  if (!leaveForm.value.employeeId || !leaveForm.value.from || !leaveForm.value.reason.trim()) {
    error.value = 'Please complete the employee, start date, and reason fields.'
    return
  }

  try {
    await leaveService.createLeave({
      ...leaveForm.value,
      employeeId: leaveForm.value.employeeId,
      name: getEmployeeName(leaveForm.value.employeeId)
    })

    leaveForm.value = {
      employeeId: leaveForm.value.employeeId,
      type: 'Vacation',
      from: '',
      to: '',
      reason: ''
    }

    await loadLeaves()
    message.value = 'Leave submitted successfully.'
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to submit leave request.'
  }
}

async function updateLeaveStatus(employeeId, status) {
  resetMessages()

  try {
    await leaveService.updateLeave(employeeId, { status })
    await loadLeaves()
    message.value = `Leave request ${status.toLowerCase()}.`
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to update leave request.'
  }
}

function statusClass(status) {
  if (status === 'Approved') return 'approved'
  if (status === 'Denied' || status === 'Rejected') return 'rejected'
  return 'pending'
}

onMounted(loadData)
</script>

<template>
  <div class="container">
    <div class="dual-grid">
      <section class="card">
        <h2>Record Attendance</h2>
        <p class="card-copy">Submit attendance directly to the backend attendance API.</p>
        <label>Employee</label>
        <select v-model="attendanceForm.employeeId">
          <option v-for="employee in employeeOptions" :key="employee.employeeId" :value="String(employee.employeeId)">
            {{ employee.name }}
          </option>
        </select>
        <label>Date</label>
        <input v-model="attendanceForm.date" type="date" />
        <label>Status</label>
        <select v-model="attendanceForm.status">
          <option>Present</option>
          <option>Absent</option>
          <option>Late</option>
        </select>
        <button class="btn-primary" @click="submitAttendance">Submit Attendance</button>
      </section>

      <section class="card">
        <h2>Leave Request</h2>
        <p class="card-copy">Create leave requests that managers can approve from the same API-backed screen.</p>
        <label>Employee</label>
        <select v-model="leaveForm.employeeId">
          <option v-for="employee in employeeOptions" :key="employee.employeeId" :value="String(employee.employeeId)">
            {{ employee.name }}
          </option>
        </select>
        <label>Type of Leave</label>
        <select v-model="leaveForm.type">
          <option>Vacation</option>
          <option>Sick Leave</option>
          <option>Personal</option>
          <option>Unpaid</option>
        </select>
        <label>Date Start</label>
        <input v-model="leaveForm.from" type="date" />
        <label>Date End</label>
        <input v-model="leaveForm.to" type="date" />
        <label>Reason</label>
        <textarea v-model="leaveForm.reason"></textarea>
        <button class="btn-primary" @click="submitLeave">Submit Leave</button>
      </section>
    </div>

    <p v-if="message" class="feedback success-text">{{ message }}</p>
    <p v-if="error" class="feedback error-text">{{ error }}</p>
    <p v-if="loading" class="loading-text">Loading attendance and leave data...</p>

    <div class="tabs">
      <button
        class="tab-btn"
        :class="{ active: activeTab === 'attendance' }"
        @click="activeTab = 'attendance'"
      >
        Attendance Records
      </button>
      <button
        class="tab-btn"
        :class="{ active: activeTab === 'leave' }"
        @click="activeTab = 'leave'"
      >
        Leave Requests
      </button>
    </div>

    <section v-if="activeTab === 'attendance'" class="card">
      <h2>Attendance Records</h2>
      <table class="attendance-table">
        <thead>
          <tr>
            <th>Employee</th>
            <th>Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="record in attendanceRows" :key="record.id">
            <td>{{ record.name }}</td>
            <td>{{ record.date }}</td>
            <td>
              <span :class="['pill', statusClass(record.status)]">{{ record.status }}</span>
            </td>
          </tr>
          <tr v-if="attendanceRows.length === 0">
            <td colspan="3" class="empty-state">No attendance records found.</td>
          </tr>
        </tbody>
      </table>
    </section>

    <section v-else class="card">
      <h2>Leave Requests</h2>
      <table class="attendance-table">
        <thead>
          <tr>
            <th>Employee</th>
            <th>Date</th>
            <th>Reason</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="record in leaveRows" :key="`${record.employeeId}-${record.date}`">
            <td>{{ record.name }}</td>
            <td>{{ record.date }}</td>
            <td>{{ record.reason }}</td>
            <td>
              <span :class="['pill', statusClass(record.status)]">{{ record.status }}</span>
            </td>
            <td>
              <button class="btn btn-approve" @click="updateLeaveStatus(record.employeeId, 'Approved')">Approve</button>
              <button class="btn btn-deny" @click="updateLeaveStatus(record.employeeId, 'Denied')">Deny</button>
            </td>
          </tr>
          <tr v-if="leaveRows.length === 0">
            <td colspan="5" class="empty-state">No leave requests found.</td>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
</template>

<style scoped>
.container {
  max-width: 1100px;
  margin: 0 auto;
  padding: 20px;
}

.dual-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1.25rem;
  margin-bottom: 1rem;
}

.card {
  background: white;
  padding: 16px;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.12);
}

.card-copy {
  margin: 0.35rem 0 1rem;
  color: #475569;
}

label {
  display: block;
  margin-top: 0.8rem;
  font-weight: 600;
}

input,
select,
textarea {
  width: 100%;
  padding: 8px;
  margin-top: 6px;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
  box-sizing: border-box;
}

.btn-primary {
  background-color: #0f766e;
  color: white;
  border: none;
  padding: 10px 16px;
  border-radius: 999px;
  cursor: pointer;
  margin-top: 14px;
}

.feedback {
  margin: 0.75rem 0;
}

.success-text {
  color: #166534;
}

.error-text {
  color: #b91c1c;
}

.loading-text {
  color: #475569;
}

.tabs {
  display: flex;
  gap: 1rem;
  margin: 1rem 0 1.5rem;
}

.tab-btn {
  padding: 0.75rem 1.5rem;
  background: #f3f4f6;
  border: none;
  border-radius: 999px;
  cursor: pointer;
  font-weight: 600;
}

.tab-btn.active {
  background: #0f766e;
  color: white;
}

.attendance-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 15px;
}

th,
td {
  padding: 10px;
  border-bottom: 1px solid #ddd;
  text-align: left;
}

th {
  background: #f8fafc;
  font-weight: bold;
}

.pill {
  padding: 5px 10px;
  border-radius: 20px;
  font-size: 12px;
  display: inline-block;
}

.pending {
  background: #dbeafe;
  color: #1d4ed8;
}

.approved {
  background: #dcfce7;
  color: #027d2f;
}

.rejected {
  background: #fee2e2;
  color: #b91c1c;
}

.btn {
  padding: 6px 12px;
  border: none;
  border-radius: 999px;
  cursor: pointer;
  font-size: 0.875rem;
  font-weight: 600;
  margin-right: 5px;
}

.btn-approve {
  background: #10b981;
  color: white;
}

.btn-deny {
  background: #ef4444;
  color: white;
}

.empty-state {
  text-align: center;
  color: #94a3b8;
}
</style>
