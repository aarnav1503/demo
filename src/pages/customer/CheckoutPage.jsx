import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, FileUp, ShieldCheck, Lock, ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { AnimatedPage } from '../../components/common/AnimatedPage';
import { EmptyState } from '../../components/common/UI';
import { StatusPill } from '../../components/common/StatusPill';
import { formatCurrency } from '../../utils/format';
import { validateCheckout } from '../../utils/validation';

export function CheckoutPage() {
  const {
    cartItems,
    cartSubtotal,
    cartShipping,
    cartTax,
    cartHasRx,
    prescriptions,
    attachedRxId,
    setAttachedRxId,
    user,
    placeOrder,
    openRxModal,
  } = useStore();
  const { pushToast } = useToast();

  const [form, setForm] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    city: user?.city || '',
    state: user?.state || '',
    postalCode: user?.postalCode || '',
    shippingMethod: 'standard',
    paymentMethod: 'card',
    cardNumber: '',
    cardExpiry: '',
    cardCvc: '',
    prescriptionId: attachedRxId || '',
  });
  const [errors, setErrors] = useState({});
  const [placedOrder, setPlacedOrder] = useState(null);

  const shippingCost = form.shippingMethod === 'express' ? 12 : cartShipping;
  const orderTotal = Number((cartSubtotal + shippingCost + cartTax).toFixed(2));
  const activeRxId = form.prescriptionId || attachedRxId;
  const activeRx = prescriptions.find((rx) => rx.id === activeRxId);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validateCheckout(form);
    if (cartHasRx && !activeRxId) {
      errs.prescriptionId = 'Please upload or select a valid prescription for Rx items.';
    }
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      pushToast('Please complete the highlighted checkout fields.', 'error');
      return;
    }
    const order = placeOrder({ ...form, prescriptionId: activeRxId });
    setPlacedOrder(order);
    pushToast(
      order.status === 'rx_review'
        ? `Order ${order.id} placed — held for pharmacist Rx review.`
        : `Order ${order.id} confirmed and queued for dispatch.`,
      order.status === 'rx_review' ? 'rx' : 'success'
    );
  };

  if (placedOrder) {
    return (
      <AnimatedPage>
        <section className="content-section">
          <div className="container-narrow">
            <div className="panel" style={{ textAlign: 'center', padding: 'clamp(2rem, 5vw, 4rem)' }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: '999px',
                  background: 'var(--success-bg)',
                  color: 'var(--success)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1rem',
                }}
              >
                <CheckCircle2 size={32} />
              </div>
              <span className="eyebrow">Order Received</span>
              <h1 className="section-heading mt-3">Thank you, {placedOrder.customerName}</h1>
              <p className="text-secondary mt-3" style={{ maxWidth: '52ch', marginInline: 'auto' }}>
                Order <strong className="font-mono">{placedOrder.id}</strong> is logged.{' '}
                {placedOrder.status === 'rx_review'
                  ? 'Because it includes prescription items, payment is authorized only and dispatch waits for pharmacist verification.'
                  : 'Our dispensary team is sealing your climate-safe package now.'}
              </p>

              <div className="flex-center flex-wrap" style={{ justifyContent: 'center', gap: '0.6rem', marginTop: '1.25rem' }}>
                <StatusPill status={placedOrder.status} />
                <StatusPill status={placedOrder.rxStatus} />
                <span className="badge badge-neutral">{formatCurrency(placedOrder.total)}</span>
              </div>

              <div className="mt-8 flex-center flex-wrap" style={{ justifyContent: 'center', gap: '0.75rem' }}>
                <Link to="/orders" className="btn btn-primary">
                  Track Order <ArrowRight size={16} />
                </Link>
                <Link to="/medicines" className="btn btn-outline">
                  Continue Browsing
                </Link>
              </div>
            </div>
          </div>
        </section>
      </AnimatedPage>
    );
  }

  if (cartItems.length === 0) {
    return (
      <AnimatedPage>
        <section className="content-section">
          <div className="container">
            <EmptyState
              title="Nothing to check out yet"
              description="Add formulations to your bag before proceeding to checkout."
              action={<Link to="/medicines" className="btn btn-primary">Browse Medicines</Link>}
            />
          </div>
        </section>
      </AnimatedPage>
    );
  }

  return (
    <AnimatedPage>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Secure Checkout</span>
          <h1>Dispensary Checkout</h1>
          <div className="checkout-steps mt-4" style={{ marginBottom: 0 }}>
            <span className="checkout-step checkout-step--done">1. Bag Reviewed</span>
            <span className="checkout-step checkout-step--active">2. Delivery &amp; Rx Verification</span>
            <span className="checkout-step">3. Pharmacist Release</span>
          </div>
        </div>
      </section>

      <section className="content-section">
        <div className="container">
          <form onSubmit={handleSubmit} noValidate className="checkout-grid">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Rx Step */}
              {cartHasRx && (
                <div className="panel" style={{ borderColor: 'var(--rx-border)', background: 'var(--rx-bg)' }}>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.55rem', fontWeight: 400, color: 'var(--rx)' }}>
                    Prescription Verification
                  </h2>
                  <p className="text-secondary mt-2" style={{ fontSize: '0.88rem' }}>
                    Attach an active prescription for the Rx items in your bag. Your card is only authorized until a pharmacist approves dispatch.
                  </p>

                  <div className="mt-4 flex-center flex-wrap" style={{ gap: '0.75rem' }}>
                    <select
                      className={`select ${errors.prescriptionId ? 'select--error' : ''}`}
                      style={{ flex: 1, minWidth: 240, background: 'var(--surface)' }}
                      value={activeRxId || ''}
                      onChange={(e) => {
                        updateField('prescriptionId', e.target.value);
                        setAttachedRxId(e.target.value || null);
                      }}
                    >
                      <option value="">Select uploaded prescription...</option>
                      {prescriptions.map((rx) => (
                        <option key={rx.id} value={rx.id}>
                          {rx.id} — {rx.patientName} ({rx.prescriberName} · {rx.status.replace('_', ' ')})
                        </option>
                      ))}
                    </select>
                    <button type="button" className="btn btn-rx" onClick={() => openRxModal(null)}>
                      <FileUp size={16} /> Upload New Rx
                    </button>
                  </div>

                  {activeRx && (
                    <div className="mt-3 flex-center" style={{ gap: '0.5rem', fontSize: '0.84rem' }}>
                      <StatusPill status={activeRx.status} />
                      <span className="font-mono text-muted">{activeRx.fileName}</span>
                    </div>
                  )}
                  {errors.prescriptionId && <span className="field-error mt-2" style={{ display: 'block' }}>{errors.prescriptionId}</span>}
                </div>
              )}

              {/* Contact & Delivery */}
              <div className="panel">
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 400, marginBottom: '1.25rem' }}>
                  Delivery Details
                </h2>
                <div className="form-grid-2">
                  <div className="field">
                    <label className="field-label" htmlFor="chk-name">Full Name</label>
                    <input
                      id="chk-name"
                      className={`input ${errors.fullName ? 'input--error' : ''}`}
                      value={form.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                    />
                    {errors.fullName && <span className="field-error">{errors.fullName}</span>}
                  </div>
                  <div className="field">
                    <label className="field-label" htmlFor="chk-email">Email</label>
                    <input
                      id="chk-email"
                      type="email"
                      className={`input ${errors.email ? 'input--error' : ''}`}
                      value={form.email}
                      onChange={(e) => updateField('email', e.target.value)}
                    />
                    {errors.email && <span className="field-error">{errors.email}</span>}
                  </div>
                  <div className="field">
                    <label className="field-label" htmlFor="chk-phone">Phone Number</label>
                    <input
                      id="chk-phone"
                      type="tel"
                      className={`input ${errors.phone ? 'input--error' : ''}`}
                      value={form.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                    />
                    {errors.phone && <span className="field-error">{errors.phone}</span>}
                  </div>
                  <div className="field">
                    <label className="field-label" htmlFor="chk-zip">Postal Code</label>
                    <input
                      id="chk-zip"
                      className={`input font-mono ${errors.postalCode ? 'input--error' : ''}`}
                      value={form.postalCode}
                      onChange={(e) => updateField('postalCode', e.target.value)}
                    />
                    {errors.postalCode && <span className="field-error">{errors.postalCode}</span>}
                  </div>
                </div>

                <div className="field mt-4">
                  <label className="field-label" htmlFor="chk-addr">Street Address</label>
                  <input
                    id="chk-addr"
                    className={`input ${errors.address ? 'input--error' : ''}`}
                    value={form.address}
                    onChange={(e) => updateField('address', e.target.value)}
                    placeholder="Street, apartment or suite"
                  />
                  {errors.address && <span className="field-error">{errors.address}</span>}
                </div>

                <div className="form-grid-2 mt-4">
                  <div className="field">
                    <label className="field-label" htmlFor="chk-city">City</label>
                    <input
                      id="chk-city"
                      className={`input ${errors.city ? 'input--error' : ''}`}
                      value={form.city}
                      onChange={(e) => updateField('city', e.target.value)}
                    />
                    {errors.city && <span className="field-error">{errors.city}</span>}
                  </div>
                  <div className="field">
                    <label className="field-label" htmlFor="chk-state">State / Region</label>
                    <input
                      id="chk-state"
                      className="input"
                      value={form.state}
                      onChange={(e) => updateField('state', e.target.value)}
                    />
                  </div>
                </div>

                <div className="mt-6">
                  <span className="field-label" style={{ marginBottom: '0.6rem' }}>Courier Method</span>
                  <div className="form-grid-2">
                    <label
                      className="panel-alt"
                      style={{
                        padding: '0.9rem 1rem',
                        cursor: 'pointer',
                        borderColor: form.shippingMethod === 'standard' ? 'var(--brand)' : 'var(--border)',
                        background: form.shippingMethod === 'standard' ? 'var(--brand-soft)' : 'var(--surface-alt)',
                      }}
                    >
                      <input
                        type="radio"
                        name="shipping"
                        checked={form.shippingMethod === 'standard'}
                        onChange={() => updateField('shippingMethod', 'standard')}
                        style={{ marginRight: '0.5rem' }}
                      />
                      <strong>Climate-Safe Standard</strong>
                      <div className="text-muted" style={{ fontSize: '0.8rem', marginTop: '0.2rem' }}>
                        2–3 business days · {cartShipping === 0 ? 'Free' : formatCurrency(cartShipping)}
                      </div>
                    </label>
                    <label
                      className="panel-alt"
                      style={{
                        padding: '0.9rem 1rem',
                        cursor: 'pointer',
                        borderColor: form.shippingMethod === 'express' ? 'var(--brand)' : 'var(--border)',
                        background: form.shippingMethod === 'express' ? 'var(--brand-soft)' : 'var(--surface-alt)',
                      }}
                    >
                      <input
                        type="radio"
                        name="shipping"
                        checked={form.shippingMethod === 'express'}
                        onChange={() => updateField('shippingMethod', 'express')}
                        style={{ marginRight: '0.5rem' }}
                      />
                      <strong>Cold-Chain Same-Day</strong>
                      <div className="text-muted" style={{ fontSize: '0.8rem', marginTop: '0.2rem' }}>
                        Temperature logged · $12.00
                      </div>
                    </label>
                  </div>
                </div>
              </div>

              {/* Payment */}
              <div className="panel">
                <div className="flex-between" style={{ marginBottom: '1.25rem' }}>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', fontWeight: 400 }}>
                    Payment Method
                  </h2>
                  <span className="flex-center text-muted" style={{ fontSize: '0.78rem', gap: '0.35rem' }}>
                    <Lock size={14} /> Encrypted (Mock Demo)
                  </span>
                </div>

                <div className="flex-center flex-wrap" style={{ gap: '0.6rem', marginBottom: '1rem' }}>
                  {[
                    { id: 'card', label: 'Credit / Debit / HSA Card' },
                    { id: 'cod', label: 'Pay on Courier Delivery' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className={`filter-chip ${form.paymentMethod === m.id ? 'filter-chip--active' : ''}`}
                      onClick={() => updateField('paymentMethod', m.id)}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {form.paymentMethod === 'card' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div className="field">
                      <label className="field-label" htmlFor="chk-card">Card Number</label>
                      <input
                        id="chk-card"
                        className={`input font-mono ${errors.cardNumber ? 'input--error' : ''}`}
                        value={form.cardNumber}
                        onChange={(e) => updateField('cardNumber', e.target.value)}
                        placeholder="4242 4242 4242 4242"
                        maxLength={19}
                      />
                      {errors.cardNumber && <span className="field-error">{errors.cardNumber}</span>}
                    </div>
                    <div className="form-grid-2">
                      <div className="field">
                        <label className="field-label" htmlFor="chk-exp">Expiry (MM/YY)</label>
                        <input
                          id="chk-exp"
                          className={`input font-mono ${errors.cardExpiry ? 'input--error' : ''}`}
                          value={form.cardExpiry}
                          onChange={(e) => updateField('cardExpiry', e.target.value)}
                          placeholder="09/29"
                          maxLength={5}
                        />
                        {errors.cardExpiry && <span className="field-error">{errors.cardExpiry}</span>}
                      </div>
                      <div className="field">
                        <label className="field-label" htmlFor="chk-cvc">Security Code</label>
                        <input
                          id="chk-cvc"
                          className={`input font-mono ${errors.cardCvc ? 'input--error' : ''}`}
                          value={form.cardCvc}
                          onChange={(e) => updateField('cardCvc', e.target.value)}
                          placeholder="123"
                          maxLength={4}
                        />
                        {errors.cardCvc && <span className="field-error">{errors.cardCvc}</span>}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <aside className="summary-card">
              <h3>Review Order</h3>
              <div style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
                {cartItems.map(({ product, qty, lineTotal }) => (
                  <div key={product.id} className="flex-between" style={{ fontSize: '0.86rem', alignItems: 'flex-start' }}>
                    <div>
                      <strong>{product.name}</strong>
                      <div className="text-muted" style={{ fontSize: '0.76rem' }}>
                        {qty} × {product.strength} {product.rxRequired ? '· Rx' : ''}
                      </div>
                    </div>
                    <span className="font-mono">{formatCurrency(lineTotal)}</span>
                  </div>
                ))}
              </div>

              <div className="mt-3">
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span className="font-mono">{formatCurrency(cartSubtotal)}</span>
                </div>
                <div className="summary-row">
                  <span>Shipping</span>
                  <span className="font-mono">{shippingCost === 0 ? 'Free' : formatCurrency(shippingCost)}</span>
                </div>
                <div className="summary-row">
                  <span>Tax</span>
                  <span className="font-mono">{formatCurrency(cartTax)}</span>
                </div>
                <div className="summary-row summary-row--total">
                  <span>Total</span>
                  <span className="font-mono">{formatCurrency(orderTotal)}</span>
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-block btn-lg mt-6">
                {cartHasRx ? 'Authorize & Submit for Rx Review' : 'Place Order'}
              </button>

              <p className="flex-center text-muted mt-4" style={{ fontSize: '0.76rem', gap: '0.4rem', justifyContent: 'center' }}>
                <ShieldCheck size={14} /> Protected by HIPAA-compliant storage
              </p>
            </aside>
          </form>
        </div>
      </section>
    </AnimatedPage>
  );
}
