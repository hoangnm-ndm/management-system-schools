import { prisma } from '../../shared/database/prisma.js';
import { comparePassword, hashPassword } from '../../shared/utils/password.js';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  getRefreshTokenExpiry,
} from '../../shared/utils/jwt.js';
import { UnauthorizedError } from '../../shared/utils/errors.js';
import type { LoginInput } from './auth.schema.js';
import type { JwtPayload } from '../../shared/types/auth.types.js';
import type { RoleCode } from '../../shared/constants/roles.js';
import type { PermissionCode } from '../../shared/constants/permissions.js';
import { randomBytes } from 'crypto';

async function buildJwtPayload(userId: string): Promise<JwtPayload> {
  const user = await prisma.user.findFirst({
    where: { id: userId, deletedAt: null, isActive: true },
    include: { userRoles: { include: { role: true } } },
  });

  if (!user) {
    throw new UnauthorizedError();
  }

  const roles = user.userRoles.map((ur) => ur.role.code as RoleCode);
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
    isSuperAdmin: roles.includes('SUPER_ADMIN'),
  };
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findFirst({
    where: { email: input.email, deletedAt: null },
    include: {
      school: { select: { id: true, name: true, code: true } },
      userRoles: { include: { role: true } },
      teacher: { select: { id: true } },
    },
  });

  if (!user || !user.isActive) {
    throw new UnauthorizedError('Email hoặc mật khẩu không đúng');
  }

  const valid = await comparePassword(input.password, user.passwordHash);
  if (!valid) {
    throw new UnauthorizedError('Email hoặc mật khẩu không đúng');
  }

  const payload = await buildJwtPayload(user.id);
  const accessToken = signAccessToken(payload);
  const refreshTokenValue = signRefreshToken({ userId: user.id });

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      token: refreshTokenValue,
      expiresAt: getRefreshTokenExpiry(),
    },
  });

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  await prisma.auditLog.create({
    data: {
      schoolId: user.schoolId,
      userId: user.id,
      action: 'LOGIN',
      entityType: 'user',
      entityId: user.id,
    },
  });

  const rolePermissions = await prisma.rolePermission.findMany({
    where: { roleId: { in: user.userRoles.map((ur) => ur.roleId) } },
    include: { permission: true },
  });

  return {
    accessToken,
    refreshToken: refreshTokenValue,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      schoolId: user.schoolId,
      school: user.school,
      roles: user.userRoles.map((ur) => ({
        code: ur.role.code,
        name: ur.role.name,
      })),
      permissions: [...new Set(rolePermissions.map((rp) => rp.permission.code))],
      teacherId: user.teacher?.id ?? null,
      isSuperAdmin: payload.isSuperAdmin,
    },
  };
}

export async function refresh(refreshToken: string) {
  const payload = verifyRefreshToken(refreshToken);

  const stored = await prisma.refreshToken.findUnique({
    where: { token: refreshToken },
  });

  if (!stored || stored.expiresAt < new Date()) {
    throw new UnauthorizedError('Refresh token không hợp lệ hoặc đã hết hạn');
  }

  const jwtPayload = await buildJwtPayload(payload.userId);
  const accessToken = signAccessToken(jwtPayload);

  return { accessToken };
}

export async function logout(refreshToken: string | undefined, userId?: string) {
  if (refreshToken) {
    await prisma.refreshToken.deleteMany({ where: { token: refreshToken } });
  }

  if (userId) {
    await prisma.auditLog.create({
      data: {
        userId,
        action: 'LOGOUT',
        entityType: 'user',
        entityId: userId,
      },
    });
  }
}

export async function getMe(userId: string) {
  const user = await prisma.user.findFirst({
    where: { id: userId, deletedAt: null },
    include: {
      school: { select: { id: true, name: true, code: true, schoolType: true } },
      userRoles: { include: { role: true } },
      teacher: { select: { id: true, teacherCode: true } },
    },
  });

  if (!user) {
    throw new UnauthorizedError();
  }

  const rolePermissions = await prisma.rolePermission.findMany({
    where: { roleId: { in: user.userRoles.map((ur) => ur.roleId) } },
    include: { permission: true },
  });

  const roles = user.userRoles.map((ur) => ur.role.code);

  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    schoolId: user.schoolId,
    school: user.school,
    roles: user.userRoles.map((ur) => ({ code: ur.role.code, name: ur.role.name })),
    permissions: [...new Set(rolePermissions.map((rp) => rp.permission.code))],
    teacherId: user.teacher?.id ?? null,
    isSuperAdmin: roles.includes('SUPER_ADMIN'),
  };
}

export async function createInitialSuperAdmin(email: string, password: string, fullName: string) {
  const role = await prisma.role.findUnique({ where: { code: 'SUPER_ADMIN' } });
  if (!role) throw new Error('SUPER_ADMIN role not found');

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      fullName,
      userRoles: { create: { roleId: role.id } },
    },
  });

  return user;
}

export function generateSecureToken(): string {
  return randomBytes(32).toString('hex');
}
