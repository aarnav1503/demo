import { useMemo, useState } from 'react';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { AnimatedPage } from '../../components/common/AnimatedPage';
import { Modal } from '../../components/common/UI';
import { formatCurrency, stockStatus } from '../../utils/format';

const BLANK = {
  name: '',
  genericName: '',
  sku: '',
  catalogType: 'medicine',
  categoryId: 'cat-cardio',
  strength: '',
  form: '',
  manufacturer: '',
  price: '',
  stock: '',
  reorderLevel: '25',
  batchNumber: '',
  expiryDate: '2028-06-30',
  storageTemp: '15–25 °C Dry',
  rxRequired: false,
  shortDescription: '',
};

export function AdminProductsPage() {
  const { products, categories, addProduct, updateProduct, deleteProduct } = useStore();
  const { pushToast } = useToast();

  const [query, setQuery] = useState('');
  const [rxFilter, setRxFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(BLANK);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => (rxFilter === 'all' ? true : rxFilter === 'rx' ? p.rxRequired : !p.rxRequired))
      .filter(
        (p) =>
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q)
      );
  }, [products, query, rxFilter]);

  const openCreate = () => {
    setEditingId(null);
    setForm(BLANK);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      genericName: p.genericName,
      sku: p.sku,
      catalogType: p.catalogType,
      categoryId: p.categoryId,
      strength: p.strength,
      form: p.form,
      manufacturer: p.manufacturer,
      price: String(p.price),
      stock: String(p.stock),
      reorderLevel: String(p.reorderLevel),
      batchNumber: p.batchNumber,
      expiryDate: p.expiryDate,
      storageTemp: p.storageTemp,
      rxRequired: p.rxRequired,
      shortDescription: p.shortDescription,
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.price) {
      pushToast('Product name and price are required.', 'error');
      return;
    }
    const cat = categories.find((c) => c.id === form.categoryId);
    const payload = {
      ...form,
      categoryName: cat ? cat.name : 'General',
      price: Number(form.price),
      stock: Number(form.stock) || 0,
      reorderLevel: Number(form.reorderLevel) || 20,
      description: form.shortDescription || 'Dispensed with verified lot traceability.',
      directions: 'Use strictly as directed on the dispensing label.',
      warnings: form.rxRequired ? 'Prescription required.' : 'Read packaging insert before use.',
    };
    if (editingId) {
      updateProduct(editingId, payload);
      pushToast(`Updated ${form.name}.`, 'success');
    } else {
      addProduct(payload);
      pushToast(`Added ${form.name} to catalog.`, 'success');
    }
    setModalOpen(false);
  };

  return (
    <AnimatedPage>
      <div className="admin-page-head">
        <div>
          <h1>Product Management</h1>
          <p>Add, edit, and classify prescription and over-the-counter formulations.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} /> Add Product
        </button>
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
              placeholder="Search name, SKU, category..."
            />
          </div>
          <div className="flex-center" style={{ gap: '0.45rem' }}>
            {[
              { id: 'all', label: `All (${products.length})` },
              { id: 'rx', label: 'Rx Only' },
              { id: 'otc', label: 'OTC' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                className={`filter-chip ${rxFilter === f.id ? 'filter-chip--active' : ''}`}
                onClick={() => setRxFilter(f.id)}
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
                <th>Product</th>
                <th>SKU</th>
                <th>Department</th>
                <th>Class</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const st = stockStatus(p.stock, p.reorderLevel);
                return (
                  <tr key={p.id}>
                    <td>
                      <div className="flex-center" style={{ gap: '0.7rem' }}>
                        <img src={p.image} alt={p.name} className="table-thumb" />
                        <div>
                          <div style={{ fontWeight: 600 }}>{p.name}</div>
                          <div className="text-muted" style={{ fontSize: '0.76rem' }}>{p.strength} · {p.form}</div>
                        </div>
                      </div>
                    </td>
                    <td className="font-mono">{p.sku}</td>
                    <td>{p.categoryName}</td>
                    <td>
                      <span className={`badge ${p.rxRequired ? 'badge-rx' : 'badge-otc'}`}>
                        {p.rxRequired ? 'Rx' : 'OTC'}
                      </span>
                    </td>
                    <td className="font-mono">{formatCurrency(p.price)}</td>
                    <td>
                      <span className={`badge badge-${st.tone}`}>{p.stock} units</span>
                    </td>
                    <td>
                      <div className="table-actions">
                        <button type="button" className="icon-btn" style={{ width: 32, height: 32 }} onClick={() => openEdit(p)} aria-label={`Edit ${p.name}`}>
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ width: 32, height: 32, color: 'var(--danger)' }}
                          onClick={() => {
                            deleteProduct(p.id);
                            pushToast(`Removed ${p.name}.`, 'info');
                          }}
                          aria-label={`Delete ${p.name}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Formulation' : 'Add Formulation'}
        wide
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" form="admin-prod-form" className="btn btn-primary">
              {editingId ? 'Save Changes' : 'Create Product'}
            </button>
          </>
        }
      >
        <form id="admin-prod-form" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-grid-2">
            <div className="field">
              <label className="field-label">Product Name</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div className="field">
              <label className="field-label">Generic Name</label>
              <input className="input" value={form.genericName} onChange={(e) => setForm({ ...form, genericName: e.target.value })} />
            </div>
            <div className="field">
              <label className="field-label">SKU</label>
              <input className="input font-mono" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
            </div>
            <div className="field">
              <label className="field-label">Category</label>
              <select className="select" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="field">
              <label className="field-label">Catalog Type</label>
              <select className="select" value={form.catalogType} onChange={(e) => setForm({ ...form, catalogType: e.target.value })}>
                <option value="medicine">Medicine</option>
                <option value="healthcare">Healthcare Product</option>
              </select>
            </div>
            <div className="field">
              <label className="field-label">Strength / Size</label>
              <input className="input" value={form.strength} onChange={(e) => setForm({ ...form, strength: e.target.value })} placeholder="e.g., 20 mg" />
            </div>
            <div className="field">
              <label className="field-label">Price (USD)</label>
              <input className="input font-mono" type="number" step="0.01" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
            </div>
            <div className="field">
              <label className="field-label">Stock Units</label>
              <input className="input font-mono" type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
            </div>
            <div className="field">
              <label className="field-label">Batch Number</label>
              <input className="input font-mono" value={form.batchNumber} onChange={(e) => setForm({ ...form, batchNumber: e.target.value })} />
            </div>
            <div className="field">
              <label className="field-label">Expiry Date</label>
              <input className="input font-mono" type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} />
            </div>
          </div>
          <div className="field">
            <label className="field-label">Short Description</label>
            <textarea className="textarea" style={{ minHeight: 74 }} value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} />
          </div>
          <label className="flex-center" style={{ gap: '0.5rem', cursor: 'pointer', fontSize: '0.9rem' }}>
            <input type="checkbox" checked={form.rxRequired} onChange={(e) => setForm({ ...form, rxRequired: e.target.checked })} />
            <strong>Prescription Required (Rx)</strong> — blocks free dispatch without pharmacist verification
          </label>
        </form>
      </Modal>
    </AnimatedPage>
  );
}
