import type { RoleCode } from '../constants/roles.js';
import type { PermissionCode } from '../constants/permissions.js';

export interface JwtPayload {
  userId: string;
  email: string;
  schoolId: string | null;
  roles: RoleCode[];
  permissions: PermissionCode[];
  isSuperAdmin: boolean;
}

export interface AuthContext {
  userId: string;
  email: string;
  schoolId: string | null;
  roles: RoleCode[];
  permissions: PermissionCode[];
  isSuperAdmin: boolean;
  teacherId?: string;
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthContext;
    }
  }
}

export {};
