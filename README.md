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
    <img width="1919" height="913" alt="image" src="https://github.com/user-attachments/assets/2c941c71-391e-4358-8fe7-fe42c8be4a01" />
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
  <img width="1918" height="839" alt="image-1" src="https://github.com/user-attachments/assets/e9026dff-b255-4bc5-85ea-01abd1d08cf6" />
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
  <img width="1896" height="927" alt="image-2" src="https://github.com/user-attachments/assets/56efd4cb-d093-489f-8553-69b41f342c78" />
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
    <img width="424" height="910" alt="image-3" src="https://github.com/user-attachments/assets/ba1e77ae-d0bc-4875-a658-81770eb17e94" />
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
    <img width="423" height="892" alt="image-4" src="https://github.com/user-attachments/assets/40923480-afac-4bfe-a565-c9ec1a16741b" />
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
<img width="522" height="145" alt="image-5" src="https://github.com/user-attachments/assets/e732f8c4-c688-4bef-b47d-51a399abd3ee" />

### 1) User Schema 
<img width="1522" height="658" alt="image-6" src="https://github.com/user-attachments/assets/898f6b45-726b-4309-99d9-475a2dd64b33" />

### 2)Orders Schema
<img width="1458" height="666" alt="image-7" src="https://github.com/user-attachments/assets/cc6a8f1a-95cc-4678-97d2-e96007fd2969" />

### 3)Cart Schema
<img width="1478" height="580" alt="image-8" src="https://github.com/user-attachments/assets/3ccfc111-26d3-41ba-89dd-73e4a60d8477" />

## License
This project is for learning/demo purposes.
