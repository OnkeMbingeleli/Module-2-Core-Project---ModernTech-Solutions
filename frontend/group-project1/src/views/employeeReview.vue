<script setup>
import { computed, onMounted, ref } from 'vue'
import reviewService from '@/services/reviewService'
import employeeService from '@/services/employeeService'

const form = ref({
  employeeId: '',
  reviewText: ''
})

const reviews = ref([])
const employees = ref([])
const loading = ref(false)
const error = ref('')
const success = ref('')

const employeeOptions = computed(() => employees.value)

const isFormValid = computed(() => {
  return String(form.value.employeeId).trim() !== '' && form.value.reviewText.trim() !== ''
})

async function loadData() {
  loading.value = true
  error.value = ''

  try {
    const [reviewRows, employeeRows] = await Promise.all([
      reviewService.getReviews(),
      employeeService.getEmployees()
    ])

    reviews.value = reviewRows
    employees.value = employeeRows

    if (!form.value.employeeId && employees.value.length > 0) {
      form.value.employeeId = String(employees.value[0].employeeId)
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load review data.'
  } finally {
    loading.value = false
  }
}

onMounted(loadData)

function getEmployeeName(employeeId) {
  return employees.value.find((employee) => Number(employee.employeeId) === Number(employeeId))?.name || ''
}

async function addReview() {
  if (!isFormValid.value) {
    error.value = 'Please select an employee and write a review.'
    return
  }

  try {
    error.value = ''
    success.value = ''

    await reviewService.createReview({
      employeeId: form.value.employeeId,
      employeeName: getEmployeeName(form.value.employeeId),
      reviewText: form.value.reviewText
    })

    reviews.value = await reviewService.getReviews()
    form.value.reviewText = ''
    success.value = 'Review submitted successfully.'
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to submit review.'
  }
}
</script>

<template>
  <div class="review-page">
    <section class="form-box">
      <h1 class="heading">Employee Review</h1>
      <p class="subcopy">Submit employee performance notes directly to the backend reviews API.</p>

      <div class="mb-3">
        <label for="employeeName" class="form-label">Select Employee</label>
        <select v-model="form.employeeId" id="employeeName" class="form-select">
          <option v-for="employee in employeeOptions" :key="employee.employeeId" :value="String(employee.employeeId)">
            {{ employee.name }}
          </option>
        </select>
      </div>

      <div class="mb-3">
        <label for="reviewTextarea" class="form-label">Review</label>
        <textarea v-model="form.reviewText" id="reviewTextarea" class="form-control" rows="3"></textarea>
      </div>

      <button @click="addReview" class="btn btn-primary" :disabled="loading">Submit Review</button>
      <p v-if="success" class="success-text">{{ success }}</p>
      <p v-if="error" class="error-text">{{ error }}</p>
    </section>

    <section class="review-table">
      <h2>Saved Reviews</h2>
      <p v-if="loading" class="loading-text">Loading reviews...</p>
      <table class="table">
        <thead>
          <tr>
            <th>Employee Name</th>
            <th>Review</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="review in reviews" :key="review.employeeId">
            <td>{{ review.employeeName }}</td>
            <td>{{ review.reviewText }}</td>
          </tr>
          <tr v-if="reviews.length === 0">
            <td colspan="2" class="empty-row">No reviews found.</td>
          </tr>
        </tbody>
      </table>
    </section>
  </div>
</template>

<style scoped>
.review-page {
  display: grid;
  gap: 2rem;
  padding: 2rem;
}

.heading {
  font-size: 1.875rem;
  font-weight: bold;
  margin-bottom: 0.5rem;
  color: #0f172a;
}

.subcopy {
  color: #475569;
  margin-bottom: 1rem;
}

.form-box,
.review-table {
  background: white;
  padding: 2rem;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.mb-3 {
  margin-bottom: 1.5rem;
}

.form-label {
  font-weight: bold;
  color: #000000;
  display: block;
  margin-bottom: 0.5rem;
}

.form-select,
.form-control {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 10px;
  font-size: 1rem;
  box-sizing: border-box;
}

.btn {
  width: 100%;
  padding: 0.85rem;
  background-color: #0f766e;
  color: white;
  border: none;
  border-radius: 999px;
  font-weight: bold;
  cursor: pointer;
}

.btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.table {
  width: 100%;
  border-collapse: collapse;
  background: white;
}

.table thead {
  background-color: #f3f4f6;
}

.table th,
.table td {
  padding: 1rem;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
}

.error-text {
  color: #b91c1c;
  margin-top: 1rem;
}

.success-text {
  color: #166534;
  margin-top: 1rem;
}

.loading-text,
.empty-row {
  color: #64748b;
}
</style>
