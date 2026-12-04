import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  KeyRound,
  Store,
  User,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AuthPage() {
  const navigate = useNavigate();
  const { login, registerCustomer, applyAsVendor, loading } = useAuth();
  const { showToast } = useToast();

  const [role, setRole] = useState('CUSTOMER');
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [showPwd, setShowPwd] = useState(false);
  const [vendorAppliedBanner, setVendorAppliedBanner] = useState('');
  const [formError, setFormError] = useState('');

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    phoneNumber: '',
    address: '',
    businessName: '',
    gstNumber: '',
    panNumber: '',
    city: '',
    bankName: '',
    accountNumber: '',
    ifscCode: '',
  });

  const handleRoleSwitch = (nextRole) => {
    setRole(nextRole);
    setVendorAppliedBanner('');
    setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setVendorAppliedBanner('');
    setFormError('');
    try {
      if (mode === 'login') {
        const res = await login(role, { email: form.email.trim(), password: form.password });
        showToast(
          res.demo
            ? `Signed in (${role} Preview Mode)`
            : `Welcome back, ${res.user.fullName}!`,
          'success'
        );
        if (role === 'VENDOR') navigate('/vendor');
        else navigate('/home');
      } else if (role === 'VENDOR') {
        const res = await applyAsVendor(form);
        setVendorAppliedBanner(res.message);
        showToast(res.message, 'success');
        setMode('login');
      } else {
        const res = await registerCustomer(form);
        showToast(`Welcome to LUXWATCH, ${res.user.fullName}!`, 'success');
        navigate('/home');
      }
    } catch (err) {
      const msg = err.message || 'Authentication failed';
      setFormError(msg);
      showToast(msg, 'error');
    }
  };

  return (
    <div className="auth-page-wrap">
      <div className="glass-panel auth-shell">
        <aside className="auth-aside">
          <div>
            <span className="badge-pill badge-gold" style={{ marginBottom: 16 }}>
              <Sparkles size={12} /> Client &amp; Partner Access
            </span>
            <h1 className="heading-font" style={{ fontSize: '1.9rem', lineHeight: 1.2, marginBottom: 14 }}>
              WELCOME TO <span className="gold-text-gradient">LUXWATCH</span>
            </h1>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              <div>
                <strong style={{ color: 'var(--text-main)' }}>Customer Portal:</strong> Sign in or create an account to explore Swiss collections, save favorites, and track insured deliveries.
              </div>
              <div>
                <strong style={{ color: 'var(--text-main)' }}>Vendor Partner Portal:</strong> Apply with your boutique KYC details. Once verified by the Admin, sign in to list watches, deliver orders, and receive 100% of customer payments.
              </div>
            </div>
          </div>

          <div
            style={{
              padding: 16,
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-input)',
              border: '1px solid var(--border-color)',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontSize: '0.82rem',
              color: 'var(--text-muted)',
            }}
          >
            <ShieldCheck size={18} color="var(--accent)" />
            <span>Every vendor boutique is manually verified before listing timepieces.</span>
          </div>
        </aside>

        <div className="auth-form-pane">
          <div className="tab-bar" style={{ marginBottom: 18 }}>
            <button
              type="button"
              className={`tab-btn ${role === 'CUSTOMER' ? 'active' : ''}`}
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={() => handleRoleSwitch('CUSTOMER')}
            >
              <User size={14} /> Customer
            </button>
            <button
              type="button"
              className={`tab-btn ${role === 'VENDOR' ? 'active' : ''}`}
              style={{ flex: 1, justifyContent: 'center' }}
              onClick={() => handleRoleSwitch('VENDOR')}
            >
              <Store size={14} /> Vendor
            </button>
          </div>

          {vendorAppliedBanner && (
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--success-soft)',
                border: '1px solid rgba(46, 204, 113, 0.35)',
                color: 'var(--success)',
                fontSize: '0.86rem',
                marginBottom: 16,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <CheckCircle2 size={18} />
              <span>{vendorAppliedBanner}</span>
            </div>
          )}

          {formError && (
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--danger-soft)',
                border: '1px solid rgba(231, 76, 60, 0.35)',
                color: 'var(--danger)',
                fontSize: '0.86rem',
                marginBottom: 16,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <AlertCircle size={18} />
              <span>{formError}</span>
            </div>
          )}

          <div style={{ display: 'flex', gap: 18, marginBottom: 20, borderBottom: '1px solid var(--border-subtle)', paddingBottom: 10 }}>
            <button
              type="button"
              onClick={() => { setMode('login'); setFormError(''); }}
              style={{
                fontWeight: 700,
                fontSize: '0.92rem',
                color: mode === 'login' ? 'var(--accent)' : 'var(--text-muted)',
                borderBottom: mode === 'login' ? '2px solid var(--accent)' : 'none',
                paddingBottom: 6,
              }}
            >
              {role === 'VENDOR' ? 'Verified Vendor Login' : 'Customer Sign In'}
            </button>
            <button
              type="button"
              onClick={() => { setMode('register'); setFormError(''); }}
              style={{
                fontWeight: 700,
                fontSize: '0.92rem',
                color: mode === 'register' ? 'var(--accent)' : 'var(--text-muted)',
                borderBottom: mode === 'register' ? '2px solid var(--accent)' : 'none',
                paddingBottom: 6,
              }}
            >
              {role === 'VENDOR' ? 'Apply as Vendor (KYC)' : 'Create Customer Account'}
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    className="luxury-input"
                    placeholder="Aarav Mehta"
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input
                    type="tel"
                    className="luxury-input"
                    placeholder="+91 98765 43210"
                    value={form.phoneNumber}
                    onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                    required={role === 'VENDOR'}
                  />
                </div>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                className="luxury-input"
                placeholder="name@domain.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPwd ? 'text' : 'password'}
                  className="luxury-input"
                  style={{ paddingRight: 42 }}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((s) => !s)}
                  aria-label="Toggle password visibility"
                  style={{
                    position: 'absolute',
                    right: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                  }}
                >
                  {showPwd ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <div className="form-group">
                <label className="form-label">{role === 'VENDOR' ? 'Boutique / Showroom Address' : 'Address'}</label>
                <input
                  type="text"
                  className="luxury-input"
                  placeholder="Bandra Kurla Complex, Mumbai"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  required={role === 'VENDOR'}
                />
              </div>
            )}

            {mode === 'register' && role === 'VENDOR' && (
              <div
                style={{
                  padding: 14,
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-color)',
                  marginBottom: 14,
                }}
              >
                <div className="form-label" style={{ color: 'var(--accent)', marginBottom: 10 }}>
                  Boutique Verification &amp; Direct Payout Details
                </div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Boutique / Business Name</label>
                    <input
                      className="luxury-input"
                      placeholder="Chronos Luxury Salon"
                      value={form.businessName}
                      onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">City</label>
                    <input
                      className="luxury-input"
                      placeholder="Mumbai"
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">PAN Number</label>
                    <input
                      className="luxury-input"
                      placeholder="ABCDE1234F"
                      value={form.panNumber}
                      onChange={(e) => setForm({ ...form, panNumber: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">GST Number</label>
                    <input
                      className="luxury-input"
                      placeholder="27ABCDE1234F1Z5"
                      value={form.gstNumber}
                      onChange={(e) => setForm({ ...form, gstNumber: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Bank Name</label>
                    <input
                      className="luxury-input"
                      placeholder="HDFC Bank"
                      value={form.bankName}
                      onChange={(e) => setForm({ ...form, bankName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Account Number</label>
                    <input
                      className="luxury-input"
                      placeholder="Direct payout account"
                      value={form.accountNumber}
                      onChange={(e) => setForm({ ...form, accountNumber: e.target.value })}
                      required
                    />
                  </div>
                </div>
              </div>
            )}

            <button type="submit" className="gold-btn" style={{ width: '100%', marginTop: 6 }} disabled={loading}>
              <KeyRound size={16} />
              {loading
                ? 'Processing...'
                : mode === 'login'
                ? `Sign In as ${role}`
                : role === 'VENDOR'
                ? 'Submit Vendor Application'
                : 'Create Customer Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
