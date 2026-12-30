import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, FileUp, PackageSearch } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ProductCard } from './ProductCard';
import { EmptyState } from '../common/UI';
import { AnimatedPage } from '../common/AnimatedPage';

export function CatalogView({ catalogType, eyebrow, title, description }) {
  const { products, categories, openRxModal } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
  const [rxFilter, setRxFilter] = useState(searchParams.get('rx') || 'all');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('featured');

  const deptCategories = useMemo(
    () => categories.filter((c) => c.type === catalogType),
    [categories, catalogType]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => p.catalogType === catalogType)
      .filter((p) => (selectedCategory === 'all' ? true : p.categoryId === selectedCategory))
      .filter((p) => {
        if (rxFilter === 'true') return p.rxRequired;
        if (rxFilter === 'false') return !p.rxRequired;
        return true;
      })
      .filter((p) => (inStockOnly ? p.stock > 0 : true))
      .filter((p) => {
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.genericName.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === 'price_asc') return a.price - b.price;
        if (sortBy === 'price_desc') return b.price - a.price;
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        return Number(b.featured) - Number(a.featured);
      });
  }, [products, catalogType, selectedCategory, rxFilter, inStockOnly, query, sortBy]);

  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId);
    const next = new URLSearchParams(searchParams);
    if (catId === 'all') next.delete('category');
    else next.set('category', catId);
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('all');
    setRxFilter('all');
    setInStockOnly(false);
    setSortBy('featured');
    setSearchParams({}, { replace: true });
  };

  return (
    <AnimatedPage>
      <section className="page-hero">
        <div className="container page-hero__inner">
          <div>
            <span className="eyebrow">{eyebrow}</span>
            <h1>{title}</h1>
            <p>{description}</p>
          </div>
          <button type="button" className="btn btn-rx" onClick={() => openRxModal(null)}>
            <FileUp size={16} /> Upload Prescription
          </button>
        </div>
      </section>

      <section className="catalog-section">
        <div className="container">
          <div className="catalog-toolbar">
            <div className="catalog-search">
              <Search size={17} aria-hidden="true" />
              <label htmlFor={`search-${catalogType}`} className="sr-only">
                Search catalog
              </label>
              <input
                id={`search-${catalogType}`}
                type="search"
                className="input"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by name, generic ingredient, or category..."
              />
            </div>

            <div className="catalog-controls">
              <label className="flex-center" style={{ gap: '0.45rem', fontSize: '0.86rem', color: 'var(--ink-secondary)', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                />
                In stock only
              </label>

              <div className="flex-center" style={{ gap: '0.45rem' }}>
                <SlidersHorizontal size={15} className="text-muted" aria-hidden="true" />
                <label htmlFor={`sort-${catalogType}`} className="sr-only">
                  Sort products
                </label>
                <select
                  id={`sort-${catalogType}`}
                  className="select"
                  style={{ minHeight: 40, width: 'auto', minWidth: 165 }}
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex-between flex-wrap" style={{ gap: '0.75rem', marginBottom: '1.5rem' }}>
            <div className="chip-row" style={{ marginBottom: 0 }}>
              <button
                type="button"
                className={`filter-chip ${selectedCategory === 'all' ? 'filter-chip--active' : ''}`}
                onClick={() => handleCategoryChange('all')}
              >
                All Departments
              </button>
              {deptCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`filter-chip ${selectedCategory === cat.id ? 'filter-chip--active' : ''}`}
                  onClick={() => handleCategoryChange(cat.id)}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="chip-row" style={{ marginBottom: 0 }}>
              {[
                { key: 'all', label: 'All' },
                { key: 'true', label: 'Rx Required' },
                { key: 'false', label: 'OTC' },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  className={`filter-chip ${rxFilter === opt.key ? 'filter-chip--active' : ''}`}
                  onClick={() => setRxFilter(opt.key)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-between" style={{ marginBottom: '1.25rem', fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
            <span>
              Showing <strong className="font-mono" style={{ color: 'var(--ink)' }}>{filtered.length}</strong> formulations
            </span>
            {(query || selectedCategory !== 'all' || rxFilter !== 'all' || inStockOnly) && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={resetFilters}
              >
                Clear filters
              </button>
            )}
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              icon={<PackageSearch size={26} />}
              title="No matching formulations"
              description="Adjust your search terms or clear active department filters to browse available pharmacy stock."
              action={
                <button type="button" className="btn btn-outline" onClick={resetFilters}>
                  Reset Filters
                </button>
              }
            />
          ) : (
            <div className="product-grid">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
    </AnimatedPage>
  );
}
