import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia } from 'pinia'
import axios from 'axios'
import App from './App.vue'

describe('Production Orders Dashboard', () => {
  beforeEach(() => {
    vi.spyOn(axios, 'get').mockResolvedValue({ data: [] })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders the dashboard and empty state when there are no orders', async () => {
    const wrapper = mount(App, {
      global: {
        plugins: [createPinia()]
      }
    })

    await flushPromises()

    expect(wrapper.text()).toContain('Production Orders')
    expect(wrapper.text()).toContain('All Orders')
    expect(wrapper.text()).toContain('No matching orders')
  })
})