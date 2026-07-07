import type { Request, Response, NextFunction } from 'express';
import * as catalogService from './catalog.service.js';
import {
  createSchoolYearSchema,
  createSemesterSchema,
  createGradeLevelSchema,
  createClassSchema,
  createSubjectSchema,
} from './catalog.schema.js';
import { sendSuccess } from '../../shared/utils/response.js';
import { getSchoolId } from '../../shared/middleware/auth.middleware.js';
import { ValidationError } from '../../shared/utils/errors.js';

function parseBody<T>(schema: { safeParse: (body: unknown) => { success: boolean; data?: T; error?: { errors: Array<{ path: (string | number)[]; message: string }> } } }, body: unknown): T {
  const parsed = schema.safeParse(body);
  if (!parsed.success || !parsed.data) {
    throw new ValidationError(
      'Dữ liệu không hợp lệ',
      parsed.error?.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
    );
  }
  return parsed.data;
}

export async function summary(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await catalogService.getCatalogSummary(getSchoolId(req));
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export async function listSchoolYears(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const result = await catalogService.listSchoolYears(
      getSchoolId(req),
      req.query as Record<string, unknown>,
    );
    sendSuccess(res, result.items, 200, result.meta);
  } catch (error) {
    next(error);
  }
}

export async function createSchoolYear(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = parseBody(createSchoolYearSchema, req.body);
    const data = await catalogService.createSchoolYear(getSchoolId(req), input);
    sendSuccess(res, data, 201);
  } catch (error) {
    next(error);
  }
}

export async function listSemesters(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const schoolYearId = req.query['schoolYearId'] as string | undefined;
    const data = await catalogService.listSemesters(getSchoolId(req), schoolYearId);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export async function createSemester(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = parseBody(createSemesterSchema, req.body);
    const data = await catalogService.createSemester(getSchoolId(req), input);
    sendSuccess(res, data, 201);
  } catch (error) {
    next(error);
  }
}

export async function listGradeLevels(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await catalogService.listGradeLevels(getSchoolId(req));
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export async function createGradeLevel(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = parseBody(createGradeLevelSchema, req.body);
    const data = await catalogService.createGradeLevel(getSchoolId(req), input);
    sendSuccess(res, data, 201);
  } catch (error) {
    next(error);
  }
}

export async function listClasses(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const schoolYearId = req.query['schoolYearId'] as string | undefined;
    const data = await catalogService.listClasses(getSchoolId(req), schoolYearId);
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export async function createClass(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = parseBody(createClassSchema, req.body);
    const data = await catalogService.createClass(getSchoolId(req), input);
    sendSuccess(res, data, 201);
  } catch (error) {
    next(error);
  }
}

export async function listSubjects(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await catalogService.listSubjects(getSchoolId(req));
    sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
}

export async function createSubject(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = parseBody(createSubjectSchema, req.body);
    const data = await catalogService.createSubject(getSchoolId(req), input);
    sendSuccess(res, data, 201);
  } catch (error) {
    next(error);
  }
}
