# A2ZSolutions Contract Management System

Frontend contract management dashboard — React 19, Vite, Arabic-first with i18n.  
Connected to Laravel backend API.

## Run (full stack)

### Backend
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Open: http://localhost:5173

## Demo Login

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@gmail.com | admin123 |
| Admin | admin@a2zsolutions.com | admin123 |

## API Integration

- Vite proxies `/api` → `http://localhost:8000`
- Sanctum Bearer token stored in `authStore` (persisted)
- Legacy routes: `/api/contracts`, `/api/auth/login`
- Admin routes: `/api/admin/*`
- Client portal: `/client/portal/:token` → `/api/client/portal/:token`

## Test Workflow

1. Login → Dashboard (stats from API)
2. Create Contract → DRAFT
3. Send Portal Link → copy link from contract details
4. Open `/client/portal/{token}` → confirm data → SUBMITTED
5. Admin: Pending Verification → Verify → VERIFIED
6. Client portal → Legal approval → APPROVED
7. Generate PDF → Archive

## Pages (17)

Admin dashboard, contracts CRUD, verification, approval, clients, addendums, templates, audit logs, settings, client portal.
