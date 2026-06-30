import { defineStore } from 'pinia'
import { fetchJson } from '@/lib/api'
import type { CartItem } from '@/types'

export type PaginationMeta = {
  currentPage: number
  lastPage: number
  perPage: number
  total: number
}

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: [] as CartItem[],
    pagination: { currentPage: 1, lastPage: 1, perPage: 10, total: 0 } as PaginationMeta,
  }),
  getters: {
    count: (state) => state.items.reduce((sum, item) => sum + item.quantity, 0),
    total: (state) =>
      state.items.reduce(
        (sum, item) => sum + Number(item.product.sale_price ?? item.product.price) * item.quantity,
        0,
      ),
  },
  actions: {
    async loadCart(page = 1) {
      const response = await fetchJson<{
        data: CartItem[]
        current_page: number
        last_page: number
        per_page: number
        total: number
      }>(`/cart?per_page=${this.pagination.perPage}&page=${page}`)
      this.items = response.data
      this.pagination = {
        currentPage: response.current_page,
        lastPage: response.last_page,
        perPage: response.per_page,
        total: response.total,
      }
    },
    async addItem(slug: string, quantity = 1) {
      await fetchJson(`/cart/${slug}`, {
        method: 'POST',
        body: JSON.stringify({ quantity }),
        headers: { 'Content-Type': 'application/json' },
      })
      await this.loadCart()
    },
    async updateQuantity(id: number, quantity: number) {
      const item = this.items.find(i => i.id === id)
      if (item) item.quantity = quantity
      await fetchJson(`/cart/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ quantity }),
        headers: { 'Content-Type': 'application/json' },
      })
    },
    async removeItem(id: number) {
      await fetchJson(`/cart/${id}`, { method: 'DELETE' })
      await this.loadCart(this.pagination.currentPage)
    },
    async clearCart() {
      await fetchJson('/cart', { method: 'DELETE' })
      this.items = []
    },
  },
})
