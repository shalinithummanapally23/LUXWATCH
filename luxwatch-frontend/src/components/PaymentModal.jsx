import { useState } from 'react';
import { CreditCard, Smartphone, Landmark, Banknote, ShieldCheck, X, CheckCircle2 } from 'lucide-react';
import { formatINR } from '../data/mockCatalog';

const METHODS = [
  { id: 'UPI', label: 'UPI Instant', icon: Smartphone },
  { id: 'CARD', label: 'Luxury Card', icon: CreditCard },
  { id: 'NET_BANKING', label: 'Net Banking', icon: Landmark },
  { id: 'CASH_ON_DELIVERY', label: 'Cash on Delivery', icon: Banknote },
];

export default function PaymentModal({ isOpen, order, onClose, onConfirmPayment }) {
  const [method, setMethod] = useState('UPI');
  const [upiId, setUpiId] = useState('collector@okhdfcbank');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 8894');
  const [cardName, setCardName] = useState(order?.customerName || 'VALUED COLLECTOR');
  const [bank, setBank] = useState('HDFC Private Banking');
  const [processing, setProcessing] = useState(false);

  if (!isOpen || !order) return null;

  const handlePay = async (e) => {
    e.preventDefault();
    setProcessing(true);
    try {
      await onConfirmPayment(order.orderId, method);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Luxury Payment Gateway">
      <div className="glass-panel modal-card">
        <div className="modal-header">
          <div>
            <span className="section-eyebrow" style={{ marginBottom: 2 }}>
              256-Bit Encrypted Vault
            </span>
            <h2 className="modal-title">Complete Settlement</h2>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '14px 18px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--accent-soft)',
            border: '1px solid var(--border-color)',
            marginBottom: 20,
          }}
        >
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Order #{order.orderId}
            </div>
            <strong>Total Insured Settlement</strong>
          </div>
          <div className="heading-font" style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--accent)' }}>
            {formatINR(order.totalAmount)}
          </div>
        </div>

        <form onSubmit={handlePay}>
          <div className="payment-methods-grid">
            {METHODS.map((m) => {
              const Icon = m.icon;
              return (
                <button
                  type="button"
                  key={m.id}
                  className={`payment-method-tile ${method === m.id ? 'active' : ''}`}
                  onClick={() => setMethod(m.id)}
                >
                  <Icon size={18} />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>

          {method === 'UPI' && (
            <div className="form-group">
              <label className="form-label">UPI VPA / Handle</label>
              <input
                type="text"
                className="luxury-input"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="name@upi"
                required
              />
            </div>
          )}

          {method === 'CARD' && (
            <>
              <div className="virtual-card-preview">
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 18 }}>
                  <span style={{ fontSize: '0.72rem', letterSpacing: 2, color: '#D4AF37' }}>
                    LUXWATCH PRIVATE CENTURION
                  </span>
                  <CreditCard size={20} color="#D4AF37" />
                </div>
                <div style={{ fontSize: '1.15rem', letterSpacing: 3, marginBottom: 14 }}>{cardNumber}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', opacity: 0.85 }}>
                  <span>{cardName.toUpperCase()}</span>
                  <span>EXP 08/29</span>
                </div>
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Card Number</label>
                  <input
                    type="text"
                    className="luxury-input"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Cardholder Name</label>
                  <input
                    type="text"
                    className="luxury-input"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    required
                  />
                </div>
              </div>
            </>
          )}

          {method === 'NET_BANKING' && (
            <div className="form-group">
              <label className="form-label">Select Premier Bank</label>
              <select className="luxury-select" value={bank} onChange={(e) => setBank(e.target.value)}>
                <option>HDFC Private Banking</option>
                <option>ICICI Wealth Management</option>
                <option>Axis Burgundy</option>
                <option>State Bank of India</option>
                <option>Kotak Mahindra Privy</option>
              </select>
            </div>
          )}

          {method === 'CASH_ON_DELIVERY' && (
            <div
              style={{
                padding: 14,
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-input)',
                border: '1px solid var(--border-subtle)',
                marginBottom: 18,
                fontSize: '0.86rem',
                color: 'var(--text-muted)',
              }}
            >
              White-glove armoured courier accepts Cash, UPI, or Card upon insured doorstep verification.
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 10 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              <ShieldCheck size={16} color="var(--success)" /> PCI-DSS Certified
            </span>
            <button type="submit" className="gold-btn" disabled={processing}>
              <CheckCircle2 size={16} />
              {processing ? 'Authorizing...' : `Pay ${formatINR(order.totalAmount)}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
