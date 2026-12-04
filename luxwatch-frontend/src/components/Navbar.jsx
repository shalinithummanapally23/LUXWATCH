import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  Heart,
  User,
  Menu,
  X,
  LogOut,
  ShieldCheck,
  Store,
  Package,
  Sparkles,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

export default function Navbar() {
  const { theme, setTheme } = useTheme();
  const { user, isAuthenticated, logout } = useAuth();
  const { cartCount, wishlistItems } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/catalog?q=${encodeURIComponent(q)}` : '/catalog');
    setMenuOpen(false);
  };

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    navigate('/');
  };

  const initials = (user?.fullName || 'LW')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="navbar-wrapper">
      <div className="top-announcement">
        <div className="container top-announcement-inner">
          <div className="announcement-copy">
            <Sparkles size={13} color="var(--accent)" />
            <span>
              INSURED EXPRESS DELIVERY ON ORDERS ABOVE ₹5,000 &nbsp;|&nbsp; PRIVILEGE CODE{' '}
              <span className="announcement-code">LUXE20</span> FOR 20% OFF
            </span>
          </div>

          <div className="theme-toggle-pill" role="group" aria-label="Theme switcher">
            <button
              type="button"
              className={`theme-toggle-btn ${theme === 'him' ? 'active' : ''}`}
              onClick={() => setTheme('him')}
            >
              For Him · Dark Gold
            </button>
            <button
              type="button"
              className={`theme-toggle-btn ${theme === 'her' ? 'active' : ''}`}
              onClick={() => setTheme('her')}
            >
              For Her · Rose
            </button>
          </div>
        </div>
      </div>

      <nav className="container navbar-main">
        <Link to="/home" className="brand-logo">
          <div className="brand-crest">LW</div>
          <div className="brand-wordmark">
            <span className="brand-title gold-text-gradient">LUXWATCH</span>
            <span className="brand-sub">
              {theme === 'her' ? "Women's Atelier" : "Men's Haute Horlogerie"}
            </span>
          </div>
        </Link>

        <ul className="nav-links">
          <li>
            <NavLink to="/home" className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}>
              Home
            </NavLink>
          </li>
          <li>
            <NavLink to="/men" className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}>
              Men&apos;s
            </NavLink>
          </li>
          <li>
            <NavLink to="/women" className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}>
              Women&apos;s
            </NavLink>
          </li>
          <li>
            <NavLink to="/catalog" className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}>
              Collections
            </NavLink>
          </li>
          {user?.role === 'VENDOR' && (
            <li>
              <NavLink to="/vendor" className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}>
                Vendor Studio
              </NavLink>
            </li>
          )}
          {user?.role === 'ADMIN' && (
            <li>
              <NavLink to="/admin" className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}>
                Admin Panel
              </NavLink>
            </li>
          )}
        </ul>

        <div className="nav-actions">
          <form onSubmit={handleSearch} className="nav-search">
            <Search size={15} className="nav-search-icon" />
            <input
              type="text"
              placeholder="Search Rolex, Omega..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>

          <Link to="/profile?tab=wishlist" className="nav-icon-btn" aria-label="Wishlist">
            <Heart size={18} />
            {wishlistItems.length > 0 && <span className="nav-count-badge">{wishlistItems.length}</span>}
          </Link>

          <Link to="/cart" className="nav-icon-btn" aria-label="Shopping Bag">
            <ShoppingBag size={18} />
            {cartCount > 0 && <span className="nav-count-badge">{cartCount}</span>}
          </Link>

          {isAuthenticated ? (
            <div className="user-menu-wrap">
              <button
                type="button"
                className="user-chip"
                onClick={() => setDropdownOpen((o) => !o)}
              >
                <span className="user-avatar-dot">{initials}</span>
                <span style={{ maxWidth: 110, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user.fullName?.split(' ')[0] || 'Account'}
                </span>
              </button>

              {dropdownOpen && (
                <div className="glass-panel user-dropdown">
                  <div className="dropdown-header">
                    <strong>{user.fullName}</strong>
                    <span>{user.role} · {user.email}</span>
                  </div>
                  <Link
                    to="/profile"
                    className="dropdown-item"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <User size={15} /> Profile &amp; Addresses
                  </Link>
                  <Link
                    to="/orders"
                    className="dropdown-item"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <Package size={15} /> My Orders
                  </Link>
                  {user.role === 'VENDOR' && (
                    <Link
                      to="/vendor"
                      className="dropdown-item"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <Store size={15} /> Vendor Studio
                    </Link>
                  )}
                  {user.role === 'ADMIN' && (
                    <Link
                      to="/admin"
                      className="dropdown-item"
                      onClick={() => setDropdownOpen(false)}
                    >
                      <ShieldCheck size={15} /> Admin Command
                    </Link>
                  )}
                  <button type="button" className="dropdown-item" onClick={handleLogout} style={{ color: 'var(--danger)' }}>
                    <LogOut size={15} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/auth" className="gold-btn sm-btn">
              Sign In
            </Link>
          )}

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      <div className={`mobile-drawer ${menuOpen ? 'open' : ''}`}>
        <form onSubmit={handleSearch} style={{ marginBottom: 8 }}>
          <input
            type="text"
            className="luxury-input"
            placeholder="Search timepieces..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>
        <Link to="/home" className="nav-link-item" onClick={() => setMenuOpen(false)}>Home</Link>
        <Link to="/men" className="nav-link-item" onClick={() => setMenuOpen(false)}>Men&apos;s Watches</Link>
        <Link to="/women" className="nav-link-item" onClick={() => setMenuOpen(false)}>Women&apos;s Watches</Link>
        <Link to="/catalog" className="nav-link-item" onClick={() => setMenuOpen(false)}>All Collections</Link>
        <Link to="/orders" className="nav-link-item" onClick={() => setMenuOpen(false)}>My Orders</Link>
        <Link to="/profile" className="nav-link-item" onClick={() => setMenuOpen(false)}>Profile &amp; Wishlist</Link>
        {user?.role === 'VENDOR' && (
          <Link to="/vendor" className="nav-link-item" onClick={() => setMenuOpen(false)}>Vendor Studio</Link>
        )}
        {user?.role === 'ADMIN' && (
          <Link to="/admin" className="nav-link-item" onClick={() => setMenuOpen(false)}>Admin Panel</Link>
        )}
      </div>
    </header>
  );
}
