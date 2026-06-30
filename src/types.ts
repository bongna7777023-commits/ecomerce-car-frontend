export type Category = {
  id: number
  name: string
  slug: string
  description?: string | null
  image?: string | null
  is_active?: boolean
  products_count?: number
}

export type Product = {
  id: number
  name: string
  slug: string
  description: string
  short_description?: string | null
  price: string | number
  sale_price?: string | number | null
  stock: number
  image?: string | null
  image_url?: string | null
  is_featured?: boolean
  is_active?: boolean
  is_out_of_stock?: boolean
  category?: Category | null
}

export type WishlistItem = {
  id: number
  product: Product
}

export type CartItem = {
  id: number
  quantity: number
  product: Product
}

export type OrderItem = {
  id: number
  name: string
  price: string
  quantity: number
  total: string
}

export type Order = {
  id: number
  order_number: string
  status: string
  name: string
  email: string
  total: string
  items?: OrderItem[]
}

export type Review = {
  id: number
  rating: number
  comment: string
  user?: { name: string }
}
