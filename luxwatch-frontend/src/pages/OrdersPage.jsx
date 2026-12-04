import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, XCircle, CreditCard } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../data/mockCatalog';
import PaymentModal from '../components/PaymentModal';

const STAGES = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED'];

export default function OrdersPage() {
  const { isAuthenticated, isDemoMode } = useAuth();
  const { backendOnline, getDemoOrders, saveDemoOrders } = useStore();
  const { showToast } = useToast();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payTarget, setPayTarget] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    if (!isAuthenticated) {
      setOrders([]);
      setLoading(false);
      return;
    }
    if (!isDemoMode && backendOnline) {
      try {
        const list = await api.getMyOrders();
        setOrders(Array.isArray(list) ? list : []);
      } catch {
        setOrders(getDemoOrders());
      }
    } else {
      setOrders(getDemoOrders());
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchOrders();
  }, [isAuthenticated, isDemoMode, backendOnline]);

  const handleCancelOrder = async (orderId) => {
    if (!isDemoMode && backendOnline) {
      try {
        await api.cancelOrder(orderId);
        showToast(`Order #${orderId} cancelled.`, 'info');
        fetchOrders();
        return;
      } catch (err) {
        showToast(err.message || 'Cannot cancel order', 'error');
        return;
      }
    }
    const updated = orders.map((o) => (o.orderId === orderId ? { ...o, status: 'CANCELLED' } : o));
    setOrders(updated);
    saveDemoOrders(updated);
    showToast(`Order #${orderId} cancelled.`, 'info');
  };

  const handlePayNow = async (orderId, paymentMethod) => {
    if (!isDemoMode && backendOnline) {
      try {
        await api.makePayment({ orderId, paymentMethod });
        setPayTarget(null);
        showToast('Payment confirmed!', 'success');
        fetchOrders();
        return;
      } catch (err) {
        showToast(err.message || 'Payment failed', 'error');
        return;
      }
    }
    const updated = orders.map((o) =>
      o.orderId === orderId
        ? {
            ...o,
            status: 'CONFIRMED',
            paymentMethod,
            paymentStatus: 'SUCCESS',
            transactionId: 'TXN-' + Math.random().toString(36).slice(2, 9).toUpperCase(),
          }
        : o
    );
    setOrders(updated);
    saveDemoOrders(updated);
    setPayTarget(null);
    showToast('Payment confirmed!', 'success');
  };

  if (!isAuthenticated) {
    return (
      <div className="container page-section">
        <div className="empty-state">
          <div className="empty-state-icon"><Package size={28} /></div>
          <h3>Sign In to View Your Vault Orders</h3>
          <p>Track insured deliveries, download settlement receipts, and manage active acquisitions.</p>
          <Link to="/auth" className="gold-btn">Sign In</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-section" style={{ paddingTop: 42 }}>
      <div className="section-header" style={{ marginBottom: 28 }}>
        <div>
          <span className="section-eyebrow">Insured Dispatch Ledger</span>
          <h1 className="section-title">My Acquisitions</h1>
        </div>
        <Link to="/catalog" className="outline-btn sm-btn">Acquire Another Piece</Link>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="skeleton" style={{ height: 180 }} />
          <div className="skeleton" style={{ height: 180 }} />
        </div>
      ) : orders.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><Package size={28} /></div>
          <h3>No Acquisitions Yet</h3>
          <p>Your timepiece order history will appear here once you complete your first reservation.</p>
          <Link to="/catalog" className="gold-btn">Browse Horology</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {orders.map((order) => {
            const stageIdx = STAGES.indexOf(order.status);
            const isCancelled = order.status === 'CANCELLED';

            return (
              <div key={order.orderId} className="glass-panel" style={{ padding: 26 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 14 }}>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', letterSpacing: 1 }}>
                      ORDER #{order.orderId} · {new Date(order.orderDate).toLocaleString()}
                    </div>
                    <h3 className="heading-font" style={{ fontSize: '1.2rem', marginTop: 4 }}>
                      {formatINR(order.totalAmount)}
                    </h3>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <span
                      className={`badge-pill ${
                        isCancelled
                          ? 'badge-danger'
                          : order.status === 'DELIVERED'
                          ? 'badge-success'
                          : 'badge-gold'
                      }`}
                    >
                      {order.status}
                    </span>

                    {order.status === 'PENDING' && (
                      <>
                        <button type="button" className="gold-btn sm-btn" onClick={() => setPayTarget(order)}>
                          <CreditCard size={14} /> Complete Payment
                        </button>
                        <button type="button" className="danger-btn" onClick={() => handleCancelOrder(order.orderId)}>
                          <XCircle size={14} /> Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {!isCancelled && (
                  <div className="order-timeline">
                    {STAGES.map((stage, i) => (
                      <div key={stage} className={`timeline-step ${i <= stageIdx ? 'done' : ''}`}>
                        {stage}
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
                  {(order.items || []).map((item, idx) => (
                    <div
                      key={`${order.orderId}-${idx}`}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        padding: '10px 14px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'var(--bg-input)',
                        fontSize: '0.88rem',
                      }}
                    >
                      <span>
                        <strong>{item.productName}</strong> × {item.quantity}
                      </span>
                      <span style={{ color: 'var(--accent)', fontWeight: 700 }}>
                        {formatINR(item.subtotal || Number(item.price) * Number(item.quantity))}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <PaymentModal
        isOpen={Boolean(payTarget)}
        order={payTarget}
        onClose={() => setPayTarget(null)}
        onConfirmPayment={handlePayNow}
      />
    </div>
  );
}
