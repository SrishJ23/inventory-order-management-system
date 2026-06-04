import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

export const productsApi = {
  getAll:  ()         => api.get('/products/'),
  getById: (id)       => api.get(`/products/${id}`),
  create:  (data)     => api.post('/products/', data),
  update:  (id, data) => api.put(`/products/${id}`, data),
  delete:  (id)       => api.delete(`/products/${id}`),
}

export const customersApi = {
  getAll:  ()         => api.get('/customers/'),
  getById: (id)       => api.get(`/customers/${id}`),
  create:  (data)     => api.post('/customers/', data),
  update:  (id, data) => api.put(`/customers/${id}`, data),
  delete:  (id)       => api.delete(`/customers/${id}`),
}

export const ordersApi = {
  getAll:  ()     => api.get('/orders/'),
  getById: (id)   => api.get(`/orders/${id}`),
  create:  (data) => api.post('/orders/', data),
  delete:  (id)   => api.delete(`/orders/${id}`),
}

export const dashboardApi = {
  getStats: () => api.get('/dashboard/'),
}

// pull the error message out of whatever axios throws
export const getErrorMessage = (error) => {
  if (error.response?.data?.detail) {
    const detail = error.response.data.detail
    if (Array.isArray(detail)) return detail.map((e) => e.msg).join(', ')
    return String(detail)
  }
  return error.message || 'Something went wrong'
}

export default api
