import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import WatchEmblem from '../components/WatchEmblem';
import { useTheme } from '../context/ThemeContext';

export default function LandingPage() {
  const { setTheme } = useTheme();
  const navigate = useNavigate();

  const enterMaison = (side) => {
    setTheme(side);
    navigate(side === 'him' ? '/men' : '/women');
  };

  return (
    <div className="landing-page">
      <header className="landing-topbar">
        <div className="landing-brand-tag">
          <span>■ LUXWATCH</span>
          <span style={{ opacity: 0.6, fontSize: '0.72rem', letterSpacing: 2 }}>
            HAUTE HORLOGERIE COLLECTION
          </span>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <Link to="/home" className="landing-quick-link">
            Enter Main Maison
          </Link>
          <Link to="/auth" className="landing-quick-link" style={{ borderColor: 'rgba(212,175,55,0.5)', color: '#D4AF37' }}>
            Client / Partner Portal
          </Link>
        </div>
      </header>

      <div className="landing-split">
        <section
          className="split-side split-side-him"
          onClick={() => enterMaison('him')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && enterMaison('him')}
        >
          <div className="split-inner">
            <div className="split-watch-frame">
              <WatchEmblem variant="gold" brandLabel="ROLEX · OMEGA" size={215} />
            </div>
            <span className="badge-pill badge-gold">
              <Sparkles size={12} /> Obsidian &amp; 24K Gold
            </span>
            <h1 className="split-title gold-text-gradient">FOR HIM</h1>
            <p className="split-sub">Dark Luxury Horology</p>
            <div className="split-pills">
              <span>Chronographs</span> · <span>Tourbillons</span> · <span>Divers</span>
            </div>
            <button type="button" className="gold-btn">
              Explore Men&apos;s Collection <ArrowRight size={16} />
            </button>
          </div>
        </section>

        <div className="center-crest" aria-hidden="true">
          LW
        </div>

        <section
          className="split-side split-side-her"
          onClick={() => enterMaison('her')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && enterMaison('her')}
        >
          <div className="split-inner">
            <div className="split-watch-frame">
              <WatchEmblem variant="rose" brandLabel="CARTIER · TISSOT" size={215} />
            </div>
            <span
              className="badge-pill"
              style={{
                background: 'rgba(232,165,173,0.18)',
                color: '#FFE5E9',
                border: '1px solid rgba(232,165,173,0.45)',
              }}
            >
              <Sparkles size={12} /> Alabaster &amp; Rose Gold
            </span>
            <h2 className="split-title" style={{ color: '#FFE5E9' }}>
              FOR HER
            </h2>
            <p className="split-sub" style={{ color: '#F3C9CF' }}>
              Rose Elegance Atelier
            </p>
            <div className="split-pills" style={{ color: '#F3C9CF' }}>
              <span>Mother of Pearl</span> · <span>18K Rose</span> · <span>Diamonds</span>
            </div>
            <button type="button" className="rose-cta-btn">
              Explore Women&apos;s Collection <ArrowRight size={16} />
            </button>
          </div>
        </section>
      </div>

      <nav className="landing-quick-bar" aria-label="Quick boutique navigation">
        <Link to="/home" className="landing-quick-link">Maison Home</Link>
        <Link to="/catalog" className="landing-quick-link">Full Catalog</Link>
        <Link to="/product/1" className="landing-quick-link">Signature Submariner</Link>
        <Link to="/cart" className="landing-quick-link">Shopping Bag</Link>
        <Link to="/orders" className="landing-quick-link">Track Orders</Link>
        <Link to="/vendor" className="landing-quick-link">Vendor Portal</Link>
      </nav>
    </div>
  );
}
