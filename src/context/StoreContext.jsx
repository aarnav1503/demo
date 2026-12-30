import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { INITIAL_PRODUCTS } from '../data/products';
import { INITIAL_CATEGORIES } from '../data/categories';
import { INITIAL_ORDERS } from '../data/orders';
import { INITIAL_PRESCRIPTIONS } from '../data/prescriptions';
import { INITIAL_CUSTOMERS } from '../data/customers';
import { loadPersistedState, savePersistedState } from '../services/api';
import { generateId } from '../utils/format';

const StoreContext = createContext(null);

const DEFAULT_USER = {
  id: 'CUS-101',
  name: 'Maya Lin',
  email: 'maya.lin@example.com',
  phone: '+1 (503) 555-0148',
  address: '418 Alder Terrace, Suite 4B',
  city: 'Portland',
  state: 'OR',
  postalCode: '97205',
  allergies: 'None reported',
  role: 'customer',
};

function hydrateImages(products) {
  const mapById = new Map(INITIAL_PRODUCTS.map((p) => [p.id, { image: p.image, hoverImage: p.hoverImage }]));
  return products.map((p) => {
    const imgs = mapById.get(p.id);
    return {
      ...p,
      image: imgs?.image || INITIAL_PRODUCTS[0].image,
      hoverImage: imgs?.hoverImage || INITIAL_PRODUCTS[0].hoverImage,
    };
  });
}

export function StoreProvider({ children }) {
  const persisted = useMemo(() => loadPersistedState(), []);

  const [products, setProducts] = useState(() =>
    persisted?.products ? hydrateImages(persisted.products) : INITIAL_PRODUCTS
  );
  const [categories, setCategories] = useState(() => persisted?.categories || INITIAL_CATEGORIES);
  const [orders, setOrders] = useState(() => persisted?.orders || INITIAL_ORDERS);
  const [prescriptions, setPrescriptions] = useState(
    () => persisted?.prescriptions || INITIAL_PRESCRIPTIONS
  );
  const [customers, setCustomers] = useState(() => persisted?.customers || INITIAL_CUSTOMERS);
  const [cart, setCart] = useState(() => persisted?.cart || []);
  const [wishlist, setWishlist] = useState(() => persisted?.wishlist || ['PRD-1010', 'PRD-1013']);
  const [user, setUser] = useState(() => (persisted && 'user' in persisted ? persisted.user : DEFAULT_USER));
  const [attachedRxId, setAttachedRxId] = useState(() => persisted?.attachedRxId || null);

  // UI Overlay states
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [rxModalProduct, setRxModalProduct] = useState(null);
  const [isRxModalOpen, setIsRxModalOpen] = useState(false);

  // Persist domain state
  useEffect(() => {
    savePersistedState({
      products: products.map(({ image: _image, hoverImage: _hoverImage, ...rest }) => rest),
      categories,
      orders,
      prescriptions,
      customers,
      cart,
      wishlist,
      user,
      attachedRxId,
    });
  }, [products, categories, orders, prescriptions, customers, cart, wishlist, user, attachedRxId]);

  // Cart actions
  const addToCart = useCallback(
    (productId, qty = 1, openDrawer = true) => {
      const product = products.find((p) => p.id === productId);
      if (!product || product.stock <= 0) return false;
      setCart((prev) => {
        const existing = prev.find((item) => item.productId === productId);
        if (existing) {
          const nextQty = Math.min(product.stock, existing.qty + qty);
          return prev.map((item) =>
            item.productId === productId ? { ...item, qty: nextQty } : item
          );
        }
        return [
          ...prev,
          {
            productId,
            qty: Math.min(product.stock, qty),
            rxRequired: product.rxRequired,
            addedAt: new Date().toISOString(),
          },
        ];
      });
      if (openDrawer) setIsCartOpen(true);
      return true;
    },
    [products]
  );

  const updateCartQty = useCallback(
    (productId, qty) => {
      const product = products.find((p) => p.id === productId);
      if (qty <= 0) {
        setCart((prev) => prev.filter((item) => item.productId !== productId));
        return;
      }
      const maxStock = product ? product.stock : 99;
      setCart((prev) =>
        prev.map((item) =>
          item.productId === productId ? { ...item, qty: Math.min(maxStock, qty) } : item
        )
      );
    },
    [products]
  );

  const removeFromCart = useCallback((productId) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setAttachedRxId(null);
  }, []);

  const toggleWishlist = useCallback((productId) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }, []);

  // Derived cart details
  const cartItems = useMemo(() => {
    return cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        return { ...item, product, lineTotal: product.price * item.qty };
      })
      .filter(Boolean);
  }, [cart, products]);

  const cartCount = useMemo(() => cartItems.reduce((sum, i) => sum + i.qty, 0), [cartItems]);
  const cartSubtotal = useMemo(() => cartItems.reduce((sum, i) => sum + i.lineTotal, 0), [cartItems]);
  const cartHasRx = useMemo(() => cartItems.some((i) => i.product.rxRequired), [cartItems]);
  const cartShipping = useMemo(() => (cartSubtotal === 0 || cartSubtotal >= 65 ? 0 : 6.5), [cartSubtotal]);
  const cartTax = useMemo(() => Number((cartSubtotal * 0.08).toFixed(2)), [cartSubtotal]);
  const cartTotal = useMemo(
    () => Number((cartSubtotal + cartShipping + cartTax).toFixed(2)),
    [cartSubtotal, cartShipping, cartTax]
  );

  // Prescriptions
  const submitPrescription = useCallback(
    (payload) => {
      const newRx = {
        id: generateId('RX-2026'),
        patientName: payload.patientName,
        customerId: user?.id || 'GUEST',
        prescriberName: payload.prescriberName,
        licenseNumber: payload.licenseNumber,
        fileName: payload.fileName,
        uploadedAt: new Date().toISOString(),
        status: 'pending',
        linkedProductIds: payload.linkedProductIds || [],
        pharmacistNote: payload.notes || 'Uploaded via customer portal. Awaiting pharmacist verification.',
        reviewedBy: 'Unassigned',
        expiresAt: new Date(Date.now() + 180 * 86400000).toISOString().slice(0, 10),
      };
      setPrescriptions((prev) => [newRx, ...prev]);
      setAttachedRxId(newRx.id);
      return newRx;
    },
    [user]
  );

  const updatePrescriptionStatus = useCallback((rxId, status, pharmacistNote) => {
    setPrescriptions((prev) =>
      prev.map((rx) =>
        rx.id === rxId
          ? {
              ...rx,
              status,
              pharmacistNote: pharmacistNote ?? rx.pharmacistNote,
              reviewedBy: 'Dr. Hannah Brooks, PharmD',
            }
          : rx
      )
    );
    // Sync linked order rxStatus
    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.prescriptionId !== rxId) return ord;
        let nextOrderStatus = ord.status;
        if (status === 'verified' && (ord.status === 'rx_review' || ord.status === 'on_hold')) {
          nextOrderStatus = 'processing';
        }
        if (status === 'action_required') {
          nextOrderStatus = 'on_hold';
        }
        return { ...ord, rxStatus: status, status: nextOrderStatus };
      })
    );
  }, []);

  // Orders
  const placeOrder = useCallback(
    (form) => {
      const rxNeeded = cartItems.some((i) => i.product.rxRequired);
      const selectedRx = prescriptions.find((rx) => rx.id === (form.prescriptionId || attachedRxId));
      const order = {
        id: generateId('ORD'),
        customerId: user?.id || 'GUEST',
        customerName: form.fullName,
        email: form.email,
        date: new Date().toISOString(),
        status: rxNeeded
          ? selectedRx?.status === 'verified'
            ? 'processing'
            : 'rx_review'
          : 'processing',
        paymentStatus: rxNeeded && selectedRx?.status !== 'verified' ? 'authorized' : 'paid',
        rxStatus: rxNeeded ? selectedRx?.status || 'pending' : 'not_required',
        prescriptionId: rxNeeded ? selectedRx?.id || null : null,
        deliveryAddress: `${form.address}, ${form.city}, ${form.state || ''} ${form.postalCode}`.trim(),
        courier: form.shippingMethod === 'express' ? 'Veltora Cold-Chain Express' : 'Standard Climate-Safe',
        trackingCode: rxNeeded && selectedRx?.status !== 'verified' ? 'Pending Rx Release' : generateId('VLT-TRK'),
        subtotal: cartSubtotal,
        shipping: form.shippingMethod === 'express' ? 12 : cartShipping,
        tax: cartTax,
        total: Number((cartSubtotal + (form.shippingMethod === 'express' ? 12 : cartShipping) + cartTax).toFixed(2)),
        items: cartItems.map((i) => ({
          productId: i.product.id,
          name: i.product.name,
          strength: i.product.strength,
          qty: i.qty,
          price: i.product.price,
          rxRequired: i.product.rxRequired,
          batch: i.product.batchNumber,
        })),
      };

      setOrders((prev) => [order, ...prev]);

      // Decrement stock
      setProducts((prev) =>
        prev.map((prod) => {
          const line = cartItems.find((i) => i.productId === prod.id);
          if (!line) return prod;
          return { ...prod, stock: Math.max(0, prod.stock - line.qty) };
        })
      );

      clearCart();
      return order;
    },
    [cartItems, cartShipping, cartSubtotal, cartTax, prescriptions, attachedRxId, user, clearCart]
  );

  const updateOrderStatus = useCallback((orderId, status) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
  }, []);

  // Admin Product & Category & Inventory CRUD
  const addProduct = useCallback((productData) => {
    const newProduct = {
      id: generateId('PRD'),
      sku: productData.sku || generateId('VLT'),
      slug: (productData.name || 'product').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      image: INITIAL_PRODUCTS[0].image,
      rating: 4.8,
      reviewCount: 0,
      featured: false,
      ...productData,
      price: Number(productData.price) || 0,
      stock: Number(productData.stock) || 0,
      reorderLevel: Number(productData.reorderLevel) || 20,
    };
    setProducts((prev) => [newProduct, ...prev]);
    return newProduct;
  }, []);

  const updateProduct = useCallback((productId, updates) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, ...updates } : p))
    );
  }, []);

  const deleteProduct = useCallback((productId) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  }, []);

  const addCategory = useCallback((catData) => {
    const newCat = {
      id: generateId('cat'),
      slug: (catData.name || 'category').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      rxCount: 0,
      status: 'active',
      ...catData,
    };
    setCategories((prev) => [...prev, newCat]);
    return newCat;
  }, []);

  const updateCategory = useCallback((catId, updates) => {
    setCategories((prev) => prev.map((c) => (c.id === catId ? { ...c, ...updates } : c)));
  }, []);

  const deleteCategory = useCallback((catId) => {
    setCategories((prev) => prev.filter((c) => c.id !== catId));
  }, []);

  // Auth
  const login = useCallback((email) => {
    const match = customers.find((c) => c.email.toLowerCase() === email.toLowerCase());
    if (match) {
      setUser({
        ...DEFAULT_USER,
        id: match.id,
        name: match.name,
        email: match.email,
        phone: match.phone,
        allergies: match.allergies,
      });
    } else {
      setUser({ ...DEFAULT_USER, email, name: email.split('@')[0].replace(/[._-]/g, ' ') });
    }
  }, [customers]);

  const register = useCallback((form) => {
    const newCustomer = {
      id: generateId('CUS'),
      name: form.name,
      email: form.email,
      phone: form.phone,
      city: form.city || 'Portland, OR',
      memberSince: new Date().toISOString().slice(0, 10),
      ordersCount: 0,
      totalSpent: 0,
      activeRx: 0,
      allergies: form.allergies || 'None reported',
      status: 'active',
    };
    setCustomers((prev) => [newCustomer, ...prev]);
    setUser({
      ...DEFAULT_USER,
      id: newCustomer.id,
      name: newCustomer.name,
      email: newCustomer.email,
      phone: newCustomer.phone,
      allergies: newCustomer.allergies,
    });
  }, []);

  const updateProfile = useCallback((updates) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev));
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const openRxModal = useCallback((product = null) => {
    setRxModalProduct(product);
    setIsRxModalOpen(true);
  }, []);

  const closeRxModal = useCallback(() => {
    setIsRxModalOpen(false);
    setRxModalProduct(null);
  }, []);

  const value = {
    products,
    categories,
    orders,
    prescriptions,
    customers,
    cart,
    cartItems,
    cartCount,
    cartSubtotal,
    cartHasRx,
    cartShipping,
    cartTax,
    cartTotal,
    wishlist,
    user,
    attachedRxId,
    setAttachedRxId,
    isCartOpen,
    setIsCartOpen,
    isSearchOpen,
    setIsSearchOpen,
    isRxModalOpen,
    rxModalProduct,
    openRxModal,
    closeRxModal,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    toggleWishlist,
    submitPrescription,
    updatePrescriptionStatus,
    placeOrder,
    updateOrderStatus,
    addProduct,
    updateProduct,
    deleteProduct,
    addCategory,
    updateCategory,
    deleteCategory,
    login,
    register,
    updateProfile,
    logout,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
