import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FileUp, LogOut, Package, Heart, ShieldCheck, Save } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { AnimatedPage } from '../../components/common/AnimatedPage';
import { EmptyState } from '../../components/common/UI';
import { StatusPill } from '../../components/common/StatusPill';
import { ProductCard } from '../../components/product/ProductCard';
import { formatDate } from '../../utils/format';

export function ProfilePage() {
  const { user, updateProfile, logout, prescriptions, products, wishlist, openRxModal } = useStore();
  const { pushToast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState('details');
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || '',
    state: user?.state || '',
    postalCode: user?.postalCode || '',
    allergies: user?.allergies || '',
  });

  if (!user) {
    return (
      <AnimatedPage>
        <section className="content-section">
          <div className="container">
            <EmptyState
              title="Sign in to view your patient profile"
              description="Manage prescriptions, allergy records, saved formulations, and delivery addresses."
              action={
                <div className="flex-center" style={{ gap: '0.6rem' }}>
                  <Link to="/login" className="btn btn-primary">Sign In</Link>
                  <Link to="/register" className="btn btn-outline">Create Account</Link>
                </div>
              }
            />
          </div>
        </section>
      </AnimatedPage>
    );
  }

  const savedProducts = products.filter((p) => wishlist.includes(p.id));
  const initials = (user.name || 'VL')
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSave = (e) => {
    e.preventDefault();
    updateProfile(form);
    pushToast('Patient profile updated.', 'success');
  };

  return (
    <AnimatedPage>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <div>
            <span className="eyebrow">Patient Account</span>
            <h1>{user.name}</h1>
            <p>Manage delivery preferences, drug allergy notes, saved items, and uploaded prescriptions.</p>
          </div>
          <button type="button" className="btn btn-rx" onClick={() => openRxModal(null)}>
            <FileUp size={16} /> Upload Prescription
          </button>
        </div>
      </section>

      <section className="content-section">
        <div className="container profile-grid">
          <aside className="profile-nav-card">
            <div className="flex-center" style={{ gap: '0.85rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
              <div className="profile-avatar">{initials}</div>
              <div>
                <div style={{ fontWeight: 600 }}>{user.name}</div>
                <div className="font-mono text-muted" style={{ fontSize: '0.72rem' }}>{user.id}</div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', marginTop: '1rem' }}>
              {[
                { key: 'details', label: 'Personal & Allergy Details', icon: ShieldCheck },
                { key: 'rx', label: `Prescriptions (${prescriptions.length})`, icon: FileUp },
                { key: 'wishlist', label: `Saved Items (${savedProducts.length})`, icon: Heart },
              ].map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`btn ${tab === key ? 'btn-dark' : 'btn-ghost'} btn-sm`}
                  style={{ justifyContent: 'flex-start' }}
                >
                  <Icon size={15} /> {label}
                </button>
              ))}
              <Link to="/orders" className="btn btn-ghost btn-sm" style={{ justifyContent: 'flex-start' }}>
                <Package size={15} /> My Orders
              </Link>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ justifyContent: 'flex-start', color: 'var(--danger)', marginTop: '0.5rem' }}
                onClick={() => {
                  logout();
                  pushToast('Signed out securely.', 'info');
                  navigate('/');
                }}
              >
                <LogOut size={15} /> Sign Out
              </button>
            </div>
          </aside>

          <div>
            {tab === 'details' && (
              <form className="panel" onSubmit={handleSave}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.7rem', fontWeight: 400, marginBottom: '1.25rem' }}>
                  Personal &amp; Clinical Details
                </h2>
                <div className="form-grid-2">
                  <div className="field">
                    <label className="field-label" htmlFor="pf-name">Full Name</label>
                    <input id="pf-name" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  </div>
                  <div className="field">
                    <label className="field-label" htmlFor="pf-email">Email</label>
                    <input id="pf-email" type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                  </div>
                  <div className="field">
                    <label className="field-label" htmlFor="pf-phone">Phone</label>
                    <input id="pf-phone" className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                  </div>
                  <div className="field">
                    <label className="field-label" htmlFor="pf-allergies">Known Allergies</label>
                    <input id="pf-allergies" className="input" value={form.allergies} onChange={(e) => setForm({ ...form, allergies: e.target.value })} />
                  </div>
                </div>
                <div className="field mt-4">
                  <label className="field-label" htmlFor="pf-addr">Primary Delivery Address</label>
                  <input id="pf-addr" className="input" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
                </div>
                <div className="form-grid-2 mt-4">
                  <div className="field">
                    <label className="field-label" htmlFor="pf-city">City</label>
                    <input id="pf-city" className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                  </div>
                  <div className="field">
                    <label className="field-label" htmlFor="pf-zip">Postal Code</label>
                    <input id="pf-zip" className="input font-mono" value={form.postalCode} onChange={(e) => setForm({ ...form, postalCode: e.target.value })} />
                  </div>
                </div>
                <div className="mt-6">
                  <button type="submit" className="btn btn-primary">
                    <Save size={15} /> Save Profile Changes
                  </button>
                </div>
              </form>
            )}

            {tab === 'rx' && (
              <div className="admin-card">
                <div className="admin-card__head">
                  <h2>Uploaded Prescriptions</h2>
                  <button type="button" className="btn btn-rx btn-sm" onClick={() => openRxModal(null)}>
                    <FileUp size={14} /> Upload New Rx
                  </button>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Rx ID</th>
                        <th>Prescriber</th>
                        <th>File</th>
                        <th>Uploaded</th>
                        <th>Status</th>
                        <th>Pharmacist Note</th>
                      </tr>
                    </thead>
                    <tbody>
                      {prescriptions.map((rx) => (
                        <tr key={rx.id}>
                          <td className="font-mono">{rx.id}</td>
                          <td>
                            <div style={{ fontWeight: 550 }}>{rx.prescriberName}</div>
                            <div className="font-mono text-muted" style={{ fontSize: '0.72rem' }}>{rx.licenseNumber}</div>
                          </td>
                          <td className="font-mono" style={{ fontSize: '0.78rem' }}>{rx.fileName}</td>
                          <td className="font-mono">{formatDate(rx.uploadedAt)}</td>
                          <td><StatusPill status={rx.status} /></td>
                          <td style={{ maxWidth: 260, fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                            {rx.pharmacistNote}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === 'wishlist' && (
              savedProducts.length === 0 ? (
                <EmptyState
                  icon={<Heart size={24} />}
                  title="No saved formulations yet"
                  description="Tap the heart icon on any medicine or healthcare product to keep it handy for refills."
                  action={<Link to="/healthcare" className="btn btn-primary">Explore Catalogue</Link>}
                />
              ) : (
                <div className="product-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
                  {savedProducts.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              )
            )}
          </div>
        </div>
      </section>
    </AnimatedPage>
  );
}
