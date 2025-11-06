# E‑Commerce (Mock E‑Com)

A full‑stack demo shop with user authentication, MongoDB‑backed cart, and checkout flow. Frontend is Vite + React + Tailwind; backend is Node.js + Express + MongoDB (Mongoose) with JWT auth.

Note: This README documents the features implemented in this project. It intentionally excludes any email‑sending features.

## Features
- User signup and login with JWT authentication
- Protected APIs using `Authorization: Bearer <token>`
- MongoDB persistence for:
  - Users
  - Per‑user shopping cart (add, increment/decrement, remove, clear)
  - Orders created at checkout
- Frontend cart drawer with:
  - Quantity controls (+/–)
  - Remove item
  - Proceed to Checkout form
  - Receipt modal on success
- Frontend auth integration
  - Login and Signup pages wired to the backend
  - Token + user stored in localStorage
- CORS configured for local development

## Tech Stack
- Frontend: Vite, React, TailwindCSS
- Backend: Node.js, Express 5, Mongoose
- Database: MongoDB
- Auth: JWT (`jsonwebtoken`)

## Project Structure
```
E-Commerce/
├─ backend/
│  ├─ config/
│  │  └─ db.js
│  ├─ controllers/
│  │  ├─ authController.js
│  │  ├─ cartController.js
│  │  └─ checkoutController.js
│  ├─ middleware/
│  │  └─ auth.js
│  ├─ models/
│  │  ├─ Cart.js
│  │  ├─ Order.js
│  │  └─ User.js
│  ├─ routes/
│  │  ├─ auth.js
│  │  ├─ cart.js
│  │  └─ checkout.js
│  ├─ .env
│  ├─ package.json
│  └─ server.js
└─ frontend/
   ├─ src/
   │  ├─ components/
   │  │  ├─ CartDrawer.jsx
   │  │  ├─ CheckoutForm.jsx
   │  │  └─ ReceiptModal.jsx
   │  ├─ context/
   │  │  ├─ AuthContext.jsx
   │  │  └─ CartContext.jsx
   │  └─ pages/
   │     ├─ Login.jsx
   │     └─ Signup.jsx
   ├─ .env
   └─ package.json
```

## Prerequisites
- Node.js LTS installed
- MongoDB running locally on: `mongodb://127.0.0.1:27017/E-Commerce`

## Backend Setup
1) Install dependencies
```
cd backend
npm install
```

2) Configure environment
Create `backend/.env` (example):
```
JWT_SECRET=your_long_random_secret_string
```

3) Run the server
```
node server.js
```
- Server default: `http://localhost:8000`
- Health: GET `/` returns a JSON status

### Database Config
- `backend/config/db.js` connects to: `mongodb://127.0.0.1:27017/E-Commerce`
- Change if needed, then restart the server

## Frontend Setup
1) Install dependencies
```
cd frontend
npm install
```

2) Configure environment
Create `frontend/.env`:
```
VITE_API_URL=http://localhost:8000
```

3) Start the dev server
```
npm run dev
```
- Default Vite dev URL: `http://localhost:5173`

## Authentication Flow
- Signup: `POST /api/auth/signup`
- Login: `POST /api/auth/login`
- Current user: `GET /api/auth/me` (requires `Authorization: Bearer <token>`)

Example requests (curl):
```
# Signup
curl -X POST http://localhost:8000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"secret123"}'

# Login
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"secret123"}'

# Get current user
curl http://localhost:8000/api/auth/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Cart API (Protected)
Base: `/api/cart`
- `GET /` → Get current cart `{ items, total }`
- `POST /add` → Add to cart
  - Body: `{ productId, title, price, image?, qty? }`
- `PATCH /:productId` → Update quantity
  - Body: `{ qty }` (qty <= 0 removes the item)
- `DELETE /:productId` → Remove item
- `DELETE /` → Clear cart

Example:
```
# Add item
curl -X POST http://localhost:8000/api/cart/add \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"productId":"sku_001","title":"Denim Jacket","price":3499,"qty":1}'

# Update qty
curl -X PATCH http://localhost:8000/api/cart/sku_001 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"qty":2}'

# Remove item
curl -X DELETE http://localhost:8000/api/cart/sku_001 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Clear cart
curl -X DELETE http://localhost:8000/api/cart \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Checkout API (Protected)
Base: `/api/checkout`
- `POST /` → Create an order from the user cart and clear the cart
  - Body: `{ name, email }`

Example:
```
curl -X POST http://localhost:8000/api/checkout \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com"}'
```
Response example:
```
{
  "success": true,
  "message": "Order created",
  "data": {
    "order": {
      "_id": "...",
      "user": "...",
      "name": "Test User",
      "email": "test@example.com",
      "items": [ { "productId": "sku_001", "title": "Denim Jacket", "price": 3499, "qty": 2, "subtotal": 6998 } ],
      "total": 6998,
      "status": "created",
      "createdAt": "..."
    }
  }
}
```

## Frontend Integration (Key Points)
- `AuthContext` handles login/signup and persists `token` and `user`
- `CartContext`:
  - Uses guest cart (localStorage) when not authenticated
  - Syncs to MongoDB when authenticated
  - Methods:
    - `addToCart(product, qty)`
    - `updateQty(productId, qty)`
    - `removeFromCart(productId)`
    - `clearCart()`
    - `checkout(name, email)`
    - `getTotal()` / `getItemCount()`
- `CartDrawer` contains the cart UI and toggles the checkout form
- `CheckoutForm` auto‑fills name/email from the logged‑in user and submits checkout

## Development Notes
- CORS is configured to allow localhost dev in `backend/server.js`
- Ensure both servers are restarted after changing `.env`
- If your product objects use `name` instead of `title`, the cart handles both (falls back appropriately)

## Troubleshooting
- "Invalid credentials" on login: ensure the user exists and password matches
- Cart not persisting: confirm you’re authenticated and the frontend is calling `/api/cart` with the JWT token
- 404/405 from backend: verify the exact HTTP method and route
- Mongo connection issues: update the URI in `backend/config/db.js` or ensure MongoDB is running

## Upload Area: Frontend Screenshots & Mongo Structures

Use the sections below to attach your page screenshots and the related MongoDB document structures. Replace the placeholder image paths with your own.

### 1) Login Page
- **Frontend Screenshot**
    ![alt text](image.png)
- **Mongo Structure (User document)**
  ```json
  {
    "_id": "ObjectId",
    "name": "Test User",
    "email": "test@example.com",
    "password": "<bcrypt hash>",
    "role": "user",
    "createdAt": "ISODate",
    "updatedAt": "ISODate"
  }
  ```

### 2) Signup Page
- **Frontend Screenshot**
  ![alt text](image-1.png)
- **Mongo Structure (User after signup)**
  ```json
  {
    "_id": "ObjectId",
    "name": "New User",
    "email": "new@example.com",
    "password": "<bcrypt hash>",
    "role": "user",
    "createdAt": "ISODate",
    "updatedAt": "ISODate"
  }
  ```

### 3) Products / Home Page
- **Frontend Screenshot**
  ![alt text](image-2.png)
- **Mongo Structure (Reference product used in cart)**
  ```json
  {
    "id": "sku_001",
    "title": "Denim Jacket",
    "price": 3499,
    "image": "/images/denim.jpg"
  }
  ```

### 4) Cart Drawer
- **Frontend Screenshot**
    ![alt text](image-3.png)
- **Mongo Structure (Cart document)**
  ```json
  {
    "_id": "ObjectId",
    "user": "ObjectId(User)",
    "items": [
      {
        "productId": "sku_001",
        "title": "Denim Jacket",
        "price": 3499,
        "image": "/images/denim.jpg",
        "qty": 2
      }
    ],
    "createdAt": "ISODate",
    "updatedAt": "ISODate"
  }
  ```

### 5) Checkout Form
- **Frontend Screenshot**
    ![alt text](image-4.png)
- **Mongo Structure (Order document created on checkout)**
  ```json
  {
    "_id": "ObjectId",
    "user": "ObjectId(User)",
    "name": "Test User",
    "email": "test@example.com",
    "items": [
      {
        "productId": "sku_001",
        "title": "Denim Jacket",
        "price": 3499,
        "image": "/images/denim.jpg",
        "qty": 2,
        "subtotal": 6998
      }
    ],
    "total": 6998,
    "status": "created",
    "createdAt": "ISODate",
    "updatedAt": "ISODate"
  }
  ```

## My Mongo Db Structure
![alt text](image-5.png)

### 1) User Schema 
![alt text](image-6.png)

### 2)Orders Schema
![alt text](image-7.png)

### 3)Cart Schema
![alt text](image-8.png)

## License
This project is for learning/demo purposes.
