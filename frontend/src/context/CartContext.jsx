import { createContext, useContext, useReducer, useEffect } from 'react';
import { useAuth } from './AuthContext';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const CartContext = createContext();

const CART_STORAGE_KEY = 'mock-ecom-cart';

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_TO_CART': {
      const existingIndex = state.items.findIndex(
        item => item.productId === action.payload.productId
      );

      if (existingIndex >= 0) {
        const newItems = [...state.items];
        newItems[existingIndex].qty += action.payload.qty;
        return { ...state, items: newItems };
      }

      return {
        ...state,
        items: [...state.items, action.payload]
      };
    }

    case 'UPDATE_QTY': {
      const newItems = state.items.map(item =>
        item.productId === action.payload.productId
          ? { ...item, qty: action.payload.qty }
          : item
      ).filter(item => item.qty > 0);

      return { ...state, items: newItems };
    }

    case 'REMOVE_FROM_CART': {
      return {
        ...state,
        items: state.items.filter(item => item.productId !== action.payload.productId)
      };
    }

    case 'CLEAR_CART': {
      return { ...state, items: [] };
    }

    case 'LOAD_CART': {
      return { ...state, items: action.payload };
    }

    default:
      return state;
  }
};

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });
  const { isAuthenticated, token } = useAuth();

  // On first load (pre-auth), hydrate from localStorage so guest cart is preserved
  useEffect(() => {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        dispatch({ type: 'LOAD_CART', payload: parsed });
      } catch (e) {
        console.error('Failed to load cart from localStorage', e);
      }
    }
  }, []);

  // Persist guest cart locally
  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.items));
  }, [state.items]);

  // If authenticated, load cart from backend and replace local state
  useEffect(() => {
    const load = async () => {
      if (!isAuthenticated || !token) return;
      try {
        const res = await fetch(`${API_BASE}/api/cart`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        if (res.ok && json?.success) {
          // Backend items are { productId, title, price, image, qty }
          // Keep a lightweight client item: { productId, product: {title, price, image}, qty }
          const items = (json.data?.items || []).map(i => ({
            productId: i.productId,
            product: { id: i.productId, title: i.title, name: i.title, price: i.price, image: i.image },
            qty: i.qty,
          }));
          dispatch({ type: 'LOAD_CART', payload: items });
        }
      } catch (e) {
        console.warn('Failed to load cart from API', e);
      }
    };
    load();
  }, [isAuthenticated, token]);

  const addToCart = async (product, qty = 1) => {
    const productId = product.id || product._id || product.productId;
    const payload = { productId, title: product.title || product.name, price: product.price, image: product.image, qty };
    if (isAuthenticated && token) {
      try {
        const res = await fetch(`${API_BASE}/api/cart/add`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (res.ok && json?.success) {
          const items = (json.data?.items || []).map(i => ({
            productId: i.productId,
            product: { id: i.productId, title: i.title, price: i.price, image: i.image },
            qty: i.qty,
          }));
          dispatch({ type: 'LOAD_CART', payload: items });
          return;
        }
      } catch (e) {
        console.warn('Failed to persist addToCart, falling back to local', e);
      }
    }
    // Fallback/local guest behavior
    dispatch({ type: 'ADD_TO_CART', payload: { productId, product, qty } });
  };

  const updateQty = async (productId, qty) => {
    if (isAuthenticated && token) {
      try {
        const res = await fetch(`${API_BASE}/api/cart/${productId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ qty }),
        });
        const json = await res.json();
        if (res.ok && json?.success) {
          const items = (json.data?.items || []).map(i => ({
            productId: i.productId,
            product: { id: i.productId, title: i.title, price: i.price, image: i.image },
            qty: i.qty,
          }));
          dispatch({ type: 'LOAD_CART', payload: items });
          return;
        }
      } catch (e) {
        console.warn('Failed to persist updateQty, falling back to local', e);
      }
    }
    dispatch({ type: 'UPDATE_QTY', payload: { productId, qty } });
  };

  const removeFromCart = async (productId) => {
    if (isAuthenticated && token) {
      try {
        const res = await fetch(`${API_BASE}/api/cart/${productId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        if (res.ok && json?.success) {
          const items = (json.data?.items || []).map(i => ({
            productId: i.productId,
            product: { id: i.productId, title: i.title, price: i.price, image: i.image },
            qty: i.qty,
          }));
          dispatch({ type: 'LOAD_CART', payload: items });
          return;
        }
      } catch (e) {
        console.warn('Failed to persist removeFromCart, falling back to local', e);
      }
    }
    dispatch({ type: 'REMOVE_FROM_CART', payload: { productId } });
  };

  const clearCart = async () => {
    if (isAuthenticated && token) {
      try {
        const res = await fetch(`${API_BASE}/api/cart`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        if (res.ok && json?.success) {
          dispatch({ type: 'LOAD_CART', payload: [] });
          return;
        }
      } catch (e) {
        console.warn('Failed to persist clearCart, falling back to local', e);
      }
    }
    dispatch({ type: 'CLEAR_CART' });
  };

  const checkout = async (name, email) => {
    if (!isAuthenticated || !token) throw new Error('Please login to checkout');
    const res = await fetch(`${API_BASE}/api/checkout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ name, email }),
    });
    const json = await res.json().catch(() => ({}));
    if (res.status !== 201 || json?.success !== true) {
      throw new Error(json?.message || 'Checkout failed');
    }
    // Backend clears cart; reflect locally
    dispatch({ type: 'LOAD_CART', payload: [] });
    return json.data?.order;
  };

  const getTotal = () => {
    return state.items.reduce((sum, item) => {
      return sum + ((item.product?.price || 0) * item.qty);
    }, 0);
  };

  const getItemCount = () => {
    return state.items.reduce((sum, item) => sum + item.qty, 0);
  };

  return (
    <CartContext.Provider
      value={{
        items: state.items,
        addToCart,
        updateQty,
        removeFromCart,
        clearCart,
        checkout,
        getTotal,
        getItemCount
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
}
