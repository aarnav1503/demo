import { Link } from 'react-router-dom';
import { Heart, Plus, FileUp } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { formatCurrency, stockStatus } from '../../utils/format';

export function ProductCard({ product }) {
  const { addToCart, wishlist, toggleWishlist, openRxModal } = useStore();
  const { pushToast } = useToast();
  const wished = wishlist.includes(product.id);
  const stock = stockStatus(product.stock, product.reorderLevel);

  const handleAction = () => {
    if (product.stock <= 0) return;
    if (product.rxRequired) {
      addToCart(product.id, 1, false);
      openRxModal(product);
      pushToast(`${product.name} added — please attach your prescription to complete order.`, 'rx');
      return;
    }
    addToCart(product.id, 1, true);
    pushToast(`Added ${product.name} to your bag.`, 'success');
  };

  return (
    <article className="product-card">
      <div className="product-card__media">
        <Link to={`/product/${product.id}`} aria-label={`View ${product.name}`} className="product-card__img-link">
          <img src={product.image} alt={product.name} loading="lazy" className="product-card__img-primary" />
          {product.hoverImage && (
            <img
              src={product.hoverImage}
              alt=""
              loading="lazy"
              aria-hidden="true"
              className="product-card__img-secondary"
            />
          )}
        </Link>
        <div className="product-card__badges">
          <span className={`badge ${product.rxRequired ? 'badge-rx' : 'badge-otc'}`}>
            {product.rxRequired ? 'Rx Required' : 'OTC'}
          </span>
          {product.stock <= 0 ? (
            <span className="badge badge-danger">Out of Stock</span>
          ) : product.stock <= product.reorderLevel ? (
            <span className="badge badge-warning">Low Stock</span>
          ) : null}
        </div>
        <button
          type="button"
          className={`product-card__wish ${wished ? 'product-card__wish--active' : ''}`}
          onClick={() => {
            toggleWishlist(product.id);
            pushToast(
              wished ? `Removed ${product.name} from saved items.` : `Saved ${product.name} to wishlist.`,
              'info'
            );
          }}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={wished}
        >
          <Heart size={16} fill={wished ? 'currentColor' : 'none'} />
        </button>
        <span className="product-card__sheen" aria-hidden="true" />
      </div>

      <div className="product-card__body">
        <span className="product-card__cat">{product.categoryName}</span>
        <Link to={`/product/${product.id}`} className="product-card__title">
          {product.name}
        </Link>
        <p className="product-card__sub">{product.shortDescription}</p>

        <div className="product-card__specs">
          <span>{product.strength}</span>
          <span>·</span>
          <span>{stock.label}</span>
        </div>

        <div className="product-card__footer">
          <span className="product-card__price">{formatCurrency(product.price)}</span>
          {product.stock <= 0 ? (
            <button type="button" className="btn btn-outline btn-sm" disabled>
              Unavailable
            </button>
          ) : product.rxRequired ? (
            <button type="button" className="btn btn-rx btn-sm" onClick={handleAction}>
              <FileUp size={14} /> Verify Rx
            </button>
          ) : (
            <button type="button" className="btn btn-primary btn-sm" onClick={handleAction}>
              <Plus size={14} /> Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
