import { Download } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { AnimatedPage } from '../../components/common/AnimatedPage';
import { MONTHLY_REVENUE, CATEGORY_SHARE, FULFILLMENT_METRICS } from '../../data/analytics';
import { formatCurrency } from '../../utils/format';

export function AdminReportsPage() {
  const { products, orders, prescriptions } = useStore();
  const { pushToast } = useToast();

  const sixMonthRevenue = MONTHLY_REVENUE.reduce((s, r) => s + r.rx + r.otc, 0);
  const sixMonthRx = MONTHLY_REVENUE.reduce((s, r) => s + r.rx, 0);
  const maxVal = Math.max(...MONTHLY_REVENUE.map((d) => d.rx + d.otc));

  const exportCsv = () => {
    const header = 'Month,Rx Revenue,OTC Revenue,Total Revenue\n';
    const rows = MONTHLY_REVENUE.map((r) => `${r.month},${r.rx},${r.otc},${r.rx + r.otc}`).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'veltora-pharmacy-revenue-report.csv';
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Exported CSV revenue report.', 'success');
  };

  return (
    <AnimatedPage>
      <div className="admin-page-head">
        <div>
          <h1>Reports &amp; Clinical Analytics</h1>
          <p>6-month dispensing volume, category revenue share, and pharmacy SLA performance.</p>
        </div>
        <button type="button" className="btn btn-outline" onClick={exportCsv}>
          <Download size={16} /> Export CSV
        </button>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-card__top"><span>6-Month Total Revenue</span></div>
          <div className="kpi-card__val">{formatCurrency(sixMonthRevenue)}</div>
          <div className="kpi-card__delta text-success">Rx share: {Math.round((sixMonthRx / sixMonthRevenue) * 100)}%</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card__top"><span>Catalog Active SKUs</span></div>
          <div className="kpi-card__val">{products.length}</div>
          <div className="kpi-card__delta">{products.filter((p) => p.rxRequired).length} Rx-only formulations</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card__top"><span>Total Orders Logged</span></div>
          <div className="kpi-card__val">{orders.length}</div>
          <div className="kpi-card__delta">Avg order {formatCurrency(orders.reduce((s, o) => s + o.total, 0) / Math.max(orders.length, 1))}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card__top"><span>Verified Prescriptions</span></div>
          <div className="kpi-card__val">{prescriptions.filter((r) => r.status === 'verified').length}</div>
          <div className="kpi-card__delta">of {prescriptions.length} total uploads</div>
        </div>
      </div>

      <div className="admin-grid-2">
        <section className="admin-card">
          <div className="admin-card__head"><h2>Cumulative Monthly Revenue Trend</h2></div>
          <div className="admin-card__body">
            <svg viewBox="0 0 600 220" className="chart-svg" role="img" aria-label="6-month revenue trend line">
              <defs>
                <linearGradient id="areaGreen" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0e6b73" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#0e6b73" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[0, 0.25, 0.5, 0.75, 1].map((t) => {
                const y = 185 - t * 155;
                return (
                  <g key={t}>
                    <line x1="48" y1={y} x2="570" y2={y} stroke="#d4e0e2" strokeDasharray="3 4" />
                    <text x="40" y={y + 4} textAnchor="end" fontSize="10" fill="#526a70" fontFamily="DM Mono, monospace">
                      {Math.round((maxVal * t) / 1000)}k
                    </text>
                  </g>
                );
              })}
              {(() => {
                const pts = MONTHLY_REVENUE.map((d, i) => {
                  const x = 68 + i * 96;
                  const y = 185 - ((d.rx + d.otc) / maxVal) * 155;
                  return { x, y, month: d.month, val: d.rx + d.otc };
                });
                const line = pts.map((p) => `${p.x},${p.y}`).join(' ');
                const area = `68,185 ${line} ${pts[pts.length - 1].x},185`;
                return (
                  <>
                    <polygon points={area} fill="url(#areaGreen)" />
                    <polyline points={line} fill="none" stroke="#0e6b73" strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round" />
                    {pts.map((p) => (
                      <g key={p.month}>
                        <circle cx={p.x} cy={p.y} r="4.5" fill="#ffffff" stroke="#0e6b73" strokeWidth="2.2" />
                        <text x={p.x} y="206" textAnchor="middle" fontSize="11" fill="#354e54" fontFamily="DM Mono, monospace">
                          {p.month}
                        </text>
                      </g>
                    ))}
                  </>
                );
              })()}
            </svg>
          </div>
        </section>

        <section className="admin-card">
          <div className="admin-card__head"><h2>Revenue Share by Department</h2></div>
          <div className="admin-card__body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {CATEGORY_SHARE.map((c) => (
              <div key={c.name}>
                <div className="flex-between" style={{ fontSize: '0.86rem', marginBottom: '0.35rem' }}>
                  <span>{c.name}</span>
                  <strong className="font-mono">{c.pct}%</strong>
                </div>
                <div className="meter-track">
                  <div className="meter-fill" style={{ width: `${c.pct}%`, background: c.color }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="admin-card">
        <div className="admin-card__head"><h2>Clinical &amp; Fulfillment SLAs</h2></div>
        <div className="admin-card__body">
          <div className="kpi-grid" style={{ marginBottom: 0 }}>
            {FULFILLMENT_METRICS.map((m) => (
              <div key={m.label} className="panel-alt" style={{ padding: '1rem' }}>
                <div className="text-muted" style={{ fontSize: '0.8rem' }}>{m.label}</div>
                <div className="font-mono" style={{ fontSize: '1.5rem', fontWeight: 500, marginTop: '0.3rem' }}>{m.value}</div>
                <div className="text-muted" style={{ fontSize: '0.74rem', marginTop: '0.2rem' }}>{m.note}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </AnimatedPage>
  );
}
