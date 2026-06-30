<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { fetchJson } from '@/lib/api'
import type { Order } from '@/types'

const orders = ref<Order[]>([])

onMounted(async () => {
  try {
    const res = await fetchJson<{ data: Order[] }>('/orders')
    orders.value = res.data
  } catch { /* empty */ }
})
</script>

<template>
  <section class="page-header">
    <h1>Order history</h1>
  </section>

  <section v-if="orders.length === 0" class="section-empty">
    <p>No orders yet</p>
    <RouterLink to="/products" class="btn btn-primary btn-lg">Browse collection</RouterLink>
  </section>

  <section class="orders-list">
    <RouterLink v-for="order in orders" :key="order.id" :to="`/orders/${order.id}`" class="order-card">
      <div class="order-card-top">
        <span class="order-number">#{{ order.order_number }}</span>
        <span :class="['order-status', order.status]">{{ order.status }}</span>
      </div>
      <div class="order-card-body">
        <span class="order-name">{{ order.name }}</span>
        <span class="order-total">${{ order.total }}</span>
      </div>
    </RouterLink>
  </section>
</template>

<style scoped>
.orders-list {
  display: grid;
  gap: 12px;
}

.order-card {
  display: block;
  padding: 20px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--border);
  background: var(--bg-card);
  text-decoration: none;
  transition: all 0.2s ease;
}

.order-card:hover {
  border-color: var(--accent);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.order-card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.order-number {
  font-weight: 700;
  color: var(--text-primary);
  font-size: 0.95rem;
}

.order-status {
  padding: 4px 12px;
  border-radius: var(--radius-full);
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: capitalize;
}

.order-status.pending {
  background: var(--warning-soft);
  color: var(--warning);
}

.order-status.completed {
  background: var(--success-soft);
  color: var(--success);
}

.order-card-body {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.order-name {
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.order-total {
  font-weight: 700;
  color: var(--accent);
}
</style>
