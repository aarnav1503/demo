import { useState } from 'react';
import { Plus, Trash2, Pencil } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { AnimatedPage } from '../../components/common/AnimatedPage';
import { Modal } from '../../components/common/UI';

export function AdminCategoriesPage() {
  const { categories, products, addCategory, updateCategory, deleteCategory } = useStore();
  const { pushToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', type: 'medicine', description: '' });

  const openNew = () => {
    setEditingId(null);
    setForm({ name: '', type: 'medicine', description: '' });
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingId(cat.id);
    setForm({ name: cat.name, type: cat.type, description: cat.description });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      pushToast('Category name is required.', 'error');
      return;
    }
    if (editingId) {
      updateCategory(editingId, form);
      pushToast(`Updated ${form.name}.`, 'success');
    } else {
      addCategory(form);
      pushToast(`Created category ${form.name}.`, 'success');
    }
    setModalOpen(false);
  };

  return (
    <AnimatedPage>
      <div className="admin-page-head">
        <div>
          <h1>Category Management</h1>
          <p>Organize therapeutic medicine classes and everyday healthcare departments.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openNew}>
          <Plus size={16} /> New Category
        </button>
      </div>

      <div className="admin-cat-grid">
        {categories.map((cat) => {
          const count = products.filter((p) => p.categoryId === cat.id).length;
          return (
            <article key={cat.id} className="panel" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div className="flex-between">
                <span className={`badge ${cat.type === 'medicine' ? 'badge-rx' : 'badge-otc'}`}>
                  {cat.type === 'medicine' ? 'Medicines' : 'Healthcare'}
                </span>
                <span className="font-mono text-muted" style={{ fontSize: '0.76rem' }}>
                  {count} SKU{count === 1 ? '' : 's'}
                </span>
              </div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.55rem', fontWeight: 400 }}>{cat.name}</h2>
              <p className="text-secondary" style={{ fontSize: '0.86rem', lineHeight: 1.5, flex: 1 }}>
                {cat.description}
              </p>
              <div className="flex-between" style={{ paddingTop: '0.75rem', borderTop: '1px solid var(--border)' }}>
                <span className="badge badge-success">{cat.status}</span>
                <div className="table-actions">
                  <button type="button" className="icon-btn" style={{ width: 32, height: 32 }} onClick={() => openEdit(cat)} aria-label={`Edit ${cat.name}`}>
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    style={{ width: 32, height: 32, color: 'var(--danger)' }}
                    onClick={() => {
                      deleteCategory(cat.id);
                      pushToast(`Deleted ${cat.name}.`, 'info');
                    }}
                    aria-label={`Delete ${cat.name}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Category' : 'Create Category'}
        footer={
          <>
            <button type="button" className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
            <button type="submit" form="cat-form" className="btn btn-primary">Save Category</button>
          </>
        }
      >
        <form id="cat-form" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="field">
            <label className="field-label">Category Name</label>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="field">
            <label className="field-label">Department Type</label>
            <select className="select" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="medicine">Medicine</option>
              <option value="healthcare">Healthcare Products</option>
            </select>
          </div>
          <div className="field">
            <label className="field-label">Description</label>
            <textarea className="textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
        </form>
      </Modal>
    </AnimatedPage>
  );
}
