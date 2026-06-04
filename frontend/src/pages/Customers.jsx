import React, { useState, useEffect } from 'react'
import { Plus, Trash2, Search, Users, X, Mail, Phone, Pencil } from 'lucide-react'
import { customersApi, getErrorMessage } from '../services/api'
import toast from 'react-hot-toast'

// ── Add / Edit Customer Modal ──────────────────────────────────────────────────
function CustomerModal({ customer, onClose, onSave }) {
  const isEdit = Boolean(customer)
  const [form, setForm] = useState({
    full_name: customer?.full_name || '',
    email: customer?.email || '',
    phone: customer?.phone || '',
  })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const validate = () => {
    const e = {}
    if (!form.full_name.trim()) e.full_name = 'Full name is required'
    if (!form.email.trim())     e.email     = 'Email address is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = 'Enter a valid email address'
    return e
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setSaving(true)
    try {
      if (isEdit) {
        await customersApi.update(customer.id, form)
        toast.success('Customer updated!')
      } else {
        await customersApi.create(form)
        toast.success('Customer added!')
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
          <h2 className="modal-title">{isEdit ? 'Edit Customer' : 'Add New Customer'}</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label">Full Name <span className="required">*</span></label>
              <input
                className={`form-input ${errors.full_name ? 'error' : ''}`}
                value={form.full_name}
                onChange={set('full_name')}
                placeholder="e.g. Jane Doe"
              />
              {errors.full_name && <div className="form-error">{errors.full_name}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Email Address <span className="required">*</span></label>
              <input
                className={`form-input ${errors.email ? 'error' : ''}`}
                type="email"
                value={form.email}
                onChange={set('email')}
                placeholder="jane@example.com"
              />
              {errors.email && <div className="form-error">{errors.email}</div>}
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Phone Number</label>
              <input
                className="form-input"
                type="tel"
                value={form.phone}
                onChange={set('phone')}
                placeholder="+91 XXXXX XXXXX"
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? <><div className="spinner" />Saving...</> : isEdit ? 'Save Changes' : 'Add Customer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// ── Delete Confirm ────────────────────────────────────────────────────────────
function DeleteModal({ customer, onClose, onConfirm, loading }) {
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 420 }}>
        <div className="modal-body" style={{ textAlign: 'center', padding: '36px 28px' }}>
          <div className="confirm-icon">
            <Trash2 size={28} />
          </div>
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Delete Customer?</h2>
          <p className="text-secondary" style={{ marginBottom: 4 }}>
            You're about to delete <strong style={{ color: 'var(--text-primary)' }}>{customer.full_name}</strong>.
          </p>
          <p className="text-muted text-sm">All associated data will be removed. This cannot be undone.</p>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose} disabled={loading}>Cancel</button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>
            {loading ? <><div className="spinner" />Deleting...</> : 'Delete Customer'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Customers Page ────────────────────────────────────────────────────────────
export default function Customers() {
  const [customers, setCustomers]       = useState([])
  const [loading, setLoading]           = useState(true)
  const [search, setSearch]             = useState('')
  const [showModal, setShowModal]       = useState(false)
  const [editCustomer, setEditCustomer] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting]         = useState(false)

  const fetchCustomers = async () => {
    setLoading(true)
    try {
      const { data } = await customersApi.getAll()
      setCustomers(data)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchCustomers() }, [])

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await customersApi.delete(deleteTarget.id)
      toast.success('Customer deleted')
      setDeleteTarget(null)
      fetchCustomers()
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  const filtered = customers.filter((c) =>
    c.full_name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  )

  const getInitials = (name) =>
    name.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()

  const avatarColors = [
    '#6366f1','#10b981','#f59e0b','#ef4444','#3b82f6','#8b5cf6','#ec4899',
  ]

  return (
    <div className="fade-in">
      <div className="page-header">
        <div className="page-header-left">
          <h1>Customers</h1>
          <p>{customers.length} registered customer{customers.length !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditCustomer(null); setShowModal(true) }}>
          <Plus size={16} /> Add Customer
        </button>
      </div>

      <div className="table-container">
        <div className="table-header">
          <div className="table-title">Customer List</div>
          <div className="search-wrapper">
            <Search size={15} className="search-icon" />
            <input
              className="search-input"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="loading-overlay"><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <Users size={48} />
            <h3>{search ? 'No results found' : 'No customers yet'}</h3>
            <p>{search ? 'Try a different search term.' : 'Add your first customer to get started.'}</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Customer</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Member Since</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c, idx) => {
                const color = avatarColors[c.id % avatarColors.length]
                return (
                  <tr
                    key={c.id}
                    onClick={() => { setEditCustomer(c); setShowModal(true) }}
                    style={{ cursor: 'pointer' }}
                  >
                    <td className="text-muted text-sm">{idx + 1}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 36, height: 36,
                          borderRadius: '50%',
                          background: `${color}22`,
                          border: `2px solid ${color}44`,
                          color,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 13, fontWeight: 700, flexShrink: 0,
                        }}>
                          {getInitials(c.full_name)}
                        </div>
                        <span style={{ fontWeight: 600 }}>{c.full_name}</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Mail size={13} color="var(--text-muted)" />
                        <span className="text-sm">{c.email}</span>
                      </div>
                    </td>
                    <td>
                      {c.phone ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Phone size={13} color="var(--text-muted)" />
                          <span className="text-sm">{c.phone}</span>
                        </div>
                      ) : (
                        <span className="text-muted text-sm">—</span>
                      )}
                    </td>
                    <td className="text-muted text-sm">
                      {new Date(c.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td>
                      <div className="action-group">
                        <button
                          className="btn btn-ghost btn-icon btn-sm"
                          onClick={(e) => { e.stopPropagation(); setEditCustomer(c); setShowModal(true) }}
                          title="Edit customer"
                          style={{ color: 'var(--color-info)' }}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          className="btn btn-ghost btn-icon btn-sm"
                          onClick={(e) => { e.stopPropagation(); setDeleteTarget(c) }}
                          title="Delete customer"
                          style={{ color: 'var(--color-danger)' }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <CustomerModal
          customer={editCustomer}
          onClose={() => { setShowModal(false); setEditCustomer(null) }}
          onSave={fetchCustomers}
        />
      )}
      {deleteTarget && (
        <DeleteModal
          customer={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
          loading={deleting}
        />
      )}
    </div>
  )
}
