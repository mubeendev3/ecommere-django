# Store API documentation

This document describes the REST-style endpoints in `backend/store/views.py` and routes in `backend/store/urls.py`. The store app is included under **`/store/`** in `backend/main/urls.py`.

## Base URL

| Environment | Base |
|-------------|------|
| Local Django dev server (default) | `http://127.0.0.1:8000` |

**Canonical API prefix:** `http://127.0.0.1:8000/store/<path>/`

### Frontend (`VITE_DJANGO_BASE_URL`)

The bundled React app uses **`${VITE_DJANGO_BASE_URL}/store/...`** (host only in env, e.g. `http://127.0.0.1:8000`). Examples: `Login.jsx` → `/store/token/`, `Signup.jsx` → `/store/register/`, `CartContext.jsx` → `/store/cart/`, `CheckoutPage.jsx` → `/store/orders/create/`, product pages → `/store/products/`.

**Images:** API returns paths like `/media/products/...`; the UI prepends the same base URL (see `ProductCard.jsx`, `CartPage.jsx`).

**Optional `/api/` alias:** If you prefer URLs such as `/api/token/`, add a second include in `backend/main/urls.py`:

```python
path('api/', include('store.urls')),
```

…and point the frontend at that prefix instead.

All **`curl`** examples below use the **`/store/`** prefix.

---

## Authentication (JWT)

`backend/main/settings.py` configures:

- **`DEFAULT_AUTHENTICATION_CLASSES`:** `JWTAuthentication` (Simple JWT)
- **`DEFAULT_PERMISSION_CLASSES`:** `AllowAny` (each view overrides where needed)

**Public (no token):** `GET` products, product detail, categories, `POST` register, `POST` token, `POST` token refresh.

**Authenticated (Bearer access token):** all **`/store/cart/...`** endpoints and **`/store/orders/create/`**.

Without a valid token, those views return **401 Unauthorized** (the frontend’s `authFetch` clears tokens and redirects to `/login` on 401).

Send the access token on protected requests:

```http
Authorization: Bearer <access_token>
```

### Obtain tokens

- **POST** `http://127.0.0.1:8000/store/token/`

**Body (JSON):**

```json
{
  "username": "youruser",
  "password": "yourpassword"
}
```

**Sample success:**

```json
{
  "refresh": "<refresh_jwt>",
  "access": "<access_jwt>"
}
```

**Example:**

```bash
curl -s -X POST http://127.0.0.1:8000/store/token/ \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"demo\",\"password\":\"demo123\"}"
```

### Refresh access token

- **POST** `http://127.0.0.1:8000/store/token/refresh/`

**Body:**

```json
{"refresh": "<refresh_jwt>"}
```

**Sample success:** returns a new `access` (and optionally `refresh`, depending on Simple JWT settings).

Token lifetimes are set in `SIMPLE_JWT` in `settings.py` (e.g. access ~60 minutes, refresh ~1 day).

**Note:** The storefront saves **`refresh_token`** in `localStorage` but does not automatically call **`/store/token/refresh/`** when access expires; users typically **log in again** after **401**. You can extend `authFetch` to refresh and retry if you need seamless sessions.

---

## URL map (`store/urls.py`)

| Name | Method | Path (under `/store/`) | Auth |
|------|--------|-------------------------|------|
| `token_obtain_pair` | POST | `token/` | Public |
| `token_refresh` | POST | `token/refresh/` | Public |
| `register` | POST | `register/` | Public |
| `get_products` | GET | `products/` | Public |
| `get_product_detail` | GET | `products/<int:id>/` | Public |
| `get_categories` | GET | `categories/` | Public |
| `get_cart` | GET | `cart/` | **JWT** |
| `add_to_cart` | POST | `cart/add/` | **JWT** |
| `remove_from_cart` | POST | `cart/remove/` | **JWT** |
| `update_cart` | POST | `cart/update/` | **JWT** |
| `create_order` | POST | `orders/create/` | **JWT** |

---

## Data models (relevant fields)

Responses follow `backend/store/serializers.py` where serializers exist.

### Category

- `id`, `name`, `slug` (unique)

### Product

- `id`, `category` (nested, read-only), `name`, `description`, `price`, `image`, `created_at`

### Cart / CartItem

- Cart: `id`, `user`, `created_at`, `items`, `total`
- CartItem: `id`, `cart`, `product`, `quantity`, plus read-only `product_name`, `product_price`, `product_image`

### User (register / token user payload)

- `UserSerializer`: `id`, `username`, `email`

### Order (created via API, not listed by a dedicated endpoint yet)

- `Order`: `user` → **`UserProfile`**, `created_at`, `total_amount`
- `OrderItem`: `order`, `product`, `quantity`, `price`

On **`orders/create/`**, the backend ensures a **`UserProfile`** exists for the authenticated user and updates **`phone`** and **`address`** from the request body.

---

## How to add sample data (products & categories)

Product and category endpoints are **read-only**. Add data via **admin** or **`manage.py shell`** (same as before).

### Django shell (from `backend/`)

```bash
python manage.py shell
```

```python
from store.models import Category, Product

cat_electronics, _ = Category.objects.get_or_create(
    slug="electronics",
    defaults={"name": "Electronics"},
)
cat_clothing, _ = Category.objects.get_or_create(
    slug="clothing",
    defaults={"name": "Clothing"},
)

Product.objects.get_or_create(
    name="Sample Smartphone",
    defaults={
        "category": cat_electronics,
        "description": "6-inch display, 128GB storage.",
        "price": "599.99",
    },
)
Product.objects.get_or_create(
    name="Wireless Earbuds",
    defaults={
        "category": cat_electronics,
        "description": "Noise cancelling, 24h battery with case.",
        "price": "129.50",
    },
)
Product.objects.get_or_create(
    name="Cotton T-Shirt",
    defaults={
        "category": cat_clothing,
        "description": "Regular fit, machine washable.",
        "price": "24.99",
    },
)
```

### Test user for JWT

```bash
python manage.py createsuperuser
```

Or register via **`POST /store/register/`** (see below).

---

## Endpoints (detail + samples)

Use **`Content-Type: application/json`** for JSON bodies.

Replace `ACCESS_TOKEN` with the `access` value from **`/store/token/`**.

---

### Register user

- **Method:** `POST`
- **URL:** `http://127.0.0.1:8000/store/register/`
- **Auth:** Not required

**Body:**

| Field | Type | Required |
|-------|------|----------|
| `username` | string | Yes |
| `email` | string | Yes |
| `password` | string | Yes |
| `password2` | string | Yes (must match `password`) |

**Sample:**

```json
{
  "username": "demo",
  "email": "demo@example.com",
  "password": "securepass123",
  "password2": "securepass123"
}
```

**Example:**

```bash
curl -s -X POST http://127.0.0.1:8000/store/register/ \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"demo\",\"email\":\"demo@example.com\",\"password\":\"securepass123\",\"password2\":\"securepass123\"}"
```

**Success (201):**

```json
{
  "message": "User created successfully",
  "user": {"id": 1, "username": "demo", "email": "demo@example.com"}
}
```

**Validation errors (400):** DRF field errors (e.g. password mismatch, duplicate username).

---

### 1. List products

- **GET** `http://127.0.0.1:8000/store/products/`
- **Auth:** Not required

```bash
curl -s http://127.0.0.1:8000/store/products/
```

**Sample item shape:**

```json
{
  "id": 1,
  "name": "Sample Smartphone",
  "description": "6-inch display, 128GB storage.",
  "price": "599.99",
  "image": "/media/products/phone.jpg",
  "created_at": "2026-04-10T12:00:00.000000Z",
  "category": {
    "id": 1,
    "name": "Electronics",
    "slug": "electronics"
  }
}
```

---

### 2. Product detail

- **GET** `http://127.0.0.1:8000/store/products/<id>/`
- **Auth:** Not required

```bash
curl -s http://127.0.0.1:8000/store/products/1/
```

**404:** `{"error": "Product not found"}`

---

### 3. List categories

- **GET** `http://127.0.0.1:8000/store/categories/`
- **Auth:** Not required

```bash
curl -s http://127.0.0.1:8000/store/categories/
```

---

### 4. Get cart

- **GET** `http://127.0.0.1:8000/store/cart/`
- **Auth:** `Authorization: Bearer <access>`

```bash
curl -s http://127.0.0.1:8000/store/cart/ \
  -H "Authorization: Bearer ACCESS_TOKEN"
```

**Sample:**

```json
{
  "id": 1,
  "user": 3,
  "created_at": "2026-04-10T12:00:00.000000Z",
  "items": [
    {
      "id": 1,
      "cart": 1,
      "product": 1,
      "quantity": 2,
      "product_name": "Sample Smartphone",
      "product_price": "599.99",
      "product_image": "/media/products/phone.jpg"
    }
  ],
  "total": 1199.98
}
```

**401** if token missing/invalid.

---

### 5. Add to cart

- **POST** `http://127.0.0.1:8000/store/cart/add/`
- **Auth:** Bearer

**Body:**

```json
{"product_id": 1}
```

```bash
curl -s -X POST http://127.0.0.1:8000/store/cart/add/ \
  -H "Authorization: Bearer ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"product_id\": 1}"
```

**Behavior:** Creates cart if needed; duplicate product lines increment **quantity by 1**.

**Success:**

```json
{
  "message": "Product added to cart",
  "cart": { }
}
```

(`cart` is the full serialized cart object.)

Invalid `product_id` can yield a **500** (uncaught `Product.DoesNotExist`).

---

### 6. Remove from cart

- **POST** `http://127.0.0.1:8000/store/cart/remove/`
- **Auth:** Bearer

**Body:** `{"item_id": <CartItem id from cart.items>}`

```bash
curl -s -X POST http://127.0.0.1:8000/store/cart/remove/ \
  -H "Authorization: Bearer ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"item_id\": 1}"
```

**Response:** `{"message": "Item removed from cart"}`

**Note:** `item_id` is not restricted to the current user’s cart in this view; tighten this in production.

---

### 7. Update cart line quantity

- **POST** `http://127.0.0.1:8000/store/cart/update/`
- **Auth:** Bearer

**Body:** `{"item_id": 1, "quantity": 3}`

- Missing fields → **400** `{"error": "Item ID and quantity are required"}`
- `quantity` less than 1 → item deleted, **400** `{"error": "Quantity must be at least 1"}`
- Unknown item → **404** `{"error": "Cart item not found"}`

---

### 8. Create order (checkout)

- **POST** `http://127.0.0.1:8000/store/orders/create/`
- **Auth:** Bearer

Builds an **`Order`** and **`OrderItem`** rows from the user’s cart, then **deletes cart items**. Updates/creates **`UserProfile`** with **`phone`** and **`address`**. If **`name`** is sent, it is stored on **`User.first_name`**. **`payment_method`** is accepted (e.g. `COD`, `ONLINE`) for API compatibility with the frontend but is **not stored** on the order yet.

**Body:**

| Field | Type | Required | Notes |
|-------|------|----------|--------|
| `phone` | string | Yes | Digits only, length ≥ 10 |
| `address` | string | Yes (frontend) | Saved on `UserProfile` |
| `name` | string | Optional | Saved to `User.first_name` |
| `payment_method` | string | Optional | Default idea: `COD`; not persisted |

**Sample:**

```json
{
  "name": "Ali Khan",
  "address": "House 12, Street 5, Lahore",
  "phone": "03001234567",
  "payment_method": "COD"
}
```

**Example:**

```bash
curl -s -X POST http://127.0.0.1:8000/store/orders/create/ \
  -H "Authorization: Bearer ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Ali Khan\",\"address\":\"House 12, Lahore\",\"phone\":\"03001234567\",\"payment_method\":\"COD\"}"
```

**Success:** **HTTP 201 Created**

```json
{"message": "Order placed successfully", "order_id": 1}
```

**Errors:**

- **400** `{"error": "Invalid phone number"}` — missing/non-numeric/too short
- **400** `{"error": "Cart is empty"}`
- **500** `{"error": "..."}` — unexpected exception

---

## Quick end-to-end test checklist

1. `python manage.py migrate`
2. Add categories/products (shell or admin).
3. **`POST /store/register/`** or use **`createsuperuser`**.
4. **`POST /store/token/`** → copy **`access`**.
5. **`GET /store/products/`** → pick **`id`**.
6. **`POST /store/cart/add/`** with Bearer + `{"product_id": <id>}`.
7. **`GET /store/cart/`** → confirm items.
8. **`POST /store/orders/create/`** with Bearer + name, address, phone, payment_method.
9. **`GET /store/cart/`** again → cart should be empty.

---

## Roman Urdu short guide

1. **Pehle** products/categories shell ya admin se add karein.
2. **`/store/register/`** se user banao ya **`/store/token/`** se login karo.
3. **`Authorization: Bearer <access>`** header har **cart** aur **order** request par lagao.
4. **`/store/cart/add/`** par `product_id` bhejo; phir **`/store/orders/create/`** par phone (10+ digits), address, name bhejo.

---

## File reference

- Routes: `backend/store/urls.py`
- Views: `backend/store/views.py`
- Serializers: `backend/store/serializers.py`
- Models: `backend/store/models.py`
- Project include: `backend/main/urls.py` → `path('store/', include('store.urls'))`
- JWT / DRF: `backend/main/settings.py` (`REST_FRAMEWORK`, `SIMPLE_JWT`)
- Frontend JWT + headers: `frontend/src/utils/auth.js` (`saveTokens`, `getAccessToken`, `authFetch`)
- Routes / guards: `frontend/src/App.jsx`, `frontend/src/components/PrivateRouter.jsx`
