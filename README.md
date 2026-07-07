# School Management System

Hệ thống quản trị trường học (Tiểu học, THCS, THPT) — Multi-tenant SaaS.

## Stack

- **Frontend:** React, TypeScript, Vite, TailwindCSS, TanStack Query, React Router
- **Backend:** Node.js, Express, TypeScript, Prisma, PostgreSQL, JWT
- **Deploy:** Docker, Nginx, GitHub Actions (Phase 5)

## Yêu cầu

- Node.js 20+
- Docker & Docker Compose (cho PostgreSQL)
- npm

## Khởi chạy nhanh

### 1. Database

```bash
cd docker
docker compose up -d
```

### 2. Backend

```bash
cd backend
cp .env.example .env   # nếu chưa có .env
npm install
npx prisma db push
npm run db:seed
npm run dev
```

API: http://localhost:3000  
Swagger: http://localhost:3000/api/docs

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

UI: http://localhost:5173

## Tài khoản demo (sau seed)

| Vai trò | Email | Mật khẩu |
|---------|-------|----------|
| Super Admin | superadmin@sms.local | Admin@123456 |
| School Admin | admin@demo.local | Admin@123456 |
| Giáo viên | teacher@demo.local | Admin@123456 |

## Cấu trúc dự án

```
├── backend/          # Express API + Prisma
├── frontend/         # React SPA
├── docker/           # Docker Compose
└── docs/             # Tài liệu phân tích & thiết kế
```

## Tài liệu

- [Phase 1 — Phân tích nghiệp vụ](docs/phase-1-business-analysis.md)
- [Phase 2 — Thiết kế kiến trúc](docs/phase-2-architecture-design.md)
- [Roadmap Checklists](docs/roadmap-checklists.md)

## Trạng thái triển khai

- ✅ Phase 1–2: Phân tích & thiết kế
- 🔄 Phase 3: Backend — Auth, School, Catalog (foundation)
- 🔄 Phase 4: Frontend — Login, Dashboard, Catalog (foundation)
- ⏳ Phase 5: Test & Deploy

Xem chi tiết công việc còn lại tại `docs/roadmap-checklists.md`.
