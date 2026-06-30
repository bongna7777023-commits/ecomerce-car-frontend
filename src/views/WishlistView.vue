<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { fetchJson } from '@/lib/api'
import type { WishlistItem } from '@/types'

const items = ref<WishlistItem[]>([])

async function remove(slug: string) {
  await fetchJson(`/wishlist/${slug}`, { method: 'DELETE' })
  items.value = items.value.filter(i => i.product.slug !== slug)
}

onMounted(async () => {
  try {
    const res = await fetchJson<{ data: WishlistItem[] }>('/wishlist')
    items.value = res.data
  } catch { /* empty */ }
})
</script>

<template>
  <div class="wishlist-container">
    <section class="page-header">
      <span class="section-badge">Wishlist</span>
      <h1>Your saved items</h1>
      <p v-if="items.length" class="item-count">{{ items.length }} item{{ items.length !== 1 ? 's' : '' }}</p>
    </section>

    <section v-if="items.length === 0" class="section-empty">
      <p class="empty-text">Your wishlist is empty</p>
      <RouterLink to="/products" class="btn btn-primary">Browse collection</RouterLink>
    </section>

    <section v-else class="card-grid">
      <article v-for="item in items" :key="item.id" class="card">
        <div class="card-art">
          <img
            v-if="item.product.image_url"
            :src="item.product.image_url"
            :alt="item.product.name"
            class="card-image"
          />
          <div v-else class="card-art-fallback"></div>
          <span class="card-category">{{ item.product.category?.name }}</span>
        </div>
        <div class="card-body">
          <h3 class="card-name">{{ item.product.name }}</h3>
          <p class="card-desc">{{ item.product.short_description }}</p>
          <div class="card-footer">
            <span class="card-price">${{ Number(item.product.sale_price ?? item.product.price).toLocaleString() }}</span>
            <div class="card-actions">
              <RouterLink :to="`/products/${item.product.slug}`" class="btn btn-sm btn-outline">View</RouterLink>
              <button class="btn btn-sm btn-danger" @click="remove(item.product.slug)">Remove</button>
            </div>
          </div>
        </div>
      </article>
    </section>
  </div>
</template>

<style scoped>
.wishlist-container {
  width: 100%;
  height: 100vh;
  padding: 40px;
  overflow: auto;
}

.section-badge {
  display: inline-block;
  padding: 6px 16px;
  border-radius: 999px;
  background: #DBEAFE;
  color: #1D4ED8;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  margin-bottom: 12px;
}

.page-header {
  margin-bottom: 32px;
}

.page-header h1 {
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: 700;
  color: #111827;
  margin: 0 0 8px;
  letter-spacing: -0.02em;
}

.item-count {
  color: #6B7280;
  font-size: 1rem;
  font-weight: 500;
}

.section-empty {
  text-align: center;
  padding: 80px 20px;
}

.empty-text {
  color: #6B7280;
  font-size: 1.25rem;
  font-weight: 500;
  margin-bottom: 24px;
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 24px;
}

.card {
  border-radius: 16px;
  border: 1px solid #E5E7EB;
  background: #ffffff;
  overflow: hidden;
  transition: all 0.2s ease;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.08);
}

.card-art {
  height: 200px;
  background: linear-gradient(135deg, #F3F4F6, rgba(37, 99, 235, 0.05));
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  padding: 16px;
  position: relative;
}

.card-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.card-art-fallback {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #F3F4F6, rgba(37, 99, 235, 0.05));
}

.card-category {
  position: absolute;
  top: 16px;
  right: 16px;
  padding: 6px 14px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(8px);
  color: #374151;
  font-size: 0.75rem;
  font-weight: 600;
  border: 1px solid #E5E7EB;
}

.card-body {
  padding: 24px;
}

.card-name {
  font-size: 1.25rem;
  font-weight: 700;
  color: #111827;
  margin: 0 0 8px;
}

.card-desc {
  font-size: 0.9rem;
  color: #6B7280;
  margin: 0 0 20px;
  line-height: 1.5;
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.card-price {
  font-size: 1.25rem;
  font-weight: 700;
  color: #2563EB;
}

.card-actions {
  display: flex;
  gap: 10px;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px 20px;
  border-radius: 10px;
  font-weight: 700;
  font-size: 0.9rem;
  transition: all 0.2s ease;
  cursor: pointer;
  border: none;
  text-decoration: none;
}

.btn:hover {
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);
}

.btn-sm { padding: 10px 18px; font-size: 0.85rem; }

.btn-primary {
  background: #2563EB;
  color: #fff;
}

.btn-primary:hover {
  background: #1D4ED8;
}

.btn-outline {
  background: transparent;
  color: #374151;
  border: 2px solid #E5E7EB;
}

.btn-outline:hover {
  border-color: #2563EB;
  color: #2563EB;
}

.btn-danger {
  background: transparent;
  color: #DC2626;
  border: 2px solid #FECACA;
}

.btn-danger:hover {
  background: #FEF2F2;
  border-color: #FCA5A5;
}
</style>
