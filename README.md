# Ecommerce Django

A full-stack ecommerce starter project with a Django REST backend and a React + Vite frontend.

The backend exposes product and category APIs, while the frontend consumes these APIs and renders a product grid with optional product images served from Django media storage.

## Tech Stack

- Backend: Django, Django REST Framework, PostgreSQL, Pillow
- Frontend: React, Vite, Tailwind CSS
- API format: JSON
- Image handling: Django `ImageField` with media serving in development

## Project Structure

```text
ecommerce-django/
  backend/
    main/               # Django project settings and root urls
    store/              # Ecommerce app (models, serializers, views, urls)
    manage.py
    requirements.txt
  frontend/
    src/
    package.json
```

## Prerequisites

Install the following before setup:

- Python 3.11+ (recommended)
- PostgreSQL 14+ (or compatible)
- Node.js 18+ and npm

## Backend Setup (Django)

1. Open a terminal in `backend/`.
2. Create and activate a virtual environment.
3. Install dependencies.
4. Configure environment variables.
5. Run migrations.
6. Start the development server.

### 1) Create and activate virtual environment

Windows (PowerShell):

```bash
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
```

macOS/Linux:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
```

### 2) Install Python dependencies

```bash
pip install -r requirements.txt
```

### 3) Configure environment variables

Create a `.env` file in `backend/`:

```env
DB_NAME=your_database_name
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_HOST=localhost
DB_PORT=5432
```

The project loads these values from `backend/main/settings.py` using `python-dotenv`.

### 4) Apply migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

### 5) (Optional) Create an admin user

```bash
python manage.py createsuperuser
```

### 6) Run backend server

```bash
python manage.py runserver
```

Backend runs on: `http://127.0.0.1:8000`

## Frontend Setup (React + Vite)

1. Open a second terminal in `frontend/`.
2. Install dependencies.
3. Start the Vite development server.

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on the Vite URL shown in terminal (typically `http://127.0.0.1:5173`).

## API Endpoints

Base backend URL: `http://127.0.0.1:8000`

- `GET /store/products/` - List all products
- `GET /store/categories/` - List all categories
- `GET /admin/` - Django admin panel

### Sample product response

```json
[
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
    "created_at": "2026-04-09T10:30:00Z"
  }
]
```

## Data Model Overview

Defined in `backend/store/models.py`:

- `Category`: product grouping (`name`, `slug`)
- `Product`: belongs to category, includes `name`, `description`, `price`, optional `image`, `created_at`
- `UserProfile`: extension for Django `User`
- `Order`: order header linked to `UserProfile`
- `OrderItem`: line item linked to `Order` and `Product`

## CORS and Media Notes

- CORS allows:
  - `http://localhost:3000`
  - `http://127.0.0.1:3000`
  - `http://localhost:5173`
  - `http://127.0.0.1:5173`
- Uploaded product images are served from `/media/` in development when `DEBUG=True`.
- Frontend currently uses backend base URL `http://127.0.0.1:8000` in `frontend/src/App.jsx`.

## Common Commands

Backend:

```bash
python manage.py runserver
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
```

Frontend:

```bash
npm run dev
npm run build
npm run preview
npm run lint
```

## Troubleshooting

- PostgreSQL connection errors:
  - Verify `.env` values in `backend/`
  - Ensure PostgreSQL service is running
  - Confirm database exists and credentials are valid
- CORS issues in browser:
  - Confirm frontend URL is listed in `CORS_ALLOWED_ORIGINS`
- Product images not loading:
  - Ensure backend is running with `DEBUG=True`
  - Verify image paths in API response start with `/media/`
  - Confirm frontend builds image URL with backend base URL

## Next Improvements

- Add authentication/authorization for user and order APIs
- Add CRUD endpoints for products/categories
- Add pagination, filtering, and search for product listing
- Move frontend API base URL to an environment variable
- Add automated tests (Django + React)

## License

Add your preferred license information here.
