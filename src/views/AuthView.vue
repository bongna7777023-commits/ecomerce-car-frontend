<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { fetchJson, jsonBody } from '@/lib/api'
import { useAuthStore } from '@/store/auth'

const router = useRouter()
const auth = useAuthStore()
const mode = ref<'login' | 'register'>('login')
const name = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const message = ref('')
async function submit() {
  message.value = ''

  try {
    const path = mode.value === 'login' ? '/login' : '/register'
    const body = mode.value === 'login'
      ? { email: email.value, password: password.value }
      : { name: name.value, email: email.value, password: password.value, password_confirmation: confirmPassword.value }

    const response = await fetchJson<{ token: string; message: string; user: { id: number; name: string; email: string } }>(path, {
      method: 'POST',
      body: jsonBody(body),
    })

    auth.setAuth(response.token, response.user)
    message.value = response.message
    await router.push('/')
  } catch (e) {
    const err = e instanceof Error ? e.message : 'Authentication failed.'
    if (err.includes('Admin accounts must sign in from the admin panel.')) {
      window.location.assign(`http://127.0.0.1:8000/admin/login?email=${encodeURIComponent(email.value)}`)
      return
    }
    message.value = err
  }
}

async function googleLogin() {
  try {
    const response = await fetchJson<{ url: string }>('/auth/google/redirect')
    window.location.href = response.url
  } catch (e) {
    message.value = 'Failed to initiate Google sign-in.'
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-card">
      <div class="auth-header">
        <span class="auth-logo">SC</span>
        <h1>{{ mode === 'login' ? 'Welcome back' : 'Create account' }}</h1>
        <p>{{ mode === 'login' ? 'Sign in to your account to continue.' : 'Register to start building your collection.' }}</p>
      </div>

      <div class="auth-tabs">
        <button :class="['tab', { active: mode === 'login' }]" @click="mode = 'login'">Login</button>
        <button :class="['tab', { active: mode === 'register' }]" @click="mode = 'register'">Register</button>
      </div>

      <form class="auth-form" @submit.prevent="submit">
        <div v-if="mode === 'register'" class="field">
          <label for="name">Full name</label>
          <input id="name" v-model="name" type="text" placeholder="Your name" required />
        </div>

        <div class="field">
          <label for="email">Email</label>
          <input id="email" v-model="email" type="email" placeholder="you@example.com" required />
        </div>

        <div class="field field-icon">
          <label for="password">Password</label>
          <div class="input-icon-wrapper">
            <input id="password" v-model="password" :type="showPassword ? 'text' : 'password'" placeholder="Enter password" required minlength="8" />
            <button type="button" class="input-icon-button" @click="showPassword = !showPassword" :aria-label="showPassword ? 'Hide password' : 'Show password'">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="18" height="18">
                <path v-if="showPassword" d="M1 12S5 4 12 4s11 8 11 8-4 8-11 8S1 12 1 12zm11 4a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
                <path v-if="!showPassword" d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.59 21.59 0 0 1 5.25-6.64" />
                <path v-if="!showPassword" d="M22.54 11.88A21.94 21.94 0 0 0 18.75 7.36" />
                <path v-if="!showPassword" d="M1 1l22 22" />
              </svg>
            </button>
          </div>
        </div>

        <div v-if="mode === 'register'" class="field field-icon">
          <label for="confirm">Confirm password</label>
          <div class="input-icon-wrapper">
            <input id="confirm" v-model="confirmPassword" :type="showConfirmPassword ? 'text' : 'password'" placeholder="Confirm password" required minlength="8" />
            <button type="button" class="input-icon-button" @click="showConfirmPassword = !showConfirmPassword" :aria-label="showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="18" height="18">
                <path v-if="showConfirmPassword" d="M1 12S5 4 12 4s11 8 11 8-4 8-11 8S1 12 1 12zm11 4a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
                <path v-if="!showConfirmPassword" d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.59 21.59 0 0 1 5.25-6.64" />
                <path v-if="!showConfirmPassword" d="M22.54 11.88A21.94 21.94 0 0 0 18.75 7.36" />
                <path v-if="!showConfirmPassword" d="M1 1l22 22" />
              </svg>
            </button>
          </div>
        </div>

        <button class="btn btn-primary btn-block btn-lg" type="submit">
          {{ mode === 'login' ? 'Sign in' : 'Create account' }}
        </button>

        <p v-if="message" :class="['auth-message', { error: message.includes('failed') || message.includes('Error') }]">{{ message }}</p>
      </form>

      <div class="social-divider">
        <span>or</span>
      </div>

      <button class="btn-google" @click="googleLogin">
        <svg viewBox="0 0 24 24" width="20" height="20"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
        Sign in with Google
      </button>

      <div class="auth-footer">
        <p v-if="mode === 'login'">
          No account?
          <button class="link-btn" @click="mode = 'register'">Register</button>
        </p>
        <p v-else>
          Have an account?
          <button class="link-btn" @click="mode = 'login'">Sign in</button>
        </p>
      </div>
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
}

.auth-header {
  text-align: center;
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

.auth-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  padding: 4px;
  margin-bottom: 24px;
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  border: 1px solid var(--border);
}

.tab {
  padding: 10px;
  border-radius: var(--radius-sm);
  border: none;
  background: transparent;
  color: var(--text-muted);
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tab.active {
  background: var(--accent);
  color: #fff;
  box-shadow: var(--shadow-glow);
}

.auth-form {
  display: grid;
  gap: 16px;
}

.auth-message {
  padding: 12px 16px;
  border-radius: var(--radius-sm);
  font-size: 0.85rem;
  text-align: center;
  background: var(--success-soft);
  color: var(--success);
  border: 1px solid rgba(34, 197, 94, 0.2);
  font-weight: 600;
}

.auth-message.error {
  background: var(--accent-soft);
  color: var(--accent);
  border-color: rgba(220, 38, 38, 0.2);
}

.social-divider {
  display: flex;
  align-items: center;
  gap: 16px;
  margin: 20px 0;
  color: var(--text-muted);
  font-size: 0.85rem;
  font-weight: 600;
}
.social-divider::before,
.social-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--border);
}
.btn-google {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  padding: 12px 16px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  background: var(--bg-card);
  color: var(--text-primary);
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s;
}
.btn-google:hover {
  background: var(--bg-surface);
  border-color: var(--text-muted);
}

.auth-footer {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid var(--border);
  text-align: center;
}

.auth-footer p {
  color: var(--text-muted);
  font-size: 0.875rem;
  margin: 0 0 4px;
}

.link-btn {
  border: none;
  background: none;
  color: var(--accent);
  font-weight: 700;
  font-size: 0.875rem;
  cursor: pointer;
  transition: color 0.2s;
}

.link-btn:hover {
  color: #ef4444;
  text-decoration: underline;
}

.admin-link {
  margin-top: 12px;
}

.admin-link a,
.admin-panel-link {
  color: var(--text-muted);
  font-weight: 500;
  font-size: 0.9rem;
  display: inline-block;
  padding: 6px 10px;
  border-radius: var(--radius-sm);
  background: var(--bg-surface);
  border: 1px solid var(--border);
  transition: color 0.2s, background 0.2s, border-color 0.2s;
}

.admin-link a:hover,
.admin-panel-link:hover {
  color: var(--accent);
  background: var(--bg-body);
  border-color: var(--accent);
}
</style>
