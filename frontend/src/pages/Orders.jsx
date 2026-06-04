import React, { useState, useEffect } from 'react'
import { Plus, Trash2, Eye, X, ShoppingCart, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react'
import { ordersApi, customersApi, productsApi, getErrorMessage } from '../services/api'
import toast from 'react-hot-toast'

// ── Create Order Modal ────────────────────────────────────────────────────────
function CreateOrderModal({ onClose, onSave }) {
  const [customers, setCustomers] = useState([])
  const [products, setProducts]   = useState([])
  const [customerId, setCustomerId] = useState('')
  const [items, setItems] = useState([{ product_id: '', quantity: 1 }])
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [loadingData, setLoadingData] = useState(true)

  useEffect(() => {
    Promise.all([customersApi.getAll(), productsApi.getAll()])
      .then(([c, p]) => { setCustomers(c.data); setProducts(p.data) })
      .catch(() => toast.error('Failed to load data'))
      .finally(() => setLoadingData(false))
  }, [])

  const addItem = () => setItems((prev) => [...prev, { product_id: '', quantity: 1 }])

  const removeItem = (i) => setItems((prev) => prev.filter((_, idx) => idx !== i))

  const updateItem = (i, field, value) =>
    setItems((prev) => prev.map((item, idx) => idx === i ? { ...item, [field]: value } : item))

  const computeTotal = () =>
    items.reduce((sum, item) => {
      const product = products.find((p) => p.id === Number(item.product_id))
      return sum + (product ? Number(product.price) * Number(item.quantity || 0) : 0)
    }, 0)

  const validate = () => {
    const e = {}
    if (!customerId) e.customer = 'Please select a customer'
    if (!items.length) e.items = 'Add at least one item'
    items.forEach((item, i) => {
      if (!item.product_id) e[`item_${i}_product`] = 'Select a product'
      if (!item.quantity || item.quantity < 1) e[`item_${i}_qty`] = 'Qty must be ≥ 1'
    })
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }

    setSaving(true)
    try {
      await ordersApi.create({
        customer_id: Number(customerId),
        items: items.map((it) => ({
          product_id: Number(it.product_id),
          quantity: Number(it.quantity),
        })),
      })
      toast.success('Order created!')
      onSave()
      onClose()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const total = computeTotal()

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-lg">
        <div className="modal-header">
          <h2 className="modal-title">Create New Order</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18} /></button>
        </div>

        {loadingData ? (
          <div className="loading-overlay"><div className="spinner" /></div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="modal-body">
              {/* Customer Select */}
              <div className="form-group">
                <label className="form-label">Customer <span className="required">*</span></label>
                <select
                  className={`form-select ${errors.customer ? 'error' : ''}`}
                  value={customerId}
                  onChange={(e) => { setCustomerId(e.target.value); setErrors((er) => ({ ...er, customer: undefined })) }}
                >
                  <option value="">— Select a customer —</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>{c.full_name} ({c.email})</option>
                  ))}
                </select>
                {errors.customer && <div className="form-error"><AlertCircle size={12} />{errors.customer}</div>}
              </div>

              {/* Order Items */}
              <div className="order-items-header">
                <label className="form-label" style={{ margin: 0 }}>Order Items <span className="required">*</span></label>
                <button type="button" className="btn btn-secondary btn-sm" onClick={addItem}>
                  <Plus size={14} /> Add Item
                </button>
              </div>

              {items.map((item, i) => {
                const selectedProduct = products.find((p) => p.id === Number(item.product_id))
                return (
                  <div key={i} className="order-item-row">
                    <div>
                      <select
                        className={`form-select ${errors[`item_${i}_product`] ? 'error' : ''}`}
                        value={item.product_id}
                        onChange={(e) => { updateItem(i, 'product_id', e.target.value); setErrors((er) => ({ ...er, [`item_${i}_product`]: undefined })) }}
                      >
                        <option value="">— Select product —</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id} disabled={p.quantity === 0}>
                            {p.name} — ₹{Number(p.price).toFixed(2)} (stock: {p.quantity})
                          </option>
                        ))}
                      </select>
                      {errors[`item_${i}_product`] && <div className="form-error text-xs">{errors[`item_${i}_product`]}</div>}
                    </div>

                    <div style={{ width: 90 }}>
                      <input
                        className={`form-input ${errors[`item_${i}_qty`] ? 'error' : ''}`}
                        type="number"
                        min={1}
                        max={selectedProduct?.quantity || 999}
                        value={item.quantity}
                        onChange={(e) => { updateItem(i, 'quantity', e.target.value); setErrors((er) => ({ ...er, [`item_${i}_qty`]: undefined })) }}
                        placeholder="Qty"
                      />
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {selectedProduct && (
                        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-success)', minWidth: 70 }}>
                          ₹{(Number(selectedProduct.price) * Number(item.quantity || 0)).toFixed(2)}
                        </span>
                      )}
                      {items.length > 1 && (
                        <button type="button" className="btn btn-ghost btn-icon btn-sm" onClick={() => removeItem(i)} style={{ color: 'var(--color-danger)' }}>
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}

              {/* Order Total */}
              {total > 0 && (
                <div style={{
                  marginTop: 16,
                  padding: '14px 20px',
                  background: 'var(--color-primary-muted)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid rgba(99,102,241,0.2)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Order Total</span>
                  <span style={{ fontWeight: 800, fontSize: 20, color: 'var(--color-primary-light)' }}>
                    ₹{total.toFixed(2)}
                  </span>
                </div>
              )}
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? <><div className="spinner" />Placing Order...</> : 'Place Order'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

// ── Order Detail Modal ────────────────────────────────────────────────────────
function OrderDetailModal({ order, onClose }) {
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-lg">
        <div className="modal-header">
          <div>
            <h2 className="modal-title">Order #{order.id}</h2>
            <div className="text-sm text-muted" style={{ marginTop: 2 }}>
              {new Date(order.created_at).toLocaleString()}
            </div>
          </div>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        <div className="modal-body">
          {/* Customer Info */}
          <div style={{
            padding: '14px 16px',
            background: 'var(--bg-surface)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-subtle)',
            marginBottom: 20,
          }}>
            <div className="text-sm text-muted" style={{ marginBottom: 4 }}>Customer</div>
            <div style={{ fontWeight: 700 }}>{order.customer?.full_name}</div>
            <div className="text-sm text-secondary">{order.customer?.email}</div>
          </div>

          {/* Items table */}
          <table style={{ marginBottom: 0 }}>
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Unit Price</th>
                <th>Qty</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td style={{ fontWeight: 600 }}>{item.product?.name || `Product #${item.product_id}`}</td>
                  <td><span className="badge badge-default">{item.product?.sku || '—'}</span></td>
                  <td>₹{Number(item.unit_price).toFixed(2)}</td>
                  <td>{item.quantity}</td>
                  <td style={{ fontWeight: 700, color: 'var(--color-success)' }}>
                    ₹{(Number(item.unit_price) * item.quantity).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{
            marginTop: 16,
            padding: '14px 20px',
            background: 'var(--color-primary-muted)',
            borderRadius: 'var(--radius-md)',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          }}>
            <span style={{ fontWeight: 600 }}>Total Amount</span>
            <span style={{ fontWeight: 800, fontSize: 22, color: 'var(--color-primary-light)' }}>
              ₹{Number(order.total_amount).toFixed(2)}
            </span>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  )
}

// ── Cancel Confirm ────────────────────────────────────────────────────────────
function CancelModal({ order, onClose, onConfirm, loading }) {
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 420 }}>
        <div className="modal-body" style={{ textAlign: 'center', padding: '36px 28px' }}>
          <div className="confirm-icon">
            <Trash2 size={28} />
          </div>
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Cancel Order?</h2>
          <p className="text-secondary" style={{ marginBottom: 4 }}>
            Order <strong style={{ color: 'var(--text-primary)' }}>#{order.id}</strong> will be cancelled.
          </p>
          <p className="text-muted text-sm">Stock will be restored automatically.</p>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose} disabled={loading}>Keep Order</button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>
            {loading ? <><div className="spinner" />Cancelling...</> : 'Cancel Order'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Orders Page ───────────────────────────────────────────────────────────────
export default function Orders() {
  const [orders, setOrders]             = useState([])
  const [loading, setLoading]           = useState(true)
  const [showCreate, setShowCreate]     = useState(false)
  const [viewOrder, setViewOrder]       = useState(null)
  const [cancelTarget, setCancelTarget] = useState(null)
  const [cancelling, setCancelling]     = useState(false)

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const { data } = await ordersApi.getAll()
      setOrders(data)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchOrders() }, [])

  const handleCancel = async () => {
    setCancelling(true)
    try {
      await ordersApi.delete(cancelTarget.id)
      toast.success('Order cancelled & stock restored')
      setCancelTarget(null)
      fetchOrders()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setCancelling(false)
    }
  }

  const statusBadge = (status) => {
    const map = {
      pending:   'badge-warning',
      confirmed: 'badge-info',
      shipped:   'badge-success',
      cancelled: 'badge-danger',
    }
    return <span className={`badge ${map[status] || 'badge-default'}`}>{status}</span>
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <div className="page-header-left">
          <h1>Orders</h1>
          <p>{orders.length} order{orders.length !== 1 ? 's' : ''} total</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          <Plus size={16} /> Create Order
        </button>
      </div>

      <div className="table-container">
        <div className="table-header">
          <div className="table-title">Order History</div>
        </div>

        {loading ? (
          <div className="loading-overlay"><div className="spinner" /></div>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <ShoppingCart size={48} />
            <h3>No orders yet</h3>
            <p>Create your first order to get started.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total Amount</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr
                  key={order.id}
                  onClick={() => setViewOrder(order)}
                  style={{ cursor: 'pointer' }}
                >
                  <td style={{ fontWeight: 700, color: 'var(--color-primary-light)' }}>
                    #{order.id}
                  </td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{order.customer?.full_name}</div>
                    <div className="text-muted text-xs">{order.customer?.email}</div>
                  </td>
                  <td>
                    <span className="badge badge-default">{order.items?.length || 0} item{(order.items?.length || 0) !== 1 ? 's' : ''}</span>
                  </td>
                  <td style={{ fontWeight: 700, color: 'var(--color-success)' }}>
                    ₹{Number(order.total_amount).toFixed(2)}
                  </td>
                  <td>{statusBadge(order.status)}</td>
                  <td className="text-muted text-sm">
                    {new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </td>
                  <td>
                    <div className="action-group">
                      <button
                        className="btn btn-ghost btn-icon btn-sm"
                        onClick={(e) => { e.stopPropagation(); setViewOrder(order) }}
                        title="View details"
                        style={{ color: 'var(--color-info)' }}
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        className="btn btn-ghost btn-icon btn-sm"
                        onClick={(e) => { e.stopPropagation(); setCancelTarget(order) }}
                        title="Cancel order"
                        style={{ color: 'var(--color-danger)' }}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showCreate && (
        <CreateOrderModal onClose={() => setShowCreate(false)} onSave={fetchOrders} />
      )}
      {viewOrder && (
        <OrderDetailModal order={viewOrder} onClose={() => setViewOrder(null)} />
      )}
      {cancelTarget && (
        <CancelModal
          order={cancelTarget}
          onClose={() => setCancelTarget(null)}
          onConfirm={handleCancel}
          loading={cancelling}
        />
      )}
    </div>
  )
}
