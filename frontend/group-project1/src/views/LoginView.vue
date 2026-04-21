<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import auth from '@/services/auth'

const router = useRouter()
const route = useRoute()

const mode = ref('login')
const loading = ref(false)
const error = ref('')
const success = ref('')

const loginForm = ref({
  email: '',
  password: ''
})

const registerForm = ref({
  email: '',
  password: '',
  role: 'hr'
})

const isLoginMode = computed(() => mode.value === 'login')

function switchMode(nextMode) {
  mode.value = nextMode
  error.value = ''
  success.value = ''
}

async function handleLogin() {
  error.value = ''
  success.value = ''
  loading.value = true

  try {
    await auth.login(loginForm.value)
    const redirect = route.query.redirect || '/management'
    router.push(redirect)
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Login failed'
  } finally {
    loading.value = false
  }
}

async function handleRegister() {
  error.value = ''
  success.value = ''
  loading.value = true

  try {
    await auth.register(registerForm.value)
    success.value = 'Account created successfully. You can sign in now.'
    loginForm.value.email = registerForm.value.email
    loginForm.value.password = ''
    registerForm.value.password = ''
    mode.value = 'login'
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Registration failed'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="auth-shell">
    <section class="auth-card">
      <p class="eyebrow">ModernTech Solutions</p>
      <h1>{{ isLoginMode ? 'Connect to the HR backend' : 'Create an HR account' }}</h1>
      <p class="support-copy">
        {{ isLoginMode
          ? 'Sign in with a backend user account to load live employee, payroll, attendance, and leave data.'
          : 'Register a backend user first, then sign in to access the HR dashboard.' }}
      </p>

      <div class="mode-switch">
        <button
          type="button"
          class="mode-button"
          :class="{ active: isLoginMode }"
          @click="switchMode('login')"
        >
          Sign In
        </button>
        <button
          type="button"
          class="mode-button"
          :class="{ active: !isLoginMode }"
          @click="switchMode('register')"
        >
          Register
        </button>
      </div>

      <div v-if="error" class="banner error-banner">{{ error }}</div>
      <div v-if="success" class="banner success-banner">{{ success }}</div>

      <form v-if="isLoginMode" class="auth-form" @submit.prevent="handleLogin">
        <label>
          Email
          <input v-model="loginForm.email" type="email" required placeholder="hr@moderntech.com" />
        </label>
        <label>
          Password
          <input v-model="loginForm.password" type="password" required placeholder="Enter your password" />
        </label>
        <button type="submit" class="primary-button" :disabled="loading">
          {{ loading ? 'Signing in...' : 'Sign In' }}
        </button>
      </form>

      <form v-else class="auth-form" @submit.prevent="handleRegister">
        <label>
          Email
          <input v-model="registerForm.email" type="email" required placeholder="manager@moderntech.com" />
        </label>
        <label>
          Password
          <input v-model="registerForm.password" type="password" minlength="8" required placeholder="At least 8 characters" />
        </label>
        <label>
          Role
          <select v-model="registerForm.role">
            <option value="hr">HR</option>
            <option value="manager">Manager</option>
            <option value="employee">Employee</option>
          </select>
        </label>
        <button type="submit" class="primary-button" :disabled="loading">
          {{ loading ? 'Creating account...' : 'Register' }}
        </button>
      </form>
    </section>
  </div>
</template>

<style scoped>
.auth-shell {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 2rem;
  background:
    radial-gradient(circle at top, rgba(14, 116, 144, 0.18), transparent 30%),
    linear-gradient(135deg, #06283d 0%, #0f4c5c 45%, #f4f1de 100%);
}

.auth-card {
  width: min(100%, 440px);
  padding: 2rem;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.94);
  box-shadow: 0 24px 60px rgba(6, 40, 61, 0.22);
}

.eyebrow {
  margin: 0 0 0.5rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  font-size: 0.75rem;
  color: #0f766e;
  font-weight: 700;
}

h1 {
  margin: 0;
  font-size: 2rem;
  color: #0f172a;
}

.support-copy {
  margin: 0.9rem 0 1.5rem;
  color: #475569;
  line-height: 1.5;
}

.mode-switch {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.mode-button,
.primary-button {
  border: none;
  border-radius: 14px;
  cursor: pointer;
  font: inherit;
}

.mode-button {
  padding: 0.8rem 1rem;
  background: #dbeafe;
  color: #1d4ed8;
  font-weight: 700;
}

.mode-button.active {
  background: #0f766e;
  color: white;
}

.auth-form {
  display: grid;
  gap: 1rem;
}

label {
  display: grid;
  gap: 0.45rem;
  color: #0f172a;
  font-weight: 600;
}

input,
select {
  padding: 0.85rem 0.95rem;
  border-radius: 14px;
  border: 1px solid #cbd5e1;
  font: inherit;
}

input:focus,
select:focus {
  outline: none;
  border-color: #0f766e;
  box-shadow: 0 0 0 4px rgba(15, 118, 110, 0.12);
}

.primary-button {
  margin-top: 0.25rem;
  padding: 0.95rem 1rem;
  background: #0f766e;
  color: white;
  font-weight: 700;
}

.primary-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.banner {
  margin-bottom: 1rem;
  padding: 0.85rem 1rem;
  border-radius: 14px;
}

.error-banner {
  background: #fee2e2;
  color: #991b1b;
}

.success-banner {
  background: #dcfce7;
  color: #166534;
}
</style>
