<script setup>
import { computed, onMounted, ref } from 'vue'
import { useOrdersStore } from './stores/orders'

const store = useOrdersStore()

const showForm = ref(false)
const productName = ref('')
const quantity = ref(1)
const dueDate = ref('')

const today = new Date().toISOString().split('T')[0]

const searchQuery = ref('')
const statusFilter = ref('All')

const ordersWithPriority = computed(() => store.ordersWithPriority)

const filteredOrders = computed(() => {
  return ordersWithPriority.value.filter(order => {
    const query = searchQuery.value.toLowerCase()

    const matchesSearch =
      order.productName.toLowerCase().includes(query) ||
      String(order.id).includes(query)

    const matchesStatus =
      statusFilter.value === 'All' ||
      order.status === statusFilter.value

    return matchesSearch && matchesStatus
  })
})

const completedOrders = computed(() =>
  store.orders.filter(order => order.status === 'Completed').length
)

onMounted(() => {
  store.fetchOrders()
})

async function handleCreateOrder() {
  const success = await store.createOrder({
    productName: productName.value,
    quantity: Number(quantity.value),
    dueDate: dueDate.value
  })

  if (success) {
    productName.value = ''
    quantity.value = 1
    dueDate.value = ''
    showForm.value = false
  }
}

async function handleStatusUpdate(order) {
  let newStatus

  if (order.status === 'Pending') {
    newStatus = 'In Progress'
  } else if (order.status === 'In Progress') {
    newStatus = 'Completed'
  } else {
    return
  }

  await store.updateStatus(order.id, newStatus)
}

function formatDate(date) {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-MY', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

function statusClass(status) {
  return status.toLowerCase().replace(' ', '-')
}
</script>

<template>
  <main class="dashboard">
    <header class="header">
      <div>
        <p class="eyebrow">MANUFACTURING MANAGEMENT</p>
        <h1>Production Orders</h1>
        <p class="subtitle">Manage and track your manufacturing operations.</p>
      </div>

      <button class="primary-button" @click="showForm = !showForm">
        {{ showForm ? 'Cancel' : '+ New Order' }}
      </button>
    </header>

    <section class="stats" aria-label="Order summary">
      <article class="stat-card">
        <span>Total Orders</span>
        <strong>{{ store.totalOrders }}</strong>
      </article>

      <article class="stat-card">
        <span>Pending</span>
        <strong>{{ store.pendingOrders }}</strong>
      </article>

      <article class="stat-card">
        <span>In Progress</span>
        <strong>{{ store.inProgressOrders }}</strong>
      </article>

      <article class="stat-card">
        <span>Completed</span>
        <strong>{{ completedOrders }}</strong>
      </article>
    </section>

    <section v-if="showForm" class="panel form-panel">
      <h2>Create Production Order</h2>

      <form @submit.prevent="handleCreateOrder">
        <div class="form-grid">
          <div class="field">
            <label for="productName">Product Name</label>
            <input id="productName" v-model.trim="productName" type="text" placeholder="Enter product name"
              maxlength="100" required />
          </div>

          <div class="field">
            <label for="quantity">Quantity</label>
            <input id="quantity" v-model.number="quantity" type="number" min="1" step="1" required />
          </div>

          <div class="field">
            <label for="dueDate">Due Date</label>
            <input id="dueDate" v-model="dueDate" type="date" :min="today" required />
          </div>
        </div>

        <button class="primary-button" type="submit"
          :disabled="store.loading || !productName || quantity < 1 || !dueDate">
          Create Order
        </button>
      </form>
    </section>

    <div v-if="store.error" class="error-message" role="alert">
      {{ store.error }}
      <button @click="store.error = null" aria-label="Dismiss error">×</button>
    </div>

    <section class="panel">
      <div class="panel-header">
        <div>
          <h2>All Orders</h2>
          <p class="subtitle">A list of all production orders.</p>
        </div>

        <button class="secondary-button" @click="store.fetchOrders">
          Refresh
        </button>
      </div>

      <div class="table-filters">
        <input v-model="searchQuery" type="search" placeholder="Search by product name or order ID..."
          aria-label="Search production orders" />

        <select v-model="statusFilter" aria-label="Filter by order status">
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      <div v-if="store.loading && !store.orders.length" class="empty-state">
        Loading orders...
      </div>

      <div v-else-if="!filteredOrders.length" class="empty-state">
        <h3>No matching orders</h3>
        <p>Try changing your search or filter.</p>
      </div>

      <div v-else class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th scope="col">Order ID</th>
              <th scope="col">Product Name</th>
              <th scope="col">Quantity</th>
              <th scope="col">Status</th>
              <th scope="col">Priority</th>
              <th scope="col">Due Date</th>
              <th scope="col">Action</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="order in filteredOrders" :key="order.id">
              <td>#{{ order.id }}</td>
              <td class="product-name">{{ order.productName }}</td>
              <td>{{ order.quantity.toLocaleString() }}</td>
              <td>
                <span class="status" :class="statusClass(order.status)">
                  {{ order.status }}
                </span>
              </td>
              <td>
                <span v-if="order.priority" class="priority" :class="order.priority.toLowerCase()"
                  :title="`Priority Score: ${order.priorityScore}`">
                  {{ order.priority }} ({{ order.priorityScore }})
                </span>
                <span v-else>—</span>
              </td>
              <td>{{ formatDate(order.dueDate) }}</td>
              <td>
                <button v-if="order.status === 'Pending'" class="action-button" @click="handleStatusUpdate(order)">
                  Start
                </button>

                <button v-else-if="order.status === 'In Progress'" class="action-button"
                  @click="handleStatusUpdate(order)">
                  Complete
                </button>

                <span v-else class="completed-label">
                  Finished
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <footer>
      SuDu AI Production Management Dashboard
    </footer>
  </main>
</template>