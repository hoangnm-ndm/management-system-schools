import { z } from 'zod';

export const createSchoolYearSchema = z.object({
  name: z.string().min(4).max(20),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  isCurrent: z.boolean().optional(),
});

export const createSemesterSchema = z.object({
  schoolYearId: z.string().uuid(),
  name: z.string().min(2),
  orderIndex: z.number().int().min(1).max(4),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  isCurrent: z.boolean().optional(),
});

export const createGradeLevelSchema = z.object({
  name: z.string().min(2),
  gradeNumber: z.number().int().min(1).max(12),
  schoolLevel: z.enum(['PRIMARY', 'SECONDARY', 'HIGH']),
});

export const createClassSchema = z.object({
  schoolYearId: z.string().uuid(),
  gradeLevelId: z.string().uuid(),
  name: z.string().min(1).max(20),
  homeroomTeacherId: z.string().uuid().optional(),
  maxCapacity: z.number().int().min(1).max(60).optional(),
});

export const createSubjectSchema = z.object({
  code: z.string().min(1).max(20),
  name: z.string().min(1).max(100),
  gradeLevelIds: z.array(z.string().uuid()).optional(),
});

export type CreateSchoolYearInput = z.infer<typeof createSchoolYearSchema>;
export type CreateSemesterInput = z.infer<typeof createSemesterSchema>;
export type CreateGradeLevelInput = z.infer<typeof createGradeLevelSchema>;
export type CreateClassInput = z.infer<typeof createClassSchema>;
export type CreateSubjectInput = z.infer<typeof createSubjectSchema>;
