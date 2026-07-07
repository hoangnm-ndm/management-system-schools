export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  error?: {
    code: string;
    message: string;
    details?: Array<{ field?: string; message: string }>;
  };
}

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  schoolId: string | null;
  school?: {
    id: string;
    name: string;
    code: string;
    schoolType?: string;
  } | null;
  roles: Array<{ code: string; name: string }>;
  permissions: string[];
  teacherId: string | null;
  isSuperAdmin: boolean;
}

export interface LoginResponse {
  accessToken: string;
  user: AuthUser;
}

export interface School {
  id: string;
  code: string;
  name: string;
  schoolType: string;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface SchoolYear {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
}

export interface CatalogSummary {
  schoolYears: number;
  gradeLevels: number;
  classes: number;
  subjects: number;
}
