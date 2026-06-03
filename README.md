# Inventory Management System

Full-stack inventory system: FastAPI + Next.js + PostgreSQL.

---

## Local Development

### Backend

```bash
cd backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# Mac/Linux:
source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env          # edit DATABASE_URL if needed

# Run migrations
alembic upgrade head

# Start server
uvicorn app.main:app --reload
# API available at http://localhost:8000
# Docs at http://localhost:8000/docs
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env.local    # set NEXT_PUBLIC_API_URL

npm run dev
# App available at http://localhost:3000
```

### Run Tests

```bash
cd backend
pip install -r requirements.txt
pytest
```

---

## Docker

```bash
docker compose up --build
```

| Service  | URL                        |
|----------|----------------------------|
| Frontend | http://localhost:3000       |
| Backend  | http://localhost:8000       |
| API Docs | http://localhost:8000/docs  |

---

## Deployment

### Backend → Render

1. Create a new **Web Service** on [Render](https://render.com)
2. Connect your GitHub repo, set root directory to `backend/`
3. Build command: `pip install -r requirements.txt`
4. Start command: `alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
5. Add environment variable: `DATABASE_URL` → your Render PostgreSQL connection string

### Frontend → Vercel

1. Import your repo on [Vercel](https://vercel.com)
2. Set root directory to `frontend/`
3. Add environment variable: `NEXT_PUBLIC_API_URL` → `https://your-backend.onrender.com/api`
4. Deploy

---

## API Endpoints

| Method | Path                     | Description          |
|--------|--------------------------|----------------------|
| GET    | /api/dashboard           | Dashboard stats      |
| GET    | /api/products            | List products        |
| POST   | /api/products            | Create product       |
| GET    | /api/products/{id}       | Get product          |
| PUT    | /api/products/{id}       | Update product       |
| DELETE | /api/products/{id}       | Delete product       |
| GET    | /api/customers           | List customers       |
| POST   | /api/customers           | Create customer      |
| GET    | /api/customers/{id}      | Get customer         |
| DELETE | /api/customers/{id}      | Delete customer      |
| GET    | /api/orders              | List orders          |
| POST   | /api/orders              | Create order         |
| GET    | /api/orders/{id}         | Get order details    |
| DELETE | /api/orders/{id}         | Delete order         |
