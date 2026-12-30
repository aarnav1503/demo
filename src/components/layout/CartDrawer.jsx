import { Link, useNavigate } from 'react-router-dom';
import { X, Trash2, ShoppingBag, FileCheck2, AlertTriangle, ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { QuantityStepper } from '../common/UI';
import { formatCurrency } from '../../utils/format';

export function CartDrawer() {
  const {
    isCartOpen,
    setIsCartOpen,
    cartItems,
    cartSubtotal,
    cartShipping,
    cartHasRx,
    attachedRxId,
    updateCartQty,
    removeFromCart,
    openRxModal,
  } = useStore();
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  const freeShippingRemaining = Math.max(0, 65 - cartSubtotal);

  return (
    <>
      <div className="drawer-backdrop" onClick={() => setIsCartOpen(false)} />
      <aside className="drawer-panel drawer-panel--right" role="dialog" aria-modal="true" aria-label="Shopping bag">
        <div className="drawer-header">
          <h2>Your Bag ({cartItems.reduce((s, i) => s + i.qty, 0)})</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close bag"
          >
            <X size={20} />
          </button>
        </div>

        <div className="drawer-body">
          {cartItems.length === 0 ? (
            <div className="empty-state" style={{ border: 'none', paddingBlock: '3rem' }}>
              <div className="empty-state__icon">
                <ShoppingBag size={24} />
              </div>
              <h3>Your bag is empty</h3>
              <p>Explore pharmacist-verified medicines, supplements, and everyday clinical tools.</p>
              <Link
                to="/medicines"
                className="btn btn-primary btn-sm"
                onClick={() => setIsCartOpen(false)}
              >
                Browse Medicines
              </Link>
            </div>
          ) : (
            <>
              <div style={{ marginBottom: '1rem' }}>
                <div className="flex-between" style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', marginBottom: '0.4rem' }}>
                  <span>
                    {freeShippingRemaining > 0
                      ? `Add ${formatCurrency(freeShippingRemaining)} for free cold-chain shipping`
                      : 'Unlocked free cold-chain delivery'}
                  </span>
                  <span className="font-mono">{Math.min(100, Math.round((cartSubtotal / 65) * 100))}%</span>
                </div>
                <div className="meter-track">
                  <div
                    className="meter-fill"
                    style={{ width: `${Math.min(100, (cartSubtotal / 65) * 100)}%` }}
                  />
                </div>
              </div>

              {cartHasRx && (
                <div className="cart-rx-notice">
                  {attachedRxId ? (
                    <FileCheck2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                  ) : (
                    <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                  )}
                  <div>
                    <strong>Prescription item in bag.</strong>{' '}
                    {attachedRxId ? (
                      <>Linked Rx: <span className="font-mono">{attachedRxId}</span>.</>
                    ) : (
                      <>
                        A valid prescription must be uploaded before dispatch.{' '}
                        <button
                          type="button"
                          onClick={() => {
                            setIsCartOpen(false);
                            openRxModal(null);
                          }}
                          style={{
                            background: 'none',
                            border: 0,
                            padding: 0,
                            color: 'var(--rx)',
                            textDecoration: 'underline',
                            fontWeight: 600,
                          }}
                        >
                          Upload now
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}

              {cartItems.map(({ product, qty, lineTotal }) => (
                <div key={product.id} className="cart-drawer-item">
                  <Link
                    to={`/product/${product.id}`}
                    onClick={() => setIsCartOpen(false)}
                  >
                    <img src={product.image} alt={product.name} className="cart-drawer-item__img" />
                  </Link>
                  <div>
                    <div className="cart-drawer-item__top">
                      <div>
                        <Link
                          to={`/product/${product.id}`}
                          className="cart-drawer-item__title"
                          onClick={() => setIsCartOpen(false)}
                        >
                          {product.name}
                        </Link>
                        <div className="cart-drawer-item__sub">
                          {product.strength} · {product.rxRequired ? 'Rx Required' : 'OTC'}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ width: 30, height: 30 }}
                        onClick={() => removeFromCart(product.id)}
                        aria-label={`Remove ${product.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                    <div className="cart-drawer-item__bottom">
                      <QuantityStepper
                        value={qty}
                        max={product.stock}
                        onChange={(next) => updateCartQty(product.id, next)}
                      />
                      <span className="font-mono" style={{ fontSize: '0.9rem', fontWeight: 500 }}>
                        {formatCurrency(lineTotal)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="drawer-footer">
            <div className="summary-row" style={{ paddingBlock: '0.25rem' }}>
              <span>Subtotal</span>
              <span className="font-mono">{formatCurrency(cartSubtotal)}</span>
            </div>
            <div className="summary-row" style={{ paddingBlock: '0.25rem', marginBottom: '0.9rem' }}>
              <span>Shipping</span>
              <span className="font-mono">{cartShipping === 0 ? 'Free' : formatCurrency(cartShipping)}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              <button
                type="button"
                className="btn btn-primary btn-block"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/checkout');
                }}
              >
                Proceed to Checkout <ArrowRight size={16} />
              </button>
              <button
                type="button"
                className="btn btn-outline btn-block btn-sm"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/cart');
                }}
              >
                View Full Bag
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
