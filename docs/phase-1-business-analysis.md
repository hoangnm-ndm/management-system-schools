# Phase 1 — Phân tích nghiệp vụ & Chuẩn hóa yêu cầu

> **Trạng thái:** ✅ Đã xác nhận  
> **Ngày:** 2026-07-07  
> **Phiên bản:** 1.1

---

## 1. Phân tích

### 1.1. Bối cảnh & phạm vi

Hệ thống **School Management System (SMS)** phục vụ vận hành quản trị trường học Việt Nam ở 3 cấp: **Tiểu học, THCS, THPT**. Đây là phần mềm quản lý dữ liệu và hồ sơ, **không phải LMS**, **không phải phần mềm thi trực tuyến**.

MVP gồm 8 module:

| # | Module | Mục đích chính |
|---|--------|----------------|
| 1 | Auth & RBAC | Đăng nhập, phân quyền, audit |
| 2 | Danh mục | Năm học, học kỳ, khối, lớp, môn, danh mục phụ |
| 3 | Học sinh | Hồ sơ, tra cứu, biến động (chuyển lớp/trường, bỏ học, lưu ban) |
| 4 | Giáo viên | Hồ sơ, bằng cấp, quá trình công tác, phân công |
| 5 | Học tập | Điểm danh, điểm số, hạnh kiểm, học lực, tổng kết, xét lên lớp |
| 6 | Thời khóa biểu | Phòng, tiết, lịch dạy/học (quản lý thủ công) |
| 7 | Báo cáo | Bảng điểm, danh sách, thống kê, export PDF/Excel |
| 8 | Import | Excel học sinh, giáo viên, điểm + template |

### 1.2. Các quyết định nghiệp vụ đã chốt (tóm tắt)

| # | Quyết định | Ý nghĩa kỹ thuật |
|---|-----------|------------------|
| 1 | Multi-school (tenant) | Mọi bảng nghiệp vụ có `schoolId`; cách ly dữ liệu bắt buộc |
| 2 | Lớp theo năm học | `Class` gắn `schoolYearId`; không tách lớp theo môn |
| 3 | GV dạy Lớp × Môn | Bảng phân công `ClassSubjectAssignment` |
| 4 | Điểm theo Năm HK → Lớp → Môn → HS | Cấu trúc điểm phân cấp rõ |
| 5 | Hạnh kiểm theo HK & năm | Lưu theo học kỳ + tổng kết năm |
| 6 | Trạng thái HS có lịch sử | Event/history table, không ghi đè |
| 7 | Phụ huynh không có tài khoản | Chỉ entity con trong hồ sơ HS |
| 8 | TKB quản lý thủ công | CRUD lịch, không thuật toán xếp lịch |
| 9 | Import/Export Excel + PDF | Bắt buộc MVP |
| 10 | Soft delete + Audit log | Không hard delete dữ liệu quan trọng |

### 1.3. Phân tích theo từng module

#### Module 1 — Authentication & RBAC

**Chức năng cốt lõi:**
- User đăng nhập bằng JWT
- Role-Based Access Control (RBAC): User → Role → Permission
- Audit log mọi thao tác quan trọng

**Điểm cần làm rõ:**
- Ai là người dùng hệ thống trong MVP? (chỉ cán bộ quản lý, hay cả giáo viên?)
- Có **Super Admin** (quản lý toàn hệ thống, tạo trường) không?
- Một user có thể thuộc **nhiều trường** không?
- Giáo viên có tài khoản đăng nhập riêng để nhập điểm/điểm danh không?

#### Module 2 — Danh mục

**Thực thể:**
- `SchoolYear`, `Semester`, `GradeLevel` (Khối), `Class`, `Subject`
- Danh mục phụ: `Ethnicity`, `Religion`, `ConductLevel`, `AcademicPerformanceLevel`

**Quan hệ nghiệp vụ:**
```
School
  └── SchoolYear (2026-2027)
        └── Semester (HK1, HK2)
        └── GradeLevel (Khối 10)
              └── Class (10A1) — 45 học sinh
        └── Subject (Toán, Văn, ...)
```

**Điểm cần làm rõ:**
- Khối/lớp/môn có **khác nhau theo cấp học** (TH, THCS, THPT) không?
- Môn học là **danh mục toàn trường** hay **theo khối/cấp**?
- Hạnh kiểm/Học lực: dùng **danh mục cố định** (Tốt/Khá/TB/Yếu) hay **cấu hình được**?

#### Module 3 — Quản lý học sinh

**Chức năng:**
- CRUD hồ sơ (thông tin cá nhân, liên hệ PH)
- Tra cứu (search, filter, sort, pagination)
- Biến động: chuyển lớp, chuyển trường, bỏ học, lưu ban — **lưu lịch sử**

**Mô hình đề xuất:**
```
Student (hồ sơ gốc, tồn tại xuyên suốt)
  └── StudentEnrollment (theo năm học + lớp + trạng thái)
  └── StudentStatusHistory (event log biến động)
  └── ParentContact (thông tin PH, không có account)
```

**Điểm cần làm rõ:**
- Mã học sinh unique trong phạm vi **trường** hay **toàn hệ thống**?
- Học sinh chuyển trường **ra ngoài** hệ thống: chỉ đánh dấu trạng thái, hay cần export hồ sơ?
- Học sinh chuyển trường **giữa 2 tenant** trong hệ thống: có hỗ trợ không?
- Lưu ban: học sinh **ở lại khối** năm sau — enrollment mới hay cập nhật enrollment cũ?
- Thông tin hồ sơ bắt buộc tối thiểu là gì?

#### Module 4 — Quản lý giáo viên

**Chức năng:**
- Hồ sơ cá nhân
- Bằng cấp (1-N)
- Quá trình công tác (1-N, timeline)
- Phân công giảng dạy: **Lớp × Môn × Năm học/HK**

**Điểm cần làm rõ:**
- Giáo viên có **GVCN** (giáo viên chủ nhiệm) gắn với lớp không?
- Một GV có thể dạy **nhiều lớp cùng môn** không? (Có — theo mô tả)
- Một lớp + môn có **nhiều GV** không? (VD: GV chính + GV phụ)
- GV có thể thuộc **nhiều trường** trong hệ thống không?

#### Module 5 — Quản lý học tập

**Chức năng:**
- Điểm danh
- Điểm thường xuyên (TX), giữa kỳ (GK), cuối kỳ (CK)
- Tổng kết môn, tổng kết học kỳ, tổng kết năm
- Hạnh kiểm, học lực
- Xét lên lớp

**Điểm cần làm rõ (QUAN TRỌNG — khác biệt theo cấp học VN):**

| Cấp | Quy tắc điểm/học lực |
|-----|---------------------|
| THCS/THPT | Thang 10, TX+GK+CK, TB môn, TBHK, hạnh kiểm, học lực theo TT27 |
| Tiểu học | Nhận xét + điểm (TT22) — **cơ chế khác THCS/THPT** |

- MVP có áp dụng **đúng quy tắc Bộ GD&ĐT** (TT22, TT27) hay **quy tắc đơn giản hóa**?
- Tổng kết/xét lên lớp: **tự động tính** theo công thức hay **nhập tay + duyệt**?
- Điểm danh: theo **ngày** hay theo **tiết học**?
- Có loại vắng (có phép/không phép/ốm) không?

#### Module 6 — Thời khóa biểu

**Chức năng:**
- Quản lý phòng học, tiết học (1-5 sáng, 6-10 chiều?)
- Gán: Thứ × Tiết × Lớp × Môn × GV × Phòng
- Xem TKB theo lớp / theo GV

**Điểm cần làm rõ:**
- Số tiết/ngày có **cố định** (10 tiết) hay **cấu hình theo trường**?
- TKB thay đổi giữa HK1/HK2 không?
- Có kiểm tra **xung đột** (GV dạy 2 lớp cùng tiết, phòng trùng) không?

#### Module 7 — Báo cáo

**Chức năng:**
- Bảng điểm (theo lớp, HK, môn)
- Danh sách HS/GV
- Thống kê (số lượng, tỷ lệ học lực/hạnh kiểm, ...)
- Export PDF, Excel

**Điểm cần làm rõ:**
- Bảng điểm PDF theo **mẫu Bộ** (TT27) hay mẫu đơn giản nội bộ?
- Thống kê MVP cần những chỉ số cụ thể nào?

#### Module 8 — Import/Export

**Chức năng:**
- Import Excel: HS, GV, điểm
- Download template chuẩn
- Validate + báo lỗi chi tiết từng dòng

**Điểm cần làm rõ:**
- Import HS: tạo mới + cập nhật (upsert) hay chỉ tạo mới?
- Import điểm: ghi đè hay merge?
- Giới hạn số dòng/file?

---

## 2. Thiết kế (khung tổng quan — chưa chi tiết DB/API)

### 2.1. Kiến trúc tổng thể (định hướng)

```
┌─────────────────────────────────────────────────┐
│                  Frontend (React)                │
│         Admin Dashboard — REST Client            │
└─────────────────────┬───────────────────────────┘
                      │ HTTPS / REST
┌─────────────────────▼───────────────────────────┐
│           Backend — Modular Monolith             │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐           │
│  │  Auth   │ │ Catalog │ │ Student │  ...      │
│  │ Module  │ │ Module  │ │ Module  │           │
│  └─────────┘ └─────────┘ └─────────┘           │
│         Prisma ORM + Tenant Middleware           │
└─────────────────────┬───────────────────────────┘
                      │
        ┌─────────────┼─────────────┐
        ▼             ▼             ▼
   PostgreSQL    Cloudflare R2    (Nginx)
```

### 2.2. Ranh giới module (Modular Monolith)

| Module | Trách nhiệm | Phụ thuộc |
|--------|------------|-----------|
| `auth` | Login, JWT, RBAC, Audit | — |
| `school` | Tenant (trường), cấu hình trường | auth |
| `catalog` | Năm HK, khối, lớp, môn, DM phụ | school |
| `student` | Hồ sơ HS, PH, biến động | catalog |
| `teacher` | Hồ sơ GV, bằng cấp, QTCT, phân công | catalog |
| `academic` | Điểm danh, điểm, HK, HL, xét lên lớp | student, teacher, catalog |
| `timetable` | Phòng, tiết, TKB | teacher, catalog |
| `report` | Báo cáo, export | academic, student, teacher |
| `import` | Import Excel | student, teacher, academic |

### 2.3. Mô hình tenant (Multi-school)

```
Platform Level (không có schoolId)
  ├── School (tenant)
  ├── Permission (global definitions)
  └── Role templates (optional)

School Level (bắt buộc schoolId)
  ├── User (gắn 1+ school)
  ├── SchoolYear, Class, Student, ...
  └── Role assignment (per school)
```

---

## 3. Đề xuất

### 3.1. Mô hình người dùng & phân quyền (3 phương án)

#### Phương án A — Chỉ cán bộ quản lý có tài khoản (Đề xuất cho MVP)

| Vai trò | Quyền |
|---------|-------|
| Super Admin | Quản lý trường (tenant), user hệ thống |
| School Admin | Toàn quyền trong trường |
| Academic Staff | Quản lý HS, điểm, TKB, báo cáo |
| Teacher *(optional)* | Chỉ xem/nhập điểm lớp mình dạy |

**Ưu:** Đơn giản, triển khai nhanh, ít phức tạp RBAC  
**Nhược:** GV phụ thuộc cán bộ nhập liệu nếu không có account

#### Phương án B — GV có tài khoản, nhập điểm/điểm danh

Giống A + role Teacher với scope **chỉ lớp-môn được phân công**.

**Ưu:** Phân tán nhập liệu, sát thực tế  
**Nhược:** RBAC phức tạp hơn (row-level: lớp × môn), tăng effort MVP ~30%

#### Phương án C — GV + HS + PH (không khuyến nghị MVP)

**Ưu:** Đầy đủ portal  
**Nhược:** Vượt phạm vi MVP, over-engineering

**→ Đề xuất: Phương án B** nếu muốn sát thực tế; **Phương án A** nếu ưu tiên tốc độ MVP tuyệt đối.

---

### 3.2. Quy tắc tính điểm & học lực (2 phương án)

#### Phương án A — Quy tắc đơn giản hóa (Đề xuất MVP)

- THCS/THPT: thang 10, TX/GK/CK, TB môn = `(TX×1 + GK×2 + CK×3) / 6` (cấu hình hệ số)
- Học lực/Hạnh kiểm: **nhập tay** hoặc gợi ý đơn giản
- Tiểu học: **chỉ nhận xét + điểm định tính** (Hoàn thành/Chưa hoàn thành), không auto tính phức tạp

**Ưu:** MVP nhanh, linh hoạt  
**Nhược:** Chưa khớp 100% TT22/TT27

#### Phương án B — Tuân thủ TT22 (TH) + TT27 (THCS/THPT)

- Implement đầy đủ công thức, ngưỡng học lực, điều kiện lên lớp
- Phân biệt logic theo `schoolLevel`

**Ưu:** Sát quy định Bộ, dùng được ngay cho báo cáo chính thức  
**Nhược:** Phức tạp, dễ sai, tăng effort MVP ~40-50%

**→ Đề xuất: Phương án A cho MVP**, thiết kế `GradingRule` config để nâng cấp lên B ở Phase 2.

---

### 3.3. Mô hình biến động học sinh (Đề xuất)

```
StudentStatusHistory
  - id, schoolId, studentId
  - schoolYearId
  - fromClassId (nullable)
  - toClassId (nullable)
  - statusType: ENROLL | TRANSFER_CLASS | TRANSFER_SCHOOL | DROP_OUT | RETAINED | GRADUATED
  - effectiveDate
  - reason, note
  - createdBy, createdAt
```

**Enrollment hiện tại** = record `StudentEnrollment` với `isCurrent = true`.

**Ưu:** Không ghi đè, audit trail đầy đủ, query lịch sử dễ  
**Nhược:** Nhiều bảng hơn so với update trực tiếp

---

### 3.4. Cấu trúc điểm (Đề xuất)

```
GradeRecord
  - schoolId, schoolYearId, semesterId
  - classId, subjectId, studentId
  - scoreType: REGULAR | MIDTERM | FINAL | SUBJECT_AVERAGE | SEMESTER_AVERAGE
  - scoreValue (Decimal)
  - attemptNumber (cho điểm TX — có thể nhiều cột)
  - enteredBy, enteredAt
```

Điểm TX có thể nhiều cột → dùng `attemptNumber` hoặc bảng con `RegularScore`.

---

## 4. Rủi ro

| # | Rủi ro | Mức | Giảm thiểu |
|---|--------|-----|-----------|
| R1 | Quy tắc điểm TH vs THCS/THPT khác nhau → logic phình to | Cao | Tách `schoolLevel` + grading config; MVP đơn giản hóa |
| R2 | RBAC row-level (GV chỉ thấy lớp mình) phức tạp | Trung bình | Xác định sớm Phương án A hay B |
| R3 | Import Excel lỗi format đa dạng | Trung bình | Template chuẩn + validate chi tiết + preview trước import |
| R4 | Tenant leak (truy cập chéo trường) | Cao | Middleware bắt buộc `schoolId`, integration test tenant isolation |
| R5 | Soft delete gây query phức tạp | Thấp | Prisma middleware/global filter `deletedAt IS NULL` |
| R6 | TKB xung đột không được phát hiện | Trung bình | Validation cơ bản khi save (trùng GV/tiết, trùng phòng) |
| R7 | Over-engineering Clean Architecture | Trung bình | Modular Monolith, layer đơn giản: Route → Service → Repository |
| R8 | Báo cáo PDF phức tạp (mẫu Bộ) | Trung bình | MVP: mẫu nội bộ đơn giản, nâng cấp sau |

---

## 5. Quyết định

### 5.1. Đã chốt (từ yêu cầu gốc)

- [x] Multi-tenant theo `schoolId`
- [x] Modular Monolith, không microservice
- [x] Stack: React + Express + Prisma + PostgreSQL
- [x] Soft delete + Audit log
- [x] REST API + OpenAPI
- [x] Import/Export Excel + PDF
- [x] Phụ huynh không có account
- [x] TKB quản lý thủ công
- [x] Lớp theo năm học, không tách theo môn
- [x] Không LMS, không thi online trong MVP

### 5.2. Đã xác nhận (2026-07-07)

| # | Câu hỏi | Quyết định |
|---|---------|-----------|
| Q1 | Phương án user | **B** — GV có account, nhập điểm/điểm danh |
| Q2 | Grading | **A** — Đơn giản hóa MVP, config-ready |
| Q3 | Super Admin | **Có** — quản lý nhiều trường |
| Q4 | GV multi-school | **Không** — GV thuộc 1 trường |
| Q5 | Chuyển trường giữa tenant | **Không hỗ trợ** — chỉ đánh dấu trạng thái |
| Q6 | Lưu ban | **Tạo enrollment mới** năm học sau |
| Q7 | Điểm danh | **Theo tiết** (không phải theo ngày) |
| Q8 | PDF báo cáo | **Mẫu nội bộ** |
| Q9 | Thống kê | **Theo đề xuất** (xem Phase 2 mục 6.3) |
| Q10 | D1–D10 | **Đồng ý** (D5 điều chỉnh: điểm danh theo tiết) |

| # | Quyết định | Trạng thái |
|---|-----------|-----------|
| D1 | Super Admin + School Admin + Academic Staff + Teacher | ✅ |
| D2 | User thuộc 1 trường (MVP) | ✅ |
| D3 | Mã HS unique trong trường | ✅ |
| D4 | Grading đơn giản MVP, config-ready | ✅ |
| D5 | Điểm danh theo **tiết** | ✅ (điều chỉnh) |
| D6 | TKB 10 tiết/ngày, cấu hình được | ✅ |
| D7 | Validation xung đột TKB khi lưu | ✅ |
| D8 | Import upsert HS/GV, merge điểm | ✅ |
| D9 | GVCN gắn 1 GV/lớp/năm học | ✅ |
| D10 | Tiếng Việt only (MVP) | ✅ |

---

## 6. Checklist hoàn thành Phase 1

### Đã hoàn thành
- [x] Phân tích 8 module MVP
- [x] Tóm tắt quyết định nghiệp vụ đã chốt
- [x] Xác định điểm chưa rõ / cần xác nhận
- [x] Đề xuất phương án với ưu/nhược
- [x] Liệt kê rủi ro
- [x] Đề xuất quyết định D1–D10

### Chờ xác nhận từ Product Owner
- [x] **Q1:** B — GV có account
- [x] **Q2:** A — Grading đơn giản
- [x] **Q3:** Có Super Admin
- [x] **Q4:** GV thuộc 1 trường
- [x] **Q5:** Không hỗ trợ chuyển trường giữa tenant
- [x] **Q6:** Lưu ban → enrollment mới
- [x] **Q7:** Điểm danh theo tiết
- [x] **Q8:** PDF mẫu nội bộ
- [x] **Q9:** Thống kê theo đề xuất
- [x] **Q10:** D1–D10 đồng ý

### Phase 2 — Đã triển khai
- [x] Thiết kế ERD chi tiết → `docs/phase-2-architecture-design.md`
- [x] Thiết kế module & API contract
- [x] UI Flow / Wireframe sơ bộ
- [x] Cấu trúc thư mục dự án

---

*Tài liệu này là đầu vào cho Phase 2 — Thiết kế kiến trúc & Database.*
