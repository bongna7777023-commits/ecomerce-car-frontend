<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { fetchJson, jsonBody } from '@/lib/api'
import { useAuthStore } from '@/store/auth'

const auth = useAuthStore()
const name = ref('')
const email = ref('')
const password = ref('')
const newPassword = ref('')
const showCurrentPassword = ref(false)
const showNewPassword = ref(false)
const profileMsg = ref('')
const passMsg = ref('')

onMounted(async () => {
  try {
    const res = await fetchJson<{ user: { name: string; email: string } }>('/me')
    name.value = res.user.name
    email.value = res.user.email
  } catch { /* ignore */ }
})

async function updateProfile() {
  try {
    await fetchJson('/profile', { method: 'PUT', body: jsonBody({ name: name.value, email: email.value }) })
    profileMsg.value = 'Profile updated!'
  } catch (e) {
    profileMsg.value = e instanceof Error ? e.message : 'Failed.'
  }
}

async function changePassword() {
  try {
    await fetchJson('/password', {
      method: 'PUT',
      body: jsonBody({
        current_password: password.value,
        new_password: newPassword.value,
        new_password_confirmation: newPassword.value,
      }),
    })
    passMsg.value = 'Password changed!'
    password.value = ''
    newPassword.value = ''
  } catch (e) {
    passMsg.value = e instanceof Error ? e.message : 'Failed.'
  }
}
</script>

<template>
  <section class="page-header">
    <h1>Profile</h1>
  </section>

  <div class="profile-layout">
    <div class="panel">
      <h3>Account</h3>
      <div class="field">
        <label>Name</label>
        <input v-model="name" />
      </div>
      <div class="field">
        <label>Email</label>
        <input v-model="email" type="email" />
      </div>
      <button class="btn btn-primary" @click="updateProfile">Save changes</button>
      <p v-if="profileMsg" class="msg success">{{ profileMsg }}</p>
    </div>

    <div class="panel">
      <h3>Change password</h3>
      <div class="field field-icon">
        <label>Current password</label>
        <div class="input-icon-wrapper">
          <input v-model="password" :type="showCurrentPassword ? 'text' : 'password'" />
          <button type="button" class="input-icon-button" @click="showCurrentPassword = !showCurrentPassword" :aria-label="showCurrentPassword ? 'Hide current password' : 'Show current password'">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="18" height="18">
              <path v-if="showCurrentPassword" d="M1 12S5 4 12 4s11 8 11 8-4 8-11 8S1 12 1 12zm11 4a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
              <path v-if="!showCurrentPassword" d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.59 21.59 0 0 1 5.25-6.64" />
              <path v-if="!showCurrentPassword" d="M22.54 11.88A21.94 21.94 0 0 0 18.75 7.36" />
              <path v-if="!showCurrentPassword" d="M1 1l22 22" />
            </svg>
          </button>
        </div>
      </div>
      <div class="field field-icon">
        <label>New password</label>
        <div class="input-icon-wrapper">
          <input v-model="newPassword" :type="showNewPassword ? 'text' : 'password'" minlength="8" />
          <button type="button" class="input-icon-button" @click="showNewPassword = !showNewPassword" :aria-label="showNewPassword ? 'Hide new password' : 'Show new password'">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="18" height="18">
              <path v-if="showNewPassword" d="M1 12S5 4 12 4s11 8 11 8-4 8-11 8S1 12 1 12zm11 4a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
              <path v-if="!showNewPassword" d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.59 21.59 0 0 1 5.25-6.64" />
              <path v-if="!showNewPassword" d="M22.54 11.88A21.94 21.94 0 0 0 18.75 7.36" />
              <path v-if="!showNewPassword" d="M1 1l22 22" />
            </svg>
          </button>
        </div>
      </div>
      <button class="btn btn-primary" @click="changePassword">Update password</button>
      <p v-if="passMsg" :class="['msg', { error: passMsg.includes('ailed') || passMsg.includes('Error') }]">{{ passMsg }}</p>
    </div>

    <div class="panel">
      <h3>Quick links</h3>
      <div class="quick-links">
        <RouterLink to="/orders">Order history</RouterLink>
        <RouterLink to="/wishlist">Wishlist</RouterLink>
        <RouterLink to="/cart">Cart</RouterLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.profile-layout {
  display: grid;
  gap: 20px;
  max-width: 600px;
}

.msg {
  margin-top: 12px;
  font-size: 0.85rem;
  font-weight: 600;
}

.msg.success {
  color: var(--success);
}

.msg.error {
  color: var(--accent);
}

.quick-links {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.quick-links a {
  color: var(--text-secondary);
  text-decoration: none;
  padding: 10px 0;
  font-size: 0.9rem;
  transition: color 0.2s;
  border-bottom: 1px solid var(--border);
}

.quick-links a:last-child {
  border-bottom: none;
}

.quick-links a:hover {
  color: var(--accent);
}
</style>
