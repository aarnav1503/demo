import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ChevronRight,
  FileUp,
  Heart,
  ShieldCheck,
  Thermometer,
  CheckCircle2,
  AlertTriangle,
  Plus,
  ShoppingBag,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { AnimatedPage } from '../../components/common/AnimatedPage';
import { EmptyState, QuantityStepper, RatingStars } from '../../components/common/UI';
import { ProductCard } from '../../components/product/ProductCard';
import { formatCurrency, formatDate, stockStatus } from '../../utils/format';

export function ProductDetailsPage() {
  const { id } = useParams();
  const {
    products,
    prescriptions,
    wishlist,
    toggleWishlist,
    addToCart,
    openRxModal,
    attachedRxId,
    setAttachedRxId,
  } = useStore();
  const { pushToast } = useToast();

  const product = useMemo(() => products.find((p) => p.id === id), [products, id]);
  const [qty, setQty] = useState(1);
  const [activeImgIdx, setActiveImgIdx] = useState(0);

  if (!product) {
    return (
      <div className="container" style={{ paddingBlock: '5rem' }}>
        <EmptyState
          title="Formulation not found"
          description="This medicine or product may have been discontinued or moved."
          action={<Link to="/medicines" className="btn btn-primary">Return to Catalogue</Link>}
        />
      </div>
    );
  }

  const gallery = [product.image, product.hoverImage].filter(Boolean);
  const mainImg = gallery[activeImgIdx] || product.image;

  const wished = wishlist.includes(product.id);
  const stock = stockStatus(product.stock, product.reorderLevel);
  const related = products
    .filter((p) => p.id !== product.id && (p.categoryId === product.categoryId || p.catalogType === product.catalogType))
    .slice(0, 4);

  const handleAddToCart = () => {
    if (product.stock <= 0) return;
    if (product.rxRequired) {
      addToCart(product.id, qty, false);
      if (!attachedRxId) {
        openRxModal(product);
        pushToast(`${product.name} added — attach a prescription to release for dispatch.`, 'rx');
      } else {
        pushToast(`${product.name} added and linked to Rx ${attachedRxId}.`, 'rx');
      }
      return;
    }
    addToCart(product.id, qty, true);
    pushToast(`Added ${qty} × ${product.name} to your bag.`, 'success');
  };

  return (
    <AnimatedPage>
      <section className="pdp-section">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <Link to={product.catalogType === 'medicine' ? '/medicines' : '/healthcare'}>
              {product.catalogType === 'medicine' ? 'Medicines' : 'Healthcare'}
            </Link>
            <ChevronRight size={14} aria-hidden="true" />
            <span style={{ color: 'var(--ink)' }}>{product.name}</span>
          </nav>

          <div className="pdp-grid">
            <div style={{ position: 'sticky', top: 'calc(var(--nav-height) + 1.5rem)' }}>
              <div className="pdp-media" style={{ position: 'relative', top: 0 }}>
                <img
                  key={mainImg}
                  src={mainImg}
                  alt={product.name}
                  style={{ animation: 'spotlightReveal 420ms var(--ease-out)' }}
                />
                <div className="photo-sheen" aria-hidden="true" />
              </div>
              {gallery.length > 1 && (
                <div className="flex-center mt-3" style={{ gap: '0.65rem' }}>
                  {gallery.map((src, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setActiveImgIdx(i)}
                      aria-label={`View image ${i + 1}`}
                      style={{
                        width: 72,
                        height: 72,
                        padding: 0,
                        borderRadius: 'var(--radius-sm)',
                        overflow: 'hidden',
                        border: i === activeImgIdx ? '2px solid var(--brand)' : '1px solid var(--border)',
                        background: 'var(--surface-alt)',
                        opacity: i === activeImgIdx ? 1 : 0.72,
                        transition: 'all 180ms ease',
                      }}
                    >
                      <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="flex-center flex-wrap" style={{ gap: '0.5rem' }}>
                <span className={`badge ${product.rxRequired ? 'badge-rx' : 'badge-otc'}`}>
                  {product.rxRequired ? 'Prescription Required' : 'Over-the-Counter'}
                </span>
                <span className={`badge badge-${stock.tone}`}>{stock.label}</span>
                <span className="font-mono text-muted" style={{ fontSize: '0.75rem' }}>
                  SKU {product.sku}
                </span>
              </div>

              <h1 className="pdp-title">{product.name}</h1>
              <p className="text-muted" style={{ marginTop: '0.35rem', fontSize: '0.96rem' }}>
                {product.genericName} · {product.strength} · {product.form}
              </p>

              <div className="pdp-price-row">
                <span className="pdp-price">{formatCurrency(product.price)}</span>
                <RatingStars rating={product.rating} count={product.reviewCount} />
              </div>

              <p className="pdp-desc">{product.description}</p>

              <div className="pdp-clinical-box">
                <div>
                  <div className="pdp-clinical-item__label">Active Batch</div>
                  <div className="pdp-clinical-item__val font-mono">{product.batchNumber}</div>
                </div>
                <div>
                  <div className="pdp-clinical-item__label">Lot Expiry</div>
                  <div className="pdp-clinical-item__val font-mono">{formatDate(product.expiryDate)}</div>
                </div>
                <div>
                  <div className="pdp-clinical-item__label">Storage Condition</div>
                  <div className="pdp-clinical-item__val">{product.storageTemp}</div>
                </div>
                <div>
                  <div className="pdp-clinical-item__label">Available Units</div>
                  <div className="pdp-clinical-item__val font-mono">{product.stock} units</div>
                </div>
              </div>

              {product.rxRequired && (
                <div className="pdp-rx-panel">
                  <div className="flex-center" style={{ gap: '0.45rem', color: 'var(--rx)', fontWeight: 600, fontSize: '0.9rem' }}>
                    <AlertTriangle size={17} /> Pharmacist Verification Required
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--ink-secondary)', marginTop: '0.45rem', lineHeight: 1.55 }}>
                    This medicine cannot be freely dispatched without a valid prescription. Upload a new Rx scan or select a verified prescription on file.
                  </p>
                  <div className="mt-4 flex-center flex-wrap" style={{ gap: '0.6rem' }}>
                    <button type="button" className="btn btn-rx btn-sm" onClick={() => openRxModal(product)}>
                      <FileUp size={14} /> Upload New Rx
                    </button>
                    {prescriptions.length > 0 && (
                      <select
                        className="select"
                        style={{ minHeight: 36, width: 'auto', fontSize: '0.82rem' }}
                        value={attachedRxId || ''}
                        onChange={(e) => setAttachedRxId(e.target.value || null)}
                        aria-label="Select existing prescription"
                      >
                        <option value="">Attach existing Rx...</option>
                        {prescriptions.map((rx) => (
                          <option key={rx.id} value={rx.id}>
                            {rx.id} — {rx.patientName} ({rx.status})
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
              )}

              <div className="pdp-actions">
                {product.stock > 0 && (
                  <QuantityStepper
                    value={qty}
                    max={product.stock}
                    onChange={setQty}
                  />
                )}
                <button
                  type="button"
                  className={`btn ${product.rxRequired ? 'btn-rx' : 'btn-primary'} btn-lg`}
                  style={{ flex: 1, minWidth: 200 }}
                  disabled={product.stock <= 0}
                  onClick={handleAddToCart}
                >
                  {product.stock <= 0 ? (
                    'Currently Out of Stock'
                  ) : product.rxRequired ? (
                    <>
                      <ShoppingBag size={17} /> Add with Rx Verification
                    </>
                  ) : (
                    <>
                      <Plus size={17} /> Add to Bag — {formatCurrency(product.price * qty)}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className="icon-btn icon-btn--bordered"
                  style={{ width: 50, height: 50 }}
                  onClick={() => {
                    toggleWishlist(product.id);
                    pushToast(wished ? 'Removed from wishlist.' : 'Saved to wishlist.', 'info');
                  }}
                  aria-label="Toggle wishlist"
                  aria-pressed={wished}
                >
                  <Heart size={19} fill={wished ? 'var(--rx)' : 'none'} color={wished ? 'var(--rx)' : 'currentColor'} />
                </button>
              </div>

              <div className="flex-center flex-wrap mt-6" style={{ gap: '1.25rem', fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                <span className="flex-center" style={{ gap: '0.35rem' }}>
                  <ShieldCheck size={15} style={{ color: 'var(--brand)' }} /> Manufacturer: {product.manufacturer}
                </span>
                <span className="flex-center" style={{ gap: '0.35rem' }}>
                  <Thermometer size={15} style={{ color: 'var(--brand)' }} /> Climate-safe shipping
                </span>
                <span className="flex-center" style={{ gap: '0.35rem' }}>
                  <CheckCircle2 size={15} style={{ color: 'var(--brand)' }} /> Free delivery over $65
                </span>
              </div>

              <div className="pdp-accordion">
                <details open>
                  <summary>Directions &amp; Usage <span>+</span></summary>
                  <p>{product.directions}</p>
                </details>
                <details>
                  <summary>Safety Warnings &amp; Contraindications <span>+</span></summary>
                  <p>{product.warnings}</p>
                </details>
                <details>
                  <summary>Cold-Chain Dispatch &amp; Returns <span>+</span></summary>
                  <p>
                    All orders leave our licensed Oregon dispensary in sealed UV-protective packaging. For patient safety, dispensed prescription items cannot be returned once they leave temperature control.
                  </p>
                </details>
              </div>
            </div>
          </div>

          {related.length > 0 && (
            <div style={{ marginTop: 'var(--space-20)' }}>
              <div className="section-header-row">
                <div>
                  <span className="eyebrow">Related Shelf</span>
                  <h2 className="section-heading mt-3">Frequently paired with</h2>
                </div>
              </div>
              <div className="product-grid">
                {related.map((item) => (
                  <ProductCard key={item.id} product={item} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </AnimatedPage>
  );
}
