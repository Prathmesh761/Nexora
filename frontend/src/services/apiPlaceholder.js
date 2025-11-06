import { products } from '../data/products';

export const API_ROUTES = {
  GET_PRODUCTS: '/api/products',
  POST_CART: '/api/cart',
  DELETE_CART_ITEM: '/api/cart/:productId',
  GET_CART: '/api/cart',
  POST_CHECKOUT: '/api/checkout'
};

let localCart = [];

export async function fetchProductsPlaceholder() {
  await new Promise(resolve => setTimeout(resolve, 200));
  return { data: products, error: null };
}

export async function addToCartPlaceholder(productId, qty) {
  await new Promise(resolve => setTimeout(resolve, 100));

  const product = products.find(p => p.id === productId);
  if (!product) {
    return { data: null, error: 'Product not found' };
  }

  const existingItem = localCart.find(item => item.productId === productId);
  if (existingItem) {
    existingItem.qty += qty;
  } else {
    localCart.push({ productId, qty, product });
  }

  return { data: { productId, qty }, error: null };
}

export async function removeFromCartPlaceholder(productId) {
  await new Promise(resolve => setTimeout(resolve, 100));

  localCart = localCart.filter(item => item.productId !== productId);
  return { data: { productId }, error: null };
}

export async function getCartPlaceholder() {
  await new Promise(resolve => setTimeout(resolve, 100));

  return { data: localCart, error: null };
}

export async function submitCheckoutPlaceholder(payload) {
  await new Promise(resolve => setTimeout(resolve, 300));

  const total = payload.cartItems.reduce((sum, item) => {
    return sum + (item.product.price * item.qty);
  }, 0);

  const receipt = {
    receiptId: `RCP${Date.now()}`,
    name: payload.name,
    email: payload.email,
    items: payload.cartItems,
    total,
    timestamp: new Date().toISOString()
  };

  localCart = [];

  return { data: receipt, error: null };
}
