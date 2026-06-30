<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { fetchJson } from '@/lib/api'
import type { Order } from '@/types'

const route = useRoute()
const order = ref<Order | null>(null)

onMounted(async () => {
  try {
    const res = await fetchJson<{ data: Order }>(`/orders/${route.params.id}`)
    order.value = res.data
  } catch { /* empty */ }
})
</script>

<template>
  <section v-if="!order" class="section-status">Order not found.</section>

  <template v-if="order">
    <section class="page-header">
      <h1>Order #{{ order.order_number }}</h1>
      <span :class="['order-badge', order.status]">{{ order.status }}</span>
    </section>

    <div class="order-detail">
      <div class="panel">
        <h3>Customer</h3>
        <p><strong style="color: var(--text-primary);">{{ order.name }}</strong></p>
        <p class="muted">{{ order.email }}</p>
      </div>

      <div class="panel">
        <h3>Items</h3>
        <div v-if="order.items && order.items.length" class="items-list">
          <div v-for="item in order.items" :key="item.id" class="item-row">
            <span>{{ item.name }} <small>&times;{{ item.quantity }}</small></span>
            <span class="item-total">${{ item.total }}</span>
          </div>
        </div>
        <div v-else class="muted" style="margin-bottom: 16px;">No items data available.</div>
        <div class="summary-divider"></div>
        <div class="order-total-row">
          <strong>Total</strong>
          <strong class="total-price" style="font-size: 1.2rem;">${{ order.total }}</strong>
        </div>
      </div>

      <div style="display: flex; gap: 12px; flex-wrap: wrap;">
        <RouterLink to="/orders" class="btn btn-outline">Back to orders</RouterLink>
        <RouterLink to="/products" class="btn btn-primary">Continue shopping</RouterLink>
      </div>
    </div>
  </template>
</template>

<style scoped>
.order-badge {
  padding: 4px 14px;
  border-radius: var(--radius-full);
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: capitalize;
}

.order-badge.pending {
  background: var(--warning-soft);
  color: var(--warning);
}

.order-badge.completed {
  background: var(--success-soft);
  color: var(--success);
}

.order-detail {
  display: grid;
  gap: 20px;
}

.items-list {
  display: grid;
  gap: 8px;
}

.item-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  color: var(--text-secondary);
  font-size: 0.9rem;
  border-bottom: 1px solid var(--border);
}

.item-row:last-child {
  border-bottom: none;
}

.item-row small {
  color: var(--text-muted);
}

.item-total {
  font-weight: 600;
  color: var(--text-primary);
}

.order-total-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 8px;
  font-size: 1.05rem;
  color: var(--text-primary);
}
</style>
