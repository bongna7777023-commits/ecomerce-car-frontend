<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import { fetchJson } from './lib/api'
import { useAuthStore } from './store/auth'
import { useCartStore } from './store/cart'

const auth = useAuthStore()
const cart = useCartStore()
const menuOpen = ref(false)

function closeMenu() {
  menuOpen.value = false
}

async function logout() {
  closeMenu()
  await cart.clearCart()
  auth.logout()
}

onMounted(() => {
  if (auth.isAuthenticated) {
    if (!auth.user) {
      fetchJson<{ user: { id: number; name: string; email: string } }>('/me')
        .then((res) => auth.setUser(res.user))
        .catch(() => auth.logout())
    }
    cart.loadCart()
  }
  window.addEventListener('auth-changed', onAuthChanged)
})

onUnmounted(() => {
  window.removeEventListener('auth-changed', onAuthChanged)
})

function onAuthChanged() {
  if (auth.isAuthenticated) {
    cart.loadCart()
  }
}
</script>

<template>
  <div class="app-shell">
    <header class="topbar" :class="{ 'nav-open': menuOpen }">
      <RouterLink class="brand" to="/">
        <span class="brand-icon">SC</span>
        <span class="brand-text">
          <strong>SuperCar</strong>
          <small>Store</small>
        </span>
      </RouterLink>

      <nav class="nav" @click="closeMenu">
        <RouterLink to="/">Home</RouterLink>
        <RouterLink to="/products">Cars</RouterLink>

        <template v-if="auth.isAuthenticated">
          <RouterLink to="/wishlist">
            Wishlist
          </RouterLink>
          <RouterLink to="/cart">
            Cart
            <span v-if="cart.count > 0" class="cart-badge">{{ cart.count }}</span>
          </RouterLink>
          <RouterLink to="/orders">Orders</RouterLink>
          <RouterLink to="/profile" class="nav-cta">{{ auth.user?.name ?? 'Profile' }}</RouterLink>
          <button class="nav-logout" @click="logout">Logout</button>
        </template>

        <RouterLink v-else to="/auth" class="nav-cta">Sign in</RouterLink>
      </nav>

      <button class="hamburger" @click.stop="menuOpen = !menuOpen" aria-label="Toggle menu">
        <span></span>
        <span></span>
        <span></span>
      </button>
    </header>

    <main class="page-body" @click="closeMenu">
      <RouterView />
    </main>

    <footer class="site-footer">
      <span>&copy; {{ new Date().getFullYear() }} SuperCar Store</span>
      <div>
        <RouterLink to="/">Home</RouterLink>
        <RouterLink to="/products">Cars</RouterLink>
        <RouterLink to="/auth">Account</RouterLink>
      </div>
    </footer>
  </div>
</template>
