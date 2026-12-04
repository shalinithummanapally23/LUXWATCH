import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  Zap,
  MessageSquarePlus,
} from 'lucide-react';
import { api } from '../services/api';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { FALLBACK_WATCH_SVG, MOCK_REVIEWS, formatINR, resolveImageUrl } from '../data/mockCatalog';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { products, addToCart, toggleWishlist, isInWishlist, backendOnline } = useStore();
  const { user, isAuthenticated, isDemoMode } = useAuth();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const localMatch = products.find((p) => String(p.id) === String(id));
    if (localMatch) setProduct(localMatch);

    if (backendOnline) {
      api
        .getProductById(id)
        .then((res) => {
          if (res) setProduct(res);
        })
        .catch(() => {});

      api
        .getProductReviews(id)
        .then((res) => {
          if (Array.isArray(res)) setReviews(res);
        })
        .catch(() => {
          setReviews(MOCK_REVIEWS[Number(id)] || []);
        });
    } else {
      setReviews(MOCK_REVIEWS[Number(id)] || []);
    }
  }, [id, products, backendOnline]);

  if (!product) {
    return (
      <div className="container page-section">
        <div className="empty-state">
          <h3>Timepiece Not Found</h3>
          <p>The reference you requested is no longer in our active showcase.</p>
          <Link to="/catalog" className="gold-btn sm-btn">
            Return to Catalog
          </Link>
        </div>
      </div>
    );
  }

  const finalPrice = Number(product.discountedPrice || product.price || 0);
  const originalPrice = Number(product.price || 0);
  const hasDiscount = Number(product.discountPercent || 0) > 0 && finalPrice < originalPrice;
  const wished = isInWishlist(product.id);
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((s, r) => s + Number(r.rating || 5), 0) / reviews.length).toFixed(1)
      : '4.9';

  const handleBuyNow = async () => {
    await addToCart(product, quantity);
    navigate('/cart');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;

    if (!isAuthenticated) {
      showToast('Please sign in to post a collector review.', 'error');
      navigate('/auth');
      return;
    }

    setSubmittingReview(true);
    try {
      if (!isDemoMode && backendOnline) {
        const created = await api.addReview({
          productId: product.id,
          rating: Number(rating),
          comment: comment.trim(),
        });
        setReviews((prev) => [created, ...prev]);
      } else {
        setReviews((prev) => [
          {
            reviewId: Date.now(),
            userName: user?.fullName || 'Collector',
            productName: product.name,
            rating: Number(rating),
            comment: comment.trim(),
            createdAt: new Date().toISOString(),
          },
          ...prev,
        ]);
      }
      setComment('');
      showToast('Thank you! Your review has been published.', 'success');
    } catch (err) {
      showToast(err.message || 'Unable to submit review', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="container page-section" style={{ paddingTop: 36 }}>
      <Link to="/catalog" className="ghost-btn" style={{ marginBottom: 20 }}>
        <ArrowLeft size={16} /> Back to Horology Vault
      </Link>

      <div className="pdp-grid">
        {/* LEFT GALLERY */}
        <div className="glass-panel pdp-gallery">
          <div className="pdp-main-image">
            <img
              src={resolveImageUrl(product.imageUrl)}
              alt={product.name}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_WATCH_SVG;
              }}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            <span>SKU: {product.sku}</span>
            <span>{product.stockQuantity > 0 ? `${product.stockQuantity} in vault` : 'Out of stock'}</span>
          </div>
        </div>

        {/* RIGHT INFO PANEL */}
        <div className="glass-panel pdp-info-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span className="badge-pill badge-gold">
              {product.brandName} · {product.categoryName}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.85rem', color: 'var(--accent)', fontWeight: 700 }}>
              <Star size={15} fill="currentColor" /> {avgRating} ({reviews.length || 12} reviews)
            </span>
          </div>

          <h1 className="heading-font" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.25rem)', marginBottom: 12 }}>
            {product.name}
          </h1>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginBottom: 18 }}>
            <span style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent)' }}>
              {formatINR(finalPrice)}
            </span>
            {hasDiscount && (
              <>
                <span style={{ fontSize: '1.1rem', color: 'var(--text-dim)', textDecoration: 'line-through' }}>
                  {formatINR(originalPrice)}
                </span>
                <span className="badge-pill badge-danger">Save {Math.round(product.discountPercent)}%</span>
              </>
            )}
          </div>

          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.7 }}>
            {product.description}
          </p>

          <div className="pdp-specs-grid">
            <div className="pdp-spec-box">
              <small>Movement</small>
              <strong>{product.movementType || 'Swiss Automatic'}</strong>
            </div>
            <div className="pdp-spec-box">
              <small>Case Material</small>
              <strong>{product.caseMaterial || 'Oystersteel'}</strong>
            </div>
            <div className="pdp-spec-box">
              <small>Dial Hue</small>
              <strong>{product.dialColor || 'Obsidian'}</strong>
            </div>
            <div className="pdp-spec-box">
              <small>Strap / Bracelet</small>
              <strong>{product.strapMaterial || 'Precision Steel'}</strong>
            </div>
            <div className="pdp-spec-box">
              <small>Water Resistance</small>
              <strong>{product.waterResistance || '100m'}</strong>
            </div>
            <div className="pdp-spec-box">
              <small>Warranty</small>
              <strong>{product.warrantyMonths ? `${product.warrantyMonths} Months` : '5 Years Intl.'}</strong>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', marginBottom: 22 }}>
            <div className="qty-stepper">
              <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))}>−</button>
              <span>{quantity}</span>
              <button type="button" onClick={() => setQuantity((q) => Math.min(product.stockQuantity || 10, q + 1))}>+</button>
            </div>

            <button
              type="button"
              className="gold-btn"
              disabled={product.stockQuantity <= 0}
              onClick={() => addToCart(product, quantity)}
            >
              <ShoppingBag size={16} /> Add to Bag
            </button>

            <button
              type="button"
              className="outline-btn"
              disabled={product.stockQuantity <= 0}
              onClick={handleBuyNow}
            >
              <Zap size={16} /> Acquire Now
            </button>

            <button
              type="button"
              className="nav-icon-btn"
              style={{ width: 46, height: 46, color: wished ? '#ff4d6d' : undefined }}
              onClick={() => toggleWishlist(product)}
              aria-label="Toggle wishlist"
            >
              <Heart size={19} fill={wished ? 'currentColor' : 'none'} />
            </button>
          </div>

          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', paddingTop: 16, borderTop: '1px solid var(--border-subtle)', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <ShieldCheck size={16} color="var(--accent)" /> Authenticity Certificate Included
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Truck size={16} color="var(--accent)" /> Complimentary Insured Courier
            </span>
          </div>
        </div>
      </div>

      {/* REVIEWS SECTION */}
      <section style={{ marginTop: 48 }}>
        <div className="glass-panel" style={{ padding: 32 }}>
          <div className="section-header" style={{ marginBottom: 24 }}>
            <div>
              <span className="section-eyebrow">Collector Impressions</span>
              <h2 className="section-title" style={{ fontSize: '1.5rem' }}>Verified Reviews</h2>
            </div>
          </div>

          <div className="pdp-grid" style={{ gap: 28 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {reviews.length === 0 ? (
                <p style={{ color: 'var(--text-muted)' }}>No reviews yet. Be the first collector to share your impression.</p>
              ) : (
                reviews.map((rev) => (
                  <div
                    key={rev.reviewId || rev.id}
                    style={{
                      padding: 18,
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-input)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <strong>{rev.userName || 'Verified Collector'}</strong>
                      <span style={{ display: 'inline-flex', gap: 3, color: 'var(--accent)' }}>
                        {Array.from({ length: Number(rev.rating || 5) }).map((_, idx) => (
                          <Star key={idx} size={13} fill="currentColor" />
                        ))}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{rev.comment}</p>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleReviewSubmit}
              style={{
                padding: 22,
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-input)',
                border: '1px solid var(--border-color)',
              }}
            >
              <h3 className="heading-font" style={{ fontSize: '1rem', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                <MessageSquarePlus size={17} color="var(--accent)" /> Share Your Impression
              </h3>
              <div className="form-group">
                <label className="form-label">Rating</label>
                <select
                  className="luxury-select"
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                >
                  <option value={5}>5 Stars — Masterpiece</option>
                  <option value={4}>4 Stars — Exceptional</option>
                  <option value={3}>3 Stars — Refined</option>
                  <option value={2}>2 Stars — Fair</option>
                  <option value={1}>1 Star — Needs Attention</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Your Review</label>
                <textarea
                  rows={3}
                  className="luxury-textarea"
                  placeholder="Describe the dial finish, comfort, and delivery experience..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="gold-btn sm-btn" disabled={submittingReview}>
                {submittingReview ? 'Publishing...' : 'Publish Review'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
