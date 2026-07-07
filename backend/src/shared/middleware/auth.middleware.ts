import type { NextFunction, Request, Response } from 'express';
import { UnauthorizedError, ForbiddenError } from '../utils/errors.js';
import { verifyAccessToken } from '../utils/jwt.js';
import { prisma } from '../database/prisma.js';
import type { AuthContext } from '../types/auth.types.js';
import type { RoleCode } from '../constants/roles.js';
import type { PermissionCode } from '../constants/permissions.js';

async function loadAuthContext(userId: string): Promise<AuthContext> {
  const user = await prisma.user.findFirst({
    where: { id: userId, deletedAt: null, isActive: true },
    include: {
      userRoles: { include: { role: true } },
      teacher: { select: { id: true } },
    },
  });

  if (!user) {
    throw new UnauthorizedError('Tài khoản không tồn tại hoặc đã bị vô hiệu hóa');
  }

  const roles = user.userRoles.map((ur) => ur.role.code as RoleCode);
  const isSuperAdmin = roles.includes('SUPER_ADMIN');

  const rolePermissions = await prisma.rolePermission.findMany({
    where: { roleId: { in: user.userRoles.map((ur) => ur.roleId) } },
    include: { permission: true },
  });

  const permissions = [
    ...new Set(rolePermissions.map((rp) => rp.permission.code as PermissionCode)),
  ];

  return {
    userId: user.id,
    email: user.email,
    schoolId: user.schoolId,
    roles,
    permissions,
    isSuperAdmin,
    ...(user.teacher ? { teacherId: user.teacher.id } : {}),
  };
}

export async function authMiddleware(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      throw new UnauthorizedError('Thiếu access token');
    }

    const token = header.slice(7);
    const payload = verifyAccessToken(token);
    req.auth = await loadAuthContext(payload.userId);
    next();
  } catch (error) {
    next(error instanceof UnauthorizedError ? error : new UnauthorizedError('Token không hợp lệ'));
  }
}

export function optionalAuthMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    next();
    return;
  }

  authMiddleware(req, _res, next).catch(next);
}

export function requireSuperAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (!req.auth?.isSuperAdmin) {
    next(new ForbiddenError('Chỉ Super Admin mới có quyền truy cập'));
    return;
  }
  next();
}

export function requireSchoolContext(req: Request, _res: Response, next: NextFunction): void {
  if (!req.auth) {
    next(new UnauthorizedError());
    return;
  }
  if (req.auth.isSuperAdmin || !req.auth.schoolId) {
    next(new ForbiddenError('Yêu cầu ngữ cảnh trường học'));
    return;
  }
  next();
}

export function getSchoolId(req: Request): string {
  if (!req.auth?.schoolId) {
    throw new ForbiddenError('Thiếu schoolId');
  }
  return req.auth.schoolId;
}
