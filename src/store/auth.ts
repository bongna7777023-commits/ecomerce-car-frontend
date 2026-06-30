import { defineStore } from 'pinia'
import { clearToken, getToken, setToken as persistToken } from '@/lib/api'

export interface User {
  id: number
  name: string
  email: string
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: getToken(),
    user: null as User | null,
  }),
  getters: {
    isAuthenticated: (state) => !!state.token,
  },
  actions: {
    setAuth(token: string, user: User) {
      persistToken(token)
      this.token = token
      this.user = user
    },
    setUser(user: User) {
      this.user = user
    },
    logout() {
      clearToken()
      this.token = ''
      this.user = null
    },
  },
})
