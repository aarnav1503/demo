import { Link } from 'react-router-dom';
import {
  DollarSign,
  FileCheck2,
  PackageCheck,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { AnimatedPage } from '../../components/common/AnimatedPage';
import { StatusPill } from '../../components/common/StatusPill';
import { MONTHLY_REVENUE, CATEGORY_SHARE } from '../../data/analytics';
import { formatCurrency, expiryTone, formatDate } from '../../utils/format';

export function AdminDashboardPage() {
  const { orders, products, prescriptions } = useStore();

  const monthlyTotal = MONTHLY_REVENUE[MONTHLY_REVENUE.length - 1];
  const pendingRx = prescriptions.filter(
    (rx) => rx.status === 'pending' || rx.status === 'under_review' || rx.status === 'action_required'
  );
  const lowStock = products.filter((p) => p.stock <= p.reorderLevel);
  const nearExpiry = products.filter((p) => expiryTone(p.expiryDate).days <= 150);
  const maxVal = Math.max(...MONTHLY_REVENUE.map((d) => d.rx + d.otc));

  return (
    <AnimatedPage>
      <div className="admin-page-head">
        <div>
          <h1>Operations Overview</h1>
          <p>Real-time dispensary throughput, prescription verification queue, and batch health.</p>
        </div>
        <div className="flex-center flex-wrap" style={{ gap: '0.6rem' }}>
          <Link to="/admin/prescriptions" className="btn btn-rx btn-sm">
            Review {pendingRx.length} Prescriptions
          </Link>
          <Link to="/admin/products" className="btn btn-primary btn-sm">
            Manage Products
          </Link>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-card__top">
            <span>Monthly Revenue (Dec)</span>
            <span className="kpi-card__icon"><DollarSign size={16} /></span>
          </div>
          <div className="kpi-card__val">{formatCurrency(monthlyTotal.rx + monthlyTotal.otc)}</div>
          <div className="kpi-card__delta text-success">
            <TrendingUp size={13} /> +14.2% vs November
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card__top">
            <span>Rx Queue Needing Action</span>
            <span className="kpi-card__icon" style={{ color: 'var(--rx)' }}><FileCheck2 size={16} /></span>
          </div>
          <div className="kpi-card__val">{pendingRx.length}</div>
          <div className="kpi-card__delta">Median review SLA: 18 min</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card__top">
            <span>Active Orders</span>
            <span className="kpi-card__icon"><PackageCheck size={16} /></span>
          </div>
          <div className="kpi-card__val">{orders.length}</div>
          <div className="kpi-card__delta">
            {orders.filter((o) => o.status === 'delivered').length} delivered this cycle
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-card__top">
            <span>Low Stock / Expiry Watch</span>
            <span className="kpi-card__icon" style={{ color: 'var(--warning)' }}><AlertTriangle size={16} /></span>
          </div>
          <div className="kpi-card__val">{lowStock.length} / {nearExpiry.length}</div>
          <div className="kpi-card__delta">Reorder &amp; ≤5 mo expiry alerts</div>
        </div>
      </div>

      {/* Charts */}
      <div className="admin-grid-2">
        <section className="admin-card">
          <div className="admin-card__head">
            <h2>Revenue Split — Rx vs OTC (6 Months)</h2>
            <Link to="/admin/reports" className="btn btn-ghost btn-sm">
              Full Report <ArrowRight size={14} />
            </Link>
          </div>
          <div className="admin-card__body">
            <svg viewBox="0 0 600 220" className="chart-svg" role="img" aria-label="Monthly revenue bar chart">
              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const y = 185 - t * 155;
                return (
                  <g key={t}>
                    <line x1="48" y1={y} x2="585" y2={y} stroke="#d4e0e2" strokeDasharray="3 4" />
                    <text x="40" y={y + 4} textAnchor="end" fontSize="10" fill="#526a70" fontFamily="DM Mono, monospace">
                      {Math.round((maxVal * t) / 1000)}k
                    </text>
                  </g>
                );
              })}
              {MONTHLY_REVENUE.map((d, idx) => {
                const x = 78 + idx * 84;
                const rxH = (d.rx / maxVal) * 155;
                const otcH = (d.otc / maxVal) * 155;
                return (
                  <g key={d.month}>
                    <rect x={x} y={185 - otcH} width="24" height={otcH} rx="4" fill="#0e6b73" />
                    <rect x={x + 28} y={185 - rxH} width="24" height={rxH} rx="4" fill="#c24c22" />
                    <text x={x + 26} y="206" textAnchor="middle" fontSize="11" fill="#354e54" fontFamily="DM Mono, monospace">
                      {d.month}
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="chart-legend">
              <span><span className="legend-dot" style={{ background: '#0e6b73' }} />OTC &amp; Healthcare</span>
              <span><span className="legend-dot" style={{ background: '#c24c22' }} />Prescription (Rx)</span>
            </div>
          </div>
        </section>

        <section className="admin-card">
          <div className="admin-card__head">
            <h2>Category Mix</h2>
          </div>
          <div className="admin-card__body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {CATEGORY_SHARE.map((cat) => (
              <div key={cat.name}>
                <div className="flex-between" style={{ fontSize: '0.84rem', marginBottom: '0.35rem' }}>
                  <span>{cat.name}</span>
                  <span className="font-mono">{cat.pct}%</span>
                </div>
                <div className="meter-track">
                  <div className="meter-fill" style={{ width: `${cat.pct}%`, background: cat.color }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Recent Orders + Expiry Watch */}
      <div className="admin-grid-2" style={{ marginBottom: 0 }}>
        <section className="admin-card">
          <div className="admin-card__head">
            <h2>Recent Orders</h2>
            <Link to="/admin/orders" className="btn btn-ghost btn-sm">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Patient</th>
                  <th>Rx Status</th>
                  <th>Order Status</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 5).map((o) => (
                  <tr key={o.id}>
                    <td className="font-mono">{o.id}</td>
                    <td>{o.customerName}</td>
                    <td><StatusPill status={o.rxStatus} /></td>
                    <td><StatusPill status={o.status} /></td>
                    <td className="font-mono">{formatCurrency(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="admin-card">
          <div className="admin-card__head">
            <h2>Batch Expiry Watch</h2>
            <Link to="/admin/inventory" className="btn btn-ghost btn-sm">
              Ledger <ArrowRight size={14} />
            </Link>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Batch</th>
                  <th>Expiry</th>
                </tr>
              </thead>
              <tbody>
                {nearExpiry.slice(0, 5).map((p) => {
                  const exp = expiryTone(p.expiryDate);
                  return (
                    <tr key={p.id}>
                      <td>
                        <div style={{ fontWeight: 550 }}>{p.name}</div>
                        <div className="text-muted" style={{ fontSize: '0.76rem' }}>{p.stock} units left</div>
                      </td>
                      <td className="font-mono" style={{ fontSize: '0.78rem' }}>{p.batchNumber}</td>
                      <td>
                        <div className="font-mono" style={{ fontSize: '0.78rem' }}>{formatDate(p.expiryDate)}</div>
                        <span className={`badge badge-${exp.tone}`} style={{ marginTop: 4 }}>{exp.label}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AnimatedPage>
  );
}
