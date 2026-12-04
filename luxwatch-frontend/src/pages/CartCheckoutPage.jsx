import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Plus, ShoppingBag, Trash2, Tag, Lock, Check } from 'lucide-react';
import { api } from '../services/api';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { FALLBACK_WATCH_SVG, formatINR, resolveImageUrl } from '../data/mockCatalog';
import PaymentModal from '../components/PaymentModal';

export default function CartCheckoutPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isDemoMode } = useAuth();
  const { showToast } = useToast();
  const {
    products,
    cartItems,
    cartSubtotal,
    discountAmount,
    cartTotal,
    promoDiscountPercent,
    applyPromoCode,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    backendOnline,
    getDemoAddresses,
    saveDemoAddresses,
    getDemoOrders,
    saveDemoOrders,
  } = useStore();

  const [promoInput, setPromoInput] = useState('');
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [paymentOrder, setPaymentOrder] = useState(null);

  const [addrForm, setAddrForm] = useState({
    fullName: user?.fullName || '',
    mobileNumber: user?.phoneNumber || '',
    addressLine: '',
    city: '',
    state: '',
    country: 'India',
    pincode: '',
    addressType: 'HOME',
  });

  useEffect(() => {
    if (!isAuthenticated) {
      setAddresses(getDemoAddresses());
      return;
    }

    if (!isDemoMode && backendOnline) {
      api
        .getAddresses()
        .then((list) => {
          const arr = Array.isArray(list) ? list : [];
          setAddresses(arr);
          const def = arr.find((a) => a.defaultAddress) || arr[0];
          if (def) setSelectedAddressId(def.id);
        })
        .catch(() => {
          const demo = getDemoAddresses();
          setAddresses(demo);
          if (demo[0]) setSelectedAddressId(demo[0].id);
        });
    } else {
      const demo = getDemoAddresses();
      setAddresses(demo);
      if (demo[0]) setSelectedAddressId(demo[0].id);
    }
  }, [isAuthenticated, isDemoMode, backendOnline]);

  const getProductImage = (item) => {
    if (item.imageUrl) return resolveImageUrl(item.imageUrl);
    const match = products.find((p) => Number(p.id) === Number(item.productId));
    return resolveImageUrl(match?.imageUrl);
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    if (isAuthenticated && !isDemoMode && backendOnline) {
      try {
        const created = await api.addAddress(addrForm);
        setAddresses((prev) => [...prev, created]);
        setSelectedAddressId(created.id);
        setShowNewAddress(false);
        showToast('Delivery address saved to vault.', 'success');
        return;
      } catch (err) {
        showToast(err.message || 'Could not save address', 'error');
        return;
      }
    }

    const created = { ...addrForm, id: Date.now(), defaultAddress: addresses.length === 0 };
    const updated = [...addresses, created];
    setAddresses(updated);
    saveDemoAddresses(updated);
    setSelectedAddressId(created.id);
    setShowNewAddress(false);
    showToast('Delivery address added.', 'success');
  };

  const handlePlaceOrder = async () => {
    if (!isAuthenticated) {
      showToast('Please sign in to complete your acquisition.', 'info');
      navigate('/auth');
      return;
    }

    if (!selectedAddressId) {
      showToast('Please select or add a delivery address.', 'error');
      setShowNewAddress(true);
      return;
    }

    setPlacingOrder(true);
    try {
      if (!isDemoMode && backendOnline) {
        const order = await api.placeOrder({ addressId: selectedAddressId });
        setPaymentOrder(order);
        showToast(`Order #${order.orderId} reserved. Complete payment to confirm.`, 'info');
      } else {
        const newOrder = {
          orderId: Math.floor(10000 + Math.random() * 89999),
          userId: user.id,
          customerName: user.fullName,
          totalAmount: cartTotal,
          status: 'PENDING',
          orderDate: new Date().toISOString(),
          items: cartItems.map((c) => ({
            productId: c.productId,
            productName: c.productName,
            quantity: c.quantity,
            price: c.price,
            subtotal: c.subtotal || Number(c.price) * Number(c.quantity),
          })),
        };
        const existing = getDemoOrders();
        saveDemoOrders([newOrder, ...existing]);
        setPaymentOrder(newOrder);
      }
    } catch (err) {
      showToast(err.message || 'Unable to place order', 'error');
    } finally {
      setPlacingOrder(false);
    }
  };

  const handleConfirmPayment = async (orderId, paymentMethod) => {
    if (!isDemoMode && backendOnline) {
      try {
        await api.makePayment({ orderId, paymentMethod });
        await clearCart();
        setPaymentOrder(null);
        showToast(`Payment confirmed via ${paymentMethod}!`, 'success');
        navigate('/orders');
        return;
      } catch (err) {
        showToast(err.message || 'Payment settlement failed', 'error');
        return;
      }
    }

    // Demo order settlement
    const orders = getDemoOrders().map((o) =>
      o.orderId === orderId
        ? {
            ...o,
            status: 'CONFIRMED',
            paymentMethod,
            paymentStatus: 'SUCCESS',
            transactionId: 'TXN-' + Math.random().toString(36).slice(2, 10).toUpperCase(),
          }
        : o
    );
    saveDemoOrders(orders);
    await clearCart();
    setPaymentOrder(null);
    showToast(`Payment authorized via ${paymentMethod}!`, 'success');
    navigate('/orders');
  };

  if (cartItems.length === 0 && !paymentOrder) {
    return (
      <div className="container page-section">
        <div className="empty-state">
          <div className="empty-state-icon">
            <ShoppingBag size={28} />
          </div>
          <h3>Your Collector Bag Is Empty</h3>
          <p>Explore our Swiss heritage and rose-gold collections to add your next timepiece.</p>
          <Link to="/catalog" className="gold-btn">
            Explore Timepieces
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-section" style={{ paddingTop: 42 }}>
      <div className="section-header" style={{ marginBottom: 28 }}>
        <div>
          <span className="section-eyebrow">Private Acquisition</span>
          <h1 className="section-title">Shopping Bag &amp; Checkout</h1>
        </div>
        <button type="button" className="ghost-btn" onClick={clearCart}>
          <Trash2 size={15} /> Clear Bag
        </button>
      </div>

      <div className="checkout-grid">
        {/* LEFT: ITEMS & ADDRESSES */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div className="glass-panel" style={{ padding: 26 }}>
            <h2 className="heading-font" style={{ fontSize: '1.1rem', marginBottom: 12 }}>
              Selected Timepieces ({cartItems.length})
            </h2>

            {cartItems.map((item) => (
              <div key={item.cartItemId} className="cart-item-row">
                <img
                  src={getProductImage(item)}
                  alt={item.productName}
                  className="cart-thumb"
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_WATCH_SVG;
                  }}
                />
                <div>
                  <Link
                    to={`/product/${item.productId}`}
                    className="heading-font"
                    style={{ fontSize: '1rem', fontWeight: 700, display: 'block', marginBottom: 4 }}
                  >
                    {item.productName}
                  </Link>
                  <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    Unit: {formatINR(item.price)}
                  </span>
                  <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div className="qty-stepper" style={{ transform: 'scale(0.9)', transformOrigin: 'left' }}>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.cartItemId, Number(item.quantity) - 1)}
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.cartItemId, Number(item.quantity) + 1)}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="ghost-btn"
                      style={{ color: 'var(--danger)' }}
                      onClick={() => removeFromCart(item.cartItemId)}
                    >
                      <Trash2 size={14} /> Remove
                    </button>
                  </div>
                </div>
                <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--accent)' }}>
                  {formatINR(item.subtotal || Number(item.price) * Number(item.quantity))}
                </div>
              </div>
            ))}
          </div>

          {/* SHIPPING ADDRESS SELECTION */}
          <div className="glass-panel" style={{ padding: 26 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h2 className="heading-font" style={{ fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                <MapPin size={18} color="var(--accent)" /> Insured Delivery Address
              </h2>
              <button
                type="button"
                className="outline-btn sm-btn"
                onClick={() => setShowNewAddress((s) => !s)}
              >
                <Plus size={14} /> {showNewAddress ? 'Cancel' : 'Add New'}
              </button>
            </div>

            {showNewAddress && (
              <form
                onSubmit={handleSaveAddress}
                style={{
                  padding: 18,
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-color)',
                  marginBottom: 18,
                }}
              >
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Recipient Name</label>
                    <input
                      className="luxury-input"
                      value={addrForm.fullName}
                      onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Mobile Number</label>
                    <input
                      className="luxury-input"
                      value={addrForm.mobileNumber}
                      onChange={(e) => setAddrForm({ ...addrForm, mobileNumber: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Street / Residence</label>
                  <input
                    className="luxury-input"
                    value={addrForm.addressLine}
                    onChange={(e) => setAddrForm({ ...addrForm, addressLine: e.target.value })}
                    required
                  />
                </div>
                <div className="form-grid-3">
                  <div className="form-group">
                    <label className="form-label">City</label>
                    <input
                      className="luxury-input"
                      value={addrForm.city}
                      onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">State</label>
                    <input
                      className="luxury-input"
                      value={addrForm.state}
                      onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Pincode</label>
                    <input
                      className="luxury-input"
                      value={addrForm.pincode}
                      onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <button type="submit" className="gold-btn sm-btn">Save Delivery Address</button>
              </form>
            )}

            <div className="address-grid">
              {addresses.map((addr) => {
                const selected = Number(selectedAddressId) === Number(addr.id);
                return (
                  <div
                    key={addr.id}
                    className={`address-card ${selected ? 'selected' : ''}`}
                    onClick={() => setSelectedAddressId(addr.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && setSelectedAddressId(addr.id)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span className="badge-pill badge-gold">{addr.addressType || 'HOME'}</span>
                      {selected && <Check size={16} color="var(--accent)" />}
                    </div>
                    <strong style={{ display: 'block', marginBottom: 4 }}>{addr.fullName}</strong>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                      {addr.addressLine}, {addr.city}, {addr.state} - {addr.pincode}
                    </p>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>{addr.mobileNumber}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT: ORDER SUMMARY */}
        <aside className="glass-panel" style={{ padding: 28, position: 'sticky', top: 120 }}>
          <h2 className="heading-font" style={{ fontSize: '1.15rem', marginBottom: 18 }}>
            Acquisition Summary
          </h2>

          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            <input
              type="text"
              className="luxury-input"
              placeholder="Privilege code (LUXE20)"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value)}
            />
            <button type="button" className="outline-btn sm-btn" onClick={() => applyPromoCode(promoInput)}>
              <Tag size={14} /> Apply
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: '0.92rem', marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
              <span>Subtotal</span>
              <span>{formatINR(cartSubtotal)}</span>
            </div>
            {promoDiscountPercent > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--success)' }}>
                <span>Privilege ({promoDiscountPercent}% off)</span>
                <span>−{formatINR(discountAmount)}</span>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
              <span>Armoured Courier</span>
              <span style={{ color: 'var(--success)' }}>Complimentary</span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                paddingTop: 14,
                borderTop: '1px solid var(--border-color)',
                fontSize: '1.2rem',
                fontWeight: 800,
              }}
            >
              <span>Total</span>
              <span className="accent-text">{formatINR(cartTotal)}</span>
            </div>
          </div>

          <button
            type="button"
            className="gold-btn"
            style={{ width: '100%' }}
            disabled={placingOrder}
            onClick={handlePlaceOrder}
          >
            <Lock size={16} />
            {placingOrder ? 'Reserving Vault...' : 'Place Order & Pay'}
          </button>

          <p style={{ fontSize: '0.76rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: 12 }}>
            Supports UPI, Luxury Cards, Net Banking &amp; White-Glove COD.
          </p>
        </aside>
      </div>

      <PaymentModal
        isOpen={Boolean(paymentOrder)}
        order={paymentOrder}
        onClose={() => setPaymentOrder(null)}
        onConfirmPayment={handleConfirmPayment}
      />
    </div>
  );
}
