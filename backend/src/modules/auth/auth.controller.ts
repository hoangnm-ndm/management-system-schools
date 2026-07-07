import type { Request, Response, NextFunction } from 'express';
import { loginSchema } from './auth.schema.js';
import * as authService from './auth.service.js';
import { sendSuccess } from '../../shared/utils/response.js';
import { ValidationError } from '../../shared/utils/errors.js';

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ValidationError(
        'Dữ liệu không hợp lệ',
        parsed.error.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
      );
    }

    const result = await authService.login(parsed.data);

    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env['NODE_ENV'] === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    sendSuccess(res, {
      accessToken: result.accessToken,
      user: result.user,
    });
  } catch (error) {
    next(error);
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const token = req.cookies?.['refreshToken'] as string | undefined;
    if (!token) {
      throw new ValidationError('Thiếu refresh token');
    }

    const result = await authService.refresh(token);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const token = req.cookies?.['refreshToken'] as string | undefined;
    await authService.logout(token, req.auth?.userId);
    res.clearCookie('refreshToken');
    sendSuccess(res, { message: 'Đăng xuất thành công' });
  } catch (error) {
    next(error);
  }
}

export async function me(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await authService.getMe(req.auth!.userId);
    sendSuccess(res, user);
  } catch (error) {
    next(error);
  }
}
