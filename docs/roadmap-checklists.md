# Roadmap Checklists — School Management System

> **Cập nhật:** 2026-07-07  
> **Trạng thái tổng thể:** Phase 3 & 4 đang triển khai

---

## Tổng quan các Phase

| Phase | Tên | Trạng thái | Ước lượng |
|-------|-----|-----------|-----------|
| 1 | Phân tích nghiệp vụ | ✅ Hoàn thành | — |
| 2 | Thiết kế kiến trúc | ✅ Hoàn thành | — |
| 3 | Backend | 🔄 Foundation xong — tiếp tục module | 3–4 tuần |
| 4 | Frontend | 🔄 Foundation xong — tiếp tục feature | 3–4 tuần |
| 5 | Kiểm thử & Deploy | ⏳ Chờ | 1–2 tuần |

---

# Phase 3 — Backend

## 3.0. Hạ tầng dự án

- [x] Khởi tạo `backend/` (package.json, tsconfig, ESLint, Prettier)
- [x] Cấu hình biến môi trường (`.env.example`)
- [x] Prisma schema đầy đủ (~30 bảng)
- [ ] Migration đầu tiên + chạy trên PostgreSQL
- [x] Seed: roles, permissions, Super Admin, demo school
- [x] Express app skeleton (`app.ts`, `server.ts`)
- [x] Shared: error handler, response helper, pagination helper
- [x] Middleware: auth, tenant, authorize, audit
- [x] Swagger/OpenAPI cơ bản
- [ ] Unit test setup (Vitest)

## 3.1. Module Auth & RBAC

- [x] POST `/auth/login` — email/password → JWT
- [x] POST `/auth/refresh` — refresh token (HttpOnly cookie)
- [x] POST `/auth/logout`
- [x] GET `/auth/me` — user + roles + permissions
- [x] JWT payload: `{ userId, schoolId, roles, isSuperAdmin }`
- [x] RBAC middleware `authorize(permission)`
- [x] Teacher scope helper `buildTeacherScope()`
- [ ] CRUD `/users` (School Admin quản lý user trong trường)
- [ ] POST `/users/:id/assign-role`
- [ ] GET `/audit-logs` (filter, pagination)

## 3.2. Module School (Platform)

- [x] CRUD `/platform/schools` (Super Admin)
- [x] Tạo trường → auto seed danh mục mặc định (HK, HL, dân tộc...)
- [ ] PATCH `/platform/schools/:id/activate|deactivate`
- [ ] Upload logo → R2

## 3.3. Module Catalog (Danh mục)

- [ ] **SchoolYear** — CRUD, set current
- [ ] **Semester** — CRUD, set current
- [ ] **GradeLevel** — CRUD (khối 1–12)
- [ ] **Class** — CRUD, gán GVCN
- [ ] **Subject** — CRUD, gán khối (`subject_grade_levels`)
- [ ] **Ethnicity, Religion** — CRUD
- [ ] **ConductLevel, AcademicPerformanceLevel** — CRUD
- [ ] **Classroom** — CRUD phòng học
- [ ] **PeriodConfig** — CRUD cấu hình tiết (1–10)
- [ ] **GradingConfig** — CRUD hệ số điểm

## 3.4. Module Student (Học sinh)

- [ ] CRUD `/students` — hồ sơ cơ bản
- [ ] CRUD `/students/:id/parents` — phụ huynh
- [ ] POST `/students/:id/enrollments` — ghi danh lớp
- [ ] POST `/students/:id/transfers/class` — chuyển lớp + history
- [ ] POST `/students/:id/transfers/school-out` — chuyển trường ra
- [ ] POST `/students/:id/drop-out` — bỏ học
- [ ] POST `/students/:id/retain` — lưu ban
- [ ] GET `/students/:id/status-history` — lịch sử biến động
- [ ] Search/filter: tên, mã HS, lớp, khối, trạng thái
- [ ] Upload avatar → R2
- [ ] Teacher scope: GVCN chỉ xem HS lớp mình

## 3.5. Module Teacher (Giáo viên)

- [ ] CRUD `/teachers`
- [ ] CRUD `/teachers/:id/qualifications` — bằng cấp
- [ ] CRUD `/teachers/:id/work-histories` — quá trình công tác
- [ ] CRUD `/teachers/:id/assignments` — phân công Lớp×Môn
- [ ] POST `/teachers/:id/link-user` — liên kết tài khoản
- [ ] Validation: 1 GV/lớp-môn (unique)

## 3.6. Module Academic (Học tập)

- [ ] GET/PUT `/academic/grades` — nhập điểm matrix (bulk)
- [ ] POST `/academic/grades/calculate` — tính TB môn
- [ ] GET/PUT `/academic/attendance` — điểm danh theo tiết (bulk)
- [ ] GET/PUT `/academic/conducts` — hạnh kiểm
- [ ] GET/PUT `/academic/academic-performances` — học lực
- [ ] GET/POST `/academic/promotions` — xét lên lớp
- [ ] Teacher scope: chỉ lớp-môn được phân công
- [ ] Grading formula từ `grading_configs`

## 3.7. Module Timetable (TKB)

- [ ] CRUD `/timetable/entries` — bulk create/update
- [ ] GET `/timetable/class/:classId` — TKB theo lớp
- [ ] GET `/timetable/teacher/:teacherId` — TKB theo GV
- [ ] Validation xung đột: GV trùng tiết, phòng trùng tiết
- [ ] Gắn `semesterId` (HK1/HK2 khác nhau)

## 3.8. Module Report (Báo cáo)

- [ ] GET `/reports/grade-sheet` — bảng điểm (Excel/PDF)
- [ ] GET `/reports/student-list` — danh sách HS
- [ ] GET `/reports/teacher-list` — danh sách GV
- [ ] GET `/reports/statistics/overview` — tổng quan
- [ ] GET `/reports/statistics/academic` — học lực
- [ ] GET `/reports/statistics/conduct` — hạnh kiểm
- [ ] GET `/reports/statistics/movements` — biến động
- [ ] PDF: HTML template → Puppeteer
- [ ] Excel: exceljs

## 3.9. Module Import

- [ ] GET `/import/templates/:type` — download template Excel
- [ ] POST `/import/students` — upsert HS
- [ ] POST `/import/teachers` — upsert GV
- [ ] POST `/import/grades` — merge điểm
- [ ] GET `/import/jobs/:id` — trạng thái job
- [ ] Validate từng dòng + preview trước import
- [ ] Async processing qua `import_jobs`

## 3.10. Storage (R2)

- [ ] R2 client wrapper
- [ ] Upload/download helper
- [ ] Signed URL cho file private

## 3.11. Hoàn thiện Backend

- [ ] Integration tests (tenant isolation, RBAC)
- [ ] API documentation đầy đủ (Swagger)
- [ ] Rate limiting cơ bản
- [ ] Request logging (morgan/pino)
- [ ] Health check `/health`

---

# Phase 4 — Frontend

## 4.0. Hạ tầng dự án

- [x] Khởi tạo `frontend/` (Vite + React + TypeScript)
- [x] TailwindCSS + shadcn/ui setup
- [x] React Router v6
- [x] TanStack Query provider
- [x] Axios client + interceptors (JWT refresh)
- [x] Zod + React Hook Form setup
- [ ] ESLint + Prettier
- [ ] Path aliases (`@/`)

## 4.1. Layout & Navigation

- [x] Auth layout (login page)
- [x] Dashboard layout (sidebar + header)
- [x] Sidebar navigation theo role
- [x] Breadcrumb component
- [ ] Responsive mobile sidebar
- [ ] Role-based menu visibility

## 4.2. Auth

- [x] Login page (email + password)
- [x] Auth context / store (user, permissions)
- [x] Protected routes
- [x] Auto refresh token
- [x] Logout
- [ ] Redirect theo role (Super Admin → platform, others → school)

## 4.3. Shared Components

- [x] DataTable (pagination, sort, filter)
- [ ] SearchInput
- [ ] FilterPanel
- [ ] ConfirmDialog
- [ ] Toast notifications (sonner)
- [ ] Loading skeleton
- [ ] Empty state
- [ ] Error boundary
- [ ] FormField wrappers (shadcn + RHF)
- [ ] DatePicker
- [ ] Select combobox (searchable)
- [ ] FileUpload zone

## 4.4. Super Admin Portal

- [ ] Danh sách trường (table + CRUD)
- [ ] Form tạo/sửa trường
- [ ] Chi tiết trường

## 4.5. Module Danh mục

- [ ] Năm học & Học kỳ — list + form + set current
- [ ] Khối — list + form
- [ ] Lớp — list + form + chọn GVCN
- [ ] Môn học — list + form + chọn khối
- [ ] Danh mục phụ (dân tộc, tôn giáo, HK, HL)
- [ ] Phòng học
- [ ] Cấu hình tiết học
- [ ] Cấu hình grading

## 4.6. Module Học sinh

- [ ] Danh sách HS (table + search + filter khối/lớp/trạng thái)
- [ ] Form tạo/sửa HS
- [ ] Hồ sơ chi tiết — tabs: Thông tin, PH, Lịch sử, Biến động
- [ ] CRUD phụ huynh (inline)
- [ ] Actions: chuyển lớp, chuyển trường, bỏ học, lưu ban
- [ ] Timeline lịch sử biến động

## 4.7. Module Giáo viên

- [ ] Danh sách GV
- [ ] Form tạo/sửa GV
- [ ] Hồ sơ chi tiết — tabs: Thông tin, Bằng cấp, QT công tác, Phân công
- [ ] Phân công Lớp×Môn (matrix hoặc form)
- [ ] Liên kết tài khoản user

## 4.8. Module Học tập

- [ ] **Nhập điểm** — chọn HK/HK/lớp/môn → matrix table inline edit
- [ ] **Điểm danh** — chọn ngày/lớp/tiết → toggle trạng thái
- [ ] **Hạnh kiểm & Học lực** — chọn lớp/HK → dropdown per HS
- [ ] **Xét lên lớp** — danh sách HS + quyết định
- [ ] Teacher view: chỉ lớp-môn được phân công

## 4.9. Module Thời khóa biểu

- [ ] Grid TKB: Thứ × Tiết (editable cells)
- [ ] Form edit cell: môn, GV, phòng
- [ ] Xem TKB theo lớp
- [ ] Xem TKB theo GV
- [ ] Highlight xung đột (nếu API trả về)

## 4.10. Module Báo cáo

- [ ] Filter panel (năm HK, HK, lớp, môn...)
- [ ] Preview bảng điểm
- [ ] Export PDF / Excel buttons
- [ ] Dashboard thống kê (cards + charts đơn giản)
- [ ] Biểu đồ: tỷ lệ HL, HK, biến động

## 4.11. Module Import

- [ ] Chọn loại import (HS/GV/Điểm)
- [ ] Download template
- [ ] Upload zone (drag & drop)
- [ ] Preview table + error list
- [ ] Confirm import → progress → kết quả

## 4.12. Module Quản trị (School Admin)

- [ ] Quản lý user + gán role
- [ ] Cấu hình trường
- [ ] Xem audit log

## 4.13. Dashboard

- [x] Dashboard skeleton (cards placeholder)
- [ ] Cards: tổng HS, GV, lớp
- [ ] Charts: HL, HK, biến động, điểm danh
- [ ] Quick actions

## 4.14. Hoàn thiện Frontend

- [ ] Responsive toàn bộ
- [ ] Loading/error states mọi page
- [ ] i18n-ready (hardcode VI trước)
- [ ] Accessibility cơ bản (aria labels)
- [ ] Performance: lazy routes, code splitting

---

# Phase 5 — Kiểm thử & Deploy

## 5.1. Kiểm thử

- [ ] **Integration tests backend**
  - [ ] Auth flow (login, refresh, logout)
  - [ ] Tenant isolation (school A không thấy school B)
  - [ ] RBAC (Teacher không truy cập lớp khác)
  - [ ] CRUD học sinh + biến động
  - [ ] Nhập điểm + tính TB
  - [ ] Import Excel
- [ ] **E2E tests** (Playwright — optional MVP)
  - [ ] Login → Dashboard
  - [ ] Tạo HS → Ghi danh → Nhập điểm
- [ ] **Manual test checklist**
  - [ ] Flow khởi tạo trường mới (Super Admin → School Admin)
  - [ ] Flow nhập điểm (Teacher)
  - [ ] Flow điểm danh theo tiết
  - [ ] Flow biến động HS
  - [ ] Flow import/export
  - [ ] Flow TKB + xung đột
- [ ] **Performance**
  - [ ] List 1000+ HS (< 500ms)
  - [ ] Bulk save 45 điểm (< 1s)
  - [ ] Import 500 dòng Excel (< 30s)

## 5.2. Docker & Infrastructure

- [ ] `Dockerfile.backend` (multi-stage)
- [ ] `Dockerfile.frontend` (multi-stage + nginx)
- [ ] `docker-compose.yml` (dev: postgres + backend + frontend)
- [ ] `docker-compose.prod.yml`
- [ ] Nginx reverse proxy config
- [ ] SSL/TLS (Let's Encrypt — production)
- [ ] Environment variables documentation

## 5.3. CI/CD

- [ ] GitHub Actions: lint + typecheck
- [ ] GitHub Actions: backend tests
- [ ] GitHub Actions: build Docker images
- [ ] Deploy script (staging/production)
- [ ] Database migration trong CI/CD pipeline

## 5.4. Monitoring & Ops (tối thiểu)

- [ ] Health check endpoints
- [ ] Structured logging
- [ ] Backup PostgreSQL (script/cron)
- [ ] Error alerting (optional)

## 5.5. Documentation

- [ ] README.md — hướng dẫn setup local
- [ ] API documentation (Swagger UI)
- [ ] User guide cơ bản (optional)
- [ ] Deployment guide

## 5.6. Go-live Checklist

- [ ] Seed production: Super Admin, permissions, roles
- [ ] Security review: JWT secret, CORS, rate limit
- [ ] `.env` production configured
- [ ] R2 bucket configured
- [ ] Database migrated
- [ ] Smoke test trên staging
- [ ] Backup strategy verified

---

## Thứ tự triển khai đề xuất (gợi ý điều chỉnh)

```
Tuần 1–2:  Phase 3.0–3.2 (hạ tầng + auth + school + catalog)
Tuần 3–4:  Phase 3.3–3.5 (student + teacher)
Tuần 5–6:  Phase 3.6–3.9 (academic + timetable + report + import)
Tuần 3–4:  Phase 4.0–4.3 (frontend hạ tầng + shared) — song song tuần 3
Tuần 5–7:  Phase 4.4–4.12 (feature pages) — song song backend
Tuần 8:    Phase 5 (test + docker + deploy)
```

> **Lưu ý:** Phase 4 có thể bắt đầu song song Phase 3 từ tuần 3 khi API auth + catalog sẵn sàng.
