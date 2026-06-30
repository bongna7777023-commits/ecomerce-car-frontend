<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useCartStore } from '@/store/cart'

const cart = useCartStore()

onMounted(() => cart.loadCart(1))

function goToPage(page: number) {
  cart.loadCart(page)
}

async function updateQty(id: number, qty: number, stock: number) {
  if (qty < 1 || qty > stock) return
  await cart.updateQuantity(id, qty)
}

async function removeItem(id: number) {
  await cart.removeItem(id)
  if (cart.items.length === 0 && cart.pagination.currentPage > 1) {
    cart.loadCart(cart.pagination.currentPage - 1)
  }
}

async function clearCart() {
  await cart.clearCart()
}
</script>

<template>
  <section class="page-header">
    <h1>Shopping cart</h1>
    <p v-if="cart.items.length" class="item-count">{{ cart.items.length }} item{{ cart.items.length !== 1 ? 's' : '' }}</p>
  </section>

  <section v-if="cart.items.length === 0" class="section-empty">
    <div class="empty-state">
      <p>Your cart is empty</p>
      <RouterLink to="/products" class="btn btn-primary btn-lg">Browse collection</RouterLink>
    </div>
  </section>

  <section class="cart-layout">
    <div class="cart-items">
      <div v-for="item in cart.items" :key="item.id" class="cart-item">
        <div class="cart-item-visual">
          <img
            v-if="item.product.image_url"
            :src="item.product.image_url"
            :alt="item.product.name"
            class="cart-item-image"
          />
        </div>
        <div class="cart-item-info">
          <RouterLink :to="`/products/${item.product.slug}`" class="cart-item-name">{{ item.product.name }}</RouterLink>
          <span class="cart-item-price">${{ Number(item.product.sale_price ?? item.product.price).toLocaleString() }}</span>
        </div>
        <div class="cart-item-qty">
          <button class="qty-btn" @click="updateQty(item.id, item.quantity - 1, item.product.stock)">&minus;</button>
          <span>{{ item.quantity }}</span>
          <button
            v-if="item.quantity < item.product.stock"
            class="qty-btn"
            @click="updateQty(item.id, item.quantity + 1, item.product.stock)"
          >+
          </button>
          <span v-else class="oos-label">Out of stock</span>
        </div>
        <div class="cart-item-total">${{ (Number(item.product.sale_price ?? item.product.price) * item.quantity).toLocaleString() }}</div>
        <button class="cart-item-remove" @click="removeItem(item.id)" title="Remove">&times;</button>
      </div>

      <div v-if="cart.pagination.lastPage > 1" class="cart-pagination">
        <button
          class="page-btn"
          :disabled="cart.pagination.currentPage <= 1"
          @click="goToPage(cart.pagination.currentPage - 1)"
        >&larr; Prev</button>
        <span class="page-info">Page {{ cart.pagination.currentPage }} of {{ cart.pagination.lastPage }}</span>
        <button
          class="page-btn"
          :disabled="cart.pagination.currentPage >= cart.pagination.lastPage"
          @click="goToPage(cart.pagination.currentPage + 1)"
        >Next &rarr;</button>
      </div>
    </div>

    <div class="panel cart-summary">
      <h3>Order summary</h3>
      <div class="summary-row">
        <span>Subtotal</span>
        <strong style="color: var(--text-primary);">${{ cart.total.toLocaleString() }}</strong>
      </div>
      <div class="summary-row">
        <span>Shipping</span>
        <span class="muted">Calculated at checkout</span>
      </div>
      <div class="summary-divider"></div>
      <div class="summary-row" style="font-size: 1.05rem;">
        <span>Total</span>
        <strong class="total-price" style="font-size: 1.2rem;">${{ cart.total.toLocaleString() }}</strong>
      </div>
      <div class="summary-actions">
        <RouterLink to="/checkout" class="btn btn-primary btn-block">Proceed to checkout</RouterLink>
        <button class="btn btn-outline btn-block" @click="clearCart">Clear cart</button>
        <RouterLink to="/products" class="btn btn-ghost btn-block">Continue shopping</RouterLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.item-count {
  color: var(--text-muted);
  font-size: 0.875rem;
}

.cart-layout {
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: 28px;
  align-items: start;
}

.cart-items {
  display: grid;
  gap: 12px;
}

.cart-item {
  display: grid;
  grid-template-columns: 80px 1fr auto auto auto;
  gap: 16px;
  align-items: center;
  padding: 16px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--border);
  background: var(--bg-card);
}

.cart-item-visual {
  width: 80px;
  height: 60px;
  border-radius: var(--radius-sm);
  background: linear-gradient(135deg, #e8edf5, rgba(37, 99, 235, 0.1));
  overflow: hidden;
  display: grid;
  place-items: center;
}

.cart-item-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cart-item-name {
  color: var(--text-primary);
  font-weight: 600;
  font-size: 0.9rem;
  text-decoration: none;
  display: block;
  margin-bottom: 4px;
}

.cart-item-name:hover {
  color: var(--accent);
}

.cart-item-price {
  color: var(--text-muted);
  font-size: 0.8rem;
}

.cart-item-qty {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--bg-surface);
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  padding: 4px;
}

.qty-btn {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: 1.1rem;
  cursor: pointer;
  display: grid;
  place-items: center;
  transition: all 0.15s;
}

.qty-btn:hover {
  background: var(--accent-soft);
  color: var(--accent);
}

.cart-item-qty span {
  min-width: 24px;
  text-align: center;
  font-weight: 600;
  color: var(--text-primary);
}

.oos-label {
  font-size: 0.7rem;
  font-weight: 700;
  color: #b91c1c;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  white-space: nowrap;
}

.cart-item-total {
  font-weight: 700;
  color: var(--text-primary);
  white-space: nowrap;
}

.cart-item-remove {
  border: none;
  background: none;
  color: var(--text-muted);
  font-size: 1.4rem;
  cursor: pointer;
  padding: 4px;
  line-height: 1;
  transition: color 0.15s;
}

.cart-item-remove:hover {
  color: var(--accent);
}

.cart-pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid var(--border);
}

.page-btn {
  padding: 8px 16px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg-surface);
  color: var(--text-primary);
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}

.page-btn:hover:not(:disabled) {
  border-color: var(--accent);
  color: var(--accent);
}

.page-btn:disabled {
  opacity: 0.4;
  cursor: default;
}

.page-info {
  font-size: 0.85rem;
  color: var(--text-secondary);
}

.cart-summary {
  position: sticky;
  top: 100px;
}

.summary-actions {
  display: grid;
  gap: 10px;
  margin-top: 24px;
}

@media (max-width: 860px) {
  .cart-layout {
    grid-template-columns: 1fr;
  }

  .cart-item {
    grid-template-columns: 60px 1fr auto;
  }

  .cart-item-total {
    display: none;
  }
}
</style>
