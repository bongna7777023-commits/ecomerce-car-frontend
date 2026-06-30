<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { fetchJson } from '@/lib/api'
import { useAuthStore } from '@/store/auth'

const router = useRouter()
const auth = useAuthStore()
const error = ref('')

onMounted(async () => {
  const params = new URLSearchParams(window.location.search)
  const code = params.get('code')
  const errorParam = params.get('error')

  if (errorParam || !code) {
    error.value = 'Google sign-in was cancelled or failed.'
    return
  }

  try {
    const response = await fetchJson<{ token: string; message: string; user: { id: number; name: string; email: string } }>('/auth/google/callback', {
      method: 'POST',
      body: JSON.stringify({ code }),
    })
    auth.setAuth(response.token, response.user)
    await router.push('/')
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Google sign-in failed.'
  }
})
</script>

<template>
  <div class="auth-page">
    <div class="auth-card">
      <div class="auth-header">
        <span class="auth-logo">SC</span>
        <h1>Google Sign-In</h1>
        <p v-if="!error">Completing authentication...</p>
        <p v-else class="error-text">{{ error }}</p>
      </div>
      <div v-if="!error" class="loading-spinner" />
      <button v-if="error" class="btn btn-primary btn-block btn-lg" @click="router.push('/auth')">
        Back to login
      </button>
    </div>
  </div>
</template>

<style scoped>
.auth-page {
  min-height: calc(100vh - 200px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
}
.auth-card {
  width: 100%;
  max-width: 440px;
  padding: 40px;
  border-radius: var(--radius-xl);
  border: 1px solid var(--border);
  background: var(--bg-card);
  box-shadow: var(--shadow-lg);
  text-align: center;
}
.auth-header {
  margin-bottom: 28px;
}
.auth-logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
  border-radius: var(--radius-md);
  background: var(--accent-gradient);
  color: #fff;
  font-weight: 800;
  font-size: 1.25rem;
  margin-bottom: 20px;
  box-shadow: var(--shadow-glow);
}
.auth-header h1 {
  color: var(--text-primary);
  font-size: 1.75rem;
  font-weight: 700;
  margin: 0 0 8px;
}
.auth-header p {
  color: var(--text-muted);
  font-size: 0.9rem;
  margin: 0;
}
.error-text {
  color: var(--accent) !important;
  font-weight: 600;
}
.loading-spinner {
  width: 32px;
  height: 32px;
  margin: 0 auto;
  border: 3px solid var(--border);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
