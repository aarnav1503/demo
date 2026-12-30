import { Link } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight, FileUp, FileCheck2, AlertTriangle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { AnimatedPage } from '../../components/common/AnimatedPage';
import { EmptyState, QuantityStepper } from '../../components/common/UI';
import { StatusPill } from '../../components/common/StatusPill';
import { formatCurrency } from '../../utils/format';

export function CartPage() {
  const {
    cartItems,
    cartSubtotal,
    cartShipping,
    cartTax,
    cartTotal,
    cartHasRx,
    prescriptions,
    attachedRxId,
    setAttachedRxId,
    updateCartQty,
    removeFromCart,
    clearCart,
    openRxModal,
  } = useStore();

  const selectedRx = prescriptions.find((rx) => rx.id === attachedRxId);

  return (
    <AnimatedPage>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <div>
            <span className="eyebrow">Dispensary Bag</span>
            <h1>Shopping Cart</h1>
            <p>Review formulations, stock availability, and any required prescription verification prior to checkout.</p>
          </div>
          {cartItems.length > 0 && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearCart}>
              Clear Bag
            </button>
          )}
        </div>
      </section>

      <section className="content-section">
        <div className="container">
          {cartItems.length === 0 ? (
            <EmptyState
              icon={<ShoppingBag size={26} />}
              title="Your shopping bag is empty"
              description="Add over-the-counter healthcare items or attach a prescription for pharmacist-verified medications."
              action={
                <div className="flex-center flex-wrap" style={{ gap: '0.6rem' }}>
                  <Link to="/medicines" className="btn btn-primary">Browse Medicines</Link>
                  <Link to="/healthcare" className="btn btn-outline">Explore Healthcare</Link>
                </div>
              }
            />
          ) : (
            <div className="checkout-grid">
              <div>
                {cartHasRx && (
                  <div className="pdp-rx-panel" style={{ marginTop: 0, marginBottom: '1.25rem' }}>
                    <div className="flex-between flex-wrap" style={{ gap: '0.75rem' }}>
                      <div className="flex-center" style={{ gap: '0.5rem', color: 'var(--rx)', fontWeight: 600 }}>
                        {selectedRx ? <FileCheck2 size={18} /> : <AlertTriangle size={18} />}
                        Prescription Verification Required
                      </div>
                      {selectedRx && <StatusPill status={selectedRx.status} />}
                    </div>
                    <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', marginTop: '0.45rem' }}>
                      Your bag contains one or more prescription-only medicines. Select a prescription on file or upload a new document before dispatching.
                    </p>
                    <div className="mt-4 flex-center flex-wrap" style={{ gap: '0.65rem' }}>
                      <button type="button" className="btn btn-rx btn-sm" onClick={() => openRxModal(null)}>
                        <FileUp size={14} /> Upload Prescription
                      </button>
                      <select
                        className="select"
                        style={{ minHeight: 36, width: 'auto', minWidth: 230, fontSize: '0.84rem' }}
                        value={attachedRxId || ''}
                        onChange={(e) => setAttachedRxId(e.target.value || null)}
                        aria-label="Choose prescription on file"
                      >
                        <option value="">Select prescription on file...</option>
                        {prescriptions.map((rx) => (
                          <option key={rx.id} value={rx.id}>
                            {rx.id} · {rx.patientName} ({rx.status.replace('_', ' ')})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {cartItems.map(({ product, qty, lineTotal }) => (
                  <article key={product.id} className="cart-row">
                    <Link to={`/product/${product.id}`}>
                      <img src={product.image} alt={product.name} className="cart-row__img" />
                    </Link>
                    <div>
                      <div className="flex-center flex-wrap" style={{ gap: '0.4rem', marginBottom: '0.25rem' }}>
                        <span className={`badge ${product.rxRequired ? 'badge-rx' : 'badge-otc'}`}>
                          {product.rxRequired ? 'Rx Required' : 'OTC'}
                        </span>
                        <span className="font-mono text-muted" style={{ fontSize: '0.72rem' }}>
                          {product.batchNumber}
                        </span>
                      </div>
                      <Link to={`/product/${product.id}`} className="cart-row__title">
                        {product.name}
                      </Link>
                      <div className="cart-row__meta">
                        {product.strength} · {product.form} · {formatCurrency(product.price)} each
                      </div>
                    </div>

                    <div className="cart-row__aside">
                      <span className="font-mono" style={{ fontSize: '1.02rem', fontWeight: 500 }}>
                        {formatCurrency(lineTotal)}
                      </span>
                      <div className="flex-center" style={{ gap: '0.5rem' }}>
                        <QuantityStepper
                          value={qty}
                          max={product.stock}
                          onChange={(next) => updateCartQty(product.id, next)}
                        />
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => removeFromCart(product.id)}
                          aria-label={`Remove ${product.name}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <aside className="summary-card">
                <h3>Order Summary</h3>
                <div className="mt-4">
                  <div className="summary-row">
                    <span>Subtotal</span>
                    <span className="font-mono">{formatCurrency(cartSubtotal)}</span>
                  </div>
                  <div className="summary-row">
                    <span>Climate-safe shipping</span>
                    <span className="font-mono">{cartShipping === 0 ? 'Free' : formatCurrency(cartShipping)}</span>
                  </div>
                  <div className="summary-row">
                    <span>Estimated tax (8%)</span>
                    <span className="font-mono">{formatCurrency(cartTax)}</span>
                  </div>
                  <div className="summary-row summary-row--total">
                    <span>Total</span>
                    <span className="font-mono">{formatCurrency(cartTotal)}</span>
                  </div>
                </div>

                <Link to="/checkout" className="btn btn-primary btn-block btn-lg mt-6">
                  Continue to Checkout <ArrowRight size={17} />
                </Link>
                <Link to="/medicines" className="btn btn-outline btn-block mt-3">
                  Continue Shopping
                </Link>
              </aside>
            </div>
          )}
        </div>
      </section>
    </AnimatedPage>
  );
}
