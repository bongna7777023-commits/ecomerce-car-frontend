<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { fetchJson, jsonBody } from '@/lib/api'
import { useAuthStore } from '@/store/auth'
import { useCartStore } from '@/store/cart'

const router = useRouter()
const authStore = useAuthStore()
const cartStore = useCartStore()
const name = ref('')
const email = ref('')
const phone = ref('')
const address = ref('')
const city = ref('')
const country = ref('')
const notes = ref('')
const error = ref('')

onMounted(async () => {
  const res = await fetchJson<{ user: { name: string; email: string } }>('/me')
  name.value = res.user.name
  email.value = res.user.email
  await cartStore.loadCart()
})

async function submit() {
  error.value = ''
  try {
    const res = await fetchJson<{ message: string; data: { id: number } }>('/checkout', {
      method: 'POST',
      body: jsonBody({
        name: name.value,
        email: email.value,
        phone: phone.value,
        address: address.value,
        city: city.value,
        country: country.value,
        notes: notes.value,
      }),
    })
    await cartStore.clearCart()
    await router.push(`/orders/${res.data.id}`)
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Checkout failed.'
  }
}
</script>

<template>
  <section class="page-header">
    <h1>Checkout</h1>
  </section>

  <div v-if="cartStore.items.length === 0" class="section-empty">
    <p>Your cart is empty.</p>
    <RouterLink to="/products" class="btn btn-primary btn-lg">Browse collection</RouterLink>
  </div>

  <section v-else class="checkout-layout">
    <div class="checkout-form">
      <div class="panel">
        <h3>Shipping details</h3>
        <div class="form-grid">
          <div class="field">
            <label>Name</label>
            <input v-model="name" required />
          </div>
          <div class="field">
            <label>Email</label>
            <input v-model="email" type="email" required />
          </div>
          <div class="field">
            <label>Phone</label>
            <input v-model="phone" />
          </div>
          <div class="field">
            <label>City</label>
            <input v-model="city" />
          </div>
          <div class="field">
            <label>Country</label>
            <input v-model="country" />
          </div>
          <div class="field field-wide">
            <label>Address</label>
            <input v-model="address" required />
          </div>
          <div class="field field-wide">
            <label>Notes</label>
            <textarea v-model="notes" rows="3"></textarea>
          </div>
        </div>
      </div>
    </div>

    <div class="panel checkout-summary">
      <h3>Order summary</h3>
      <div v-for="item in cartStore.items" :key="item.id" class="summary-item">
        <span class="summary-item-name">{{ item.product.name }} <small>&times;{{ item.quantity }}</small></span>
        <span class="summary-item-price">${{ (Number(item.product.sale_price ?? item.product.price) * item.quantity).toLocaleString() }}</span>
      </div>
      <div class="summary-divider"></div>
      <div class="summary-total">
        <span>Total</span>
        <strong class="total-price" style="font-size: 1.2rem;">${{ cartStore.total.toLocaleString() }}</strong>
      </div>
      <button class="btn btn-primary btn-block btn-lg" @click="submit">
        Place order
      </button>
      <p v-if="error" class="error-text" style="margin-top: 12px; text-align: center;">{{ error }}</p>
    </div>
  </section>
</template>

<style scoped>
.checkout-layout {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 28px;
  align-items: start;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.field-wide {
  grid-column: 1 / -1;
}

.checkout-summary {
  position: sticky;
  top: 100px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.summary-item-name small {
  color: var(--text-muted);
}

.summary-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  font-size: 1.05rem;
  color: var(--text-primary);
}

@media (max-width: 860px) {
  .checkout-layout {
    grid-template-columns: 1fr;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
