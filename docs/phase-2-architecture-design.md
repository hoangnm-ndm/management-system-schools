# Phase 2 — Thiết kế Kiến trúc, Database, API & UI Flow

> **Trạng thái:** ✅ Đã xác nhận  
> **Phiên bản:** 1.1  
> **Đầu vào:** Phase 1 v1.1 (đã xác nhận)

---

## 1. Phân tích

### 1.1. Quyết định Phase 1 đã chốt

| # | Quyết định | Ảnh hưởng thiết kế |
|---|-----------|-------------------|
| Q1 = B | GV có tài khoản, nhập điểm/điểm danh | RBAC row-level scope theo phân công Lớp×Môn |
| Q2 = A | Grading đơn giản hóa MVP | `GradingConfig` config-ready, logic cơ bản |
| Q3 | Có Super Admin | Tách platform layer vs tenant layer |
| Q4 | GV thuộc 1 trường | `Teacher.schoolId` + `User.schoolId` bắt buộc (trừ Super Admin) |
| Q5 | Không hỗ trợ chuyển trường giữa tenant | Chỉ đánh dấu `TRANSFER_SCHOOL_OUT`, đóng enrollment |
| Q6 | Lưu ban → enrollment mới | `StudentEnrollment` mới năm học sau, không sửa cũ |
| Q7 | Điểm danh theo tiết | `AttendanceRecord` gắn `periodNumber` + `timetableEntryId` |
| Q8 | PDF mẫu nội bộ | Template HTML → PDF đơn giản |
| Q9 | Thống kê theo đề xuất | Xem mục 7.3 |
| Q10 | D1–D10 đã điều chỉnh | D5 đổi: điểm danh theo **tiết** (không phải ngày) |

### 1.2. Phạm vi thiết kế Phase 2

Phase 2 **không sinh code**, chỉ tạo:

- Kiến trúc hệ thống chi tiết
- ERD & danh sách bảng
- Ranh giới module
- API contract sơ bộ
- UI flow
- Cấu trúc thư mục dự án

---

## 2. Thiết kế Kiến trúc

### 2.1. Tổng quan

```
┌──────────────────────────────────────────────────────────────┐
│                     Nginx (Reverse Proxy)                     │
└───────────────┬──────────────────────────────┬───────────────┘
                │                              │
                ▼                              ▼
     ┌──────────────────┐           ┌──────────────────┐
     │  Frontend (SPA)  │           │  Backend (API)   │
     │  React + Vite    │  REST/JWT │  Express + TS    │
     │  Port: 5173 dev  │◄─────────►│  Port: 3000      │
     └──────────────────┘           └────────┬─────────┘
                                             │
                              ┌──────────────┼──────────────┐
                              ▼              ▼              ▼
                        PostgreSQL     Cloudflare R2    Swagger
```

### 2.2. Backend — Modular Monolith (3 layer đơn giản)

```
Request
  → Middleware (auth, tenant, audit, error)
  → Route (validation Zod)
  → Service (business logic)
  → Repository (Prisma queries)
  → Response (chuẩn hóa)
```

**Không dùng:** Clean Architecture 4 layer, Domain Events, CQRS.

### 2.3. Tenant Isolation Strategy

```
┌─────────────────────────────────────────────────┐
│ JWT Payload                                      │
│  { userId, role, schoolId?, isSuperAdmin }      │
└────────────────────┬────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────┐
│ tenantMiddleware                                 │
│  - Super Admin: không inject schoolId bắt buộc  │
│  - User thường: bắt buộc schoolId từ JWT        │
│  - Mọi query nghiệp vụ: WHERE schoolId = ctx    │
└─────────────────────────────────────────────────┘
```

**Quy tắc bắt buộc:**
- Mọi bảng nghiệp vụ có `schoolId` + index
- Service layer **không nhận schoolId từ client body** — lấy từ JWT context
- Super Admin chỉ truy cập module `school`, `platform-user` — **không** truy cập dữ liệu HS/GV của tenant

### 2.4. RBAC — Vai trò & phạm vi

| Role | Scope | Quyền chính |
|------|-------|-------------|
| `SUPER_ADMIN` | Platform | CRUD trường, quản lý Super Admin khác |
| `SCHOOL_ADMIN` | 1 trường | Toàn quyền trong trường |
| `ACADEMIC_STAFF` | 1 trường | HS, GV, điểm, TKB, báo cáo, import |
| `TEACHER` | 1 trường, **row-level** | Chỉ Lớp×Môn được phân công + lớp GVCN |

**Row-level scope cho TEACHER:**

```
Teacher được truy cập nếu:
  (classId, subjectId) ∈ ClassSubjectAssignment WHERE teacherId = me
  OR
  classId ∈ Class WHERE homeroomTeacherId = me
```

Áp dụng cho: nhập điểm, điểm danh, xem TKB lớp mình, xem danh sách HS lớp GVCN.

### 2.5. Cấu trúc thư mục dự án

```
Management System Schools/
├── docker/
│   ├── docker-compose.yml
│   ├── Dockerfile.backend
│   ├── Dockerfile.frontend
│   └── nginx.conf
├── docs/
│   ├── phase-1-business-analysis.md
│   └── phase-2-architecture-design.md
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── seed.ts
│   ├── src/
│   │   ├── app.ts
│   │   ├── server.ts
│   │   ├── config/
│   │   ├── shared/
│   │   │   ├── middleware/       # auth, tenant, audit, error
│   │   │   ├── utils/
│   │   │   ├── types/
│   │   │   └── constants/
│   │   └── modules/
│   │       ├── auth/
│   │       ├── school/
│   │       ├── catalog/
│   │       ├── student/
│   │       ├── teacher/
│   │       ├── academic/
│   │       ├── timetable/
│   │       ├── report/
│   │       └── import/
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── app/                  # routes, providers
│   │   ├── components/           # ui (shadcn), layout, common
│   │   ├── features/             # theo module nghiệp vụ
│   │   │   ├── auth/
│   │   │   ├── catalog/
│   │   │   ├── students/
│   │   │   ├── teachers/
│   │   │   ├── academic/
│   │   │   ├── timetable/
│   │   │   ├── reports/
│   │   │   └── import/
│   │   ├── hooks/
│   │   ├── lib/                  # axios, utils
│   │   └── types/
│   ├── package.json
│   └── vite.config.ts
├── .github/workflows/
│   └── ci.yml
└── README.md
```

**Mỗi module backend:**

```
modules/student/
  ├── student.routes.ts
  ├── student.controller.ts
  ├── student.service.ts
  ├── student.repository.ts
  ├── student.schema.ts      # Zod validation
  └── student.types.ts
```

---

## 3. Thiết kế Database (ERD)

### 3.1. Sơ đồ ERD tổng quan

```mermaid
erDiagram
    School ||--o{ User : has
    School ||--o{ SchoolYear : has
    School ||--o{ Student : has
    School ||--o{ Teacher : has
    School ||--o{ Subject : has
    School ||--o{ GradeLevel : has

    User ||--o{ UserRole : has
    Role ||--o{ UserRole : has
    Role ||--o{ RolePermission : has
    Permission ||--o{ RolePermission : has

    SchoolYear ||--o{ Semester : has
    SchoolYear ||--o{ Class : has
    GradeLevel ||--o{ Class : has
    Class ||--o{ StudentEnrollment : has
    Student ||--o{ StudentEnrollment : has
    Student ||--o{ ParentContact : has
    Student ||--o{ StudentStatusHistory : has

    Teacher ||--o| User : links
    Teacher ||--o{ TeacherQualification : has
    Teacher ||--o{ TeacherWorkHistory : has
    Teacher ||--o{ ClassSubjectAssignment : teaches
    Class ||--o{ ClassSubjectAssignment : has
    Subject ||--o{ ClassSubjectAssignment : has

    Student ||--o{ GradeRecord : has
    Student ||--o{ AttendanceRecord : has
    Student ||--o{ StudentConduct : has
    Student ||--o{ StudentAcademicPerformance : has

    Semester ||--o{ TimetableEntry : has
    Class ||--o{ TimetableEntry : has
    Classroom ||--o{ TimetableEntry : uses
```

### 3.2. Danh sách bảng chi tiết

#### Nhóm Platform (không có schoolId hoặc schoolId nullable)

##### `schools`
| Cột | Kiểu | Ghi chú |
|-----|------|---------|
| id | UUID PK | |
| code | VARCHAR UNIQUE | Mã trường |
| name | VARCHAR | |
| schoolType | ENUM | PRIMARY, SECONDARY, HIGH, COMBINED |
| address, phone, email | VARCHAR | |
| logoUrl | VARCHAR | R2 |
| isActive | BOOLEAN | |
| createdAt, updatedAt, deletedAt | TIMESTAMP | |

##### `permissions`
| Cột | Kiểu | Ghi chú |
|-----|------|---------|
| id | UUID PK | |
| code | VARCHAR UNIQUE | VD: `student:read`, `grade:write` |
| name, description | VARCHAR | |
| module | VARCHAR | Nhóm module |

##### `roles`
| Cột | Kiểu | Ghi chú |
|-----|------|---------|
| id | UUID PK | |
| code | VARCHAR UNIQUE | SUPER_ADMIN, SCHOOL_ADMIN, ... |
| name | VARCHAR | |
| isSystem | BOOLEAN | Role hệ thống, không xóa |

##### `role_permissions`
| roleId | FK → roles | |
| permissionId | FK → permissions | UNIQUE(roleId, permissionId) |

##### `users`
| Cột | Kiểu | Ghi chú |
|-----|------|---------|
| id | UUID PK | |
| schoolId | UUID FK nullable | NULL = Super Admin |
| email | VARCHAR UNIQUE | |
| passwordHash | VARCHAR | |
| fullName | VARCHAR | |
| isActive | BOOLEAN | |
| lastLoginAt | TIMESTAMP | |
| createdAt, updatedAt, deletedAt | TIMESTAMP | |

##### `user_roles`
| userId | FK | |
| roleId | FK | UNIQUE(userId, roleId) |

##### `audit_logs`
| Cột | Kiểu | Ghi chú |
|-----|------|---------|
| id | UUID PK | |
| schoolId | UUID nullable | |
| userId | UUID FK | |
| action | VARCHAR | CREATE, UPDATE, DELETE, LOGIN, ... |
| entityType | VARCHAR | student, grade, ... |
| entityId | UUID | |
| oldValue, newValue | JSONB | |
| ipAddress | VARCHAR | |
| createdAt | TIMESTAMP | |

---

#### Nhóm Danh mục (có schoolId)

##### `school_years`
| Cột | Kiểu | Ghi chú |
|-----|------|---------|
| id, schoolId | | |
| name | VARCHAR | "2026-2027" |
| startDate, endDate | DATE | |
| isCurrent | BOOLEAN | 1 năm current/trường |

##### `semesters`
| Cột | Kiểu | Ghi chú |
|-----|------|---------|
| id, schoolId, schoolYearId | | |
| name | VARCHAR | HK1, HK2 |
| orderIndex | INT | 1, 2 |
| startDate, endDate | DATE | |
| isCurrent | BOOLEAN | |

##### `grade_levels` (Khối)
| Cột | Kiểu | Ghi chú |
|-----|------|---------|
| id, schoolId | | |
| name | VARCHAR | "Khối 10" |
| gradeNumber | INT | 1–12 |
| schoolLevel | ENUM | PRIMARY, SECONDARY, HIGH |

##### `classes`
| Cột | Kiểu | Ghi chú |
|-----|------|---------|
| id, schoolId, schoolYearId, gradeLevelId | | |
| name | VARCHAR | "10A1" |
| homeroomTeacherId | UUID FK nullable | GVCN |
| maxCapacity | INT | default 45 |
| UNIQUE(schoolId, schoolYearId, name) | | |

##### `subjects`
| Cột | Kiểu | Ghi chú |
|-----|------|---------|
| id, schoolId | | |
| code, name | VARCHAR | |
| isActive | BOOLEAN | |

##### `subject_grade_levels` (Môn áp dụng cho khối nào)
| subjectId, gradeLevelId | UNIQUE |

##### `ethnicities`, `religions`
| id, schoolId, code, name | Danh mục cấu hình theo trường |

##### `conduct_levels` (Hạnh kiểm)
| id, schoolId, code, name, orderIndex | Tốt, Khá, TB, Yếu |

##### `academic_performance_levels` (Học lực)
| id, schoolId, code, name, orderIndex | Giỏi, Khá, TB, Yếu, Kem |

##### `classrooms` (Phòng học)
| id, schoolId, code, name, capacity |

##### `period_configs` (Cấu hình tiết học)
| id, schoolId | |
| periodNumber | INT | 1–10 |
| startTime, endTime | TIME | |
| session | ENUM | MORNING, AFTERNOON |

##### `grading_configs` (Cấu hình tính điểm — config-ready)
| id, schoolId, schoolLevel | | |
| regularWeight, midtermWeight, finalWeight | INT | default 1, 2, 3 |
| minPassScore | DECIMAL | default 5.0 |

---

#### Nhóm Học sinh

##### `students`
| Cột | Kiểu | Ghi chú |
|-----|------|---------|
| id, schoolId | | |
| studentCode | VARCHAR | UNIQUE(schoolId, studentCode) |
| fullName | VARCHAR | **bắt buộc** |
| dateOfBirth | DATE | **bắt buộc** |
| gender | ENUM | MALE, FEMALE |
| ethnicityId, religionId | FK nullable | |
| address, placeOfBirth | VARCHAR | |
| avatarUrl | VARCHAR | R2 |
| status | ENUM | ACTIVE, INACTIVE |
| createdAt, updatedAt, deletedAt | | |

##### `parent_contacts`
| Cột | Kiểu | Ghi chú |
|-----|------|---------|
| id, schoolId, studentId | | |
| fullName | VARCHAR | |
| relationship | ENUM | FATHER, MOTHER, GUARDIAN, OTHER |
| phone | VARCHAR | |
| email, occupation | VARCHAR nullable | |
| isPrimary | BOOLEAN | Liên hệ chính |

##### `student_enrollments`
| Cột | Kiểu | Ghi chú |
|-----|------|---------|
| id, schoolId, studentId | | |
| schoolYearId, classId, gradeLevelId | FK | |
| enrollmentDate | DATE | |
| status | ENUM | ACTIVE, COMPLETED, TRANSFERRED, DROPPED, RETAINED |
| isCurrent | BOOLEAN | Chỉ 1 current/student/schoolYear |
| UNIQUE(studentId, schoolYearId) | | 1 enrollment/năm |

##### `student_status_histories`
| Cột | Kiểu | Ghi chú |
|-----|------|---------|
| id, schoolId, studentId, schoolYearId | | |
| fromClassId, toClassId | FK nullable | |
| statusType | ENUM | ENROLL, TRANSFER_CLASS, TRANSFER_SCHOOL_OUT, DROP_OUT, RETAINED, GRADUATED, PROMOTED |
| effectiveDate | DATE | |
| reason, note | TEXT | |
| createdBy | UUID FK | |

**Luồng lưu ban (Q6):**
1. Cuối năm: ghi `RETAINED` vào history, đóng enrollment (`status=RETAINED`, `isCurrent=false`)
2. Năm mới: tạo `StudentEnrollment` mới ở khối/lớp phù hợp

**Luồng chuyển trường (Q5):**
1. Ghi `TRANSFER_SCHOOL_OUT` vào history
2. Đóng enrollment hiện tại
3. **Không** tạo record ở trường khác

---

#### Nhóm Giáo viên

##### `teachers`
| Cột | Kiểu | Ghi chú |
|-----|------|---------|
| id, schoolId | | |
| userId | UUID FK nullable UNIQUE | Liên kết account (Q1=B) |
| teacherCode | VARCHAR | UNIQUE(schoolId, teacherCode) |
| fullName, dateOfBirth, gender | | |
| phone, email, address | | |
| status | ENUM | ACTIVE, INACTIVE |

##### `teacher_qualifications` (Bằng cấp)
| id, schoolId, teacherId | |
| degreeName, major, institution, graduationYear | |

##### `teacher_work_histories` (Quá trình công tác)
| id, schoolId, teacherId | |
| organization, position, startDate, endDate, note | |

##### `class_subject_assignments` (Phân công giảng dạy)
| Cột | Kiểu | Ghi chú |
|-----|------|---------|
| id, schoolId, schoolYearId | | |
| classId, subjectId, teacherId | FK | |
| semesterId | FK nullable | NULL = cả năm |
| UNIQUE(schoolId, schoolYearId, classId, subjectId, semesterId) | | 1 GV chính/lớp-môn |

---

#### Nhóm Học tập

##### `grade_records`
| Cột | Kiểu | Ghi chú |
|-----|------|---------|
| id, schoolId | | |
| schoolYearId, semesterId | FK | |
| classId, subjectId, studentId | FK | |
| scoreType | ENUM | REGULAR, MIDTERM, FINAL, SUBJECT_AVERAGE |
| scoreIndex | INT nullable | Cho REGULAR: 1, 2, 3... |
| scoreValue | DECIMAL(4,1) | 0.0–10.0 hoặc null |
| comment | TEXT nullable | Nhận xét (Tiểu học) |
| enteredBy | UUID FK | |
| UNIQUE(schoolId, semesterId, classId, subjectId, studentId, scoreType, scoreIndex) | | |

**Công thức MVP (Q2=A):**
```
TB môn = (sum(REGULAR) + MIDTERM×2 + FINAL×3) / (count(REGULAR) + 2 + 3)
Hệ số lấy từ grading_configs
```

##### `attendance_records` (Q7 = theo tiết)
| Cột | Kiểu | Ghi chú |
|-----|------|---------|
| id, schoolId | | |
| attendanceDate | DATE | |
| timetableEntryId | UUID FK | Gắn tiết cụ thể |
| classId, studentId | FK | Denormalize cho query |
| status | ENUM | PRESENT, ABSENT_EXCUSED, ABSENT_UNEXCUSED, LATE |
| note | TEXT | |
| recordedBy | UUID FK | |
| UNIQUE(timetableEntryId, studentId, attendanceDate) | | |

##### `student_conducts` (Hạnh kiểm)
| id, schoolId, studentId | |
| schoolYearId, semesterId | FK nullable | NULL = cả năm |
| conductLevelId | FK | |
| note | TEXT | |
| assessedBy | UUID FK | |

##### `student_academic_performances` (Học lực)
| id, schoolId, studentId | |
| schoolYearId, semesterId | FK nullable | |
| academicPerformanceLevelId | FK | |
| note | TEXT | |
| assessedBy | UUID FK | |

##### `promotion_decisions` (Xét lên lớp)
| id, schoolId, studentId, schoolYearId | |
| decision | ENUM | PROMOTED, RETAINED, GRADUATED |
| note | TEXT | |
| decidedBy | UUID FK | |
| decidedAt | TIMESTAMP | |

---

#### Nhóm Thời khóa biểu

##### `timetable_entries`
| Cột | Kiểu | Ghi chú |
|-----|------|---------|
| id, schoolId, schoolYearId, semesterId | | |
| dayOfWeek | INT | 2=Thứ 2 ... 7=Thứ 7 |
| periodNumber | INT | 1–10 |
| classId, subjectId, teacherId, classroomId | FK | |
| UNIQUE(schoolId, semesterId, dayOfWeek, periodNumber, classId) | | 1 môn/tiết/lớp |

**Validation xung đột (D7):**
- Cùng `teacherId + dayOfWeek + periodNumber + semesterId` → reject
- Cùng `classroomId + dayOfWeek + periodNumber + semesterId` → reject

---

#### Nhóm Import

##### `import_jobs`
| id, schoolId, userId | |
| type | ENUM | STUDENT, TEACHER, GRADE |
| fileUrl | VARCHAR | R2 |
| status | ENUM | PENDING, PROCESSING, COMPLETED, FAILED |
| totalRows, successRows, errorRows | INT | |
| errorDetails | JSONB | Chi tiết lỗi từng dòng |
| createdAt, completedAt | TIMESTAMP | |

---

### 3.3. Index quan trọng

```sql
-- Tenant isolation (mọi bảng nghiệp vụ)
INDEX idx_{table}_school_id ON {table}(school_id);
INDEX idx_{table}_deleted_at ON {table}(deleted_at);

-- Query thường dùng
INDEX idx_students_code ON students(school_id, student_code);
INDEX idx_enrollments_current ON student_enrollments(school_id, is_current, class_id);
INDEX idx_grades_lookup ON grade_records(school_id, semester_id, class_id, subject_id);
INDEX idx_attendance_lookup ON attendance_records(school_id, attendance_date, class_id);
INDEX idx_timetable_class ON timetable_entries(school_id, semester_id, class_id);
INDEX idx_audit_logs_entity ON audit_logs(school_id, entity_type, entity_id);
```

---

## 4. Thiết kế API

### 4.1. Chuẩn Response

```json
// Success
{
  "success": true,
  "data": { ... },
  "meta": { "page": 1, "limit": 20, "total": 150, "totalPages": 8 }
}

// Error
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Dữ liệu không hợp lệ",
    "details": [{ "field": "email", "message": "Email đã tồn tại" }]
  }
}
```

### 4.2. Query params chuẩn (list endpoints)

| Param | Mô tả | Ví dụ |
|-------|-------|-------|
| page | Trang | `?page=1` |
| limit | Số bản ghi/trang (max 100) | `?limit=20` |
| search | Tìm kiếm text | `?search=Nguyễn` |
| sort | Sắp xếp | `?sort=fullName:asc` |
| filter | Lọc theo field | `?filter[classId]=uuid` |

### 4.3. API Endpoints theo module

#### Auth (`/api/v1/auth`)
| Method | Path | Mô tả | Role |
|--------|------|-------|------|
| POST | /login | Đăng nhập | Public |
| POST | /logout | Đăng xuất | Auth |
| GET | /me | Thông tin user hiện tại | Auth |
| POST | /refresh | Refresh JWT | Auth |

#### School — Platform (`/api/v1/platform/schools`)
| Method | Path | Mô tả | Role |
|--------|------|-------|------|
| GET | / | Danh sách trường | SUPER_ADMIN |
| POST | / | Tạo trường | SUPER_ADMIN |
| GET | /:id | Chi tiết | SUPER_ADMIN |
| PATCH | /:id | Cập nhật | SUPER_ADMIN |
| DELETE | /:id | Soft delete | SUPER_ADMIN |

#### Catalog (`/api/v1/catalog/...`)
| Resource | CRUD | Role |
|----------|------|------|
| /school-years | ✅ | SCHOOL_ADMIN, ACADEMIC_STAFF (read) |
| /semesters | ✅ | SCHOOL_ADMIN, ACADEMIC_STAFF (read) |
| /grade-levels | ✅ | SCHOOL_ADMIN, ACADEMIC_STAFF (read) |
| /classes | ✅ | SCHOOL_ADMIN, ACADEMIC_STAFF (read) |
| /subjects | ✅ | SCHOOL_ADMIN, ACADEMIC_STAFF (read) |
| /ethnicities, /religions | ✅ | SCHOOL_ADMIN |
| /conduct-levels, /academic-performance-levels | ✅ | SCHOOL_ADMIN |
| /classrooms | ✅ | SCHOOL_ADMIN, ACADEMIC_STAFF |
| /period-configs | ✅ | SCHOOL_ADMIN |
| /grading-configs | ✅ | SCHOOL_ADMIN |

#### Students (`/api/v1/students`)
| Method | Path | Mô tả | Role |
|--------|------|-------|------|
| GET | / | Danh sách + search/filter | STAFF, TEACHER (GVCN: lớp mình) |
| POST | / | Tạo HS | STAFF |
| GET | /:id | Chi tiết + PH + enrollments | STAFF, TEACHER (scope) |
| PATCH | /:id | Cập nhật | STAFF |
| DELETE | /:id | Soft delete | SCHOOL_ADMIN |
| POST | /:id/enrollments | Ghi danh vào lớp | STAFF |
| POST | /:id/transfers/class | Chuyển lớp | STAFF |
| POST | /:id/transfers/school-out | Chuyển trường (ra) | STAFF |
| POST | /:id/drop-out | Bỏ học | STAFF |
| POST | /:id/retain | Lưu ban | STAFF |
| GET | /:id/status-history | Lịch sử biến động | STAFF |
| CRUD | /:id/parents | Phụ huynh | STAFF |

#### Teachers (`/api/v1/teachers`)
| Method | Path | Mô tả | Role |
|--------|------|-------|------|
| GET/POST/PATCH/DELETE | / | CRUD GV | STAFF |
| CRUD | /:id/qualifications | Bằng cấp | STAFF |
| CRUD | /:id/work-histories | QT công tác | STAFF |
| CRUD | /:id/assignments | Phân công Lớp×Môn | STAFF |
| POST | /:id/link-user | Liên kết tài khoản | SCHOOL_ADMIN |

#### Academic (`/api/v1/academic/...`)
| Resource | Mô tả | Role |
|----------|-------|------|
| GET/PUT /grades | Nhập/xem điểm theo lớp-môn-HK | STAFF, TEACHER (scope) |
| POST /grades/calculate | Tính TB môn (batch) | STAFF, TEACHER (scope) |
| GET/PUT /attendance | Điểm danh theo tiết | STAFF, TEACHER (scope) |
| GET/PUT /conducts | Hạnh kiểm | STAFF, TEACHER (GVCN) |
| GET/PUT /academic-performances | Học lực | STAFF, TEACHER (GVCN) |
| GET/POST /promotions | Xét lên lớp | STAFF |

#### Timetable (`/api/v1/timetable`)
| Method | Path | Mô tả | Role |
|--------|------|-------|------|
| GET | /class/:classId | TKB theo lớp | STAFF, TEACHER |
| GET | /teacher/:teacherId | TKB theo GV | STAFF, TEACHER |
| POST | /entries | Tạo/sửa entry (bulk) | STAFF |
| DELETE | /entries/:id | Xóa entry | STAFF |

#### Reports (`/api/v1/reports`)
| Method | Path | Output | Role |
|--------|------|--------|------|
| GET | /grade-sheet | Bảng điểm PDF/Excel | STAFF, TEACHER (scope) |
| GET | /student-list | Danh sách HS | STAFF |
| GET | /teacher-list | Danh sách GV | STAFF |
| GET | /statistics/overview | Thống kê tổng quan | STAFF |
| GET | /statistics/academic | Thống kê học lực | STAFF |
| GET | /statistics/conduct | Thống kê hạnh kiểm | STAFF |
| GET | /statistics/movements | Thống kê biến động | STAFF |

#### Import (`/api/v1/import`)
| Method | Path | Mô tả | Role |
|--------|------|-------|------|
| GET | /templates/:type | Download template Excel | STAFF |
| POST | /students | Import HS (upsert) | STAFF |
| POST | /teachers | Import GV (upsert) | STAFF |
| POST | /grades | Import điểm (merge) | STAFF |
| GET | /jobs/:id | Trạng thái import | STAFF |

#### Users (`/api/v1/users`) — trong trường
| CRUD | Quản lý user + gán role | SCHOOL_ADMIN |

#### Audit (`/api/v1/audit-logs`)
| GET | Xem audit log | SCHOOL_ADMIN |

---

## 5. Thiết kế UI Flow

### 5.1. Cấu trúc navigation

```
Super Admin Portal
├── Trường học (CRUD)
└── Tài khoản Super Admin

School Admin / Staff / Teacher Portal
├── Dashboard (thống kê tổng quan)
├── Danh mục
│   ├── Năm học & Học kỳ
│   ├── Khối & Lớp
│   ├── Môn học
│   └── Danh mục phụ
├── Học sinh
│   ├── Danh sách
│   ├── Hồ sơ chi tiết
│   └── Biến động
├── Giáo viên
│   ├── Danh sách
│   ├── Hồ sơ chi tiết
│   └── Phân công giảng dạy
├── Học tập
│   ├── Nhập điểm
│   ├── Điểm danh
│   ├── Hạnh kiểm & Học lực
│   └── Xét lên lớp
├── Thời khóa biểu
│   ├── Quản lý TKB
│   └── Xem theo lớp/GV
├── Báo cáo
│   ├── Bảng điểm
│   ├── Danh sách
│   └── Thống kê
├── Import dữ liệu
└── Quản trị (School Admin)
    ├── Người dùng & Phân quyền
    ├── Cấu hình trường
    └── Audit Log
```

**Teacher role:** Chỉ thấy menu Học tập (scope), TKB (cá nhân), Học sinh (lớp GVCN nếu có).

### 5.2. Flow chính

#### Flow 1 — Khởi tạo trường mới (Super Admin → School Admin)

```
Super Admin tạo School
  → Tạo School Admin account
  → School Admin đăng nhập
  → Thiết lập: Năm học → HK → Khối → Lớp → Môn
  → Cấu hình: Tiết học, Hạnh kiểm, Học lực, Grading
  → Import HS/GV từ Excel
  → Phân công GV
  → Tạo TKB
  → Sẵn sàng vận hành
```

#### Flow 2 — Nhập điểm (Teacher)

```
GV đăng nhập
  → Học tập → Nhập điểm
  → Chọn: Năm HK → Học kỳ → Lớp (chỉ lớp được phân công) → Môn
  → Bảng điểm: danh sách HS × cột TX/GK/CK
  → Nhập → Lưu (auto tính TB môn)
```

#### Flow 3 — Điểm danh theo tiết (Teacher)

```
GV → Học tập → Điểm danh
  → Chọn: Ngày → Lớp → Tiết (từ TKB)
  → Danh sách HS + trạng thái (Có mặt/Vắng CP/Vắng KP/Trễ)
  → Lưu
```

#### Flow 4 — Biến động học sinh

```
Staff → Học sinh → Chi tiết HS
  → Tab "Biến động"
  → Action: Chuyển lớp / Chuyển trường / Bỏ học / Lưu ban
  → Form: ngày hiệu lực, lý do
  → Confirm → Ghi history + cập nhật enrollment
```

#### Flow 5 — Import Excel

```
Staff → Import
  → Chọn loại (HS/GV/Điểm)
  → Download template
  → Upload file → Preview + validate
  → Hiển thị lỗi từng dòng (nếu có)
  → Confirm import → Job async → Kết quả
```

### 5.3. Màn hình ưu tiên MVP (wireframe logic)

| # | Màn hình | Thành phần chính |
|---|----------|-----------------|
| 1 | Login | Email + Password |
| 2 | Dashboard | Cards thống kê + biểu đồ đơn giản |
| 3 | Danh sách HS | Table + search + filter khối/lớp/trạng thái |
| 4 | Hồ sơ HS | Tabs: Thông tin, PH, Lịch sử học tập, Biến động |
| 5 | Nhập điểm | Matrix table: HS × điểm, inline edit |
| 6 | Điểm danh | Table: HS × trạng thái, quick toggle |
| 7 | TKB | Grid: Thứ × Tiết, click edit cell |
| 8 | Báo cáo | Filter + Preview + Export button |
| 9 | Import | Upload zone + preview table + error list |

---

## 6. Đề xuất bổ sung

### 6.1. JWT Strategy

| Token | TTL | Lưu trữ |
|-------|-----|---------|
| Access Token | 15 phút | Memory (frontend) |
| Refresh Token | 7 ngày | HttpOnly Cookie |

**Lý do:** Cân bằng bảo mật vs UX, không cần Redis (theo constraint).

### 6.2. File Storage (R2)

```
Bucket structure:
  {schoolId}/avatars/students/{studentId}.jpg
  {schoolId}/avatars/teachers/{teacherId}.jpg
  {schoolId}/imports/{jobId}/source.xlsx
  {schoolId}/exports/{reportId}/output.pdf
```

### 6.3. Thống kê MVP (Q9)

| Chỉ số | Mô tả |
|--------|-------|
| Tổng HS/GV | Theo trạng thái active |
| HS theo khối/lớp | Phân bổ |
| Tỷ lệ học lực | Giỏi/Khá/TB/Yếu/Kem (%) theo HK |
| Tỷ lệ hạnh kiểm | Tốt/Khá/TB/Yếu (%) theo HK |
| Biến động | Chuyển lớp, chuyển trường, bỏ học, lưu ban (count) |
| Tỷ lệ điểm danh | % có mặt theo lớp/tháng |
| Điểm TB | TB chung theo môn/lớp/HK |

---

## 7. Rủi ro Phase 2

| # | Rủi ro | Mức | Giảm thiểu |
|---|--------|-----|-----------|
| R1 | RBAC row-level Teacher phức tạp | Trung bình | Helper `buildTeacherScope()` dùng chung, test kỹ |
| R2 | Điểm danh theo tiết phụ thuộc TKB | Trung bình | Bắt buộc tạo TKB trước khi điểm danh |
| R3 | Ma trận nhập điểm lớn (45 HS × n cột) | Trung bình | Bulk save API, debounce frontend |
| R4 | 30+ bảng — migration phức tạp | Trung bình | Chia migration theo module, seed data test |
| R5 | Import Excel edge cases | Trung bình | Preview bắt buộc, không auto-import |

---

## 8. Quyết định Phase 2 (đề xuất chốt)

| # | Quyết định | Ghi chú |
|---|-----------|---------|
| P2-D1 | JWT Access 15p + Refresh 7d (HttpOnly cookie) | Không dùng Redis |
| P2-D2 | 1 GV chính/lớp-môn (unique constraint) | MVP không hỗ trợ GV phụ |
| P2-D3 | TKB gắn semesterId (HK1/HK2 có thể khác) | Linh hoạt |
| P2-D4 | Môn học scoped theo khối qua `subject_grade_levels` | Tiểu học ≠ THPT |
| P2-D5 | Danh mục Dân tộc/Tôn giáo/HK/HL cấu hình per school | Seed default khi tạo trường |
| P2-D6 | Import async qua `import_jobs` | File lớn không block API |
| P2-D7 | PDF generate bằng Puppeteer/HTML template | Đơn giản, mẫu nội bộ |
| P2-D8 | Bulk API cho nhập điểm + điểm danh | Giảm round-trip |

---

## 9. Checklist hoàn thành Phase 2

### Đã hoàn thành
- [x] Kiến trúc hệ thống chi tiết
- [x] ERD + 30 bảng với fields chính
- [x] Index strategy
- [x] RBAC matrix + Teacher row-level scope
- [x] API contract (~60 endpoints)
- [x] UI navigation + 5 flow chính
- [x] Cấu trúc thư mục dự án
- [x] Quyết định bổ sung P2-D1 → P2-D8

### Chờ xác nhận
- [ ] **P2-Q1:** JWT strategy (Access 15p + Refresh cookie) — OK?
- [ ] **P2-Q2:** 1 GV/lớp-môn (không GV phụ trong MVP) — OK?
- [ ] **P2-Q3:** TKB khác nhau giữa HK1/HK2 — OK?
- [ ] **P2-Q4:** Môn học scoped theo khối — OK?
- [ ] **P2-Q5:** Import async (job queue đơn giản, không BullMQ) — OK?
- [ ] **P2-Q6:** Xác nhận ERD tổng thể — OK hoặc góp ý?
- [ ] **P2-Q7:** Xác nhận P2-D1 → P2-D8

### Sau khi xác nhận → Phase 3
- [ ] Khởi tạo monorepo (backend + frontend)
- [ ] Prisma schema + migration đầu tiên
- [ ] Seed data (roles, permissions, demo school)
- [ ] Express skeleton + middleware
- [ ] Module Auth (login, JWT, RBAC)

---

*Tài liệu này là đầu vào cho Phase 3 — Triển khai Backend.*
