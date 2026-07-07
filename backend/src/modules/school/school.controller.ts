import type { Request, Response, NextFunction } from 'express';
import * as schoolService from './school.service.js';
import { createSchoolSchema, updateSchoolSchema } from './school.schema.js';
import { sendSuccess } from '../../shared/utils/response.js';
import { ValidationError } from '../../shared/utils/errors.js';

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await schoolService.listSchools(req.query as Record<string, unknown>);
    sendSuccess(res, result.items, 200, result.meta);
  } catch (error) {
    next(error);
  }
}

export async function getById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const school = await schoolService.getSchool(req.params['id'] as string);
    sendSuccess(res, school);
  } catch (error) {
    next(error);
  }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = createSchoolSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ValidationError(
        'Dữ liệu không hợp lệ',
        parsed.error.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
      );
    }
    const school = await schoolService.createSchool(parsed.data);
    sendSuccess(res, school, 201);
  } catch (error) {
    next(error);
  }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = updateSchoolSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ValidationError(
        'Dữ liệu không hợp lệ',
        parsed.error.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
      );
    }
    const school = await schoolService.updateSchool(req.params['id'] as string, parsed.data);
    sendSuccess(res, school);
  } catch (error) {
    next(error);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await schoolService.deleteSchool(req.params['id'] as string);
    sendSuccess(res, { message: 'Đã xóa trường' });
  } catch (error) {
    next(error);
  }
}
