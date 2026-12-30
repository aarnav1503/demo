import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Pill,
  Layers,
  Boxes,
  ShoppingCart,
  Users,
  FileCheck2,
  BarChart3,
  ArrowLeft,
  Menu,
  X,
  Bell,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { MEDIA } from '../data/products';

export function AdminLayout() {
  const { prescriptions, products, orders } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const pendingRxCount = prescriptions.filter(
    (rx) => rx.status === 'pending' || rx.status === 'under_review'
  ).length;
  const lowStockCount = products.filter((p) => p.stock <= p.reorderLevel).length;
  const openOrdersCount = orders.filter(
    (o) => o.status === 'rx_review' || o.status === 'processing' || o.status === 'on_hold'
  ).length;

  const navGroups = [
    {
      label: 'Operations',
      items: [
        { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
        { to: '/admin/prescriptions', label: 'Prescriptions', icon: FileCheck2, badge: pendingRxCount || null },
        { to: '/admin/orders', label: 'Orders', icon: ShoppingCart, badge: openOrdersCount || null },
      ],
    },
    {
      label: 'Catalog & Stock',
      items: [
        { to: '/admin/products', label: 'Products', icon: Pill },
        { to: '/admin/categories', label: 'Categories', icon: Layers },
        { to: '/admin/inventory', label: 'Inventory & Batches', icon: Boxes, badge: lowStockCount || null },
      ],
    },
    {
      label: 'Insights',
      items: [
        { to: '/admin/customers', label: 'Customers', icon: Users },
        { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
      ],
    },
  ];

  const renderSidebarContent = () => (
    <>
      <div className="admin-sidebar__brand flex-between">
        <Link to="/admin" className="brand-mark" style={{ color: 'var(--ink-on-dark)' }}>
          <span
            className="brand-mark__symbol"
            style={{ backgroundColor: 'rgba(244,242,236,0.14)', color: 'var(--ink-on-dark)' }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M12 4V20M4 12H20" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </span>
          <span className="brand-mark__text">
            <span className="brand-mark__name" style={{ color: 'var(--ink-on-dark)', fontSize: '1.35rem' }}>
              Veltora
            </span>
            <span className="brand-mark__sub" style={{ color: 'var(--ink-on-dark-muted)' }}>
              Pharmacy Ops
            </span>
          </span>
        </Link>
        {sidebarOpen && (
          <button
            type="button"
            className="icon-btn"
            style={{ color: 'var(--ink-on-dark)' }}
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <nav className="admin-nav" aria-label="Admin Navigation">
        {navGroups.map((group) => (
          <div key={group.label}>
            <div className="admin-nav__group">{group.label}</div>
            {group.items.map(({ to, label, icon: Icon, end, badge }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `admin-nav__link ${isActive ? 'admin-nav__link--active' : ''}`
                }
              >
                <Icon size={17} aria-hidden="true" />
                <span>{label}</span>
                {badge ? <span className="admin-nav__count">{badge}</span> : null}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="admin-sidebar__footer">
        <Link to="/" className="admin-nav__link">
          <ArrowLeft size={16} />
          <span>Return to Storefront</span>
        </Link>
      </div>
    </>
  );

  return (
    <div className="admin-shell">
      <div className="ambient-bg" aria-hidden="true">
        <img src={MEDIA.retailPharmacy} alt="" className="ambient-photo" />
        <div className="ambient-veil ambient-veil--deep" />
      </div>
      <aside className="admin-sidebar">{renderSidebarContent()}</aside>

      {sidebarOpen && (
        <>
          <div className="drawer-backdrop" onClick={() => setSidebarOpen(false)} />
          <aside className="admin-sidebar admin-sidebar--open">{renderSidebarContent()}</aside>
        </>
      )}

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar__left">
            <button
              type="button"
              className="icon-btn admin-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open admin menu"
            >
              <Menu size={20} />
            </button>
            <div>
              <div style={{ fontSize: '0.88rem', fontWeight: 600 }}>Dispensary Console</div>
              <div className="font-mono text-muted" style={{ fontSize: '0.7rem' }}>
                License #OR-PH-20491 · Live Queue
              </div>
            </div>
          </div>

          <div className="flex-center" style={{ gap: '0.75rem' }}>
            <Link to="/admin/prescriptions" className="btn btn-outline btn-sm">
              <Bell size={14} /> {pendingRxCount} Rx Pending
            </Link>
            <div
              className="flex-center"
              style={{
                paddingLeft: '0.75rem',
                borderLeft: '1px solid var(--border)',
                gap: '0.55rem',
              }}
            >
              <div
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '999px',
                  background: 'var(--brand-soft)',
                  color: 'var(--brand)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.74rem',
                  fontWeight: 600,
                }}
              >
                HB
              </div>
              <div className="announcement-bar__hide-sm" style={{ lineHeight: 1.2 }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>Dr. H. Brooks</div>
                <div className="text-muted" style={{ fontSize: '0.7rem' }}>Lead PharmD</div>
              </div>
            </div>
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
