import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/errors.js';
import { sendError } from '../utils/response.js';
import { ZodError } from 'zod';

export function errorMiddleware(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    sendError(res, err.code, err.message, err.statusCode, err.details);
    return;
  }

  if (err instanceof ZodError) {
    sendError(
      res,
      'VALIDATION_ERROR',
      'Dữ liệu không hợp lệ',
      422,
      err.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
    );
    return;
  }

  console.error('[Error]', err);
  sendError(res, 'INTERNAL_ERROR', 'Đã xảy ra lỗi hệ thống', 500);
}
