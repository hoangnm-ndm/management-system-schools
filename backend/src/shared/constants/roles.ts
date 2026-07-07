export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  SCHOOL_ADMIN: 'SCHOOL_ADMIN',
  ACADEMIC_STAFF: 'ACADEMIC_STAFF',
  TEACHER: 'TEACHER',
} as const;

export type RoleCode = (typeof ROLES)[keyof typeof ROLES];

export const ROLE_LABELS: Record<RoleCode, string> = {
  SUPER_ADMIN: 'Quản trị hệ thống',
  SCHOOL_ADMIN: 'Quản trị trường',
  ACADEMIC_STAFF: 'Cán bộ học vụ',
  TEACHER: 'Giáo viên',
};
