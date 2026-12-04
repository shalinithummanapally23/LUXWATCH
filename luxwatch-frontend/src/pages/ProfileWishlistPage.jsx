import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Heart, MapPin, Shield, ShoppingBag, Trash2, User, Check, Upload } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';

export default function ProfileWishlistPage() {
  const [searchParams] = useSearchParams();
  const { user, isAuthenticated, isDemoMode, updateLocalUser } = useAuth();
  const {
    products,
    wishlistItems,
    toggleWishlist,
    addToCart,
    backendOnline,
    getDemoAddresses,
    saveDemoAddresses,
  } = useStore();
  const { showToast } = useToast();

  const [tab, setTab] = useState(searchParams.get('tab') || 'profile');
  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    phoneNumber: user?.phoneNumber || '',
    address: user?.address || '',
  });
  const [pwdForm, setPwdForm] = useState({ oldPassword: '', newPassword: '' });
  const [addresses, setAddresses] = useState([]);
  const [newAddr, setNewAddr] = useState({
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
    const t = searchParams.get('tab');
    if (t) setTab(t);
  }, [searchParams]);

  useEffect(() => {
    setProfileForm({
      fullName: user?.fullName || '',
      phoneNumber: user?.phoneNumber || '',
      address: user?.address || '',
    });
  }, [user]);

  useEffect(() => {
    if (!isAuthenticated) return;
    if (!isDemoMode && backendOnline) {
      api
        .getAddresses()
        .then((res) => setAddresses(Array.isArray(res) ? res : []))
        .catch(() => setAddresses(getDemoAddresses()));
    } else {
      setAddresses(getDemoAddresses());
    }
  }, [isAuthenticated, isDemoMode, backendOnline]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!isDemoMode && backendOnline) {
      try {
        await api.updateProfile(profileForm);
        updateLocalUser(profileForm);
        showToast('Profile details updated.', 'success');
        return;
      } catch (err) {
        showToast(err.message || 'Failed to update profile', 'error');
        return;
      }
    }
    updateLocalUser(profileForm);
    showToast('Profile updated in preview mode.', 'success');
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!isDemoMode && backendOnline) {
      try {
        const url = await api.uploadProfilePicture(file);
        updateLocalUser({ profileImageUrl: url });
        showToast('Portrait uploaded!', 'success');
      } catch (err) {
        showToast(err.message || 'Upload failed', 'error');
      }
    } else {
      showToast('Portrait preview updated.', 'info');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!isDemoMode && backendOnline) {
      try {
        await api.changePassword(pwdForm);
        setPwdForm({ oldPassword: '', newPassword: '' });
        showToast('Vault password updated successfully.', 'success');
        return;
      } catch (err) {
        showToast(err.message || 'Password update failed', 'error');
        return;
      }
    }
    setPwdForm({ oldPassword: '', newPassword: '' });
    showToast('Demo Mode: Password change simulated.', 'info');
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!isDemoMode && backendOnline) {
      try {
        const created = await api.addAddress(newAddr);
        setAddresses((prev) => [...prev, created]);
        showToast('Address added.', 'success');
        return;
      } catch (err) {
        showToast(err.message || 'Failed to add address', 'error');
        return;
      }
    }
    const created = { ...newAddr, id: Date.now(), defaultAddress: addresses.length === 0 };
    const next = [...addresses, created];
    setAddresses(next);
    saveDemoAddresses(next);
    showToast('Address added.', 'success');
  };

  const handleDeleteAddress = async (id) => {
    if (!isDemoMode && backendOnline) {
      try {
        await api.deleteAddress(id);
        setAddresses((prev) => prev.filter((a) => a.id !== id));
        showToast('Address removed.', 'info');
        return;
      } catch (err) {
        showToast(err.message || 'Failed to remove address', 'error');
        return;
      }
    }
    const next = addresses.filter((a) => a.id !== id);
    setAddresses(next);
    saveDemoAddresses(next);
    showToast('Address removed.', 'info');
  };

  const handleDefaultAddress = async (id) => {
    if (!isDemoMode && backendOnline) {
      try {
        await api.setDefaultAddress(id);
        setAddresses((prev) => prev.map((a) => ({ ...a, defaultAddress: a.id === id })));
        showToast('Default delivery address updated.', 'success');
        return;
      } catch (err) {
        showToast(err.message || 'Could not set default', 'error');
        return;
      }
    }
    const next = addresses.map((a) => ({ ...a, defaultAddress: a.id === id }));
    setAddresses(next);
    saveDemoAddresses(next);
    showToast('Default address updated.', 'success');
  };

  return (
    <div className="container page-section" style={{ paddingTop: 42 }}>
      <div className="section-header" style={{ marginBottom: 24 }}>
        <div>
          <span className="section-eyebrow">Collector Sanctum</span>
          <h1 className="section-title">Profile, Addresses &amp; Wishlist</h1>
        </div>
      </div>

      <div className="tab-bar">
        <button type="button" className={`tab-btn ${tab === 'profile' ? 'active' : ''}`} onClick={() => setTab('profile')}>
          <User size={14} /> Profile
        </button>
        <button type="button" className={`tab-btn ${tab === 'wishlist' ? 'active' : ''}`} onClick={() => setTab('wishlist')}>
          <Heart size={14} /> Wishlist ({wishlistItems.length})
        </button>
        <button type="button" className={`tab-btn ${tab === 'addresses' ? 'active' : ''}`} onClick={() => setTab('addresses')}>
          <MapPin size={14} /> Addresses ({addresses.length})
        </button>
        <button type="button" className={`tab-btn ${tab === 'security' ? 'active' : ''}`} onClick={() => setTab('security')}>
          <Shield size={14} /> Security
        </button>
      </div>

      {tab === 'wishlist' && (
        <div className="glass-panel" style={{ padding: 28 }}>
          {wishlistItems.length === 0 ? (
            <div className="empty-state">
              <h3>Your Wishlist Is Empty</h3>
              <p>Tap the heart icon on any timepiece to curate your personal collection.</p>
              <Link to="/catalog" className="gold-btn sm-btn">Browse Watches</Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {wishlistItems.map((w) => {
                const match = products.find((p) => Number(p.id) === Number(w.productId));
                return (
                  <div
                    key={w.wishlistId}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 12,
                      padding: 16,
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-input)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <div>
                      <span className="badge-pill badge-gold" style={{ marginBottom: 6 }}>
                        {w.brandName} · {w.categoryName}
                      </span>
                      <Link to={`/product/${w.productId}`} className="heading-font" style={{ display: 'block', fontSize: '1.05rem', fontWeight: 700 }}>
                        {w.productName}
                      </Link>
                    </div>
                    <div style={{ display: 'flex', gap: 10 }}>
                      {match && (
                        <button type="button" className="gold-btn sm-btn" onClick={() => addToCart(match, 1)}>
                          <ShoppingBag size={14} /> Move to Bag
                        </button>
                      )}
                      <button
                        type="button"
                        className="danger-btn"
                        onClick={() => toggleWishlist({ id: w.productId, name: w.productName })}
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'profile' && (
        <div className="glass-panel" style={{ padding: 28 }}>
          {!isAuthenticated ? (
            <div className="empty-state">
              <h3>Sign In to Manage Your Profile</h3>
              <Link to="/auth" className="gold-btn sm-btn">Sign In</Link>
            </div>
          ) : (
            <form onSubmit={handleSaveProfile}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginBottom: 24 }}>
                <div>
                  <h2 className="heading-font" style={{ fontSize: '1.2rem' }}>{user.fullName}</h2>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                    {user.email} · {user.role}
                  </span>
                </div>
                <label className="outline-btn sm-btn" style={{ cursor: 'pointer' }}>
                  <Upload size={14} /> Upload Portrait
                  <input type="file" accept="image/*" hidden onChange={handleAvatarUpload} />
                </label>
              </div>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    className="luxury-input"
                    value={profileForm.fullName}
                    onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input
                    className="luxury-input"
                    value={profileForm.phoneNumber}
                    onChange={(e) => setProfileForm({ ...profileForm, phoneNumber: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Primary Address</label>
                <input
                  className="luxury-input"
                  value={profileForm.address}
                  onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                />
              </div>
              <button type="submit" className="gold-btn">Save Profile</button>
            </form>
          )}
        </div>
      )}

      {tab === 'addresses' && (
        <div className="glass-panel" style={{ padding: 28 }}>
          <div className="address-grid" style={{ marginBottom: 24 }}>
            {addresses.map((addr) => (
              <div key={addr.id} className={`address-card ${addr.defaultAddress ? 'selected' : ''}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span className="badge-pill badge-gold">{addr.addressType}</span>
                  {addr.defaultAddress && (
                    <span className="badge-pill badge-success"><Check size={11} /> Default</span>
                  )}
                </div>
                <strong>{addr.fullName}</strong>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', margin: '6px 0' }}>
                  {addr.addressLine}, {addr.city}, {addr.state} - {addr.pincode}
                </p>
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  {!addr.defaultAddress && (
                    <button type="button" className="outline-btn sm-btn" onClick={() => handleDefaultAddress(addr.id)}>
                      Set Default
                    </button>
                  )}
                  <button type="button" className="danger-btn" onClick={() => handleDeleteAddress(addr.id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddAddress}>
            <h3 className="heading-font" style={{ fontSize: '1rem', marginBottom: 14 }}>Add New Delivery Address</h3>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Recipient</label>
                <input className="luxury-input" value={newAddr.fullName} onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Mobile</label>
                <input className="luxury-input" value={newAddr.mobileNumber} onChange={(e) => setNewAddr({ ...newAddr, mobileNumber: e.target.value })} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Address Line</label>
              <input className="luxury-input" value={newAddr.addressLine} onChange={(e) => setNewAddr({ ...newAddr, addressLine: e.target.value })} required />
            </div>
            <div className="form-grid-3">
              <div className="form-group">
                <label className="form-label">City</label>
                <input className="luxury-input" value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">State</label>
                <input className="luxury-input" value={newAddr.state} onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Pincode</label>
                <input className="luxury-input" value={newAddr.pincode} onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })} required />
              </div>
            </div>
            <button type="submit" className="gold-btn sm-btn">Add Address</button>
          </form>
        </div>
      )}

      {tab === 'security' && (
        <div className="glass-panel" style={{ padding: 28, maxWidth: 560 }}>
          <h2 className="heading-font" style={{ fontSize: '1.15rem', marginBottom: 16 }}>Change Vault Password</h2>
          <form onSubmit={handlePasswordChange}>
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input
                type="password"
                className="luxury-input"
                value={pwdForm.oldPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, oldPassword: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input
                type="password"
                className="luxury-input"
                value={pwdForm.newPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                required
              />
            </div>
            <button type="submit" className="gold-btn sm-btn">Update Password</button>
          </form>
        </div>
      )}
    </div>
  );
}
