import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Eye } from 'lucide-react';
import { FALLBACK_WATCH_SVG, formatINR, resolveImageUrl } from '../data/mockCatalog';
import { useStore } from '../context/StoreContext';

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, isInWishlist } = useStore();
  const wished = isInWishlist(product.id);
  const finalPrice = Number(product.discountedPrice || product.price || 0);
  const originalPrice = Number(product.price || 0);
  const hasDiscount = Number(product.discountPercent || 0) > 0 && finalPrice < originalPrice;
  const outOfStock = Number(product.stockQuantity ?? 1) <= 0;

  return (
    <article className="glass-panel watch-card">
      <div className="watch-card-media">
        <Link to={`/product/${product.id}`}>
          <img
            src={resolveImageUrl(product.imageUrl)}
            alt={product.name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_WATCH_SVG;
            }}
          />
        </Link>

        <div className="watch-card-badges">
          {product.isFeatured && <span className="badge-pill badge-gold">Signature</span>}
          {hasDiscount && (
            <span className="badge-pill badge-danger">-{Math.round(product.discountPercent)}%</span>
          )}
          {outOfStock && <span className="badge-pill badge-warning">Sold Out</span>}
        </div>

        <button
          type="button"
          className={`wishlist-float-btn ${wished ? 'active' : ''}`}
          onClick={() => toggleWishlist(product)}
          aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
        >
          <Heart size={16} fill={wished ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="watch-card-body">
        <div className="watch-card-meta">
          <span>{product.brandName || 'Swiss Maison'}</span>
          <span>{product.gender || 'Unisex'}</span>
        </div>

        <Link to={`/product/${product.id}`} className="watch-card-title">
          {product.name}
        </Link>

        <p className="watch-card-specs">
          {[product.movementType, product.caseMaterial, product.waterResistance]
            .filter(Boolean)
            .join(' · ') || product.categoryName}
        </p>

        <div className="watch-card-price-row">
          <span className="price-current">{formatINR(finalPrice)}</span>
          {hasDiscount && <span className="price-original">{formatINR(originalPrice)}</span>}
        </div>

        <div className="watch-card-actions">
          <button
            type="button"
            className="gold-btn sm-btn"
            disabled={outOfStock}
            onClick={() => addToCart(product, 1)}
          >
            <ShoppingBag size={14} />
            {outOfStock ? 'Unavailable' : 'Add to Bag'}
          </button>
          <Link to={`/product/${product.id}`} className="outline-btn sm-btn" aria-label="View watch details">
            <Eye size={14} />
          </Link>
        </div>
      </div>
    </article>
  );
}
