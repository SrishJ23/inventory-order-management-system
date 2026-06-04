# 📦 Inventory & Order Management System

A production-ready full-stack web application for managing products, customers, and orders with automatic inventory tracking.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18 + Vite, React Router v6 |
| **Backend** | Python 3.11, FastAPI, SQLAlchemy |
| **Database** | PostgreSQL 16 |
| **Containers** | Docker + Docker Compose |
| **Frontend Deploy** | Vercel |
| **Backend Deploy** | Render |

---

## 🗂️ Project Structure

```
Order Management System/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app + CORS
│   │   ├── database.py      # DB connection (SQLAlchemy)
│   │   ├── models.py        # ORM models
│   │   ├── schemas.py       # Pydantic schemas
│   │   └── routers/
│   │       ├── products.py  # Products CRUD API
│   │       ├── customers.py # Customers CRUD API (including update)
│   │       ├── orders.py    # Orders CRUD API
│   │       └── dashboard.py # Dashboard stats API
│   ├── Dockerfile
│   ├── .dockerignore
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── components/Layout/
│   │   │   ├── Header.jsx   # Topbar + mobile menu button
│   │   │   └── Sidebar.jsx  # Main nav menu (with mobile close behavior)
│   │   ├── pages/           # Dashboard, Products, Customers, Orders
│   │   ├── services/api.js  # Axios API client
│   │   ├── App.jsx          # Routing + mobile menu toggle state
│   │   ├── main.jsx         # App entry point
│   │   └── index.css        # Dark-mode design system & responsive layout
│   ├── Dockerfile           # Multi-stage: Node build → nginx serve
│   ├── nginx.conf
│   ├── vercel.json          # Vercel deployment config
│   └── package.json
│
├── docker-compose.yml       # Local orchestration
├── render.yaml              # Render blueprint
├── seed.py                  # Seed script with localized Indian customer records
├── .env.example
└── .gitignore
```

---

## 🚀 Quick Start (Local with Docker)

### Prerequisites
- Docker Desktop installed and running
- Git

### Steps

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd "Order Management System"

# 2. Copy and configure environment variables
cp .env.example .env
# Edit .env if you want custom passwords (defaults work fine for local)

# 3. Start all services
docker-compose up --build

# 4. Open in browser
# Frontend:  http://localhost:80
# Backend API: http://localhost:8000
# API Docs:  http://localhost:8000/docs
```

### Stop services
```bash
docker-compose down

# To also remove the database volume:
docker-compose down -v
```

---

## 💻 Local Development (Without Docker)

### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate    # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set environment variable (or create a .env file in backend/)
export DATABASE_URL="postgresql://postgres:postgres@localhost:5432/inventory_db"

# Run backend
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Set environment variable
# Create frontend/.env.local with:
# VITE_API_URL=http://localhost:8000

# Start dev server
npm run dev
# Opens at http://localhost:5173
```

---

## 🌐 Deployment

### Backend → Render (Free Tier)

**Option A: Using render.yaml (Recommended)**
1. Push your code to GitHub
2. Go to [render.com](https://render.com) → New → Blueprint
3. Connect your GitHub repo
4. Render detects `render.yaml` automatically
5. Click **Apply** → Your backend + PostgreSQL are provisioned
6. Copy the generated backend URL (e.g., `https://ims-backend.onrender.com`)

**Option B: Manual**
1. Go to Render → New → Web Service
2. Connect GitHub repo
3. Set **Root Directory**: `backend`
4. **Build Command**: `pip install -r requirements.txt`
5. **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
6. Add environment variables:
   - `DATABASE_URL` → from your Render PostgreSQL instance
   - `ALLOWED_ORIGINS` → your Vercel frontend URL
7. Create a PostgreSQL service on Render separately

---

### Frontend → Vercel (Free Tier)

1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repository
3. Set **Root Directory**: `frontend`
4. **Framework Preset**: Vite (auto-detected)
5. Add **Environment Variable**:
   - `VITE_API_URL` = `https://your-backend.onrender.com` (from Render)
6. Click **Deploy**

> ✅ `vercel.json` is already configured for SPA routing (no 404 on refresh).

---

### Update CORS after deployment

In your Render service, update the `ALLOWED_ORIGINS` env var to include your Vercel URL:
```
ALLOWED_ORIGINS=https://your-app.vercel.app
```

---

## 🐳 Docker Hub

To push the backend image to Docker Hub:

```bash
# Build the image
docker build -t yourdockerhubusername/ims-backend:latest ./backend

# Login and push
docker login
docker push yourdockerhubusername/ims-backend:latest
```

---

## 📡 API Reference

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/products/` | Create product |
| `GET` | `/products/` | List all products |
| `GET` | `/products/{id}` | Get product by ID |
| `PUT` | `/products/{id}` | Update product |
| `DELETE` | `/products/{id}` | Delete product |

### Customers
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/customers/` | Create customer |
| `GET` | `/customers/` | List all customers |
| `GET` | `/customers/{id}` | Get customer by ID |
| `PUT` | `/customers/{id}` | Update customer |
| `DELETE` | `/customers/{id}` | Delete customer |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/orders/` | Create order (checks stock) |
| `GET` | `/orders/` | List all orders |
| `GET` | `/orders/{id}` | Get order with items |
| `DELETE` | `/orders/{id}` | Cancel order (restores stock) |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/dashboard/` | Stats + low stock products |

> Interactive API docs: `http://localhost:8000/docs`

---

## ✅ Business Logic

- **Unique SKU** — enforced at DB + API level (409 Conflict on duplicate)
- **Unique email** — enforced at DB + API level (409 Conflict on duplicate)
- **Non-negative price/quantity** — Pydantic validators + DB constraints
- **Stock check** — order creation fails with 400 if stock is insufficient
- **Atomic stock reduction** — uses `SELECT ... FOR UPDATE` to prevent race conditions
- **Auto total calculation** — computed server-side from `quantity × unit_price`
- **Stock restoration** — cancelling an order restores all item quantities

---

## 🎨 Features

### Dashboard
- Total products, customers, orders, and revenue stats
- Low-stock alerts (< 10 units threshold)
- Quick action links

### Products
- Add, edit, delete products
- Search by name or SKU
- Stock status badges (Out of stock / Low / In stock)

### Customers
- Add, edit, delete customers
- Avatar with initials
- Search by name or email

### Orders
- Create multi-item orders with live total preview
- View order details with all line items
- Cancel order (automatically restores stock)
- Status badges

---

## 📝 License

MIT
