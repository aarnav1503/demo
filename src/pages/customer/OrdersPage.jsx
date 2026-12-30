import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Truck, FileUp } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { AnimatedPage } from '../../components/common/AnimatedPage';
import { EmptyState } from '../../components/common/UI';
import { StatusPill } from '../../components/common/StatusPill';
import { formatCurrency, formatDate } from '../../utils/format';

export function OrdersPage() {
  const { orders, openRxModal } = useStore();
  const [filter, setFilter] = useState('all');

  const filtered = orders.filter((o) => {
    if (filter === 'all') return true;
    return o.status === filter;
  });

  const stepDone = (order, idx) => {
    const rank = {
      on_hold: 1,
      rx_review: 1,
      processing: 2,
      dispatched: 3,
      delivered: 4,
    };
    return (rank[order.status] || 1) >= idx;
  };

  return (
    <AnimatedPage>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <div>
            <span className="eyebrow">Order &amp; Rx Tracking</span>
            <h1>My Orders</h1>
            <p>Track prescription review status, lot numbers dispatched, and climate-safe courier updates.</p>
          </div>
          <Link to="/medicines" className="btn btn-primary">Order Refill</Link>
        </div>
      </section>

      <section className="content-section">
        <div className="container">
          <div className="chip-row">
            {[
              { id: 'all', label: `All (${orders.length})` },
              { id: 'rx_review', label: 'Rx Review' },
              { id: 'processing', label: 'Processing' },
              { id: 'dispatched', label: 'Dispatched' },
              { id: 'delivered', label: 'Delivered' },
              { id: 'on_hold', label: 'On Hold' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                className={`filter-chip ${filter === f.id ? 'filter-chip--active' : ''}`}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={<Package size={24} />}
              title="No orders in this status"
              description="Try another filter or browse our dispensary catalog to place your first order."
              action={<Link to="/medicines" className="btn btn-outline">Browse Medicines</Link>}
            />
          ) : (
            filtered.map((order) => (
              <article key={order.id} className="order-card">
                <div className="order-card__head">
                  <div className="flex-center flex-wrap" style={{ gap: '1rem' }}>
                    <div>
                      <div className="font-mono text-muted" style={{ fontSize: '0.68rem', textTransform: 'uppercase' }}>Order ID</div>
                      <strong className="font-mono">{order.id}</strong>
                    </div>
                    <div>
                      <div className="font-mono text-muted" style={{ fontSize: '0.68rem', textTransform: 'uppercase' }}>Date</div>
                      <span style={{ fontSize: '0.88rem' }}>{formatDate(order.date)}</span>
                    </div>
                    <div>
                      <div className="font-mono text-muted" style={{ fontSize: '0.68rem', textTransform: 'uppercase' }}>Total</div>
                      <strong className="font-mono">{formatCurrency(order.total)}</strong>
                    </div>
                  </div>
                  <div className="flex-center flex-wrap" style={{ gap: '0.5rem' }}>
                    <StatusPill status={order.status} />
                    <StatusPill status={order.rxStatus} />
                  </div>
                </div>

                <div className="order-card__body">
                  <div className="flex-between flex-wrap" style={{ gap: '1rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                      {order.items.map((item, i) => (
                        <div key={i} className="flex-center flex-wrap" style={{ gap: '0.5rem', fontSize: '0.9rem' }}>
                          <strong>{item.qty} × {item.name}</strong>
                          <span className="text-muted">{item.strength}</span>
                          <span className="font-mono text-muted" style={{ fontSize: '0.72rem' }}>LOT {item.batch}</span>
                          {item.rxRequired && <span className="badge badge-rx">Rx</span>}
                        </div>
                      ))}
                    </div>

                    <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', textAlign: 'right' }}>
                      <div className="flex-center" style={{ gap: '0.35rem', justifyContent: 'flex-end' }}>
                        <Truck size={14} /> {order.courier}
                      </div>
                      <div className="font-mono text-muted mt-2" style={{ fontSize: '0.75rem' }}>
                        {order.trackingCode}
                      </div>
                    </div>
                  </div>

                  <div className="order-timeline">
                    <div className={`timeline-step ${stepDone(order, 1) ? 'timeline-step--done' : ''}`}>
                      01 · Order Placed
                    </div>
                    <div className={`timeline-step ${stepDone(order, 2) ? 'timeline-step--done' : ''}`}>
                      02 · Rx Cleared &amp; Packed
                    </div>
                    <div className={`timeline-step ${stepDone(order, 3) ? 'timeline-step--done' : ''}`}>
                      03 · Cold-Chain Dispatch
                    </div>
                    <div className={`timeline-step ${stepDone(order, 4) ? 'timeline-step--done' : ''}`}>
                      04 · Delivered
                    </div>
                  </div>

                  {order.rxStatus === 'action_required' && (
                    <div className="cart-rx-notice mt-4" style={{ marginBottom: 0 }}>
                      <FileUp size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                      <div className="flex-between flex-wrap" style={{ flex: 1, gap: '0.75rem' }}>
                        <span>Pharmacist requested a clearer prescription scan to release this order.</span>
                        <button type="button" className="btn btn-rx btn-sm" onClick={() => openRxModal(null)}>
                          Re-upload Rx
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </AnimatedPage>
  );
}
