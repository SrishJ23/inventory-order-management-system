import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Package, Users, ShoppingCart, DollarSign,
  AlertTriangle, TrendingUp, ArrowRight, RefreshCw, IndianRupee
} from 'lucide-react'
import { dashboardApi, getErrorMessage } from '../services/api'
import toast from 'react-hot-toast'

function StatCard({ icon: Icon, label, value, accent, to }) {
  const content = (
    <div className="stat-card" style={{ '--card-accent': accent, cursor: to ? 'pointer' : 'default' }}>
      <div className="stat-icon" style={{ background: `${accent}18`, color: accent }}>
        <Icon size={22} />
      </div>
      <div className="stat-body">
        <div className="stat-value">{typeof value === 'number' ? value.toLocaleString() : value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  )

  if (to) {
    return <Link to={to} style={{ textDecoration: 'none', color: 'inherit' }}>{content}</Link>
  }
  return content
}

function RevenueCard({ revenue }) {
  return (
    <div style={{
      position: 'relative',
      borderRadius: 20,
      padding: 2,
      background: 'linear-gradient(135deg, #1d4ed8, #3b82f6, #06b6d4)',
      boxShadow: '0 0 40px rgba(59, 130, 246, 0.3), 0 0 80px rgba(6, 182, 212, 0.15)',
      marginBottom: 32,
    }}>
      {/* animated shimmer border */}
      <style>{`
        @keyframes shimmer {
          0%   { background-position: -200% center; }
          100% { background-position:  200% center; }
        }
        .revenue-shimmer {
          background: linear-gradient(90deg, #1d4ed8, #3b82f6, #06b6d4, #3b82f6, #1d4ed8);
          background-size: 200% auto;
          animation: shimmer 3s linear infinite;
          border-radius: 20px;
          padding: 2px;
        }
        @keyframes countUp {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div style={{
        background: 'linear-gradient(135deg, #13131f 0%, #1a1a2e 50%, #13131f 100%)',
        borderRadius: 18,
        padding: '32px 36px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 24,
      }}>
        {/* left side */}
        <div>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            marginBottom: 8,
          }}>
            <div style={{
              width: 32, height: 32,
              background: 'rgba(99,102,241,0.2)',
              borderRadius: 8,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '1px solid rgba(99,102,241,0.3)',
            }}>
              <IndianRupee size={16} color="#818cf8" />
            </div>
            <span style={{
              fontSize: 13, fontWeight: 600,
              color: '#818cf8',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}>
              Total Revenue
            </span>
          </div>

          <div style={{
            fontSize: 48,
            fontWeight: 800,
            letterSpacing: '-0.04em',
            lineHeight: 1,
            background: 'linear-gradient(135deg, #fff 30%, #818cf8)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            animation: 'countUp 0.6s ease',
            marginBottom: 8,
          }}>
            ₹{Number(revenue).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>

          <div style={{ fontSize: 13, color: '#5a5a80' }}>
            Across all completed orders
          </div>
        </div>

        {/* right side — big icon */}
        <div style={{
          width: 90, height: 90,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.1))',
          border: '1px solid rgba(99,102,241,0.2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
          boxShadow: '0 0 24px rgba(99,102,241,0.2) inset',
        }}>
          <IndianRupee size={40} color="#6366f1" strokeWidth={1.5} />
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchStats = async () => {
    setLoading(true)
    try {
      const { data } = await dashboardApi.getStats()
      setStats(data)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchStats() }, [])

  if (loading) {
    return (
      <div className="loading-overlay">
        <div style={{ textAlign: 'center' }}>
          <div className="spinner" style={{ width: 40, height: 40, margin: '0 auto 16px' }} />
          <p className="text-muted">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="fade-in">
      {/* Page Header */}
      <div className="page-header">
        <div className="page-header-left">
          <h1>Welcome back! 👋</h1>
          <p>Here's what's happening with your business today.</p>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={fetchStats}>
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      {/* Revenue Hero Card */}
      <RevenueCard revenue={stats?.total_revenue ?? 0} />

      {/* Other Stats */}
      <div className="stat-grid">
        <StatCard
          icon={Package}
          label="Total Products"
          value={stats?.total_products ?? 0}
          accent="#6366f1"
          to="/products"
        />
        <StatCard
          icon={Users}
          label="Total Customers"
          value={stats?.total_customers ?? 0}
          accent="#10b981"
          to="/customers"
        />
        <StatCard
          icon={ShoppingCart}
          label="Total Orders"
          value={stats?.total_orders ?? 0}
          accent="#f59e0b"
          to="/orders"
        />
      </div>

      {/* Quick Actions */}
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Quick Actions</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
          {[
            { to: '/products',  icon: Package,     label: 'Manage Products', color: '#3b82f6' },
            { to: '/customers', icon: Users,        label: 'View Customers',  color: '#10b981' },
            { to: '/orders',    icon: ShoppingCart, label: 'Create Order',    color: '#f59e0b' },
          ].map(({ to, icon: Icon, label, color }) => (
            <Link key={to} to={to} style={{ textDecoration: 'none' }}>
              <div
                className="card"
                style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', transition: 'all 0.2s ease' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = color; e.currentTarget.style.transform = 'translateY(-2px)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = ''; e.currentTarget.style.transform = '' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 36, height: 36, background: `${color}18`, borderRadius: 'var(--radius)', display: 'flex', alignItems: 'center', justifyContent: 'center', color }}>
                    <Icon size={18} />
                  </div>
                  <span style={{ fontWeight: 600, fontSize: 14 }}>{label}</span>
                </div>
                <ArrowRight size={16} color="var(--text-muted)" />
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Low Stock Alert */}
      {stats?.low_stock_products?.length > 0 && (
        <div className="card fade-in" style={{
          marginBottom: 24,
          borderColor: 'rgba(245,158,11,0.3)',
          background: 'rgba(245,158,11,0.05)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <div style={{
              width: 36, height: 36,
              background: 'var(--warning-bg)',
              borderRadius: 'var(--radius)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--warning)',
            }}>
              <AlertTriangle size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>Low Stock Alert</div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                {stats.low_stock_products.length} product{stats.low_stock_products.length > 1 ? 's' : ''} running low
              </div>
            </div>
          </div>

          <div className="table-container" style={{ border: 'none' }}>
            <table>
              <thead>
                <tr>
                  <th>Product Name</th>
                  <th>SKU</th>
                  <th>Price</th>
                  <th>Qty in Stock</th>
                </tr>
              </thead>
              <tbody>
                {stats.low_stock_products.map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600 }}>{p.name}</td>
                    <td><span className="badge badge-default">{p.sku}</span></td>
                    <td>₹{Number(p.price).toFixed(2)}</td>
                    <td>
                      <span className={`badge ${p.quantity === 0 ? 'badge-danger' : 'badge-warning'}`}>
                        {p.quantity === 0 ? 'Out of stock' : `${p.quantity} left`}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* empty state */}
      {stats?.total_products === 0 && stats?.total_customers === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '48px 24px' }}>
          <TrendingUp size={48} style={{ margin: '0 auto 16px', opacity: 0.2, display: 'block' }} />
          <h3 style={{ fontWeight: 700, fontSize: 18, marginBottom: 8 }}>Get Started</h3>
          <p className="text-muted" style={{ marginBottom: 20 }}>
            Add your first products and customers to start managing orders.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/products" className="btn btn-primary"><Package size={16} /> Add Products</Link>
            <Link to="/customers" className="btn btn-secondary"><Users size={16} /> Add Customers</Link>
          </div>
        </div>
      )}
    </div>
  )
}
