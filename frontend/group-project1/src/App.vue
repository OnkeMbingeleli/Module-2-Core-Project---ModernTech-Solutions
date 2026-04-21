<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter, RouterLink, RouterView } from 'vue-router'
import logo from './assets/Canva Design.png'
import auth from './services/auth'

const router = useRouter()
const route = useRoute()

const isLoggedIn = ref(auth.isAuthenticated())
const currentUser = computed(() => auth.getCurrentUser())

const snackbar = ref({
  message: '',
  type: '',
  visible: false
})

function showMessage(message, type = 'success', duration = 3000) {
  snackbar.value.message = message
  snackbar.value.type = type
  snackbar.value.visible = true

  setTimeout(() => {
    snackbar.value.visible = false
  }, duration)
}

function logout() {
  auth.logout()
  isLoggedIn.value = false
  router.push('/')
  showMessage('Logged out successfully', 'success')
}

watch(
  () => route.fullPath,
  () => {
    isLoggedIn.value = auth.isAuthenticated()
  },
  { immediate: true }
)
</script>

<template>
  <header class="app-header">
    <nav class="navbar">
      <div class="brand-group">
        <img alt="Logo" class="logo" :src="logo" />
        <div>
          <p class="brand-kicker">HR Platform</p>
          <a class="navbar-brand" href="#">ModernTech Solutions</a>
        </div>
      </div>

      <div class="nav-cluster">
        <template v-if="isLoggedIn">
          <RouterLink to="/management" class="nav-link" active-class="active">Employee Management</RouterLink>
          <RouterLink to="/payroll" class="nav-link" active-class="active">Payroll Processor</RouterLink>
          <RouterLink to="/timeOff" class="nav-link" active-class="active">Time Off & Attendance</RouterLink>
          <RouterLink to="/employee" class="nav-link" active-class="active">Employee Review</RouterLink>
          <span class="user-pill">
            {{ currentUser?.email || 'Signed in' }}
            <small>{{ currentUser?.role || 'user' }}</small>
          </span>
          <button @click="logout" class="btn-logout">Logout</button>
        </template>
        <template v-else>
          <RouterLink to="/" class="nav-link" active-class="active">Login</RouterLink>
        </template>
      </div>
    </nav>
  </header>

  <div v-if="snackbar.visible" :class="['snackbar', snackbar.type]">
    {{ snackbar.message }}
  </div>

  <RouterView @show-message="showMessage" />
</template>

<style scoped>
.app-header {
  width: 100%;
  padding: 12px;
}

.navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.75rem 1.25rem;
  border-radius: 18px;
  background: linear-gradient(120deg, #082f49, #0f766e);
  color: white;
}

.brand-group {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.logo {
  height: 72px;
  width: 72px;
  border-radius: 18px;
  object-fit: cover;
}

.brand-kicker {
  margin: 0 0 0.2rem;
  text-transform: uppercase;
  letter-spacing: 0.16em;
  font-size: 0.72rem;
  opacity: 0.75;
}

.navbar-brand {
  color: white;
  font-size: 1.15rem;
  font-weight: 800;
  text-decoration: none;
}

.nav-cluster {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.nav-link {
  color: rgba(255, 255, 255, 0.86);
  text-decoration: none;
  font-weight: 600;
}

.nav-link.active {
  color: #fde68a;
}

.user-pill {
  display: inline-flex;
  flex-direction: column;
  padding: 0.45rem 0.75rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
  font-size: 0.82rem;
}

.user-pill small {
  text-transform: uppercase;
  opacity: 0.8;
}

.btn-logout {
  padding: 0.55rem 0.9rem;
  background-color: #ef4444;
  border: none;
  border-radius: 999px;
  cursor: pointer;
  color: white;
  font-weight: 700;
}

.snackbar {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  padding: 1rem 1.5rem;
  border-radius: 6px;
  color: white;
  font-weight: 500;
  z-index: 1000;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
}

.snackbar.success {
  background-color: #10b981;
}

.snackbar.error {
  background-color: #ef4444;
}

@media (max-width: 900px) {
  .navbar {
    flex-direction: column;
    align-items: flex-start;
  }

  .nav-cluster {
    width: 100%;
    justify-content: flex-start;
  }
}
</style>
