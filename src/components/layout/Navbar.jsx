import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  User,
  Menu,
  X,
  FileUp,
  ShieldCheck,
  LayoutDashboard,
  ChevronRight,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';

const NAV_LINKS = [
  { to: '/medicines', label: 'Medicines' },
  { to: '/healthcare', label: 'Healthcare' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const { cartCount, setIsCartOpen, setIsSearchOpen, openRxModal, user } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [badgePop, setBadgePop] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (cartCount === 0) return;
    setBadgePop(true);
    const t = window.setTimeout(() => setBadgePop(false), 350);
    return () => window.clearTimeout(t);
  }, [cartCount]);

  return (
    <>
      <div className="announcement-bar">
        <div className="container announcement-bar__inner">
          <span className="announcement-bar__item">
            <ShieldCheck size={13} aria-hidden="true" />
            <span>
              <strong>Licensed Retail Pharmacy</strong> · Pharmacist review under 20 min
            </span>
          </span>
          <span className="announcement-bar__item announcement-bar__hide-sm">
            Free cold-chain delivery on orders over $65
          </span>
          <button
            type="button"
            className="announcement-bar__link announcement-bar__hide-sm"
            style={{ background: 'none', border: 0, padding: 0, fontSize: 'inherit' }}
            onClick={() => openRxModal(null)}
          >
            Upload Prescription →
          </button>
        </div>
      </div>

      <header className={`nav-dock-wrap ${scrolled ? 'nav-dock-wrap--scrolled' : ''}`}>
        <div className="nav-dock" role="navigation" aria-label="Primary navigation">
          {/* Left: Brand */}
          <Link to="/" className="brand-mark" aria-label="Veltora Pharmacy Home">
            <span className="brand-mark__symbol" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M12 4.5V19.5M4.5 12H19.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
            </span>
            <span className="brand-mark__text">
              <span className="brand-mark__name">Veltora</span>
              <span className="brand-mark__sub">Pharmacy</span>
            </span>
          </Link>

          {/* Center: Segmented Frosted Nav Rail */}
          <nav className="nav-rail" aria-label="Storefront sections">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-rail__link ${isActive ? 'nav-rail__link--active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right: Pharmacy Action + Clean Utility Group */}
          <div className="nav-dock__actions">
            <button
              type="button"
              className="nav-rx-pill"
              onClick={() => openRxModal(null)}
            >
              <FileUp size={14} aria-hidden="true" />
              <span>Upload Rx</span>
            </button>

            <span className="nav-dock__divider" aria-hidden="true" />

            <button
              type="button"
              className="nav-util-btn"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search medicines and products"
              title="Search"
            >
              <Search size={18} />
            </button>

            <Link
              to={user ? '/profile' : '/login'}
              className="nav-util-btn"
              aria-label={user ? 'Customer profile' : 'Sign in'}
              title={user ? 'Account' : 'Sign in'}
            >
              <User size={18} />
            </Link>

            <Link
              to="/admin"
              className="nav-util-btn nav-util-btn--hide-sm"
              aria-label="Admin dashboard"
              title="Admin Dashboard"
            >
              <LayoutDashboard size={17} />
            </Link>

            <button
              type="button"
              className="nav-bag-btn"
              onClick={() => setIsCartOpen(true)}
              aria-label={`Shopping bag with ${cartCount} items`}
              title="Shopping bag"
            >
              <ShoppingBag size={17} />
              <span className={`nav-bag-count ${badgePop ? 'nav-cart-badge--pop' : ''}`}>
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              className="nav-util-btn nav-mobile-toggle"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <>
          <div className="drawer-backdrop" onClick={() => setMobileOpen(false)} />
          <aside className="drawer-panel drawer-panel--left" aria-label="Mobile navigation">
            <div className="drawer-header">
              <h2>Veltora</h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>
            <div className="drawer-body">
              <div className="mobile-nav-list" onClick={() => setMobileOpen(false)}>
                <Link to="/">Home <ChevronRight size={17} /></Link>
                <Link to="/medicines">Medicines <ChevronRight size={17} /></Link>
                <Link to="/healthcare">Healthcare Products <ChevronRight size={17} /></Link>
                <Link to="/orders">My Orders <ChevronRight size={17} /></Link>
                <Link to="/profile">My Profile <ChevronRight size={17} /></Link>
                <Link to="/about">About Us <ChevronRight size={17} /></Link>
                <Link to="/contact">Contact Us <ChevronRight size={17} /></Link>
                <Link to="/admin">Admin Dashboard <LayoutDashboard size={17} /></Link>
              </div>
              <div className="mt-6">
                <button
                  type="button"
                  className="btn btn-rx btn-block"
                  onClick={() => {
                    setMobileOpen(false);
                    openRxModal(null);
                  }}
                >
                  <FileUp size={16} /> Upload Prescription
                </button>
              </div>
              {!user && (
                <div className="mt-3 flex-center" style={{ gap: '0.5rem' }}>
                  <Link to="/login" className="btn btn-outline btn-block" onClick={() => setMobileOpen(false)}>Sign In</Link>
                  <Link to="/register" className="btn btn-primary btn-block" onClick={() => setMobileOpen(false)}>Register</Link>
                </div>
              )}
            </div>
          </aside>
        </>
      )}
    </>
  );
}
