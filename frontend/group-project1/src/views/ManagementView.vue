<script setup>
import { onMounted, ref } from 'vue'
import employeeService from '@/services/employeeService'

const employees = ref([])
const loading = ref(false)
const error = ref('')
const success = ref('')
const form = ref({
  name: '',
  position: '',
  department: '',
  salary: '',
  employmentHistory: '',
  contact: ''
})

async function loadEmployees() {
  loading.value = true
  error.value = ''

  try {
    employees.value = await employeeService.getEmployees()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load employees.'
  } finally {
    loading.value = false
  }
}

onMounted(loadEmployees)

async function addEmployee() {
  error.value = ''
  success.value = ''

  if (
    !form.value.name.trim() ||
    !form.value.position.trim() ||
    !form.value.department.trim() ||
    !String(form.value.salary).trim() ||
    !form.value.employmentHistory.trim() ||
    !form.value.contact.trim()
  ) {
    error.value = 'Please complete all required employee fields.'
    return
  }

  try {
    await employeeService.createEmployee(form.value)
    success.value = 'Employee added successfully.'
    form.value = {
      name: '',
      position: '',
      department: '',
      salary: '',
      employmentHistory: '',
      contact: ''
    }
    await loadEmployees()
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to create employee.'
  }
}
</script>

<template>
  <div class="page-wrap">
    <section class="entry-panel">
      <h1 class="heading">Employee Management</h1>
      <p class="intro">
        Add employees and review the live records coming from the backend HR API.
      </p>

      <div v-if="success" class="message success-message">{{ success }}</div>
      <div v-if="error" class="message error-message">{{ error }}</div>

      <div class="form-grid">
        <input v-model="form.name" type="text" placeholder="Employee name" />
        <input v-model="form.position" type="text" placeholder="Position" />
        <input v-model="form.department" type="text" placeholder="Department" />
        <input v-model="form.salary" type="number" min="0" placeholder="Monthly salary" />
        <input v-model="form.contact" type="email" placeholder="Email address" />
        <textarea v-model="form.employmentHistory" rows="3" placeholder="Employment history"></textarea>
      </div>

      <button class="action-button" @click="addEmployee">Add Employee</button>
    </section>

    <div v-if="loading" class="loading-state">Loading employees...</div>

    <section class="employee-catalogue">
      <div
        v-for="employee in employees"
        :key="employee.employeeId"
        class="employee-card"
      >
        <div class="card-head">
          <div>
            <p class="employee-id">Employee #{{ employee.employeeId }}</p>
            <h3>{{ employee.name }}</h3>
          </div>
          <span class="status-chip">Live API</span>
        </div>

        <p><strong>Position:</strong> {{ employee.position }}</p>
        <p><strong>Department:</strong> {{ employee.department }}</p>
        <p><strong>Salary:</strong> R{{ employee.salary.toLocaleString() }}</p>
        <p><strong>Employment History:</strong> {{ employee.employmentHistory }}</p>
        <p><strong>Contact:</strong> {{ employee.contact }}</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page-wrap {
  display: grid;
  gap: 1.5rem;
  padding: 1.5rem;
}

.heading {
  font-size: 1.875rem;
  font-weight: bold;
  margin-bottom: 0.75rem;
  color: #0f172a;
}

.intro {
  color: #475569;
  margin-bottom: 1rem;
}

.entry-panel {
  background: #ffffff;
  border-radius: 20px;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.08);
  padding: 1.5rem;
}

.form-grid {
  display: grid;
  gap: 0.85rem;
}

.form-grid input,
.form-grid textarea {
  width: 100%;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  padding: 0.8rem 0.9rem;
  font: inherit;
}

.action-button {
  margin-top: 1rem;
  border: none;
  border-radius: 999px;
  cursor: pointer;
  font-weight: 600;
  background: #0f766e;
  color: white;
  padding: 0.8rem 1.2rem;
}

.message {
  border-radius: 10px;
  padding: 0.8rem 1rem;
  margin-bottom: 1rem;
}

.success-message {
  background: #dcfce7;
  color: #166534;
}

.error-message {
  background: #fee2e2;
  color: #991b1b;
}

.loading-state {
  color: #475569;
}

.employee-catalogue {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
}

.employee-card {
  background-color: #eff6ff;
  border: 1px solid #bfdbfe;
  border-radius: 16px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  padding: 20px;
}

.card-head {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: flex-start;
  margin-bottom: 0.75rem;
}

.employee-id {
  margin: 0 0 0.25rem;
  color: #2563eb;
  font-size: 0.85rem;
  font-weight: 700;
}

h3 {
  margin: 0;
  color: #111827;
  font-weight: 800;
}

.status-chip {
  padding: 0.35rem 0.7rem;
  border-radius: 999px;
  background: #d1fae5;
  color: #065f46;
  font-size: 0.8rem;
  font-weight: 700;
}
</style>
