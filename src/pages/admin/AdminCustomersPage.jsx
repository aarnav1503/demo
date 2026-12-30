import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { AnimatedPage } from '../../components/common/AnimatedPage';
import { StatusPill } from '../../components/common/StatusPill';
import { formatCurrency, formatDate } from '../../utils/format';

export function AdminCustomersPage() {
  const { customers } = useStore();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return customers.filter(
      (c) =>
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q)
    );
  }, [customers, query]);

  return (
    <AnimatedPage>
      <div className="admin-page-head">
        <div>
          <h1>Customer Directory</h1>
          <p>Patient contact records, lifetime spend, active prescriptions, and allergy alerts.</p>
        </div>
      </div>

      <section className="admin-card">
        <div className="admin-toolbar">
          <div className="catalog-search" style={{ maxWidth: 360 }}>
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              className="input"
              style={{ minHeight: 38 }}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search patient name, email, city..."
            />
          </div>
          <span className="font-mono text-muted" style={{ fontSize: '0.78rem' }}>
            {filtered.length} patient records
          </span>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Location</th>
                <th>Member Since</th>
                <th>Allergies</th>
                <th>Orders / Rx</th>
                <th>Lifetime Value</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{c.name}</div>
                    <div className="text-muted" style={{ fontSize: '0.76rem' }}>{c.email}</div>
                  </td>
                  <td>{c.city}</td>
                  <td className="font-mono" style={{ fontSize: '0.8rem' }}>{formatDate(c.memberSince)}</td>
                  <td>
                    <span className={`badge ${c.allergies === 'None reported' ? 'badge-neutral' : 'badge-warning'}`}>
                      {c.allergies}
                    </span>
                  </td>
                  <td className="font-mono">{c.ordersCount} orders · {c.activeRx} Rx</td>
                  <td className="font-mono">{formatCurrency(c.totalSpent)}</td>
                  <td><StatusPill status={c.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AnimatedPage>
  );
}
