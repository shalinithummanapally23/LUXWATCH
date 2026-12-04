import { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Users,
  Store,
  Package,
  ShoppingBag,
  CreditCard,
  MessageSquare,
  Award,
  Check,
  X,
  Trash2,
  Ban,
  RefreshCw,
  KeyRound,
  Eye,
  EyeOff,
  AlertCircle,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../data/mockCatalog';

export default function AdminDashboardPage() {
  const { user, isAuthenticated, isDemoMode, login, loading: authLoading } = useAuth();
  const { products, brands, categories, backendOnline, loadCatalog } = useStore();
  const { showToast } = useToast();

  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPwd, setShowAdminPwd] = useState(false);
  const [adminLoginError, setAdminLoginError] = useState('');

  const [tab, setTab] = useState('vendors');
  const [stats, setStats] = useState({
    totalCustomers: 48,
    totalVendors: 9,
    pendingVendors: 2,
    approvedVendors: 7,
    totalProducts: products.length,
    totalOrders: 34,
    totalPayments: 31,
    totalReviews: 18,
  });

  const [pendingVendors, setPendingVendors] = useState([]);
  const [approvedVendors, setApprovedVendors] = useState([]);
  const [pendingApps, setPendingApps] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [adminProducts, setAdminProducts] = useState([]);
  const [adminOrders, setAdminOrders] = useState([]);
  const [adminPayments, setAdminPayments] = useState([]);
  const [adminReviews, setAdminReviews] = useState([]);

  const [brandForm, setBrandForm] = useState({ name: '', countryOfOrigin: 'Switzerland', description: '' });
  const [catForm, setCatForm] = useState({ name: '', description: '', imageUrl: '' });

  const loadAllAdmin = async () => {
    if (!isAuthenticated) return;

    if (!isDemoMode && backendOnline) {
      try {
        const [
          dash,
          pVendors,
          aVendors,
          pApps,
          custs,
          prods,
          ords,
          pays,
          revs,
        ] = await Promise.all([
          api.getAdminDashboard().catch(() => null),
          api.getPendingVendors().catch(() => []),
          api.getApprovedVendors().catch(() => []),
          api.getPendingApplications().catch(() => []),
          api.getCustomers().catch(() => []),
          api.getAdminProducts().catch(() => []),
          api.getAdminOrders().catch(() => []),
          api.getAdminPayments().catch(() => []),
          api.getAdminReviews().catch(() => []),
        ]);

        if (dash) setStats(dash);
        setPendingVendors(Array.isArray(pVendors) ? pVendors : []);
        setApprovedVendors(Array.isArray(aVendors) ? aVendors : []);
        setPendingApps(Array.isArray(pApps) ? pApps : []);
        setCustomers(Array.isArray(custs) ? custs : []);
        setAdminProducts(Array.isArray(prods) && prods.length ? prods : products);
        setAdminOrders(Array.isArray(ords) ? ords : []);
        setAdminPayments(Array.isArray(pays) ? pays : []);
        setAdminReviews(Array.isArray(revs) ? revs : []);
        return;
      } catch {
        // fallback below
      }
    }

    setPendingVendors([
      { id: 201, fullName: 'Maison Aurelia', email: 'aurelia@luxury.in', phoneNumber: '+91 98201 11223', status: 'PENDING' },
      { id: 202, fullName: 'Geneva Time Vault', email: 'vault@geneva.ch', phoneNumber: '+91 98110 44556', status: 'PENDING' },
    ]);
    setApprovedVendors([
      { id: 50, fullName: 'Chronos Luxury Boutiques', email: 'vendor@luxwatch.com', phoneNumber: '+91 98200 55110', status: 'APPROVED' },
    ]);
    setCustomers([
      { id: 101, fullName: 'Aarav Mehta', email: 'aarav@collector.in', phoneNumber: '+91 98765 43210', isBlocked: false },
      { id: 102, fullName: 'Ananya Sharma', email: 'ananya@salon.in', phoneNumber: '+91 99887 66554', isBlocked: false },
    ]);
    setAdminProducts(products);
    setAdminOrders([
      { orderId: 5001, totalAmount: 855000, status: 'CONFIRMED', orderDate: new Date().toISOString(), customerName: 'Aarav Mehta' },
      { orderId: 5002, totalAmount: 717600, status: 'DELIVERED', orderDate: new Date().toISOString(), customerName: 'Ananya Sharma' },
    ]);
    setAdminPayments([
      { paymentId: 901, orderId: 5001, amount: 855000, vendorName: 'Chronos Luxury Boutiques', vendorPayoutAmount: 855000, paymentMethod: 'UPI', paymentStatus: 'SUCCESS', transactionId: 'TXN-89412A' },
    ]);
    setAdminReviews([
      { reviewId: 301, rating: 5, comment: 'Impeccable Oystersteel craftsmanship.', userName: 'Aarav Mehta', productName: 'Rolex Submariner Date' },
    ]);
  };

  useEffect(() => {
    loadAllAdmin();
  }, [isAuthenticated, isDemoMode, backendOnline]);

  const handleVendorAction = async (id, action) => {
    if (!isDemoMode && backendOnline) {
      try {
        if (action === 'approve') await api.approveVendor(id);
        else await api.rejectVendor(id);
        showToast(`Vendor ${action === 'approve' ? 'verified & granted portal access' : 'rejected'}.`, 'success');
        loadAllAdmin();
        return;
      } catch (err) {
        showToast(err.message || 'Action failed', 'error');
        return;
      }
    }
    const target = pendingVendors.find((v) => v.id === id);
    setPendingVendors((prev) => prev.filter((v) => v.id !== id));
    if (action === 'approve' && target) {
      setApprovedVendors((prev) => [{ ...target, status: 'APPROVED' }, ...prev]);
    }
    showToast(`Preview: Vendor ${action}d.`, 'success');
  };

  const handleAppAction = async (id, action) => {
    if (!isDemoMode && backendOnline) {
      try {
        if (action === 'approve') await api.approveApplication(id);
        else await api.rejectApplication(id, 'Incomplete KYC documentation');
        showToast(`KYC Application ${action}d.`, 'success');
        loadAllAdmin();
        return;
      } catch (err) {
        showToast(err.message || 'KYC action failed', 'error');
        return;
      }
    }
    setPendingApps((prev) => prev.filter((a) => a.id !== id));
  };

  const handleToggleBlockCustomer = async (c) => {
    if (!isDemoMode && backendOnline) {
      try {
        if (c.isBlocked) await api.unblockCustomer(c.id);
        else await api.blockCustomer(c.id);
        showToast(`Customer ${c.isBlocked ? 'unblocked' : 'blocked'}.`, 'info');
        loadAllAdmin();
        return;
      } catch (err) {
        showToast(err.message || 'Action failed', 'error');
        return;
      }
    }
    setCustomers((prev) => prev.map((x) => (x.id === c.id ? { ...x, isBlocked: !x.isBlocked } : x)));
  };

  const handleToggleProduct = async (p) => {
    if (!isDemoMode && backendOnline) {
      try {
        if (p.isActive) await api.deactivateAdminProduct(p.id);
        else await api.activateAdminProduct(p.id);
        showToast('Product visibility updated.', 'info');
        loadAllAdmin();
        return;
      } catch (err) {
        showToast(err.message || 'Action failed', 'error');
        return;
      }
    }
    setAdminProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, isActive: !x.isActive } : x)));
  };

  const handleDeleteReview = async (id) => {
    if (!isDemoMode && backendOnline) {
      try {
        await api.deleteAdminReview(id);
        showToast('Review deleted.', 'info');
        loadAllAdmin();
        return;
      } catch (err) {
        showToast(err.message || 'Delete failed', 'error');
        return;
      }
    }
    setAdminReviews((prev) => prev.filter((r) => (r.reviewId || r.id) !== id));
  };

  const handleCreateBrand = async (e) => {
    e.preventDefault();
    if (!isDemoMode && backendOnline) {
      try {
        await api.createBrand(brandForm);
        setBrandForm({ name: '', countryOfOrigin: 'Switzerland', description: '' });
        await loadCatalog();
        showToast('Brand added to maison registry.', 'success');
        return;
      } catch (err) {
        showToast(err.message || 'Brand creation failed', 'error');
        return;
      }
    }
    showToast('Preview: Brand registered.', 'success');
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!isDemoMode && backendOnline) {
      try {
        await api.createCategory(catForm);
        setCatForm({ name: '', description: '', imageUrl: '' });
        await loadCatalog();
        showToast('Category added.', 'success');
        return;
      } catch (err) {
        showToast(err.message || 'Category creation failed', 'error');
        return;
      }
    }
    showToast('Preview: Category added.', 'success');
  };

  const handlePrivateAdminLogin = async (e) => {
    e.preventDefault();
    setAdminLoginError('');
    try {
      const res = await login('ADMIN', { email: adminEmail.trim(), password: adminPassword });
      showToast(`Welcome back, ${res.user.fullName}.`, 'success');
      setAdminPassword('');
    } catch (err) {
      const msg = err.message || 'Invalid administrator credentials';
      setAdminLoginError(msg);
      showToast(msg, 'error');
    }
  };

  if (!isAuthenticated || user?.role !== 'ADMIN') {
    return (
      <div className="auth-page-wrap">
        <div className="glass-panel" style={{ width: '100%', maxWidth: 440, padding: '36px 32px' }}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div className="empty-state-icon" style={{ marginBottom: 14 }}>
              <ShieldCheck size={28} />
            </div>
            <span className="section-eyebrow" style={{ justifyContent: 'center' }}>
              Restricted Owner Console
            </span>
            <h1 className="heading-font" style={{ fontSize: '1.5rem' }}>
              Administrator Sign In
            </h1>
            {isAuthenticated && user?.role !== 'ADMIN' && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.84rem', marginTop: 8 }}>
                Currently signed in as {user?.role}. Authenticate with owner credentials to continue.
              </p>
            )}
          </div>

          {adminLoginError && (
            <div
              style={{
                padding: '11px 14px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--danger-soft)',
                border: '1px solid rgba(231, 76, 60, 0.35)',
                color: 'var(--danger)',
                fontSize: '0.85rem',
                marginBottom: 16,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <AlertCircle size={17} />
              <span>{adminLoginError}</span>
            </div>
          )}

          <form onSubmit={handlePrivateAdminLogin}>
            <div className="form-group">
              <label className="form-label">Owner Email</label>
              <input
                type="email"
                className="luxury-input"
                placeholder="Enter administrator email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showAdminPwd ? 'text' : 'password'}
                  className="luxury-input"
                  style={{ paddingRight: 42 }}
                  placeholder="••••••••"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowAdminPwd((s) => !s)}
                  aria-label="Toggle password visibility"
                  style={{
                    position: 'absolute',
                    right: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                  }}
                >
                  {showAdminPwd ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>
            <button type="submit" className="gold-btn" style={{ width: '100%', marginTop: 8 }} disabled={authLoading}>
              <KeyRound size={16} />
              {authLoading ? 'Verifying...' : 'Unlock Admin Command Center'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-section" style={{ paddingTop: 38 }}>
      <div className="section-header" style={{ marginBottom: 22 }}>
        <div>
          <span className="section-eyebrow"><ShieldCheck size={13} /> Single Owner Admin Portal</span>
          <h1 className="section-title">Admin Command Center</h1>
          <p className="section-subtitle">
            Signed in as {user?.fullName} ({user?.email}). Verify vendor applications to grant them portal access; vendors manage deliveries and receive 100% of customer payments.
          </p>
        </div>
        <button type="button" className="outline-btn sm-btn" onClick={loadAllAdmin}>
          <RefreshCw size={14} /> Refresh Ledger
        </button>
      </div>

      <div className="stats-grid-4">
        <div className="glass-panel stat-card">
          <div>
            <div className="stat-card-label">Pending Vendors</div>
            <div className="stat-card-value">{pendingVendors.length}</div>
          </div>
          <div className="stat-card-icon"><Store size={20} /></div>
        </div>
        <div className="glass-panel stat-card">
          <div>
            <div className="stat-card-label">Verified Vendors</div>
            <div className="stat-card-value">{stats.approvedVendors ?? approvedVendors.length}</div>
          </div>
          <div className="stat-card-icon"><Check size={20} /></div>
        </div>
        <div className="glass-panel stat-card">
          <div>
            <div className="stat-card-label">Customers</div>
            <div className="stat-card-value">{stats.totalCustomers}</div>
          </div>
          <div className="stat-card-icon"><Users size={20} /></div>
        </div>
        <div className="glass-panel stat-card">
          <div>
            <div className="stat-card-label">Total Orders</div>
            <div className="stat-card-value">{stats.totalOrders}</div>
          </div>
          <div className="stat-card-icon"><ShoppingBag size={20} /></div>
        </div>
      </div>

      <div className="tab-bar">
        <button type="button" className={`tab-btn ${tab === 'vendors' ? 'active' : ''}`} onClick={() => setTab('vendors')}>
          <Store size={14} /> Verify Vendors ({pendingVendors.length + pendingApps.length})
        </button>
        <button type="button" className={`tab-btn ${tab === 'orders' ? 'active' : ''}`} onClick={() => setTab('orders')}>
          <ShoppingBag size={14} /> Orders Oversight ({adminOrders.length})
        </button>
        <button type="button" className={`tab-btn ${tab === 'payments' ? 'active' : ''}`} onClick={() => setTab('payments')}>
          <CreditCard size={14} /> Vendor Payout Ledger
        </button>
        <button type="button" className={`tab-btn ${tab === 'products' ? 'active' : ''}`} onClick={() => setTab('products')}>
          <Package size={14} /> Catalog ({adminProducts.length})
        </button>
        <button type="button" className={`tab-btn ${tab === 'customers' ? 'active' : ''}`} onClick={() => setTab('customers')}>
          <Users size={14} /> Customers
        </button>
        <button type="button" className={`tab-btn ${tab === 'taxonomy' ? 'active' : ''}`} onClick={() => setTab('taxonomy')}>
          <Award size={14} /> Brands &amp; Categories
        </button>
        <button type="button" className={`tab-btn ${tab === 'reviews' ? 'active' : ''}`} onClick={() => setTab('reviews')}>
          <MessageSquare size={14} /> Reviews
        </button>
      </div>

      {/* TAB: VENDOR VERIFICATION */}
      {tab === 'vendors' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="glass-panel" style={{ padding: 24 }}>
            <h2 className="heading-font" style={{ fontSize: '1.08rem', marginBottom: 14 }}>
              Pending Vendor Applications (Grant Portal Access)
            </h2>
            {pendingVendors.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>All vendor applications have been reviewed.</p>
            ) : (
              <div className="luxury-table-wrap">
                <table className="luxury-table">
                  <thead>
                    <tr>
                      <th>Boutique / Owner</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingVendors.map((v) => (
                      <tr key={v.id}>
                        <td><strong>{v.fullName}</strong></td>
                        <td>{v.email}</td>
                        <td>{v.phoneNumber}</td>
                        <td>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button type="button" className="gold-btn sm-btn" onClick={() => handleVendorAction(v.id, 'approve')}>
                              <Check size={13} /> Verify &amp; Approve
                            </button>
                            <button type="button" className="danger-btn" onClick={() => handleVendorAction(v.id, 'reject')}>
                              <X size={13} /> Reject
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {pendingApps.length > 0 && (
            <div className="glass-panel" style={{ padding: 24 }}>
              <h2 className="heading-font" style={{ fontSize: '1.08rem', marginBottom: 14 }}>KYC Dossiers Pending Review</h2>
              <div className="luxury-table-wrap">
                <table className="luxury-table">
                  <thead>
                    <tr>
                      <th>Business</th>
                      <th>Owner</th>
                      <th>GST / PAN</th>
                      <th>City</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingApps.map((a) => (
                      <tr key={a.id}>
                        <td><strong>{a.businessName}</strong></td>
                        <td>{a.ownerName}</td>
                        <td>{a.gstNumber} / {a.panNumber}</td>
                        <td>{a.city}, {a.state}</td>
                        <td>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button type="button" className="gold-btn sm-btn" onClick={() => handleAppAction(a.id, 'approve')}>Approve KYC</button>
                            <button type="button" className="danger-btn" onClick={() => handleAppAction(a.id, 'reject')}>Reject</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="glass-panel" style={{ padding: 24 }}>
            <h2 className="heading-font" style={{ fontSize: '1.08rem', marginBottom: 14 }}>
              Approved Vendors ({approvedVendors.length})
            </h2>
            <div className="luxury-table-wrap">
              <table className="luxury-table">
                <thead>
                  <tr>
                    <th>Vendor</th>
                    <th>Email</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {approvedVendors.map((v) => (
                    <tr key={v.id}>
                      <td><strong>{v.fullName}</strong></td>
                      <td>{v.email}</td>
                      <td><span className="badge-pill badge-success">VERIFIED</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: ORDERS OVERSIGHT (Vendors deliver orders) */}
      {tab === 'orders' && (
        <div className="glass-panel" style={{ padding: 24 }}>
          <div style={{ marginBottom: 14, fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Fulfillment &amp; delivery updates are handled directly by the verified Vendor in their Vendor Portal.
          </div>
          <div className="luxury-table-wrap">
            <table className="luxury-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Delivery Status</th>
                </tr>
              </thead>
              <tbody>
                {adminOrders.map((o) => {
                  const oid = o.orderId || o.id;
                  return (
                    <tr key={oid}>
                      <td><strong>#{oid}</strong></td>
                      <td>{o.customerName || o.user?.fullName || 'Collector'}</td>
                      <td>{formatINR(o.totalAmount)}</td>
                      <td><span className="badge-pill badge-gold">{o.status}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: DIRECT-TO-VENDOR PAYMENTS */}
      {tab === 'payments' && (
        <div className="glass-panel" style={{ padding: 24 }}>
          <div style={{ marginBottom: 14, fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            All customer settlements go 100% directly to the Vendor.
          </div>
          <div className="luxury-table-wrap">
            <table className="luxury-table">
              <thead>
                <tr>
                  <th>Transaction</th>
                  <th>Vendor Recipient</th>
                  <th>Method</th>
                  <th>Payout to Vendor</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {adminPayments.map((p) => {
                  const pid = p.paymentId || p.id;
                  return (
                    <tr key={pid}>
                      <td><code>{p.transactionId || `PAY-${pid}`}</code></td>
                      <td><strong>{p.vendorName || 'Assigned Vendor'}</strong></td>
                      <td>{p.paymentMethod}</td>
                      <td><strong className="accent-text">{formatINR(p.vendorPayoutAmount || p.amount)}</strong></td>
                      <td>
                        <span className={`badge-pill ${p.paymentStatus === 'REFUNDED' ? 'badge-warning' : 'badge-success'}`}>
                          {p.paymentStatus}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: PRODUCTS */}
      {tab === 'products' && (
        <div className="glass-panel" style={{ padding: 24 }}>
          <div className="luxury-table-wrap">
            <table className="luxury-table">
              <thead>
                <tr>
                  <th>Watch</th>
                  <th>SKU</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Toggle</th>
                </tr>
              </thead>
              <tbody>
                {adminProducts.map((p) => (
                  <tr key={p.id}>
                    <td><strong>{p.name}</strong></td>
                    <td><code>{p.sku}</code></td>
                    <td>{formatINR(p.price)}</td>
                    <td>
                      <span className={`badge-pill ${p.stockQuantity <= 3 ? 'badge-danger' : 'badge-gold'}`}>
                        {p.stockQuantity} units
                      </span>
                    </td>
                    <td>
                      <span className={`badge-pill ${p.isActive !== false ? 'badge-success' : 'badge-warning'}`}>
                        {p.isActive !== false ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                    </td>
                    <td>
                      <button type="button" className="outline-btn sm-btn" onClick={() => handleToggleProduct(p)}>
                        {p.isActive !== false ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: CUSTOMERS */}
      {tab === 'customers' && (
        <div className="glass-panel" style={{ padding: 24 }}>
          <div className="luxury-table-wrap">
            <table className="luxury-table">
              <thead>
                <tr>
                  <th>Collector</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td><strong>{c.fullName}</strong></td>
                    <td>{c.email}</td>
                    <td>{c.phoneNumber || '—'}</td>
                    <td>
                      <span className={`badge-pill ${c.isBlocked ? 'badge-danger' : 'badge-success'}`}>
                        {c.isBlocked ? 'BLOCKED' : 'ACTIVE'}
                      </span>
                    </td>
                    <td>
                      <button type="button" className="outline-btn sm-btn" onClick={() => handleToggleBlockCustomer(c)}>
                        <Ban size={13} /> {c.isBlocked ? 'Unblock' : 'Block'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: BRANDS & CATEGORIES */}
      {tab === 'taxonomy' && (
        <div className="form-grid-2" style={{ gap: 22 }}>
          <div className="glass-panel" style={{ padding: 24 }}>
            <h2 className="heading-font" style={{ fontSize: '1.08rem', marginBottom: 14 }}>
              Register Luxury Brand ({brands.length})
            </h2>
            <form onSubmit={handleCreateBrand}>
              <div className="form-group">
                <label className="form-label">Brand Name</label>
                <input className="luxury-input" value={brandForm.name} onChange={(e) => setBrandForm({ ...brandForm, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Country of Origin</label>
                <input className="luxury-input" value={brandForm.countryOfOrigin} onChange={(e) => setBrandForm({ ...brandForm, countryOfOrigin: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <input className="luxury-input" value={brandForm.description} onChange={(e) => setBrandForm({ ...brandForm, description: e.target.value })} />
              </div>
              <button type="submit" className="gold-btn sm-btn">Add Brand</button>
            </form>
          </div>

          <div className="glass-panel" style={{ padding: 24 }}>
            <h2 className="heading-font" style={{ fontSize: '1.08rem', marginBottom: 14 }}>
              Create Watch Category ({categories.length})
            </h2>
            <form onSubmit={handleCreateCategory}>
              <div className="form-group">
                <label className="form-label">Category Name</label>
                <input className="luxury-input" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <input className="luxury-input" value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Cover Image URL</label>
                <input className="luxury-input" value={catForm.imageUrl} onChange={(e) => setCatForm({ ...catForm, imageUrl: e.target.value })} />
              </div>
              <button type="submit" className="gold-btn sm-btn">Add Category</button>
            </form>
          </div>
        </div>
      )}

      {/* TAB: REVIEWS */}
      {tab === 'reviews' && (
        <div className="glass-panel" style={{ padding: 24 }}>
          <div className="luxury-table-wrap">
            <table className="luxury-table">
              <thead>
                <tr>
                  <th>Collector</th>
                  <th>Watch</th>
                  <th>Rating</th>
                  <th>Comment</th>
                  <th>Moderation</th>
                </tr>
              </thead>
              <tbody>
                {adminReviews.map((r) => {
                  const rid = r.reviewId || r.id;
                  return (
                    <tr key={rid}>
                      <td><strong>{r.userName || r.user?.fullName || 'Collector'}</strong></td>
                      <td>{r.productName || '—'}</td>
                      <td><span className="badge-pill badge-gold">{r.rating} ★</span></td>
                      <td>{r.comment}</td>
                      <td>
                        <button type="button" className="danger-btn" onClick={() => handleDeleteReview(rid)}>
                          <Trash2 size={13} /> Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
