const TOKEN_KEY = 'luxwatch_token';
const USER_KEY = 'luxwatch_user';
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setStoredSession(token, user) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearStoredSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const isFormData = options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    const err = new Error('BACKEND_OFFLINE');
    err.isOffline = true;
    throw err;
  }

  const contentType = res.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await res.json().catch(() => null)
    : await res.text().catch(() => '');

  if (!res.ok) {
    if (res.status === 502 || res.status === 503 || res.status === 504) {
      const err = new Error('BACKEND_OFFLINE');
      err.isOffline = true;
      throw err;
    }
    const msg =
      (payload && typeof payload === 'object' && (payload.message || payload.error)) ||
      (typeof payload === 'string' && payload) ||
      `Request failed (${res.status})`;
    const err = new Error(msg);
    err.status = res.status;
    err.payload = payload;
    throw err;
  }

  if (payload && typeof payload === 'object' && 'success' in payload && 'data' in payload) {
    return payload.data !== null && payload.data !== undefined ? payload.data : payload.message;
  }
  return payload;
}

export const api = {
  // Auth
  customerRegister: (body) => request('/api/auth/customer/register', { method: 'POST', body: JSON.stringify(body) }),
  customerLogin: (body) => request('/api/auth/customer/login', { method: 'POST', body: JSON.stringify(body) }),
  vendorRegister: (body) => request('/api/auth/vendor/register', { method: 'POST', body: JSON.stringify(body) }),
  vendorApply: (body) => request('/api/auth/vendor/apply', { method: 'POST', body: JSON.stringify(body) }),
  vendorLogin: (body) => request('/api/auth/vendor/login', { method: 'POST', body: JSON.stringify(body) }),
  adminLogin: (body) => request('/api/auth/admin/login', { method: 'POST', body: JSON.stringify(body) }),

  // User Profile
  getMe: () => request('/api/users/me'),
  updateProfile: (body) => request('/api/users/profile', { method: 'PUT', body: JSON.stringify(body) }),
  changePassword: (body) => request('/api/users/change-password', { method: 'PUT', body: JSON.stringify(body) }),
  updateEmail: (body) => request('/api/users/update-email', { method: 'PUT', body: JSON.stringify(body) }),
  uploadProfilePicture: (file) => {
    const fd = new FormData();
    fd.append('file', file);
    return request('/api/users/upload-profile-picture', { method: 'POST', body: fd });
  },

  // Catalog
  getProducts: () => request('/api/products'),
  getFeaturedProducts: () => request('/api/products/featured'),
  searchProducts: (query) => request(`/api/products/search?query=${encodeURIComponent(query)}`),
  getProductById: (id) => request(`/api/products/${id}`),
  getBrands: () => request('/api/brands'),
  getAllBrandsAdmin: () => request('/api/brands/admin/all'),
  createBrand: (body) => request('/api/brands', { method: 'POST', body: JSON.stringify(body) }),
  updateBrand: (id, body) => request(`/api/brands/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deactivateBrand: (id) => request(`/api/brands/${id}`, { method: 'DELETE' }),
  getCategories: () => request('/api/categories'),
  getAllCategoriesAdmin: () => request('/api/categories/admin/all'),
  createCategory: (body) => request('/api/categories', { method: 'POST', body: JSON.stringify(body) }),
  updateCategory: (id, body) => request(`/api/categories/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deactivateCategory: (id) => request(`/api/categories/${id}`, { method: 'DELETE' }),

  // Reviews
  getProductReviews: (productId) => request(`/api/reviews/product/${productId}`),
  getMyReviews: () => request('/api/reviews/my-reviews'),
  addReview: (body) => request('/api/reviews', { method: 'POST', body: JSON.stringify(body) }),
  deleteReview: (reviewId) => request(`/api/reviews/${reviewId}`, { method: 'DELETE' }),

  // Wishlist
  getWishlist: () => request('/api/wishlist'),
  addToWishlist: (body) => request('/api/wishlist/add', { method: 'POST', body: JSON.stringify(body) }),
  removeWishlistItem: (id) => request(`/api/wishlist/${id}`, { method: 'DELETE' }),

  // Cart
  getCart: () => request('/api/cart'),
  getCartSummary: () => request('/api/cart/summary'),
  addToCart: (body) => request('/api/cart/add', { method: 'POST', body: JSON.stringify(body) }),
  updateCartItem: (id, body) => request(`/api/cart/item/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  removeCartItem: (id) => request(`/api/cart/item/${id}`, { method: 'DELETE' }),
  clearCart: () => request('/api/cart/clear', { method: 'DELETE' }),

  // Addresses
  getAddresses: () => request('/api/address'),
  addAddress: (body) => request('/api/address', { method: 'POST', body: JSON.stringify(body) }),
  updateAddress: (id, body) => request(`/api/address/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteAddress: (id) => request(`/api/address/${id}`, { method: 'DELETE' }),
  setDefaultAddress: (id) => request(`/api/address/default/${id}`, { method: 'PATCH' }),

  // Orders & Payments
  placeOrder: (body) => request('/api/orders/place', { method: 'POST', body: JSON.stringify(body) }),
  getMyOrders: () => request('/api/orders'),
  getOrderDetails: (orderId) => request(`/api/orders/${orderId}`),
  cancelOrder: (orderId) => request(`/api/orders/cancel/${orderId}`, { method: 'PATCH' }),
  makePayment: (body) => request('/api/payments/pay', { method: 'POST', body: JSON.stringify(body) }),
  getPaymentByOrder: (orderId) => request(`/api/payments/${orderId}`),

  // Vendor Portal (Inventory, Orders & Delivery, 100% Direct Payouts, KYC)
  getMyVendorDashboard: () => request('/api/vendor/dashboard'),
  getVendorDashboard: (vendorId) => request(`/api/vendor/dashboard/${vendorId}`),
  getVendorProducts: () => request('/api/vendor/products'),
  addVendorProduct: (body) => request('/api/vendor/products', { method: 'POST', body: JSON.stringify(body) }),
  updateVendorProduct: (id, body) => request(`/api/vendor/products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteVendorProduct: (id) => request(`/api/vendor/products/${id}`, { method: 'DELETE' }),
  updateVendorStock: (id, stock) => request(`/api/vendor/products/${id}/stock/${stock}`, { method: 'PUT' }),
  activateVendorProduct: (id) => request(`/api/vendor/products/${id}/activate`, { method: 'PUT' }),
  deactivateVendorProduct: (id) => request(`/api/vendor/products/${id}/deactivate`, { method: 'PUT' }),
  getVendorOrders: () => request('/api/vendor/orders'),
  updateVendorOrderStatus: (orderId, status) =>
    request(`/api/vendor/orders/${orderId}/status?status=${encodeURIComponent(status)}`, { method: 'PATCH' }),
  getVendorPayments: () => request('/api/vendor/payments'),
  submitVendorApplication: (body) => request('/api/vendor-application/submit', { method: 'POST', body: JSON.stringify(body) }),
  getMyVendorApplication: () => request('/api/vendor-application/my-application'),
  updateVendorApplication: (body) => request('/api/vendor-application/update', { method: 'PUT', body: JSON.stringify(body) }),

  // Single Admin Portal
  getAdminDashboard: () => request('/api/admin/dashboard'),
  getPendingVendors: () => request('/api/admin/vendors/pending'),
  getApprovedVendors: () => request('/api/admin/vendors/approved'),
  getRejectedVendors: () => request('/api/admin/vendors/rejected'),
  approveVendor: (id) => request(`/api/admin/vendors/${id}/approve`, { method: 'PATCH' }),
  rejectVendor: (id) => request(`/api/admin/vendors/${id}/reject`, { method: 'PATCH' }),
  getPendingApplications: () => request('/api/vendor-application/pending'),
  approveApplication: (id) => request(`/api/vendor-application/approve/${id}`, { method: 'PUT' }),
  rejectApplication: (id, reason) =>
    request(`/api/vendor-application/reject/${id}`, { method: 'PUT', body: JSON.stringify({ reason }) }),
  getCustomers: () => request('/api/admin/customers'),
  blockCustomer: (id) => request(`/api/admin/customers/${id}/block`, { method: 'PATCH' }),
  unblockCustomer: (id) => request(`/api/admin/customers/${id}/unblock`, { method: 'PATCH' }),
  getAdminProducts: () => request('/api/admin/products'),
  getLowStockProducts: () => request('/api/admin/products/low-stock'),
  activateAdminProduct: (id) => request(`/api/admin/products/${id}/activate`, { method: 'PATCH' }),
  deactivateAdminProduct: (id) => request(`/api/admin/products/${id}/deactivate`, { method: 'PATCH' }),
  getAdminOrders: () => request('/api/admin/orders'),
  updateOrderStatus: (orderId, status) =>
    request(`/api/admin/orders/${orderId}/status?status=${encodeURIComponent(status)}`, { method: 'PATCH' }),
  getAdminPayments: () => request('/api/admin/payments'),
  refundPayment: (paymentId) => request(`/api/admin/payments/${paymentId}/refund`, { method: 'PATCH' }),
  getAdminReviews: () => request('/api/admin/reviews'),
  deleteAdminReview: (reviewId) => request(`/api/admin/reviews/${reviewId}`, { method: 'DELETE' }),
};
