import { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { AnimatedPage } from '../../components/common/AnimatedPage';
import { StatusPill } from '../../components/common/StatusPill';
import { formatCurrency, formatDate } from '../../utils/format';

export function AdminOrdersPage() {
  const { orders, updateOrderStatus } = useStore();
  const { pushToast } = useToast();
  const [filter, setFilter] = useState('all');

  const rows = orders.filter((o) => (filter === 'all' ? true : o.status === filter));

  return (
    <AnimatedPage>
      <div className="admin-page-head">
        <div>
          <h1>Order Management</h1>
          <p>Control fulfillment progression, inspect linked prescriptions, and confirm batch dispatch.</p>
        </div>
      </div>

      <section className="admin-card">
        <div className="admin-toolbar">
          <div className="flex-center flex-wrap" style={{ gap: '0.45rem' }}>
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
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Patient</th>
                <th>Items &amp; Batches</th>
                <th>Rx Status</th>
                <th>Total</th>
                <th>Fulfillment Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => (
                <tr key={o.id}>
                  <td>
                    <div className="font-mono" style={{ fontWeight: 600 }}>{o.id}</div>
                    <div className="text-muted" style={{ fontSize: '0.74rem' }}>{formatDate(o.date)}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 550 }}>{o.customerName}</div>
                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>{o.email}</div>
                  </td>
                  <td style={{ fontSize: '0.82rem' }}>
                    {o.items.map((item, idx) => (
                      <div key={idx}>
                        {item.qty}× {item.name}{' '}
                        <span className="font-mono text-muted" style={{ fontSize: '0.7rem' }}>({item.batch})</span>
                      </div>
                    ))}
                  </td>
                  <td>
                    <StatusPill status={o.rxStatus} />
                    {o.prescriptionId && (
                      <div className="font-mono text-muted" style={{ fontSize: '0.7rem', marginTop: 4 }}>
                        {o.prescriptionId}
                      </div>
                    )}
                  </td>
                  <td className="font-mono">{formatCurrency(o.total)}</td>
                  <td>
                    <select
                      className="select"
                      style={{ minHeight: 34, fontSize: '0.8rem', minWidth: 145 }}
                      value={o.status}
                      aria-label={`Update status for order ${o.id}`}
                      onChange={(e) => {
                        updateOrderStatus(o.id, e.target.value);
                        pushToast(`Order ${o.id} marked ${e.target.value.replace('_', ' ')}.`, 'success');
                      }}
                    >
                      <option value="rx_review">Rx Review</option>
                      <option value="processing">Processing</option>
                      <option value="dispatched">Dispatched</option>
                      <option value="delivered">Delivered</option>
                      <option value="on_hold">On Hold</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AnimatedPage>
  );
}
