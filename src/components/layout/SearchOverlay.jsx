import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X, ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatCurrency } from '../../utils/format';

export function SearchOverlay() {
  const { isSearchOpen, setIsSearchOpen, products } = useStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isSearchOpen) {
      const t = window.setTimeout(() => inputRef.current?.focus(), 60);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [isSearchOpen]);

  const closeSearch = () => {
    setQuery('');
    setIsSearchOpen(false);
  };

  useEffect(() => {
    if (!isSearchOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setIsSearchOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isSearchOpen, setIsSearchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.genericName.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q)
    );
  }, [products, query]);

  if (!isSearchOpen) return null;

  return (
    <div
      className="search-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Search pharmacy catalog"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeSearch();
      }}
    >
      <div className="search-overlay__panel">
        <div className="search-overlay__input-row">
          <Search size={19} className="text-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            className="search-overlay__input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search medicines, active ingredients, supplements..."
          />
          <button
            type="button"
            className="icon-btn"
            onClick={closeSearch}
            aria-label="Close search"
          >
            <X size={18} />
          </button>
        </div>

        <div className="search-overlay__results">
          {results.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--ink-muted)' }}>
              No formulations matched “{query}”. Try searching by generic ingredient or category.
            </div>
          ) : (
            results.slice(0, 8).map((p) => (
              <Link
                key={p.id}
                to={`/product/${p.id}`}
                className="search-result-row"
                onClick={closeSearch}
              >
                <img src={p.image} alt={p.name} />
                <div className="search-result-row__meta">
                  <div className="search-result-row__name">{p.name}</div>
                  <div className="search-result-row__sub">
                    {p.genericName} · {p.strength} · {p.categoryName}
                  </div>
                </div>
                <span className={`badge ${p.rxRequired ? 'badge-rx' : 'badge-otc'}`}>
                  {p.rxRequired ? 'Rx' : 'OTC'}
                </span>
                <span className="font-mono" style={{ fontSize: '0.88rem', fontWeight: 500 }}>
                  {formatCurrency(p.price)}
                </span>
                <ArrowRight size={15} className="text-muted" />
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
