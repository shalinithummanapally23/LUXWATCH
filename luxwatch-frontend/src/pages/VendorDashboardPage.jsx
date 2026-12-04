import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Store,
  Package,
  Truck,
  Wallet,
  FileCheck2,
  Edit3,
  Trash2,
  Power,
  X,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../data/mockCatalog';

const EMPTY_PRODUCT = {
  name: '',
  brandId: '',
  categoryId: '',
  description: '',
  price: '',
  discountPercent: 0,
  stockQuantity: 5,
  sku: '',
  gender: 'MEN',
  dialColor: 'Black',
  caseMaterial: 'Oystersteel',
  strapMaterial: 'Steel Bracelet',
  movementType: 'AUTOMATIC',
  waterResistance: '100m',
  warrantyMonths: 24,
  imageUrl: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=520&auto=format&fit=crop&q=75',
  isFeatured: true,
};

const EMPTY_KYC = {
  businessName: '',
  ownerName: '',
  businessType: 'Authorized Luxury Retailer',
  gstNumber: '',
  panNumber: '',
  aadhaarNumber: '',
  phoneNumber: '',
  email: '',
  shopAddress: '',
  city: '',
  state: '',
  pincode: '',
  bankName: '',
  accountHolderName: '',
  accountNumber: '',
  ifscCode: '',
};

export default function VendorDashboardPage() {
  const { user, isAuthenticated, isDemoMode } = useAuth();
  const { products, brands, categories, backendOnline, loadCatalog, getDemoOrders, saveDemoOrders } = useStore();
  const { showToast } = useToast();

  const [tab, setTab] = useState('orders');
  const [vendorProducts, setVendorProducts] = useState([]);
  const [vendorOrders, setVendorOrders] = useState([]);
  const [vendorPayments, setVendorPayments] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [kycApp, setKycApp] = useState(null);
  const [kycForm, setKycForm] = useState(EMPTY_KYC);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);

  const loadVendorData = async () => {
    if (!isAuthenticated) return;

    if (!isDemoMode && backendOnline) {
      try {
        const [dashRes, prodRes, ordRes, payRes, appRes] = await Promise.all([
          api.getMyVendorDashboard().catch(() => null),
          api.getVendorProducts().catch(() => []),
          api.getVendorOrders().catch(() => []),
          api.getVendorPayments().catch(() => []),
          api.getMyVendorApplication().catch(() => null),
        ]);
        setDashboard(dashRes);
        setVendorProducts(Array.isArray(prodRes) ? prodRes : []);
        setVendorOrders(Array.isArray(ordRes) ? ordRes : []);
        setVendorPayments(Array.isArray(payRes) ? payRes : []);
        if (appRes) {
          setKycApp(appRes);
          setKycForm((prev) => ({ ...prev, ...appRes }));
        }
        return;
      } catch {
        // fallback below
      }
    }

    const demoOrders = getDemoOrders();
    const fallbackOrders = demoOrders.length
      ? demoOrders.map((o) => ({
          orderId: o.orderId,
          customerName: o.customerName || 'Aarav Mehta',
          shippingAddress: 'Penthouse 14B, Worli Sea Face, Mumbai - 400018',
          vendorAmount: o.totalAmount,
          status: o.status,
          paymentStatus: o.paymentStatus || 'SUCCESS',
          paymentMethod: o.paymentMethod || 'UPI',
          transactionId: o.transactionId || 'TXN-DEMO912',
          orderDate: o.orderDate,
          items: o.items || [],
        }))
      : [
          {
            orderId: 5001,
            customerName: 'Aarav Mehta',
            shippingAddress: 'Worli Sea Face, Mumbai - 400018',
            vendorAmount: 855000,
            status: 'CONFIRMED',
            paymentStatus: 'SUCCESS',
            paymentMethod: 'UPI',
            transactionId: 'TXN-88412A',
            orderDate: new Date().toISOString(),
            items: [{ productId: 1, productName: 'Rolex Submariner Date Oystersteel', quantity: 1, subtotal: 855000 }],
          },
        ];

    setVendorProducts(products.slice(0, 5));
    setVendorOrders(fallbackOrders);
    setVendorPayments(
      fallbackOrders.map((o) => ({
        paymentId: o.orderId,
        orderId: o.orderId,
        amount: o.vendorAmount,
        vendorPayoutAmount: o.vendorAmount,
        paymentMethod: o.paymentMethod,
        paymentStatus: o.paymentStatus,
        transactionId: o.transactionId,
        paymentDate: o.orderDate,
      }))
    );
    setDashboard({
      vendorName: user?.fullName || 'Chronos Boutiques',
      totalProducts: 5,
      pendingOrders: fallbackOrders.filter((o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED').length,
      deliveredOrders: fallbackOrders.filter((o) => o.status === 'DELIVERED').length,
      totalEarnings: fallbackOrders.reduce((s, o) => s + Number(o.vendorAmount || 0), 0),
    });
  };

  useEffect(() => {
    loadVendorData();
  }, [isAuthenticated, isDemoMode, backendOnline, products.length]);

  const handleDeliverStatus = async (orderId, nextStatus) => {
    if (!isDemoMode && backendOnline) {
      try {
        await api.updateVendorOrderStatus(orderId, nextStatus);
        showToast(`Order #${orderId} updated to ${nextStatus}!`, 'success');
        loadVendorData();
        return;
      } catch (err) {
        showToast(err.message || 'Could not update delivery status', 'error');
        return;
      }
    }

    setVendorOrders((prev) => prev.map((o) => (o.orderId === orderId ? { ...o, status: nextStatus } : o)));
    const stored = getDemoOrders().map((o) => (o.orderId === orderId ? { ...o, status: nextStatus } : o));
    if (stored.length) saveDemoOrders(stored);
    showToast(`Order #${orderId} marked as ${nextStatus}!`, 'success');
  };

  const openAddModal = () => {
    setEditingId(null);
    setProductForm({
      ...EMPTY_PRODUCT,
      brandId: brands[0]?.id || 1,
      categoryId: categories[0]?.id || 1,
      sku: 'LW-' + Math.random().toString(36).slice(2, 7).toUpperCase(),
    });
    setModalOpen(true);
  };

  const openEditModal = (p) => {
    setEditingId(p.id);
    const matchedBrand = brands.find((b) => b.name === p.brandName);
    const matchedCat = categories.find((c) => c.name === p.categoryName);
    setProductForm({
      name: p.name || '',
      brandId: matchedBrand?.id || brands[0]?.id || 1,
      categoryId: matchedCat?.id || categories[0]?.id || 1,
      description: p.description || '',
      price: p.price || '',
      discountPercent: p.discountPercent || 0,
      stockQuantity: p.stockQuantity ?? 5,
      sku: p.sku || '',
      gender: (p.gender || 'MEN').toUpperCase(),
      dialColor: p.dialColor || '',
      caseMaterial: p.caseMaterial || '',
      strapMaterial: p.strapMaterial || '',
      movementType: (p.movementType || 'AUTOMATIC').toUpperCase(),
      waterResistance: p.waterResistance || '100m',
      warrantyMonths: p.warrantyMonths || 24,
      imageUrl: p.imageUrl || EMPTY_PRODUCT.imageUrl,
      isFeatured: Boolean(p.isFeatured),
    });
    setModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const payload = {
      ...productForm,
      brandId: Number(productForm.brandId),
      categoryId: Number(productForm.categoryId),
      price: Number(productForm.price),
      discountPercent: Number(productForm.discountPercent || 0),
      stockQuantity: Number(productForm.stockQuantity),
      warrantyMonths: Number(productForm.warrantyMonths || 24),
    };

    if (!isDemoMode && backendOnline) {
      try {
        if (editingId) {
          await api.updateVendorProduct(editingId, payload);
          showToast('Watch reference updated!', 'success');
        } else {
          await api.addVendorProduct(payload);
          showToast('New timepiece published to vault!', 'success');
        }
        setModalOpen(false);
        await Promise.all([loadVendorData(), loadCatalog()]);
        return;
      } catch (err) {
        showToast(err.message || 'Failed to save product', 'error');
        return;
      }
    }

    const brandName = brands.find((b) => Number(b.id) === payload.brandId)?.name || 'Rolex';
    const categoryName = categories.find((c) => Number(c.id) === payload.categoryId)?.name || 'Luxury Heritage';
    const discountedPrice = Math.round(payload.price * (1 - payload.discountPercent / 100));

    if (editingId) {
      setVendorProducts((prev) =>
        prev.map((p) => (p.id === editingId ? { ...p, ...payload, brandName, categoryName, discountedPrice } : p))
      );
      showToast('Preview: Watch updated!', 'success');
    } else {
      setVendorProducts((prev) => [
        { id: Date.now(), ...payload, brandName, categoryName, discountedPrice, isActive: true },
        ...prev,
      ]);
      showToast('Preview: Watch added!', 'success');
    }
    setModalOpen(false);
  };

  const handleToggleActive = async (p) => {
    if (!isDemoMode && backendOnline) {
      try {
        if (p.isActive) await api.deactivateVendorProduct(p.id);
        else await api.activateVendorProduct(p.id);
        showToast(`Watch ${p.isActive ? 'deactivated' : 'activated'}.`, 'info');
        loadVendorData();
        return;
      } catch (err) {
        showToast(err.message || 'Action failed', 'error');
        return;
      }
    }
    setVendorProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, isActive: !x.isActive } : x)));
  };

  const handleDeleteProduct = async (id) => {
    if (!isDemoMode && backendOnline) {
      try {
        await api.deleteVendorProduct(id);
        showToast('Listing deactivated.', 'info');
        loadVendorData();
        return;
      } catch (err) {
        showToast(err.message || 'Delete failed', 'error');
        return;
      }
    }
    setVendorProducts((prev) => prev.filter((x) => x.id !== id));
    showToast('Listing removed.', 'info');
  };

  const handleSubmitKyc = async (e) => {
    e.preventDefault();
    if (!isDemoMode && backendOnline) {
      try {
        const res = kycApp
          ? await api.updateVendorApplication(kycForm)
          : await api.submitVendorApplication(kycForm);
        setKycApp(res);
        showToast('Vendor KYC dossier updated!', 'success');
        return;
      } catch (err) {
        showToast(err.message || 'KYC submission failed', 'error');
        return;
      }
    }
    setKycApp({ ...kycForm, id: 1, status: 'APPROVED', submittedAt: new Date().toISOString() });
    showToast('Preview: KYC dossier updated.', 'success');
  };

  if (!isAuthenticated) {
    return (
      <div className="container page-section">
        <div className="empty-state">
          <div className="empty-state-icon"><Store size={28} /></div>
          <h3>Verified Vendor Portal</h3>
          <p>Apply as a Vendor first. Once the Admin verifies your application, sign in here to manage watches, deliver orders, and receive 100% of customer payments.</p>
          <Link to="/auth" className="gold-btn">Vendor Sign In / Apply</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-section" style={{ paddingTop: 38 }}>
      <div className="section-header" style={{ marginBottom: 22 }}>
        <div>
          <span className="section-eyebrow"><Store size={13} /> Verified Partner Atelier</span>
          <h1 className="section-title">Vendor Portal</h1>
          <p className="section-subtitle">
            Welcome, {dashboard?.vendorName || user?.fullName}. Deliver customer orders and collect 100% of all customer payments directly.
          </p>
        </div>
        <button type="button" className="gold-btn" onClick={openAddModal}>
          <Plus size={16} /> Add New Watch
        </button>
      </div>

      <div className="stats-grid-4">
        <div className="glass-panel stat-card">
          <div>
            <div className="stat-card-label">Direct Earnings (100%)</div>
            <div className="stat-card-value" style={{ fontSize: '1.35rem' }}>
              {formatINR(dashboard?.totalEarnings ?? vendorPayments.reduce((s, p) => s + Number(p.vendorPayoutAmount || p.amount || 0), 0))}
            </div>
          </div>
          <div className="stat-card-icon"><Wallet size={20} /></div>
        </div>
        <div className="glass-panel stat-card">
          <div>
            <div className="stat-card-label">Orders To Deliver</div>
            <div className="stat-card-value">
              {dashboard?.pendingOrders ?? vendorOrders.filter((o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED').length}
            </div>
          </div>
          <div className="stat-card-icon"><Truck size={20} /></div>
        </div>
        <div className="glass-panel stat-card">
          <div>
            <div className="stat-card-label">Delivered Orders</div>
            <div className="stat-card-value">
              {dashboard?.deliveredOrders ?? vendorOrders.filter((o) => o.status === 'DELIVERED').length}
            </div>
          </div>
          <div className="stat-card-icon"><CheckCircle2 size={20} /></div>
        </div>
        <div className="glass-panel stat-card">
          <div>
            <div className="stat-card-label">Listed Watches</div>
            <div className="stat-card-value">{dashboard?.totalProducts ?? vendorProducts.length}</div>
          </div>
          <div className="stat-card-icon"><Package size={20} /></div>
        </div>
      </div>

      <div className="tab-bar">
        <button type="button" className={`tab-btn ${tab === 'orders' ? 'active' : ''}`} onClick={() => setTab('orders')}>
          <Truck size={14} /> Orders &amp; Delivery ({vendorOrders.length})
        </button>
        <button type="button" className={`tab-btn ${tab === 'payments' ? 'active' : ''}`} onClick={() => setTab('payments')}>
          <Wallet size={14} /> Direct Payouts ({vendorPayments.length})
        </button>
        <button type="button" className={`tab-btn ${tab === 'inventory' ? 'active' : ''}`} onClick={() => setTab('inventory')}>
          <Package size={14} /> Watch Inventory ({vendorProducts.length})
        </button>
        <button type="button" className={`tab-btn ${tab === 'kyc' ? 'active' : ''}`} onClick={() => setTab('kyc')}>
          <FileCheck2 size={14} /> KYC Dossier
        </button>
      </div>

      {/* TAB: ORDERS & DELIVERY */}
      {tab === 'orders' && (
        <div className="glass-panel" style={{ padding: 24 }}>
          {vendorOrders.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No customer orders for your watches yet.</p>
          ) : (
            <div className="luxury-table-wrap">
              <table className="luxury-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer &amp; Delivery Address</th>
                    <th>Watches</th>
                    <th>Vendor Payout</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Delivery Action</th>
                  </tr>
                </thead>
                <tbody>
                  {vendorOrders.map((o) => (
                    <tr key={o.orderId}>
                      <td><strong>#{o.orderId}</strong></td>
                      <td>
                        <strong>{o.customerName}</strong>
                        <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', maxWidth: 260 }}>
                          {o.shippingAddress}
                        </div>
                      </td>
                      <td>
                        {(o.items || []).map((it, idx) => (
                          <div key={idx} style={{ fontSize: '0.82rem' }}>
                            {it.productName} × {it.quantity}
                          </div>
                        ))}
                      </td>
                      <td><strong className="accent-text">{formatINR(o.vendorAmount)}</strong></td>
                      <td>
                        <span className={`badge-pill ${o.paymentStatus === 'SUCCESS' ? 'badge-success' : 'badge-warning'}`}>
                          {o.paymentStatus} · {o.paymentMethod}
                        </span>
                      </td>
                      <td><span className="badge-pill badge-gold">{o.status}</span></td>
                      <td>
                        {o.status !== 'DELIVERED' && o.status !== 'CANCELLED' ? (
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            {o.status === 'PENDING' && (
                              <button type="button" className="outline-btn sm-btn" onClick={() => handleDeliverStatus(o.orderId, 'CONFIRMED')}>
                                Confirm
                              </button>
                            )}
                            {(o.status === 'PENDING' || o.status === 'CONFIRMED') && (
                              <button type="button" className="outline-btn sm-btn" onClick={() => handleDeliverStatus(o.orderId, 'SHIPPED')}>
                                Ship
                              </button>
                            )}
                            <button type="button" className="gold-btn sm-btn" onClick={() => handleDeliverStatus(o.orderId, 'DELIVERED')}>
                              Mark Delivered
                            </button>
                          </div>
                        ) : (
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Completed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB: DIRECT VENDOR PAYMENTS */}
      {tab === 'payments' && (
        <div className="glass-panel" style={{ padding: 24 }}>
          <div style={{ marginBottom: 16, fontSize: '0.86rem', color: 'var(--text-muted)' }}>
            100% of every customer payment is settled directly to your verified Vendor account (0% platform deduction).
          </div>
          {vendorPayments.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No customer payments received yet.</p>
          ) : (
            <div className="luxury-table-wrap">
              <table className="luxury-table">
                <thead>
                  <tr>
                    <th>Transaction ID</th>
                    <th>Order</th>
                    <th>Method</th>
                    <th>Customer Paid</th>
                    <th>Direct Vendor Payout</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {vendorPayments.map((p) => (
                    <tr key={p.paymentId}>
                      <td><code>{p.transactionId}</code></td>
                      <td><strong>#{p.orderId}</strong></td>
                      <td>{p.paymentMethod}</td>
                      <td>{formatINR(p.amount)}</td>
                      <td><strong className="accent-text">{formatINR(p.vendorPayoutAmount || p.amount)}</strong></td>
                      <td>
                        <span className={`badge-pill ${p.paymentStatus === 'SUCCESS' ? 'badge-success' : 'badge-warning'}`}>
                          {p.paymentStatus}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB: INVENTORY */}
      {tab === 'inventory' && (
        <div className="glass-panel" style={{ padding: 24 }}>
          <div className="luxury-table-wrap">
            <table className="luxury-table">
              <thead>
                <tr>
                  <th>Timepiece</th>
                  <th>Brand</th>
                  <th>SKU</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {vendorProducts.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <strong>{p.name}</strong>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {p.categoryName} · {p.gender}
                      </div>
                    </td>
                    <td>{p.brandName}</td>
                    <td><code>{p.sku}</code></td>
                    <td><strong>{formatINR(p.discountedPrice || p.price)}</strong></td>
                    <td>{p.stockQuantity}</td>
                    <td>
                      <span className={`badge-pill ${p.isActive !== false ? 'badge-success' : 'badge-warning'}`}>
                        {p.isActive !== false ? 'ACTIVE' : 'PAUSED'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button type="button" className="outline-btn sm-btn" onClick={() => openEditModal(p)}>
                          <Edit3 size={13} />
                        </button>
                        <button type="button" className="outline-btn sm-btn" onClick={() => handleToggleActive(p)}>
                          <Power size={13} />
                        </button>
                        <button type="button" className="danger-btn" onClick={() => handleDeleteProduct(p.id)}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: KYC DOSSIER */}
      {tab === 'kyc' && (
        <div className="glass-panel" style={{ padding: 26 }}>
          {kycApp && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 18px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--accent-soft)',
                border: '1px solid var(--border-color)',
                marginBottom: 20,
              }}
            >
              <div>
                <strong>KYC Application Status: {kycApp.status || 'APPROVED'}</strong>
                {kycApp.rejectionReason && (
                  <p style={{ color: 'var(--danger)', fontSize: '0.84rem', marginTop: 4 }}>
                    <AlertTriangle size={13} /> Reason: {kycApp.rejectionReason}
                  </p>
                )}
              </div>
              <span className={`badge-pill ${kycApp.status === 'APPROVED' ? 'badge-success' : kycApp.status === 'REJECTED' ? 'badge-danger' : 'badge-warning'}`}>
                {kycApp.status || 'APPROVED'}
              </span>
            </div>
          )}

          <form onSubmit={handleSubmitKyc}>
            <div className="form-grid-3">
              <div className="form-group">
                <label className="form-label">Business Name</label>
                <input className="luxury-input" value={kycForm.businessName || ''} onChange={(e) => setKycForm({ ...kycForm, businessName: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Owner Name</label>
                <input className="luxury-input" value={kycForm.ownerName || ''} onChange={(e) => setKycForm({ ...kycForm, ownerName: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">GST Number</label>
                <input className="luxury-input" value={kycForm.gstNumber || ''} onChange={(e) => setKycForm({ ...kycForm, gstNumber: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">PAN Number</label>
                <input className="luxury-input" value={kycForm.panNumber || ''} onChange={(e) => setKycForm({ ...kycForm, panNumber: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Bank Name</label>
                <input className="luxury-input" value={kycForm.bankName || ''} onChange={(e) => setKycForm({ ...kycForm, bankName: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Account Number</label>
                <input className="luxury-input" value={kycForm.accountNumber || ''} onChange={(e) => setKycForm({ ...kycForm, accountNumber: e.target.value })} required />
              </div>
            </div>
            <button type="submit" className="gold-btn sm-btn">Save KYC Dossier</button>
          </form>
        </div>
      )}

      {/* ADD / EDIT WATCH MODAL */}
      {modalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="glass-panel modal-card" style={{ maxWidth: 740 }}>
            <div className="modal-header">
              <h2 className="modal-title">{editingId ? 'Edit Timepiece' : 'Publish New Timepiece'}</h2>
              <button type="button" className="icon-close-btn" onClick={() => setModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveProduct}>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Watch Name</label>
                  <input className="luxury-input" value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">SKU</label>
                  <input className="luxury-input" value={productForm.sku} onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Brand</label>
                  <select className="luxury-select" value={productForm.brandId} onChange={(e) => setProductForm({ ...productForm, brandId: e.target.value })}>
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="luxury-select" value={productForm.categoryId} onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Price (₹)</label>
                  <input type="number" className="luxury-input" value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Discount (%)</label>
                  <input type="number" min="0" max="80" className="luxury-input" value={productForm.discountPercent} onChange={(e) => setProductForm({ ...productForm, discountPercent: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Stock Quantity</label>
                  <input type="number" min="0" className="luxury-input" value={productForm.stockQuantity} onChange={(e) => setProductForm({ ...productForm, stockQuantity: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Gender</label>
                  <select className="luxury-select" value={productForm.gender} onChange={(e) => setProductForm({ ...productForm, gender: e.target.value })}>
                    <option value="MEN">Men</option>
                    <option value="WOMEN">Women</option>
                    <option value="UNISEX">Unisex</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Movement</label>
                  <select className="luxury-select" value={productForm.movementType} onChange={(e) => setProductForm({ ...productForm, movementType: e.target.value })}>
                    <option value="AUTOMATIC">Automatic</option>
                    <option value="MECHANICAL">Mechanical</option>
                    <option value="QUARTZ">Quartz</option>
                    <option value="SMART">Smart</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Case Material</label>
                  <input className="luxury-input" value={productForm.caseMaterial} onChange={(e) => setProductForm({ ...productForm, caseMaterial: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Image URL</label>
                <input className="luxury-input" value={productForm.imageUrl} onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea rows={3} className="luxury-textarea" value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="outline-btn sm-btn" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="gold-btn sm-btn">{editingId ? 'Save Changes' : 'Publish Timepiece'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
