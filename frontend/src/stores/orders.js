import { defineStore } from 'pinia'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || ''

export const useOrdersStore = defineStore('orders', {
  state: () => ({
    orders: [],
    loading: false,
    error: null
  }),

  getters: {
    totalOrders: (state) => state.orders.length,

    pendingOrders: (state) =>
      state.orders.filter(order => order.status === 'Pending').length,

    inProgressOrders: (state) =>
      state.orders.filter(order => order.status === 'In Progress').length,

    ordersWithPriority: (state) => {
      const unfinishedOrders = state.orders.filter(
        order => order.status !== 'Completed'
      )

      const maxQuantity = Math.max(
        1,
        ...unfinishedOrders.map(order => order.quantity)
      )

      const today = new Date()
      const todayUTC = Date.UTC(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
      )

      return state.orders.map(order => {
        if (order.status === 'Completed') {
          return {
            ...order,
            priorityScore: null,
            priority: null
          }
        }

        const quantityScore = (order.quantity / maxQuantity) * 100

        const dueDate = new Date(`${order.dueDate}T00:00:00Z`)
        const daysUntilDue = Math.floor(
          (dueDate.getTime() - todayUTC) / 86400000
        )

        const dueDateScore = Math.max(
          0,
          100 - Math.max(0, daysUntilDue) * 10
        )

        const priorityScore = Math.round(
          quantityScore * 0.4 + dueDateScore * 0.6
        )

        let priority

        if (priorityScore >= 70) {
          priority = 'High'
        } else if (priorityScore >= 40) {
          priority = 'Medium'
        } else {
          priority = 'Low'
        }

        return {
          ...order,
          priorityScore,
          priority
        }
      })
    }
  },

  actions: {
    async fetchOrders() {
      this.loading = true
      this.error = null

      try {
        const response = await axios.get(`${API_URL}/api/orders`)
        this.orders = response.data
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to load orders.'
      } finally {
        this.loading = false
      }
    },

    async createOrder(orderData) {
      this.error = null

      try {
        const response = await axios.post(`${API_URL}/api/orders`, orderData)
        this.orders.unshift(response.data)
        return true
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to create order.'
        return false
      }
    },

    async updateStatus(id, status) {
      this.error = null

      try {
        const response = await axios.patch(
          `${API_URL}/api/orders/${id}`,
          { status }
        )

        const index = this.orders.findIndex(order => order.id === id)

        if (index !== -1) {
          this.orders[index] = response.data
        }

        return true
      } catch (error) {
        this.error = error.response?.data?.message || 'Failed to update order.'
        return false
      }
    }
  }
})