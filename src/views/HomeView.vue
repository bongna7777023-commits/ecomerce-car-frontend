<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { fetchJson } from '@/lib/api'
import { useAuthStore } from '@/store/auth'
import { useCartStore } from '@/store/cart'
import type { Category, Product } from '@/types'
import { RouterLink, useRouter } from 'vue-router'

type StorefrontPayload = {
  brand: { name: string; title: string; subtitle: string }
  featuredCategories: Category[]
  featuredProducts: Product[]
}

const router = useRouter()
const auth = useAuthStore()
const cartStore = useCartStore()
const error = ref('')
const store = ref<StorefrontPayload | null>(null)
const message = ref('')
const heroImages = computed<(Product | null)[]>(() => {
  if (!store.value?.featuredProducts?.length) {
    return Array.from({ length: 4 }, () => null)
  }

  return store.value.featuredProducts.slice(0, 4)
})

async function addToCart(slug: string) {
  if (!auth.isAuthenticated) return
  await cartStore.addItem(slug, 1)
  router.push('/cart')
}

onMounted(async () => {
  try {
    store.value = await fetchJson<StorefrontPayload>('/storefront')
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Failed to load.'
  }
})
</script>

<template>
  <section class="hero">
    <div class="hero-content">
      <span class="section-badge">Curated collection</span>
      <h1 class="hero-title">{{ store?.brand.title ?? 'Extraordinary machines, curated for you' }}</h1>
      <p class="hero-subtitle">{{ store?.brand.subtitle ?? 'From Ferrari to Bugatti — explore the finest automobiles ever created.' }}</p>
      <div class="hero-actions">
        <RouterLink class="btn btn-primary btn-lg" to="/products">Explore collection</RouterLink>
        <RouterLink v-if="!auth.isAuthenticated" class="btn btn-outline btn-lg" to="/auth">Sign in</RouterLink>
      </div>
      <div class="hero-stats">
        <div class="hero-stat">
          <strong>50+</strong>
          <span>Supercars</span>
        </div>
        <div class="hero-stat">
          <strong>6</strong>
          <span>Categories</span>
        </div>
        <div class="hero-stat">
          <strong>100%</strong>
          <span>Authentic</span>
        </div>
      </div>
    </div>
    <div class="hero-visual">
      <div class="hero-grid">
        <div
          v-for="(product, index) in heroImages"
          :key="product?.id ?? index"
          class="hero-grid-item"
        >
          <img
            v-if="product?.image_url"
            :src="product.image_url"
            :alt="product.name"
            class="hero-grid-image"
          />
          <div v-else class="hero-grid-fallback"></div>
          <div class="hero-grid-overlay" v-if="product">
            <strong>{{ product.name }}</strong>
            <span>{{ product.category?.name }}</span>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section v-if="error" class="section-status">
    <p>{{ error }}</p>
  </section>

  <template v-else>
    <section class="section">
      <div class="section-header">
        <span class="section-badge">Featured vehicles</span>
        <h2 class="section-title">Current selection</h2>
        <p class="section-subtitle">Handpicked machines representing the pinnacle of automotive engineering.</p>
      </div>

      <p v-if="message" class="toast">{{ message }}</p>

      <div class="card-grid">
        <article v-for="product in store?.featuredProducts ?? []" :key="product.id" class="card">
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
      </div>
    </section>

    <section class="section">
      <div class="section-header">
        <span class="section-badge">Browse by</span>
        <h2 class="section-title">Categories</h2>
        <p class="section-subtitle">Find your perfect machine by category.</p>
      </div>
      <div class="category-grid">
        <RouterLink
          v-for="category in store?.featuredCategories ?? []"
          :key="category.id"
          class="category-chip"
          :to="`/products?category=${category.slug}`"
        >
          {{ category.name }}
        </RouterLink>
      </div>
    </section>
</template>

</template>

<style scoped>
.hero {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 48px;
  align-items: center;
  min-height: 70vh;
  padding: 32px 0 48px;
}

.hero-title {
  font-size: clamp(2.5rem, 6vw, 4.25rem);
  font-weight: 800;
  line-height: 1.05;
  letter-spacing: -0.04em;
  margin: 0 0 16px;
  color: var(--text-primary);
}

.hero-subtitle {
  font-size: 1.05rem;
  color: var(--text-secondary);
  line-height: 1.7;
  max-width: 480px;
  margin: 0 0 32px;
}

.hero-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 48px;
}

.hero-stats {
  display: flex;
  gap: 32px;
}

.hero-stat strong {
  display: block;
  font-size: 1.5rem;
  font-weight: 800;
  color: var(--text-primary);
}

.hero-stat span {
  font-size: 0.8rem;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  }

.hero-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  aspect-ratio: 1;
}

.hero-grid-item {
  position: relative;
  border-radius: var(--radius-xl);
  overflow: hidden;
  border: 1px solid var(--border);
  min-height: 100%;
  background: var(--bg-surface);
}

.hero-grid-image,
.card-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.hero-grid-fallback,
.card-art-fallback {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #e8edf5, rgba(37, 99, 235, 0.1));
}

.hero-grid-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 16px;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0) 42%, rgba(19, 42, 66, 0.7));
  color: #fff;
}

.card-art {
  position: relative;
  height: 220px;
  overflow: hidden;
  display: flex;
  align-items: flex-end;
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

.section {
  margin-top: 64px;
}

.category-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.category-chip {
  padding: 10px 24px;
  border-radius: var(--radius-full);
  background: var(--bg-surface);
  border: 1px solid var(--border);
  color: var(--text-secondary);
  font-size: 0.875rem;
  font-weight: 500;
  transition: all 0.2s ease;
  text-decoration: none;
}

.category-chip:hover {
  border-color: var(--accent);
  background: var(--accent-soft);
  color: var(--accent);
}

@media (max-width: 860px) {
  .hero {
    grid-template-columns: 1fr;
    min-height: auto;
    padding: 20px 0;
  }

  .hero-visual {
    display: none;
  }

  .hero-stats {
    gap: 24px;
  }
}
</style>
