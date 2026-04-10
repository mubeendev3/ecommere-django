# AvalonMart — Full-Stack E-Commerce

A full-stack ecommerce application: **Django REST Framework** backend with **PostgreSQL**, **JWT authentication**, server-side **cart** and **order** APIs, and a **React 19 + Vite 8** storefront styled with **Tailwind CSS v4**. The UI (branded **AvalonMart** in the app) lists products, supports authenticated shopping carts, and places orders with shipping details.

## Features

- **Catalog**: Browse all products on the home page; open product detail pages with description, price, and image.
- **Accounts**: User registration (`/signup`) and login (`/login`) backed by Django `User`; JWT access and refresh tokens issued by **djangorestframework-simplejwt**.
- **Cart** (authenticated): Per-user cart persisted in the database; add from product detail, adjust quantities, remove lines, see totals in the navbar badge.
- **Checkout** (authenticated, protected route): Collect name, address, phone, and payment method choice; creates an `Order` and `OrderItem` rows, updates `UserProfile`, clears the cart server-side.
- **Admin**: Django admin for categories, products, user profiles, orders, and order items.

## Tech Stack

| Layer | Technologies |
|--------|----------------|
| **Backend** | Django 6.x, Django REST Framework 3.17, djangorestframework-simplejwt, django-cors-headers, Pillow, psycopg2-binary, python-dotenv |
| **Database** | PostgreSQL |
| **Frontend** | React 19, React Router 7, Vite 8, Tailwind CSS 4 (via `@tailwindcss/vite`) |
| **API** | JSON over HTTP; `Authorization: Bearer <access_token>` for protected endpoints |

## Repository Layout

```text
ecommere-django/
├── backend/
│   ├── main/                 # Project settings, root URLconf, WSGI
│   ├── store/                # Ecommerce app: models, serializers, views, urls
│   ├── manage.py
│   ├── requirements.txt
│   └── media/                # Uploaded product images (development)
└── frontend/
    ├── src/
    │   ├── components/       # Navbar, ProductCard, PrivateRouter
    │   ├── context/          # CartContext (cart state + API calls)
    │   ├── pages/            # ProductList, ProductDetails, Cart, Checkout, Login, Signup
    │   ├── utils/            # auth.js (tokens, authFetch)
    │   ├── App.jsx           # Routes
    │   └── main.jsx          # BrowserRouter + CartProvider
    ├── package.json
    └── vite.config.js
```

## Prerequisites

- **Python** 3.11+ (recommended; project uses Django 6)
- **PostgreSQL** 14+ (or compatible)
- **Node.js** 18+ and **npm**

---

## Backend Setup

### 1. Virtual environment

**Windows (PowerShell):**

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

**macOS / Linux:**

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
```

### 2. Install dependencies

```bash
pip install -r requirements.txt
```

### 3. Environment variables

Create a `.env` file in `backend/` (loaded by `python-dotenv` in `main/settings.py`):

```env
DB_NAME=your_database_name
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_HOST=localhost
DB_PORT=5432
```

### 4. Migrations and superuser

```bash
python manage.py migrate
python manage.py createsuperuser
```

### 5. Run the API server

```bash
python manage.py runserver
```

Default URL: **http://127.0.0.1:8000**

---

## Frontend Setup

### 1. Environment variable

Create `frontend/.env` (or `.env.local`) so Vite can read the API base URL:

```env
VITE_DJANGO_BASE_URL=http://127.0.0.1:8000
```

Use the same origin you allow in Django **CORS** (see below). No trailing slash is required; the app concatenates paths like `/store/products/`.

### 2. Install and run

```bash
cd frontend
npm install
npm run dev
```

Vite typically serves at **http://127.0.0.1:5173** (also allowed in CORS).

### 3. Production build

```bash
npm run build
npm run preview   # optional local preview of the build
```

---

## API Reference

Base path for store routes: **`{BASE}/store/`** (e.g. `http://127.0.0.1:8000/store/`).

| Method | Endpoint | Auth | Description |
|--------|----------|------|----------------|
| `POST` | `/store/register/` | No | Create user (`username`, `email`, `password`, `password2`). |
| `POST` | `/store/token/` | No | Obtain JWT pair (`username`, `password`) → `access`, `refresh`. |
| `POST` | `/store/token/refresh/` | No* | Refresh access token (`refresh` in body). *Uses refresh token, not access. |
| `GET` | `/store/products/` | No | List products with nested category. |
| `GET` | `/store/products/<id>/` | No | Product detail. |
| `GET` | `/store/categories/` | No | List categories. |
| `GET` | `/store/cart/` | **Bearer** | Current user’s cart with items and `total`. |
| `POST` | `/store/cart/add/` | **Bearer** | Body: `{ "product_id": <id> }` — increments or creates line. |
| `POST` | `/store/cart/remove/` | **Bearer** | Body: `{ "item_id": <cart_item_id> }`. |
| `POST` | `/store/cart/update/` | **Bearer** | Body: `{ "item_id", "quantity" }`. |
| `POST` | `/store/orders/create/` | **Bearer** | Body: `name`, `address`, `phone` (digits, min length 10), optional `payment_method` (`COD` / `ONLINE` — accepted; not stored separately yet). Creates order from cart and empties cart. **201** with `order_id` and message `Order placed successfully`. |

**Django admin:** `GET /admin/`

### Sample product JSON

```json
{
  "id": 1,
  "category": {
    "id": 1,
    "name": "Electronics",
    "slug": "electronics"
  },
  "name": "Headphones",
  "description": "Wireless over-ear headphones",
  "price": "8999.00",
  "image": "/media/products/headphones.jpg",
  "created_at": "2026-04-09T10:30:00.000000Z"
}
```

The frontend prepends `VITE_DJANGO_BASE_URL` to image paths where needed (e.g. product cards and cart thumbnails).

---

## Authentication (how the frontend uses it)

1. **Login** posts to `/store/token/`; **access** and **refresh** tokens are stored in `localStorage`.
2. **Protected API calls** use `authFetch` in `frontend/src/utils/auth.js`, which sends `Authorization: Bearer <access_token>` and clears tokens + redirects to `/login` on **401**. The app does not yet auto-call `/store/token/refresh/`; after access expiry, sign in again (or add refresh logic to `authFetch`).
3. **Checkout** is wrapped in `PrivateRouter`, which requires `access_token` in `localStorage` before rendering `/checkout`.
4. **Add to cart** on the product page redirects to `/login` if the user is not logged in.

JWT settings (access lifetime, refresh lifetime, header type) live in `backend/main/settings.py` under `SIMPLE_JWT`. Default DRF permission is `AllowAny`; individual views use `IsAuthenticated` for cart and orders.

---

## Frontend Routes

| Path | Page | Notes |
|------|------|--------|
| `/` | Product list | Public |
| `/product/:id` | Product detail | Public; add to cart requires login |
| `/cart` | Cart | Uses cart API when logged in; empty state if not loaded |
| `/checkout` | Checkout | **Protected** — redirect to `/login` if no token |
| `/login` | Login | |
| `/signup` | Signup | Redirects to login after success |

Global **navbar**: brand link, login/signup or logout, cart with item count.

---

## Data Model (backend `store`)

- **Category** — `name`, `slug`
- **Product** — FK to category, `name`, `description`, `price`, optional `image`, `created_at`
- **UserProfile** — one-to-one with Django `User`, `phone`, `address` (updated at checkout)
- **Cart** / **CartItem** — per-user cart and line items with quantity
- **Order** / **OrderItem** — order header (`total_amount`, `UserProfile`) and lines (snapshot `price` and `quantity`)

Register new **Category** and **Product** records (and upload images) via Django admin or your own tooling; the storefront reads them from the public product endpoints.

---

## CORS and media (development)

- **CORS_ALLOWED_ORIGINS** in `main/settings.py` includes `http://localhost:5173` and `http://127.0.0.1:5173` (and `:3000` variants). Add your deployed frontend origin for production.
- With **`DEBUG = True`**, uploaded files are served under **`/media/`** via `main/urls.py`.

---

## Useful Commands

**Backend**

```bash
python manage.py runserver
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
```

**Frontend**

```bash
npm run dev
npm run build
npm run preview
npm run lint
```

---

## Troubleshooting

| Issue | What to check |
|--------|----------------|
| PostgreSQL errors | `.env` in `backend/`, service running, database and user exist |
| CORS errors in browser | Frontend origin matches `CORS_ALLOWED_ORIGINS`; `VITE_DJANGO_BASE_URL` matches the backend you are calling |
| 401 on cart/checkout | Logged in; token present; not expired (re-login or use refresh endpoint) |
| Images 404 | Backend running; `MEDIA_ROOT` / `MEDIA_URL`; file exists under `media/products/` |
| Empty product grid | Migrations applied; products created in admin |

---

## Production notes

Before deploying, you should: set a strong **`SECRET_KEY`**, set **`DEBUG = False`**, configure **`ALLOWED_HOSTS`**, serve **static/media** with your web server or object storage, use **HTTPS**, tighten **CORS** to real origins, and keep **database credentials** in a secure secret store. The in-repo `SECRET_KEY` is suitable **only** for local development.

---

## License

Add your preferred license here.
