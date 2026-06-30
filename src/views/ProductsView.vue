<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { fetchJson } from '@/lib/api'
import { useAuthStore } from '@/store/auth'
import { useCartStore } from '@/store/cart'
import type { Category, Product } from '@/types'

const router = useRouter()
const auth = useAuthStore()
const cartStore = useCartStore()
const categories = ref<Category[]>([])
const products = ref<Product[]>([])
const search = ref('')
const category = ref('')
const message = ref('')

async function loadCatalog() {
  try {
    const [catRes, prodRes] = await Promise.all([
      fetchJson<{ data: Category[] }>('/categories'),
      fetchJson<{ data: Product[] }>(
        `/products?search=${encodeURIComponent(search.value)}&category=${encodeURIComponent(category.value)}`,
      ),
    ])
    categories.value = catRes.data
    products.value = prodRes.data
  } catch {
    message.value = 'Failed to load.'
  }
}

async function addToCart(slug: string) {
  if (!auth.isAuthenticated) return
  await cartStore.addItem(slug, 1)
  router.push('/cart')
}

onMounted(loadCatalog)
watch([search, category], () => void loadCatalog())
</script>

<template>
  <section class="catalog-intro">
    <span class="section-badge">Collection</span>
    <h1 class="section-title">Browse extraordinary automobiles</h1>
    <p class="section-subtitle">Discover the world's finest supercars, from legendary classics to modern hypercars.</p>
    <div class="catalog-controls">
      <div class="search-box">
        <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
        <input v-model="search" placeholder="Search supercars..." />
      </div>
      <select v-model="category">
        <option value="">All categories</option>
        <option v-for="item in categories" :key="item.id" :value="item.slug">{{ item.name }}</option>
      </select>
    </div>
  </section>

  <p v-if="message" class="toast">{{ message }}</p>

  <section v-if="products.length === 0" class="section-empty">
    <p>No vehicles found matching your criteria.</p>
  </section>

  <section class="card-grid">
    <article v-for="product in products" :key="product.id" class="card">
      <div class="card-art">
        <img
          v-if="product.image_url"
          :src="product.image_url"
          :alt="product.name"
          class="card-image"
        />
        <div v-else class="card-art-fallback"></div>
        <span class="card-category">{{ product.category?.name }}</span>
      </div>
      <div class="card-body">
        <div class="card-header-row">
          <h3 class="card-name">{{ product.name }}</h3>
          <span v-if="product.stock <= 0" class="status-badge out-of-stock">Out of stock</span>
        </div>
        <p class="card-desc">{{ product.short_description }}</p>
        <div class="card-footer">
          <span class="card-price">${{ Number(product.sale_price ?? product.price).toLocaleString() }}</span>
          <div class="card-actions">
            <RouterLink :to="`/products/${product.slug}`" class="btn btn-sm btn-outline">Details</RouterLink>
            <button
              v-if="auth.isAuthenticated && product.stock > 0"
              class="btn btn-sm btn-primary"
              @click="addToCart(product.slug)"
            >
              Add
            </button>
            <button v-else-if="auth.isAuthenticated" class="btn btn-sm btn-secondary" disabled>Out of stock</button>
            <RouterLink v-else-if="product.stock > 0" to="/auth" class="btn btn-sm btn-primary">Buy</RouterLink>
            <button v-else class="btn btn-sm btn-secondary" disabled>Out of stock</button>
          </div>
        </div>
      </div>
    </article>
  </section>
</template>

<style scoped>
.status-badge {
  display: inline-flex;
  padding: 4px 10px;
  border-radius: 9999px;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.status-badge.out-of-stock {
  background: rgba(220, 38, 38, 0.1);
  color: #b91c1c;
}

.card-header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.catalog-intro {
  margin-bottom: 28px;
}

.catalog-intro .section-title {
  margin-bottom: 8px;
}

.catalog-intro .section-subtitle {
  margin-bottom: 28px;
}

.catalog-controls {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.search-box {
  position: relative;
  flex: 1;
  min-width: 240px;
}

.search-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  pointer-events: none;
}

.search-box input {
  width: 100%;
  padding: 12px 16px 12px 44px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg-surface);
  color: var(--text-primary);
  font-size: 0.9rem;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.search-box input:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-soft);
}

.search-box input::placeholder {
  color: var(--text-muted);
}

select {
  padding: 12px 16px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg-surface);
  color: var(--text-primary);
  font-size: 0.9rem;
  min-width: 180px;
  transition: border-color 0.2s, box-shadow 0.2s;
}

select:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-soft);
}

select option {
  background: var(--bg-surface);
  color: var(--text-primary);
}

.card-art {
  position: relative;
  height: 220px;
  overflow: hidden;
  display: flex;
  align-items: flex-end;
}

.card-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.card-art-fallback {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #e8edf5, rgba(37, 99, 235, 0.1));
}

.card-category {
  position: absolute;
  top: 14px;
  left: 14px;
  z-index: 2;
  padding: 6px 14px;
  border-radius: var(--radius-full);
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(12px);
  color: var(--text-primary);
  font-size: 0.7rem;
  font-weight: 500;
  letter-spacing: 0.04em;
  border: 1px solid var(--border);
}

@media (max-width: 860px) {
  .catalog-controls {
    flex-direction: column;
  }

  select {
    min-width: 100%;
  }
}
</style>
