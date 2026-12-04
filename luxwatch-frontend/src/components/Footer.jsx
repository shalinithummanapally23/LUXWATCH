import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Sparkles, Wifi, WifiOff } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';

export default function Footer() {
  const { backendOnline } = useStore();
  const { showToast } = useToast();
  const [newsletterEmail, setNewsletterEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    showToast('Welcome to the LUXWATCH Private Collectors Circle.', 'success');
    setNewsletterEmail('');
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <div className="brand-crest" style={{ width: 38, height: 38, fontSize: '0.85rem' }}>
                LW
              </div>
              <div>
                <h3 className="heading-font gold-text-gradient" style={{ letterSpacing: 3 }}>
                  LUXWATCH
                </h3>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', letterSpacing: 1.5 }}>
                  HAUTE HORLOGERIE BOUTIQUE
                </span>
              </div>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', maxWidth: 340, marginBottom: 16 }}>
              Curated Swiss mechanical masterpieces, rose-gold dress editions, and authenticated
              collector pieces backed by insured express delivery.
            </p>
            <div className={`badge-pill ${backendOnline ? 'badge-success' : 'badge-warning'}`}>
              {backendOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
              {backendOnline ? 'Spring Boot API Connected' : 'Interactive Preview Mode'}
            </div>
          </div>

          <div>
            <h4 className="footer-heading">Boutiques</h4>
            <ul className="footer-links">
              <li><Link to="/home">Maison Home</Link></li>
              <li><Link to="/men">For Him · Dark Gold</Link></li>
              <li><Link to="/women">For Her · Rose Elegance</Link></li>
              <li><Link to="/catalog">Full Horology Catalog</Link></li>
              <li><Link to="/">Split-Screen Entrance</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Client Concierge</h4>
            <ul className="footer-links">
              <li><Link to="/orders">Order Tracking</Link></li>
              <li><Link to="/cart">Shopping Bag &amp; Checkout</Link></li>
              <li><Link to="/profile">Account &amp; Saved Addresses</Link></li>
              <li><Link to="/auth">Sign In / Vendor Partner</Link></li>
              <li><Link to="/vendor">Vendor Studio</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Private Salon Dispatch</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem', marginBottom: 12 }}>
              Receive early invitations to limited Geneva releases &amp; private trunk shows.
            </p>
            <form onSubmit={handleSubscribe} style={{ display: 'flex', gap: 8 }}>
              <input
                type="email"
                className="luxury-input"
                placeholder="collector@domain.com"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                required
              />
              <button type="submit" className="gold-btn sm-btn">
                Join
              </button>
            </form>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 14, color: 'var(--text-muted)', fontSize: '0.78rem' }}>
              <ShieldCheck size={15} color="var(--accent)" />
              <span>100% Serial-Verified Authenticity Guarantee</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 LUXWATCH Haute Horlogerie. All rights reserved.</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Sparkles size={13} color="var(--accent)" /> Geneva · Mumbai · Dubai · London
          </span>
        </div>
      </div>
    </footer>
  );
}
