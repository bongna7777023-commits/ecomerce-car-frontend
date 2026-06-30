<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { fetchJson, jsonBody } from '@/lib/api'
import { useAuthStore } from '@/store/auth'
import { useCartStore } from '@/store/cart'
import type { Product, Review } from '@/types'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const cartStore = useCartStore()
const product = ref<Product | null>(null)
const reviews = ref<Review[]>([])
const comment = ref('')
const rating = ref(5)
const error = ref('')
const reviewError = ref('')
const addingCart = ref(false)
const addingWishlist = ref(false)
const activeTab = ref<'details' | 'reviews'>('details')

const existingCartItem = computed(() =>
  cartStore.items.find((item) => item.product.slug === String(route.params.slug)),
)

const canAddToCart = computed(() => {
  if (!product.value || product.value.stock <= 0) {
    return false
  }

  return existingCartItem.value
    ? existingCartItem.value.quantity < product.value.stock
    : true
})

async function loadProduct() {
  error.value = ''

  try {
    const slug = String(route.params.slug)
    const detail = await fetchJson<{ data: Product }>(`/products/${slug}`)
    product.value = detail.data

    if (auth.isAuthenticated) {
      const revRes = await fetchJson<{ data: Review[] }>(`/products/${slug}/reviews`)
      reviews.value = revRes.data
    } else {
      reviews.value = []
    }
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Failed to load.'
  }
}

async function submitReview() {
  reviewError.value = ''
  try {
    await fetchJson(`/products/${String(route.params.slug)}/reviews`, {
      method: 'POST',
      body: jsonBody({ rating: rating.value, comment: comment.value }),
    })
    comment.value = ''
    await loadProduct()
  } catch (e) {
    reviewError.value = e instanceof Error ? e.message : 'Failed to save.'
  }
}

async function addToCart() {
  if (!auth.isAuthenticated || !canAddToCart.value) return
  addingCart.value = true
  try {
    await cartStore.addItem(String(route.params.slug), 1)
    router.push('/cart')
  } finally {
    addingCart.value = false
  }
}

async function addToWishlist() {
  if (!auth.isAuthenticated) return
  addingWishlist.value = true
  try {
    await fetchJson(`/wishlist/${String(route.params.slug)}`, { method: 'POST' })
    router.push('/wishlist')
  } catch { /* already in wishlist */ }
  addingWishlist.value = false
}

onMounted(loadProduct)
</script>

<template>
  <div v-if="error" class="section-status">{{ error }}</div>

  <template v-if="product">
    <section class="detail-hero">
      <div class="detail-visual">
        <img
          v-if="product.image_url"
          :src="product.image_url"
          :alt="product.name"
          class="detail-visual-image"
        />
        <div v-else class="detail-visual-placeholder"></div>
      </div>
      <div class="detail-info">
        <span class="section-badge">{{ product.category?.name }}</span>
        <h1 class="detail-title">{{ product.name }}</h1>
        <p class="detail-desc">{{ product.description }}</p>
        <div class="detail-meta">
          <div class="detail-price">${{ Number(product.sale_price ?? product.price).toLocaleString() }}</div>
          <div v-if="product.stock > 0" class="detail-stock in-stock">In stock ({{ product.stock }})</div>
          <div v-else class="detail-stock out-of-stock">Out of stock</div>
        </div>
        <div class="detail-actions">
          <button
            v-if="auth.isAuthenticated && product.stock > 0"
            class="btn btn-primary"
            :disabled="addingCart || !canAddToCart"
            @click="addToCart"
          >
            {{ addingCart ? 'Adding...' : canAddToCart ? 'Add to cart' : 'Max quantity reached' }}
          </button>
          <button
            v-else-if="auth.isAuthenticated"
            class="btn btn-secondary"
            disabled
          >
            Out of stock
          </button>
          <RouterLink
            v-else-if="product.stock > 0"
            to="/auth"
            class="btn btn-primary"
          >
            Sign in to purchase
          </RouterLink>
          <button v-else class="btn btn-secondary" disabled>Out of stock</button>
          <button
            v-if="auth.isAuthenticated && product.stock > 0"
            class="btn btn-outline"
            :disabled="addingWishlist"
            @click="addToWishlist"
          >
            {{ addingWishlist ? 'Adding...' : 'Add to wishlist' }}
          </button>
          <RouterLink
            v-else-if="!auth.isAuthenticated && product.stock > 0"
            to="/auth"
            class="btn btn-outline"
          >
            Add to wishlist
          </RouterLink>
        </div>
      </div>
    </section>

    <div class="detail-tabs">
      <button :class="['tab-btn', { active: activeTab === 'details' }]" @click="activeTab = 'details'">Details</button>
      <button :class="['tab-btn', { active: activeTab === 'reviews' }]" @click="activeTab = 'reviews'">Reviews ({{ reviews.length }})</button>
    </div>

    <section v-if="activeTab === 'details'" class="panel">
      <h3>Specifications</h3>
      <p class="muted" style="margin-bottom: 16px;">{{ product.short_description }}</p>
      <div class="specs-grid">
        <div class="spec-item">
          <span>Category</span>
          <strong>{{ product.category?.name }}</strong>
        </div>
        <div class="spec-item">
          <span>Stock</span>
          <strong>{{ product.stock }}</strong>
        </div>
        <div class="spec-item">
          <span>Price</span>
          <strong class="total-price">${{ Number(product.sale_price ?? product.price).toLocaleString() }}</strong>
        </div>
      </div>
    </section>

    <section v-if="activeTab === 'reviews'" class="panel">
      <h3>Customer reviews</h3>
      <p v-if="reviewError" class="error-text">{{ reviewError }}</p>

      <div v-if="reviews.length === 0" class="muted" style="margin-bottom: 20px;">No reviews yet.</div>
      <div v-else class="reviews-list">
        <article v-for="review in reviews" :key="review.id" class="review-item">
          <div class="review-header">
            <strong>{{ review.user?.name ?? 'Anonymous' }}</strong>
            <span class="review-rating">{{ review.rating }}/5</span>
          </div>
          <p class="review-comment">{{ review.comment }}</p>
        </article>
      </div>

      <div v-if="auth.isAuthenticated" class="review-form">
        <h4>Write a review</h4>
        <div class="field">
          <label>Rating</label>
          <select v-model="rating">
            <option v-for="n in 5" :key="n" :value="n">{{ n }}</option>
          </select>
        </div>
        <div class="field">
          <label>Comment</label>
          <textarea v-model="comment" rows="4" placeholder="Share your experience..."></textarea>
        </div>
        <button class="btn btn-primary" @click="submitReview">Submit review</button>
      </div>
    </section>
  </template>
</template>

<style scoped>
.detail-hero {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;
  margin-bottom: 32px;
  align-items: start;
}

.detail-visual-placeholder {
  border-radius: var(--radius-xl);
  height: 100%;
  min-height: 400px;
  background: linear-gradient(135deg, #e8edf5, rgba(37, 99, 235, 0.1));
  border: 1px solid var(--border);
}

.detail-visual-image {
  width: 100%;
  min-height: 400px;
  border-radius: var(--radius-xl);
  object-fit: cover;
  border: 1px solid var(--border);
}

.detail-title {
  font-size: clamp(1.8rem, 4vw, 2.75rem);
  font-weight: 800;
  color: var(--text-primary);
  margin: 0 0 16px;
  letter-spacing: -0.03em;
}

.detail-desc {
  color: var(--text-secondary);
  line-height: 1.7;
  margin: 0 0 24px;
  font-size: 0.95rem;
}

.detail-meta {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 28px;
}

.detail-price {
  font-size: 1.8rem;
  font-weight: 800;
  color: var(--accent);
  letter-spacing: -0.02em;
}

.detail-stock {
  padding: 4px 14px;
  border-radius: var(--radius-full);
  font-size: 0.8rem;
  font-weight: 600;
}

.in-stock {
  background: var(--success-soft);
  color: var(--success);
}

.out-of-stock {
  background: var(--accent-soft);
  color: var(--accent);
}

.detail-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.detail-tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 24px;
  padding: 4px;
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  border: 1px solid var(--border);
}

.tab-btn {
  flex: 1;
  padding: 10px 20px;
  border-radius: var(--radius-sm);
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tab-btn.active {
  background: var(--accent);
  color: #fff;
  box-shadow: var(--shadow-glow);
}

.specs-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 12px;
  margin-top: 16px;
}

.spec-item {
  padding: 14px;
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  border: 1px solid var(--border);
}

.spec-item span {
  display: block;
  font-size: 0.75rem;
  color: var(--text-muted);
  margin-bottom: 4px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.spec-item strong {
  color: var(--text-primary);
  font-size: 1rem;
}

.reviews-list {
  display: grid;
  gap: 12px;
  margin-bottom: 24px;
}

.review-item {
  padding: 16px;
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  border: 1px solid var(--border);
}

.review-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.review-header strong {
  color: var(--text-primary);
  font-size: 0.9rem;
}

.review-rating {
  padding: 2px 10px;
  border-radius: var(--radius-full);
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 0.8rem;
  font-weight: 600;
}

.review-comment {
  color: var(--text-secondary);
  margin: 0;
  line-height: 1.5;
  font-size: 0.9rem;
}

.review-form {
  padding-top: 20px;
  border-top: 1px solid var(--border);
}

.review-form h4 {
  color: var(--text-primary);
  margin: 0 0 16px;
  font-size: 1rem;
}

@media (max-width: 860px) {
  .detail-hero {
    grid-template-columns: 1fr;
  }

  .detail-visual-placeholder {
    min-height: 240px;
  }
}
</style>
