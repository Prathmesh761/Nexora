# Mock E-Com Cart - Frontend-Only React App

A modern, responsive e-commerce cart application built with React, Vite, and Tailwind CSS. This is a **frontend-only** implementation with mock data and API placeholders ready to be wired to a real backend.

## Features

- Product grid with online images (from Unsplash)
- Shopping cart with localStorage persistence
- Add/remove items, update quantities
- Checkout form with validation
- Receipt modal after successful checkout
- Fully responsive design (mobile to desktop)
- Accessible keyboard navigation and ARIA labels
- Smooth animations and transitions

## Tech Stack

- **React 18** - UI library
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **React Router** - Client-side routing
- **React Context + useReducer** - State management
- **Vitest + React Testing Library** - Testing

## Getting Started

### Installation

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Run Tests

```bash
npm test
```

### Build for Production

```bash
npm run build
```

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Header.jsx
│   ├── ProductCard.jsx
│   ├── CartDrawer.jsx
│   ├── CheckoutForm.jsx
│   └── ReceiptModal.jsx
├── context/
│   └── CartContext.jsx  # Cart state management
├── data/
│   └── products.js      # Mock product data with online images
├── hooks/
│   └── useMockData.js   # Hook for loading products
├── pages/
│   └── Home.jsx         # Home page with product grid
├── services/
│   └── apiPlaceholder.js # API placeholders (TODO: wire to backend)
├── test/
│   └── setup.js         # Test configuration
├── utils/
│   └── formatCurrency.js # Currency formatting (INR ₹)
├── App.jsx              # Main app component
├── main.jsx             # App entry point
└── index.css            # Global styles with Tailwind
```

## Wiring to Real Backend

All API calls are currently **mocked** in `src/services/apiPlaceholder.js`. To connect to a real backend:

### 1. Locate API Route Definitions

Open `src/services/apiPlaceholder.js` and find the `API_ROUTES` object:

```javascript
export const API_ROUTES = {
  GET_PRODUCTS: '/api/products',
  POST_CART: '/api/cart',
  DELETE_CART_ITEM: '/api/cart/:productId',
  GET_CART: '/api/cart',
  POST_CHECKOUT: '/api/checkout'
};
```

### 2. Replace Placeholder Functions

Each function in `apiPlaceholder.js` has a `// TODO:` comment indicating which route to call:

#### Example: Replace `fetchProductsPlaceholder`

**Current (mock):**
```javascript
export async function fetchProductsPlaceholder() {
  // TODO: replace with real API call to GET /api/products
  await new Promise(resolve => setTimeout(resolve, 200));
  return { data: products, error: null };
}
```

**Replace with real fetch:**
```javascript
export async function fetchProducts() {
  try {
    const response = await fetch(API_ROUTES.GET_PRODUCTS);
    if (!response.ok) throw new Error('Failed to fetch products');
    const data = await response.json();
    return { data, error: null };
  } catch (error) {
    return { data: null, error: error.message };
  }
}
```

#### Example: Replace `addToCartPlaceholder`

**Current (mock):**
```javascript
export async function addToCartPlaceholder(productId, qty) {
  // TODO: replace with real API call to POST /api/cart
  await new Promise(resolve => setTimeout(resolve, 100));
  // ... mock logic
}
```

**Replace with real fetch:**
```javascript
export async function addToCart(productId, qty) {
  try {
    const response = await fetch(API_ROUTES.POST_CART, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, qty })
    });
    if (!response.ok) throw new Error('Failed to add to cart');
    const data = await response.json();
    return { data, error: null };
  } catch (error) {
    return { data: null, error: error.message };
  }
}
```

### 3. Update Function Imports

After renaming functions (removing `Placeholder` suffix), update imports in:
- `src/hooks/useMockData.js`
- `src/components/CheckoutForm.jsx`
- Any other components using these functions

### 4. Backend API Expected Format

Your backend should return responses in this format:

**GET /api/products**
```json
[
  {
    "id": "p1",
    "name": "Product Name",
    "price": 499,
    "image": "https://...",
    "desc": "Product description"
  }
]
```

**POST /api/cart** (body: `{ productId, qty }`)
```json
{
  "productId": "p1",
  "qty": 2
}
```

**GET /api/cart**
```json
[
  {
    "productId": "p1",
    "qty": 2,
    "product": { "id": "p1", "name": "...", "price": 499, ... }
  }
]
```

**POST /api/checkout** (body: `{ cartItems, name, email }`)
```json
{
  "receiptId": "RCP123456",
  "name": "John Doe",
  "email": "john@example.com",
  "items": [...],
  "total": 5000,
  "timestamp": "2024-01-01T12:00:00Z"
}
```

## Features Detail

### Cart Persistence
Cart state is automatically saved to `localStorage` and restored on page reload.

### Product Images
All product images are loaded from external URLs (Unsplash). No local image files are used.

### Accessibility
- Semantic HTML elements
- ARIA labels on interactive elements
- Keyboard navigation support
- ESC key closes modals and drawers
- Focus management in modals

### Responsive Design
- 1 column on mobile
- 2 columns on tablet
- 4 columns on desktop
- Cart drawer slides from right on desktop, full-screen on mobile

## Currency Format

The app uses Indian Rupees (₹) via `formatCurrency()` in `src/utils/formatCurrency.js`. To change currency:

```javascript
export function formatCurrency(amount) {
  return `$${amount.toLocaleString('en-US')}`; // For USD
}
```

## Testing

Tests cover cart functionality and localStorage persistence. Run tests with:

```bash
npm test
```

Test files: `src/context/CartContext.test.jsx`

## License

MIT
