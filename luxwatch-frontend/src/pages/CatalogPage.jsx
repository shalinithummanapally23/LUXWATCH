import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useTheme } from '../context/ThemeContext';
import ProductCard from '../components/ProductCard';
import { formatINR } from '../data/mockCatalog';

export default function CatalogPage({ fixedGender = '' }) {
  const { products, brands, categories, catalogLoading } = useStore();
  const { setTheme } = useTheme();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedBrand, setSelectedBrand] = useState(searchParams.get('brand') || 'ALL');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'ALL');
  const [selectedGender, setSelectedGender] = useState(fixedGender || 'ALL');
  const [selectedMovement, setSelectedMovement] = useState('ALL');
  const [maxPrice, setMaxPrice] = useState(3500000);
  const [sortBy, setSortBy] = useState('featured');

  useEffect(() => {
    if (fixedGender === 'Men') setTheme('him');
    if (fixedGender === 'Women') setTheme('her');
    setSelectedGender(fixedGender || 'ALL');
  }, [fixedGender, setTheme]);

  useEffect(() => {
    setQuery(searchParams.get('q') || '');
    setSelectedBrand(searchParams.get('brand') || 'ALL');
    setSelectedCategory(searchParams.get('category') || 'ALL');
  }, [searchParams]);

  const movements = useMemo(() => {
    const set = new Set(products.map((p) => p.movementType).filter(Boolean));
    return ['ALL', ...Array.from(set)];
  }, [products]);

  const filtered = useMemo(() => {
    let list = products.filter((p) => p.isActive !== false);

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.brandName?.toLowerCase().includes(q) ||
          p.categoryName?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q)
      );
    }

    if (selectedBrand !== 'ALL') {
      list = list.filter((p) => p.brandName?.toLowerCase() === selectedBrand.toLowerCase());
    }

    if (selectedCategory !== 'ALL') {
      list = list.filter((p) => p.categoryName?.toLowerCase() === selectedCategory.toLowerCase());
    }

    if (selectedGender !== 'ALL') {
      list = list.filter(
        (p) =>
          p.gender?.toLowerCase() === selectedGender.toLowerCase() ||
          p.gender?.toLowerCase() === 'unisex'
      );
    }

    if (selectedMovement !== 'ALL') {
      list = list.filter((p) => p.movementType?.toLowerCase() === selectedMovement.toLowerCase());
    }

    list = list.filter((p) => Number(p.discountedPrice || p.price || 0) <= maxPrice);

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => Number(a.discountedPrice || a.price) - Number(b.discountedPrice || b.price));
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => Number(b.discountedPrice || b.price) - Number(a.discountedPrice || a.price));
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    } else {
      sorted.sort((a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)));
    }
    return sorted;
  }, [products, query, selectedBrand, selectedCategory, selectedGender, selectedMovement, maxPrice, sortBy]);

  const resetFilters = () => {
    setQuery('');
    setSelectedBrand('ALL');
    setSelectedCategory('ALL');
    setSelectedGender(fixedGender || 'ALL');
    setSelectedMovement('ALL');
    setMaxPrice(3500000);
    setSortBy('featured');
    setSearchParams({});
  };

  const titleText =
    fixedGender === 'Men'
      ? "Men's Obsidian & Gold Collection"
      : fixedGender === 'Women'
      ? "Women's Rose Elegance Collection"
      : 'Complete Horology Vault';

  return (
    <div className="container page-section" style={{ paddingTop: 42 }}>
      <div className="section-header" style={{ marginBottom: 28 }}>
        <div>
          <span className="section-eyebrow">
            <SlidersHorizontal size={13} /> Curated Timepieces
          </span>
          <h1 className="section-title">{titleText}</h1>
          <p className="section-subtitle">
            Filter by Swiss maison, complication, movement, and collector budget.
          </p>
        </div>
        <button type="button" className="outline-btn sm-btn" onClick={resetFilters}>
          <RotateCcw size={14} /> Reset Filters
        </button>
      </div>

      <div className="catalog-layout">
        {/* SIDEBAR FILTERS */}
        <aside className="glass-panel filter-sidebar">
          <div className="filter-block">
            <div className="filter-title">Search Reference</div>
            <div style={{ position: 'relative' }}>
              <Search
                size={15}
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />
              <input
                type="text"
                className="luxury-input"
                style={{ paddingLeft: 36 }}
                placeholder="Model, brand, dial..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>

          {!fixedGender && (
            <div className="filter-block">
              <div className="filter-title">Collection</div>
              <div className="filter-chips">
                {['ALL', 'Men', 'Women', 'Unisex'].map((g) => (
                  <button
                    key={g}
                    type="button"
                    className={`filter-chip ${selectedGender === g ? 'active' : ''}`}
                    onClick={() => setSelectedGender(g)}
                  >
                    {g === 'ALL' ? 'All' : g}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="filter-block">
            <div className="filter-title">Maison Brand</div>
            <div className="filter-chips">
              <button
                type="button"
                className={`filter-chip ${selectedBrand === 'ALL' ? 'active' : ''}`}
                onClick={() => setSelectedBrand('ALL')}
              >
                All Brands
              </button>
              {brands.map((b) => (
                <button
                  key={b.id || b.name}
                  type="button"
                  className={`filter-chip ${selectedBrand === b.name ? 'active' : ''}`}
                  onClick={() => setSelectedBrand(b.name)}
                >
                  {b.name}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-block">
            <div className="filter-title">Category</div>
            <div className="filter-chips">
              <button
                type="button"
                className={`filter-chip ${selectedCategory === 'ALL' ? 'active' : ''}`}
                onClick={() => setSelectedCategory('ALL')}
              >
                All
              </button>
              {categories.map((c) => (
                <button
                  key={c.id || c.name}
                  type="button"
                  className={`filter-chip ${selectedCategory === c.name ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(c.name)}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-block">
            <div className="filter-title">Movement</div>
            <div className="filter-chips">
              {movements.map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`filter-chip ${selectedMovement === m ? 'active' : ''}`}
                  onClick={() => setSelectedMovement(m)}
                >
                  {m === 'ALL' ? 'Any' : m}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-block">
            <div className="filter-title">Max Investment: {formatINR(maxPrice)}</div>
            <input
              type="range"
              min={50000}
              max={3500000}
              step={25000}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--accent)' }}
            />
          </div>
        </aside>

        {/* CATALOG RESULTS */}
        <div>
          <div className="glass-panel catalog-toolbar">
            <span style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              Showing <strong style={{ color: 'var(--text-main)' }}>{filtered.length}</strong> authenticated
              timepieces
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <label className="form-label" style={{ marginBottom: 0 }}>
                Sort By
              </label>
              <select
                className="luxury-select"
                style={{ width: 'auto', padding: '8px 14px' }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="featured">Signature Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="newest">Newest Arrivals</option>
              </select>
            </div>
          </div>

          {catalogLoading ? (
            <div className="products-grid">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="skeleton" style={{ height: 420 }} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <h3>No Matching Timepieces</h3>
              <p>Adjust your brand, movement, or budget filters to discover more watches in our vault.</p>
              <button type="button" className="gold-btn sm-btn" onClick={resetFilters}>
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="products-grid">
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
