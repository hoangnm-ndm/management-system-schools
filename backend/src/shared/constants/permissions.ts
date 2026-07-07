export const PERMISSIONS = {
  // Platform
  SCHOOL_READ: 'school:read',
  SCHOOL_WRITE: 'school:write',

  // Users
  USER_READ: 'user:read',
  USER_WRITE: 'user:write',

  // Catalog
  CATALOG_READ: 'catalog:read',
  CATALOG_WRITE: 'catalog:write',

  // Students
  STUDENT_READ: 'student:read',
  STUDENT_WRITE: 'student:write',

  // Teachers
  TEACHER_READ: 'teacher:read',
  TEACHER_WRITE: 'teacher:write',

  // Academic
  GRADE_READ: 'grade:read',
  GRADE_WRITE: 'grade:write',
  ATTENDANCE_READ: 'attendance:read',
  ATTENDANCE_WRITE: 'attendance:write',
  CONDUCT_WRITE: 'conduct:write',
  PROMOTION_WRITE: 'promotion:write',

  // Timetable
  TIMETABLE_READ: 'timetable:read',
  TIMETABLE_WRITE: 'timetable:write',

  // Reports
  REPORT_READ: 'report:read',
  REPORT_EXPORT: 'report:export',

  // Import
  IMPORT_WRITE: 'import:write',

  // Audit
  AUDIT_READ: 'audit:read',
} as const;

export type PermissionCode = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const ALL_PERMISSIONS: Array<{
  code: PermissionCode;
  name: string;
  module: string;
}> = [
  { code: PERMISSIONS.SCHOOL_READ, name: 'Xem trường', module: 'school' },
  { code: PERMISSIONS.SCHOOL_WRITE, name: 'Quản lý trường', module: 'school' },
  { code: PERMISSIONS.USER_READ, name: 'Xem người dùng', module: 'user' },
  { code: PERMISSIONS.USER_WRITE, name: 'Quản lý người dùng', module: 'user' },
  { code: PERMISSIONS.CATALOG_READ, name: 'Xem danh mục', module: 'catalog' },
  { code: PERMISSIONS.CATALOG_WRITE, name: 'Quản lý danh mục', module: 'catalog' },
  { code: PERMISSIONS.STUDENT_READ, name: 'Xem học sinh', module: 'student' },
  { code: PERMISSIONS.STUDENT_WRITE, name: 'Quản lý học sinh', module: 'student' },
  { code: PERMISSIONS.TEACHER_READ, name: 'Xem giáo viên', module: 'teacher' },
  { code: PERMISSIONS.TEACHER_WRITE, name: 'Quản lý giáo viên', module: 'teacher' },
  { code: PERMISSIONS.GRADE_READ, name: 'Xem điểm', module: 'academic' },
  { code: PERMISSIONS.GRADE_WRITE, name: 'Nhập điểm', module: 'academic' },
  { code: PERMISSIONS.ATTENDANCE_READ, name: 'Xem điểm danh', module: 'academic' },
  { code: PERMISSIONS.ATTENDANCE_WRITE, name: 'Nhập điểm danh', module: 'academic' },
  { code: PERMISSIONS.CONDUCT_WRITE, name: 'Nhập hạnh kiểm/học lực', module: 'academic' },
  { code: PERMISSIONS.PROMOTION_WRITE, name: 'Xét lên lớp', module: 'academic' },
  { code: PERMISSIONS.TIMETABLE_READ, name: 'Xem TKB', module: 'timetable' },
  { code: PERMISSIONS.TIMETABLE_WRITE, name: 'Quản lý TKB', module: 'timetable' },
  { code: PERMISSIONS.REPORT_READ, name: 'Xem báo cáo', module: 'report' },
  { code: PERMISSIONS.REPORT_EXPORT, name: 'Export báo cáo', module: 'report' },
  { code: PERMISSIONS.IMPORT_WRITE, name: 'Import dữ liệu', module: 'import' },
  { code: PERMISSIONS.AUDIT_READ, name: 'Xem audit log', module: 'audit' },
];

export const ROLE_PERMISSIONS: Record<string, PermissionCode[]> = {
  SUPER_ADMIN: [PERMISSIONS.SCHOOL_READ, PERMISSIONS.SCHOOL_WRITE, PERMISSIONS.USER_READ, PERMISSIONS.USER_WRITE],
  SCHOOL_ADMIN: ALL_PERMISSIONS.map((p) => p.code).filter(
    (c) => c !== PERMISSIONS.SCHOOL_READ && c !== PERMISSIONS.SCHOOL_WRITE,
  ),
  ACADEMIC_STAFF: [
    PERMISSIONS.CATALOG_READ,
    PERMISSIONS.STUDENT_READ,
    PERMISSIONS.STUDENT_WRITE,
    PERMISSIONS.TEACHER_READ,
    PERMISSIONS.TEACHER_WRITE,
    PERMISSIONS.GRADE_READ,
    PERMISSIONS.GRADE_WRITE,
    PERMISSIONS.ATTENDANCE_READ,
    PERMISSIONS.ATTENDANCE_WRITE,
    PERMISSIONS.CONDUCT_WRITE,
    PERMISSIONS.PROMOTION_WRITE,
    PERMISSIONS.TIMETABLE_READ,
    PERMISSIONS.TIMETABLE_WRITE,
    PERMISSIONS.REPORT_READ,
    PERMISSIONS.REPORT_EXPORT,
    PERMISSIONS.IMPORT_WRITE,
  ],
  TEACHER: [
    PERMISSIONS.STUDENT_READ,
    PERMISSIONS.GRADE_READ,
    PERMISSIONS.GRADE_WRITE,
    PERMISSIONS.ATTENDANCE_READ,
    PERMISSIONS.ATTENDANCE_WRITE,
    PERMISSIONS.TIMETABLE_READ,
    PERMISSIONS.REPORT_READ,
  ],
};
