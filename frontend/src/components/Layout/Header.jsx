import React from 'react'
import { useLocation } from 'react-router-dom'
import { Bell, Activity, Menu } from 'lucide-react'

const pageTitles = {
  '/':          { title: 'Dashboard',        subtitle: 'Overview of your business metrics' },
  '/products':  { title: 'Products',         subtitle: 'Manage your product inventory'     },
  '/customers': { title: 'Customers',        subtitle: 'Manage customer information'       },
  '/orders':    { title: 'Orders',           subtitle: 'Track and manage orders'           },
}

export default function Header({ onMenuClick }) {
  const { pathname } = useLocation()
  const { title, subtitle } = pageTitles[pathname] || { title: 'IMS Pro', subtitle: '' }

  return (
    <header className="header">
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <button className="mobile-menu-btn" onClick={onMenuClick} aria-label="Open menu">
          <Menu size={20} />
        </button>
        <div>
          <div className="header-title">{title}</div>
          {subtitle && <div className="header-subtitle">{subtitle}</div>}
        </div>
      </div>

      <div className="header-right">
        {/* Status indicator */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '5px 12px',
          background: 'var(--color-success-muted)',
          borderRadius: 'var(--radius-full)',
          border: '1px solid rgba(16,185,129,0.2)',
        }}>
          <div style={{
            width: 7, height: 7,
            background: 'var(--color-success)',
            borderRadius: '50%',
            boxShadow: '0 0 6px var(--color-success)',
            animation: 'pulse 2s infinite',
          }} />
          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-success)' }}>
            Live
          </span>
        </div>

        <style>{`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50%       { opacity: 0.5; }
          }
        `}</style>
      </div>
    </header>
  )
}
