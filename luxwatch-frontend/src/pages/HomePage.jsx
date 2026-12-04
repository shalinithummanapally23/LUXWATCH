import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Award, ShieldCheck, Truck, Clock, Sparkles, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useTheme } from '../context/ThemeContext';
import ProductCard from '../components/ProductCard';
import { FALLBACK_WATCH_SVG, formatINR, resolveImageUrl } from '../data/mockCatalog';

export default function HomePage() {
  const { products, brands, categories } = useStore();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const spotlight =
    products.find((p) => (theme === 'her' ? p.gender === 'Women' : p.gender === 'Men')) ||
    products[0];
  const featured = products.filter((p) => p.isFeatured).slice(0, 4);
  const displayFeatured = featured.length > 0 ? featured : products.slice(0, 4);

  return (
    <div>
      {/* HERO */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div>
            <span className="hero-eyebrow">
              <Sparkles size={13} />
              {theme === 'her' ? 'Rose Elegance 2026 Release' : 'Geneva Collector Series 2026'}
            </span>
            <h1 className="hero-title">
              TIMEPIECES CRAFTED FOR{' '}
              <span className="gold-text-gradient">ETERNAL LEGACY</span>
            </h1>
            <p className="hero-desc">
              Discover Swiss mechanical precision, 18K rose-gold silhouettes, and serial-verified
              collectible watches curated from authorized ateliers worldwide.
            </p>

            <div className="hero-ctas">
              <Link to="/catalog" className="gold-btn">
                Explore Collections <ArrowRight size={16} />
              </Link>
              <Link to={theme === 'her' ? '/men' : '/women'} className="outline-btn">
                View {theme === 'her' ? "Men's" : "Women's"} Salon
              </Link>
            </div>

            <div className="hero-stats">
              <div className="hero-stat">
                <strong>240+</strong>
                <span>Swiss Calibres</span>
              </div>
              <div className="hero-stat">
                <strong>100%</strong>
                <span>Serial Verified</span>
              </div>
              <div className="hero-stat">
                <strong>5 Yr</strong>
                <span>Maison Warranty</span>
              </div>
            </div>
          </div>

          {spotlight && (
            <div className="glass-panel hero-spotlight-card">
              <div className="hero-spotlight-media">
                <img
                  src={resolveImageUrl(spotlight.imageUrl)}
                  alt={spotlight.name}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_WATCH_SVG;
                  }}
                />
                <div className="hero-spotlight-overlay">
                  <div>
                    <div style={{ fontSize: '0.68rem', letterSpacing: 1.8, color: '#D4AF37', fontWeight: 700 }}>
                      ATELIER SPOTLIGHT · {spotlight.brandName}
                    </div>
                    <div className="heading-font" style={{ fontSize: '1.05rem', fontWeight: 700 }}>
                      {spotlight.name}
                    </div>
                  </div>
                  <Link to={`/product/${spotlight.id}`} className="gold-btn sm-btn">
                    {formatINR(spotlight.discountedPrice || spotlight.price)}
                  </Link>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                <span>Movement: {spotlight.movementType || 'Automatic'}</span>
                <span>Case: {spotlight.caseMaterial || 'Oystersteel'}</span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* BRAND MARQUEE */}
      <section className="brand-marquee-section">
        <div className="container brand-strip">
          {brands.slice(0, 7).map((brand) => (
            <button
              type="button"
              key={brand.id || brand.name}
              className="brand-pill-item"
              onClick={() => navigate(`/catalog?brand=${encodeURIComponent(brand.name)}`)}
            >
              {brand.name.toUpperCase()}
            </button>
          ))}
        </div>
      </section>

      {/* CURATED CATEGORIES */}
      <section className="page-section">
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Curated Chapters</span>
              <h2 className="section-title">Signature Collections</h2>
              <p className="section-subtitle">
                From deep-sea tool chronometers to diamond-set evening timepieces.
              </p>
            </div>
            <Link to="/catalog" className="outline-btn sm-btn">
              All Watches <ArrowRight size={14} />
            </Link>
          </div>

          <div className="categories-grid">
            {categories.slice(0, 4).map((cat) => (
              <Link
                key={cat.id || cat.name}
                to={`/catalog?category=${encodeURIComponent(cat.name)}`}
                className="category-card"
              >
                <img
                  src={resolveImageUrl(cat.imageUrl)}
                  alt={cat.name}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_WATCH_SVG;
                  }}
                />
                <div className="category-card-body">
                  <h3>{cat.name}</h3>
                  <p>{cat.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED TIMEPIECES */}
      <section className="page-section" style={{ paddingTop: 12 }}>
        <div className="container">
          <div className="section-header">
            <div>
              <span className="section-eyebrow">Hand-Picked Highlights</span>
              <h2 className="section-title">Featured Horology</h2>
              <p className="section-subtitle">
                Iconic references inspected by master watchmakers and ready for insured dispatch.
              </p>
            </div>
            <Link to="/catalog" className="gold-btn sm-btn">
              Browse Full Vault <ArrowRight size={14} />
            </Link>
          </div>

          <div className="products-grid">
            {displayFeatured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* MAISON PILLARS */}
      <section className="page-section" style={{ paddingTop: 12 }}>
        <div className="container">
          <div className="pillars-grid">
            <div className="glass-panel pillar-card">
              <div className="pillar-icon"><ShieldCheck size={22} /></div>
              <h3>Serial Authentication</h3>
              <p>Every reference passes a 14-point Swiss movement &amp; hallmark inspection before sealing.</p>
            </div>
            <div className="glass-panel pillar-card">
              <div className="pillar-icon"><Truck size={22} /></div>
              <h3>Insured White-Glove</h3>
              <p>Complimentary armoured courier delivery with signature verification across India.</p>
            </div>
            <div className="glass-panel pillar-card">
              <div className="pillar-icon"><Award size={22} /></div>
              <h3>Authorized Boutiques</h3>
              <p>Direct partnerships with vetted luxury horology vendors and heritage maisons.</p>
            </div>
            <div className="glass-panel pillar-card">
              <div className="pillar-icon"><Clock size={22} /></div>
              <h3>5-Year Calibre Care</h3>
              <p>Complimentary ultrasonic bracelet spa and timing calibration at partner salons.</p>
            </div>
          </div>
        </div>
      </section>

      {/* COLLECTOR TESTIMONIALS */}
      <section className="page-section" style={{ paddingTop: 12 }}>
        <div className="container">
          <div className="glass-panel" style={{ padding: '36px 32px' }}>
            <div className="section-header" style={{ marginBottom: 24 }}>
              <div>
                <span className="section-eyebrow">Verified Collectors</span>
                <h2 className="section-title" style={{ fontSize: '1.65rem' }}>Private Salon Voices</h2>
              </div>
              <Link to="/auth" className="outline-btn sm-btn">Become a Partner Vendor</Link>
            </div>
            <div className="form-grid-3">
              {[
                {
                  quote: '“The Oystersteel Submariner arrived in velvet presentation with full papers in 36 hours. Unmatched curation.”',
                  name: 'Raghavendra Singhania',
                  city: 'Mumbai',
                },
                {
                  quote: '“Switching to the Rose Elegance salon helped me select my Cartier Ballon Bleu effortlessly. Pure artistry.”',
                  name: 'Meera Kapoor',
                  city: 'New Delhi',
                },
                {
                  quote: '“As an authorized vendor, managing stock, pricing, and orders in Vendor Studio is seamless.”',
                  name: 'Chronos Geneva House',
                  city: 'Bengaluru',
                },
              ].map((t) => (
                <div
                  key={t.name}
                  style={{
                    padding: 20,
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', gap: 4, color: 'var(--accent)', marginBottom: 10 }}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={14} fill="currentColor" />
                    ))}
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--text-main)', marginBottom: 14 }}>{t.quote}</p>
                  <strong style={{ fontSize: '0.84rem' }}>{t.name}</strong>
                  <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {t.city}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
