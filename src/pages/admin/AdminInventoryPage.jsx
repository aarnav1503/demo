import { useMemo, useState } from 'react';
import { Boxes, AlertTriangle, CalendarClock, Plus } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { AnimatedPage } from '../../components/common/AnimatedPage';
import { expiryTone, formatDate, stockStatus } from '../../utils/format';

export function AdminInventoryPage() {
  const { products, updateProduct } = useStore();
  const { pushToast } = useToast();
  const [filter, setFilter] = useState('all');

  const rows = useMemo(() => {
    return products.filter((p) => {
      if (filter === 'low') return p.stock <= p.reorderLevel;
      if (filter === 'expiry') return expiryTone(p.expiryDate).days <= 180;
      if (filter === 'out') return p.stock <= 0;
      return true;
    });
  }, [products, filter]);

  const totalUnits = products.reduce((sum, p) => sum + p.stock, 0);
  const lowCount = products.filter((p) => p.stock <= p.reorderLevel).length;
  const expCount = products.filter((p) => expiryTone(p.expiryDate).days <= 180).length;

  const restock = (p, delta) => {
    updateProduct(p.id, { stock: Math.max(0, p.stock + delta) });
    pushToast(`Adjusted ${p.name} batch ${p.batchNumber} (+${delta} units).`, 'success');
  };

  return (
    <AnimatedPage>
      <div className="admin-page-head">
        <div>
          <h1>Inventory, Batches &amp; Expiry</h1>
          <p>Lot-level stock telemetry, reorder thresholds, and cold-chain storage tracking.</p>
        </div>
      </div>

      <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
        <div className="kpi-card">
          <div className="kpi-card__top">
            <span>Total Units On Hand</span>
            <span className="kpi-card__icon"><Boxes size={16} /></span>
          </div>
          <div className="kpi-card__val">{totalUnits.toLocaleString()}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card__top">
            <span>Below Reorder Threshold</span>
            <span className="kpi-card__icon" style={{ color: 'var(--warning)' }}><AlertTriangle size={16} /></span>
          </div>
          <div className="kpi-card__val">{lowCount}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card__top">
            <span>Expiring Within 6 Months</span>
            <span className="kpi-card__icon" style={{ color: 'var(--danger)' }}><CalendarClock size={16} /></span>
          </div>
          <div className="kpi-card__val">{expCount}</div>
        </div>
      </div>

      <section className="admin-card">
        <div className="admin-toolbar">
          <div className="flex-center flex-wrap" style={{ gap: '0.45rem' }}>
            {[
              { id: 'all', label: `All Batches (${products.length})` },
              { id: 'low', label: `Low Stock (${lowCount})` },
              { id: 'expiry', label: `Expiring Soon (${expCount})` },
              { id: 'out', label: 'Out of Stock' },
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
                <th>Formulation</th>
                <th>Batch / Lot</th>
                <th>Storage</th>
                <th>Expiry Date</th>
                <th>Stock / Reorder</th>
                <th>Quick Restock</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => {
                const st = stockStatus(p.stock, p.reorderLevel);
                const exp = expiryTone(p.expiryDate);
                return (
                  <tr key={p.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{p.name}</div>
                      <div className="font-mono text-muted" style={{ fontSize: '0.72rem' }}>
                        {p.sku} · {p.rxRequired ? 'Rx' : 'OTC'}
                      </div>
                    </td>
                    <td className="font-mono">{p.batchNumber}</td>
                    <td style={{ fontSize: '0.82rem' }}>{p.storageTemp}</td>
                    <td>
                      <div className="font-mono" style={{ fontSize: '0.82rem' }}>{formatDate(p.expiryDate)}</div>
                      <span className={`badge badge-${exp.tone}`} style={{ marginTop: 4 }}>{exp.label}</span>
                    </td>
                    <td>
                      <div className="flex-center" style={{ gap: '0.5rem' }}>
                        <strong className="font-mono">{p.stock}</strong>
                        <span className="text-muted" style={{ fontSize: '0.76rem' }}>/ min {p.reorderLevel}</span>
                      </div>
                      <div className="meter-track mt-2" style={{ maxWidth: 130 }}>
                        <div
                          className={`meter-fill ${st.tone === 'danger' ? 'meter-fill--danger' : st.tone === 'warning' ? 'meter-fill--warning' : ''}`}
                          style={{ width: `${Math.min(100, (p.stock / Math.max(p.reorderLevel * 3, 1)) * 100)}%` }}
                        />
                      </div>
                    </td>
                    <td>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => restock(p, 50)}>
                        <Plus size={13} /> +50 Units
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </AnimatedPage>
  );
}
