import React, { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Search, Package, X } from 'lucide-react'
import { productsApi, getErrorMessage } from '../services/api'
import toast from 'react-hot-toast'

// ── Add / Edit Modal ──────────────────────────────────────────────────────────
function ProductModal({ product, onClose, onSave }) {
  const isEdit = Boolean(product)
  const [form, setForm] = useState({
    name: product?.name || '',
    sku: product?.sku || '',
    description: product?.description || '',
    price: product?.price || '',
    quantity: product?.quantity ?? '',
  })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Product name is required'
    if (!form.sku.trim())  e.sku  = 'SKU is required'
    if (form.price === '' || isNaN(form.price) || Number(form.price) < 0)
      e.price = 'Valid non-negative price is required'
    if (form.quantity === '' || isNaN(form.quantity) || Number(form.quantity) < 0)
      e.quantity = 'Valid non-negative quantity is required'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }

    setSaving(true)
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        quantity: parseInt(form.quantity, 10),
      }
      if (isEdit) {
        await productsApi.update(product.id, payload)
        toast.success('Product updated!')
      } else {
        await productsApi.create(payload)
        toast.success('Product created!')
      }
      onSave()
      onClose()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }))
    setErrors((er) => ({ ...er, [field]: undefined }))
  }

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{isEdit ? 'Edit Product' : 'Add New Product'}</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Name <span className="required">*</span></label>
                <input className={`form-input ${errors.name ? 'error' : ''}`} value={form.name} onChange={set('name')} placeholder="e.g. MacBook Pro 14" />
                {errors.name && <div className="form-error">{errors.name}</div>}
              </div>
              <div className="form-group">
                <label className="form-label">SKU <span className="required">*</span></label>
                <input className={`form-input ${errors.sku ? 'error' : ''}`} value={form.sku} onChange={set('sku')} placeholder="e.g. MBP-14-M3" />
                {errors.sku && <div className="form-error">{errors.sku}</div>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-textarea" value={form.description} onChange={set('description')} placeholder="Optional product description..." rows={3} />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Price (₹) <span className="required">*</span></label>
                <input className={`form-input ${errors.price ? 'error' : ''}`} type="number" min="0" step="0.01" value={form.price} onChange={set('price')} placeholder="0.00" />
                {errors.price && <div className="form-error">{errors.price}</div>}
              </div>
              <div className="form-group">
                <label className="form-label">Quantity in Stock <span className="required">*</span></label>
                <input className={`form-input ${errors.quantity ? 'error' : ''}`} type="number" min="0" value={form.quantity} onChange={set('quantity')} placeholder="0" />
                {errors.quantity && <div className="form-error">{errors.quantity}</div>}
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <><div className="spinner" />Saving...</> : isEdit ? 'Save Changes' : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Delete Confirm Modal ──────────────────────────────────────────────────────
function DeleteModal({ product, onClose, onConfirm, loading }) {
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal confirm-dialog" style={{ maxWidth: 420 }}>
        <div className="modal-body" style={{ textAlign: 'center', padding: '36px 28px' }}>
          <div className="confirm-icon">
            <Trash2 size={28} />
          </div>
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Delete Product?</h2>
          <p className="text-secondary" style={{ marginBottom: 4 }}>
            You're about to delete <strong style={{ color: 'var(--text-primary)' }}>{product.name}</strong>.
          </p>
          <p className="text-muted text-sm">This action cannot be undone.</p>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose} disabled={loading}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>
            {loading ? <><div className="spinner" />Deleting...</> : 'Delete Product'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Products Page ─────────────────────────────────────────────────────────────
export default function Products() {
  const [products, setProducts]           = useState([])
  const [loading, setLoading]             = useState(true)
  const [search, setSearch]               = useState('')
  const [showModal, setShowModal]         = useState(false)
  const [editProduct, setEditProduct]     = useState(null)
  const [deleteTarget, setDeleteTarget]   = useState(null)
  const [deleting, setDeleting]           = useState(false)

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const { data } = await productsApi.getAll()
      setProducts(data)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchProducts() }, [])

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await productsApi.delete(deleteTarget.id)
      toast.success('Product deleted')
      setDeleteTarget(null)
      fetchProducts()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase())
  )

  const getStockBadge = (qty) => {
    if (qty === 0) return <span className="badge badge-danger">Out of stock</span>
    if (qty < 10)  return <span className="badge badge-warning">{qty} left</span>
    return <span className="badge badge-success">{qty} in stock</span>
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <div className="page-header-left">
          <h1>Products</h1>
          <p>{products.length} product{products.length !== 1 ? 's' : ''} in your catalog</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditProduct(null); setShowModal(true) }}>
          <Plus size={16} /> Add Product
        </button>
      </div>

      <div className="table-container">
        <div className="table-header">
          <div className="table-title">Product Catalog</div>
          <div className="search-wrapper">
            <Search size={15} className="search-icon" />
            <input
              className="search-input"
              placeholder="Search by name or SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="loading-overlay"><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <Package size={48} />
            <h3>{search ? 'No results found' : 'No products yet'}</h3>
            <p>{search ? 'Try adjusting your search.' : 'Add your first product to get started.'}</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Product Name</th>
                <th>SKU</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p, idx) => (
                <tr
                  key={p.id}
                  onClick={() => { setEditProduct(p); setShowModal(true) }}
                  style={{ cursor: 'pointer' }}
                >
                  <td className="text-muted text-sm">{idx + 1}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{p.name}</div>
                    {p.description && (
                      <div className="text-muted text-xs truncate" style={{ maxWidth: 240 }}>{p.description}</div>
                    )}
                  </td>
                  <td><span className="badge badge-default">{p.sku}</span></td>
                  <td style={{ fontWeight: 600, color: 'var(--color-success)' }}>
                    ₹{Number(p.price).toFixed(2)}
                  </td>
                  <td>{getStockBadge(p.quantity)}</td>
                  <td>
                    <div className="action-group">
                      <button
                        className="btn btn-ghost btn-icon btn-sm"
                        onClick={(e) => { e.stopPropagation(); setEditProduct(p); setShowModal(true) }}
                        title="Edit"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        className="btn btn-ghost btn-icon btn-sm"
                        onClick={(e) => { e.stopPropagation(); setDeleteTarget(p) }}
                        title="Delete"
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

      {showModal && (
        <ProductModal
          product={editProduct}
          onClose={() => { setShowModal(false); setEditProduct(null) }}
          onSave={fetchProducts}
        />
      )}
      {deleteTarget && (
        <DeleteModal
          product={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
          loading={deleting}
        />
      )}
    </div>
  )
}
