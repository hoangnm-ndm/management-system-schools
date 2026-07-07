import type { NextFunction, Request, Response } from 'express';
import { ForbiddenError } from '../utils/errors.js';
import type { PermissionCode } from '../constants/permissions.js';

export function authorize(...requiredPermissions: PermissionCode[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.auth) {
      next(new ForbiddenError());
      return;
    }

    if (req.auth.isSuperAdmin) {
      next();
      return;
    }

    const hasPermission = requiredPermissions.every((p) => req.auth!.permissions.includes(p));

    if (!hasPermission) {
      next(new ForbiddenError('Bạn không có quyền thực hiện thao tác này'));
      return;
    }

    next();
  };
}

export function authorizeAny(...requiredPermissions: PermissionCode[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.auth) {
      next(new ForbiddenError());
      return;
    }

    if (req.auth.isSuperAdmin) {
      next();
      return;
    }

    const hasAny = requiredPermissions.some((p) => req.auth!.permissions.includes(p));

    if (!hasAny) {
      next(new ForbiddenError('Bạn không có quyền thực hiện thao tác này'));
      return;
    }

    next();
  };
}
