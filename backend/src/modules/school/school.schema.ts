import { z } from 'zod';
import { SchoolType } from '@prisma/client';

export const createSchoolSchema = z.object({
  code: z.string().min(2).max(20),
  name: z.string().min(2).max(200),
  schoolType: z.nativeEnum(SchoolType),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  adminEmail: z.string().email(),
  adminPassword: z.string().min(6),
  adminFullName: z.string().min(2),
});

export const updateSchoolSchema = createSchoolSchema
  .omit({ adminEmail: true, adminPassword: true, adminFullName: true })
  .partial()
  .extend({
    isActive: z.boolean().optional(),
  });

export type CreateSchoolInput = z.infer<typeof createSchoolSchema>;
export type UpdateSchoolInput = z.infer<typeof updateSchoolSchema>;
