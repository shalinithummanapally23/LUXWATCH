import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import { MOCK_BRANDS, MOCK_CATEGORIES, MOCK_PRODUCTS } from '../data/mockCatalog';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const StoreContext = createContext(null);

const DEMO_CART_KEY = 'luxwatch_demo_cart';
const DEMO_WISHLIST_KEY = 'luxwatch_demo_wishlist';
const DEMO_ORDERS_KEY = 'luxwatch_demo_orders';
const DEMO_ADDRESS_KEY = 'luxwatch_demo_addresses';

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }) {
  const { user, isAuthenticated, isDemoMode } = useAuth();
  const { showToast } = useToast();

  const [products, setProducts] = useState(MOCK_PRODUCTS);
  const [brands, setBrands] = useState(MOCK_BRANDS);
  const [categories, setCategories] = useState(MOCK_CATEGORIES);
  const [backendOnline, setBackendOnline] = useState(true);
  const [catalogLoading, setCatalogLoading] = useState(true);

  const [cartItems, setCartItems] = useState(() => readJson(DEMO_CART_KEY, []));
  const [wishlistItems, setWishlistItems] = useState(() => readJson(DEMO_WISHLIST_KEY, []));
  const [promoDiscountPercent, setPromoDiscountPercent] = useState(0);

  const loadCatalog = useCallback(async () => {
    setCatalogLoading(true);
    try {
      const [prodRes, brandRes, catRes] = await Promise.all([
        api.getProducts(),
        api.getBrands(),
        api.getCategories(),
      ]);
      setBackendOnline(true);
      setProducts(Array.isArray(prodRes) && prodRes.length > 0 ? prodRes : MOCK_PRODUCTS);
      setBrands(Array.isArray(brandRes) && brandRes.length > 0 ? brandRes : MOCK_BRANDS);
      setCategories(Array.isArray(catRes) && catRes.length > 0 ? catRes : MOCK_CATEGORIES);
    } catch (err) {
      if (err.isOffline) {
        setBackendOnline(false);
      }
      setProducts(MOCK_PRODUCTS);
      setBrands(MOCK_BRANDS);
      setCategories(MOCK_CATEGORIES);
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  const syncUserCollections = useCallback(async () => {
    if (!isAuthenticated) {
      setCartItems(readJson(DEMO_CART_KEY, []));
      setWishlistItems(readJson(DEMO_WISHLIST_KEY, []));
      return;
    }

    if (isDemoMode || !backendOnline) {
      setCartItems(readJson(DEMO_CART_KEY, []));
      setWishlistItems(readJson(DEMO_WISHLIST_KEY, []));
      return;
    }

    try {
      const [cartData, wishData] = await Promise.all([
        api.getCart().catch(() => []),
        api.getWishlist().catch(() => []),
      ]);
      setCartItems(Array.isArray(cartData) ? cartData : []);
      setWishlistItems(Array.isArray(wishData) ? wishData : []);
    } catch {
      // keep existing state
    }
  }, [isAuthenticated, isDemoMode, backendOnline]);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    syncUserCollections();
  }, [syncUserCollections]);

  const persistDemoCart = (items) => {
    setCartItems(items);
    localStorage.setItem(DEMO_CART_KEY, JSON.stringify(items));
  };

  const persistDemoWishlist = (items) => {
    setWishlistItems(items);
    localStorage.setItem(DEMO_WISHLIST_KEY, JSON.stringify(items));
  };

  const addToCart = async (product, quantity = 1) => {
    const unitPrice = Number(product.discountedPrice || product.price || 0);

    if (isAuthenticated && !isDemoMode && backendOnline) {
      try {
        await api.addToCart({ productId: product.id, quantity });
        await syncUserCollections();
        showToast(`${product.name} added to your bag`, 'success');
        return;
      } catch (err) {
        if (!err.isOffline) {
          showToast(err.message || 'Could not add to bag', 'error');
          return;
        }
      }
    }

    // Local / Guest / Demo cart
    const existing = cartItems.find((item) => item.productId === product.id);
    let updated;
    if (existing) {
      updated = cartItems.map((item) =>
        item.productId === product.id
          ? {
              ...item,
              quantity: item.quantity + quantity,
              subtotal: (item.quantity + quantity) * item.price,
            }
          : item
      );
    } else {
      updated = [
        ...cartItems,
        {
          cartItemId: Date.now(),
          productId: product.id,
          productName: product.name,
          quantity,
          price: unitPrice,
          subtotal: unitPrice * quantity,
          imageUrl: product.imageUrl,
          brandName: product.brandName,
        },
      ];
    }
    persistDemoCart(updated);
    showToast(`${product.name} added to your bag`, 'success');
  };

  const updateCartQuantity = async (cartItemId, quantity) => {
    if (quantity < 1) return removeFromCart(cartItemId);

    if (isAuthenticated && !isDemoMode && backendOnline) {
      try {
        await api.updateCartItem(cartItemId, { quantity });
        await syncUserCollections();
        return;
      } catch (err) {
        if (!err.isOffline) {
          showToast(err.message || 'Failed to update quantity', 'error');
          return;
        }
      }
    }

    const updated = cartItems.map((item) =>
      item.cartItemId === cartItemId
        ? { ...item, quantity, subtotal: quantity * Number(item.price) }
        : item
    );
    persistDemoCart(updated);
  };

  const removeFromCart = async (cartItemId) => {
    if (isAuthenticated && !isDemoMode && backendOnline) {
      try {
        await api.removeCartItem(cartItemId);
        await syncUserCollections();
        showToast('Item removed from bag', 'info');
        return;
      } catch (err) {
        if (!err.isOffline) {
          showToast(err.message || 'Failed to remove item', 'error');
          return;
        }
      }
    }
    persistDemoCart(cartItems.filter((item) => item.cartItemId !== cartItemId));
    showToast('Item removed from bag', 'info');
  };

  const clearCart = async () => {
    if (isAuthenticated && !isDemoMode && backendOnline) {
      try {
        await api.clearCart();
        setCartItems([]);
        return;
      } catch {
        // fallback below
      }
    }
    persistDemoCart([]);
  };

  const isInWishlist = (productId) =>
    wishlistItems.some((item) => Number(item.productId) === Number(productId));

  const toggleWishlist = async (product) => {
    const existing = wishlistItems.find((w) => Number(w.productId) === Number(product.id));

    if (isAuthenticated && !isDemoMode && backendOnline) {
      try {
        if (existing) {
          await api.removeWishlistItem(existing.wishlistId);
          showToast('Removed from Wishlist', 'info');
        } else {
          await api.addToWishlist({ userId: user?.id || 1, productId: product.id });
          showToast(`${product.name} saved to Wishlist`, 'success');
        }
        await syncUserCollections();
        return;
      } catch (err) {
        if (!err.isOffline) {
          showToast(err.message || 'Wishlist update failed', 'error');
          return;
        }
      }
    }

    if (existing) {
      persistDemoWishlist(wishlistItems.filter((w) => w.wishlistId !== existing.wishlistId));
      showToast('Removed from Wishlist', 'info');
    } else {
      persistDemoWishlist([
        ...wishlistItems,
        {
          wishlistId: Date.now(),
          productId: product.id,
          productName: product.name,
          brandName: product.brandName,
          categoryName: product.categoryName,
          addedAt: new Date().toISOString(),
        },
      ]);
      showToast(`${product.name} saved to Wishlist`, 'success');
    }
  };

  const cartCount = cartItems.reduce((sum, item) => sum + Number(item.quantity || 1), 0);
  const cartSubtotal = cartItems.reduce(
    (sum, item) => sum + Number(item.subtotal || Number(item.price) * Number(item.quantity || 1)),
    0
  );
  const discountAmount = Math.round((cartSubtotal * promoDiscountPercent) / 100);
  const cartTotal = Math.max(0, cartSubtotal - discountAmount);

  const applyPromoCode = (code) => {
    const clean = (code || '').trim().toUpperCase();
    if (clean === 'LUXE20') {
      setPromoDiscountPercent(20);
      showToast('LUXE20 applied — 20% privilege unlocked!', 'success');
      return true;
    }
    if (clean === 'VIP10') {
      setPromoDiscountPercent(10);
      showToast('VIP10 applied — 10% collector discount!', 'success');
      return true;
    }
    showToast('Invalid privilege code. Try LUXE20.', 'error');
    return false;
  };

  // Demo Helpers for Addresses & Orders when offline
  const getDemoAddresses = () => readJson(DEMO_ADDRESS_KEY, [
    {
      id: 1,
      fullName: user?.fullName || 'Aarav Mehta',
      mobileNumber: '+91 98765 43210',
      addressLine: 'Penthouse 14B, Worli Sea Face',
      city: 'Mumbai',
      state: 'Maharashtra',
      country: 'India',
      pincode: '400018',
      addressType: 'HOME',
      defaultAddress: true,
    },
  ]);

  const saveDemoAddresses = (list) => {
    localStorage.setItem(DEMO_ADDRESS_KEY, JSON.stringify(list));
  };

  const getDemoOrders = () => readJson(DEMO_ORDERS_KEY, []);
  const saveDemoOrders = (list) => {
    localStorage.setItem(DEMO_ORDERS_KEY, JSON.stringify(list));
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        brands,
        categories,
        backendOnline,
        catalogLoading,
        loadCatalog,
        cartItems,
        cartCount,
        cartSubtotal,
        discountAmount,
        cartTotal,
        promoDiscountPercent,
        applyPromoCode,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        wishlistItems,
        isInWishlist,
        toggleWishlist,
        syncUserCollections,
        getDemoAddresses,
        saveDemoAddresses,
        getDemoOrders,
        saveDemoOrders,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
