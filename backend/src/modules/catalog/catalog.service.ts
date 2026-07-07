import { prisma, softDeleteFilter } from '../../shared/database/prisma.js';
import { ConflictError, NotFoundError } from '../../shared/utils/errors.js';
import type {
  CreateSchoolYearInput,
  CreateSemesterInput,
  CreateGradeLevelInput,
  CreateClassInput,
  CreateSubjectInput,
} from './catalog.schema.js';
import { buildMeta, parsePagination } from '../../shared/utils/pagination.js';

export async function listSchoolYears(schoolId: string, query: Record<string, unknown>) {
  const { page, limit, skip } = parsePagination(query);
  const where = { schoolId, ...softDeleteFilter() };

  const [items, total] = await Promise.all([
    prisma.schoolYear.findMany({ where, skip, take: limit, orderBy: { startDate: 'desc' } }),
    prisma.schoolYear.count({ where }),
  ]);

  return { items, meta: buildMeta(page, limit, total) };
}

export async function createSchoolYear(schoolId: string, input: CreateSchoolYearInput) {
  if (input.isCurrent) {
    await prisma.schoolYear.updateMany({
      where: { schoolId, isCurrent: true },
      data: { isCurrent: false },
    });
  }

  return prisma.schoolYear.create({
    data: {
      schoolId,
      name: input.name,
      startDate: new Date(input.startDate),
      endDate: new Date(input.endDate),
      isCurrent: input.isCurrent ?? false,
    },
  });
}

export async function listSemesters(schoolId: string, schoolYearId?: string) {
  return prisma.semester.findMany({
    where: {
      schoolId,
      ...softDeleteFilter(),
      ...(schoolYearId ? { schoolYearId } : {}),
    },
    orderBy: { orderIndex: 'asc' },
  });
}

export async function createSemester(schoolId: string, input: CreateSemesterInput) {
  if (input.isCurrent) {
    await prisma.semester.updateMany({
      where: { schoolId, isCurrent: true },
      data: { isCurrent: false },
    });
  }

  return prisma.semester.create({
    data: {
      schoolId,
      schoolYearId: input.schoolYearId,
      name: input.name,
      orderIndex: input.orderIndex,
      startDate: new Date(input.startDate),
      endDate: new Date(input.endDate),
      isCurrent: input.isCurrent ?? false,
    },
  });
}

export async function listGradeLevels(schoolId: string) {
  return prisma.gradeLevel.findMany({
    where: { schoolId, ...softDeleteFilter() },
    orderBy: { gradeNumber: 'asc' },
  });
}

export async function createGradeLevel(schoolId: string, input: CreateGradeLevelInput) {
  const dup = await prisma.gradeLevel.findFirst({
    where: { schoolId, gradeNumber: input.gradeNumber, ...softDeleteFilter() },
  });
  if (dup) throw new ConflictError('Khối đã tồn tại');

  return prisma.gradeLevel.create({
    data: { schoolId, ...input, schoolLevel: input.schoolLevel },
  });
}

export async function listClasses(schoolId: string, schoolYearId?: string) {
  return prisma.class.findMany({
    where: {
      schoolId,
      ...softDeleteFilter(),
      ...(schoolYearId ? { schoolYearId } : {}),
    },
    include: {
      gradeLevel: true,
      homeroomTeacher: { select: { id: true, fullName: true } },
    },
    orderBy: { name: 'asc' },
  });
}

export async function createClass(schoolId: string, input: CreateClassInput) {
  const dup = await prisma.class.findFirst({
    where: {
      schoolId,
      schoolYearId: input.schoolYearId,
      name: input.name,
      ...softDeleteFilter(),
    },
  });
  if (dup) throw new ConflictError('Tên lớp đã tồn tại trong năm học này');

  return prisma.class.create({
    data: {
      schoolId,
      schoolYearId: input.schoolYearId,
      gradeLevelId: input.gradeLevelId,
      name: input.name,
      homeroomTeacherId: input.homeroomTeacherId,
      maxCapacity: input.maxCapacity ?? 45,
    },
    include: { gradeLevel: true },
  });
}

export async function listSubjects(schoolId: string) {
  return prisma.subject.findMany({
    where: { schoolId, ...softDeleteFilter() },
    include: {
      subjectGradeLevels: { include: { gradeLevel: true } },
    },
    orderBy: { name: 'asc' },
  });
}

export async function createSubject(schoolId: string, input: CreateSubjectInput) {
  const dup = await prisma.subject.findFirst({
    where: { schoolId, code: input.code, ...softDeleteFilter() },
  });
  if (dup) throw new ConflictError('Mã môn đã tồn tại');

  return prisma.$transaction(async (tx) => {
    const subject = await tx.subject.create({
      data: { schoolId, code: input.code, name: input.name },
    });

    if (input.gradeLevelIds?.length) {
      await tx.subjectGradeLevel.createMany({
        data: input.gradeLevelIds.map((gradeLevelId) => ({
          subjectId: subject.id,
          gradeLevelId,
        })),
      });
    }

    return subject;
  });
}

export async function getCatalogSummary(schoolId: string) {
  const [years, grades, classes, subjects] = await Promise.all([
    prisma.schoolYear.count({ where: { schoolId, ...softDeleteFilter() } }),
    prisma.gradeLevel.count({ where: { schoolId, ...softDeleteFilter() } }),
    prisma.class.count({ where: { schoolId, ...softDeleteFilter() } }),
    prisma.subject.count({ where: { schoolId, ...softDeleteFilter() } }),
  ]);

  return { schoolYears: years, gradeLevels: grades, classes, subjects };
}

export async function getSchoolYearOrThrow(schoolId: string, id: string) {
  const item = await prisma.schoolYear.findFirst({
    where: { id, schoolId, ...softDeleteFilter() },
  });
  if (!item) throw new NotFoundError('Không tìm thấy năm học');
  return item;
}
