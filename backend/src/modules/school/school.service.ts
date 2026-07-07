import { prisma, softDeleteFilter } from '../../shared/database/prisma.js';
import { ConflictError, NotFoundError } from '../../shared/utils/errors.js';
import { hashPassword } from '../../shared/utils/password.js';
import type { CreateSchoolInput, UpdateSchoolInput } from './school.schema.js';
import { SchoolLevel, PeriodSession } from '@prisma/client';
import {
  parsePagination,
  parseSearch,
  parseSort,
  buildMeta,
} from '../../shared/utils/pagination.js';

const DEFAULT_ETHNICITIES = [
  { code: 'KINH', name: 'Kinh' },
  { code: 'TAY', name: 'Tày' },
  { code: 'THAI', name: 'Thái' },
  { code: 'MUONG', name: 'Mường' },
  { code: 'KHMER', name: 'Khmer' },
  { code: 'HOA', name: 'Hoa' },
];

const DEFAULT_RELIGIONS = [
  { code: 'NONE', name: 'Không' },
  { code: 'BUDDHISM', name: 'Phật giáo' },
  { code: 'CATHOLIC', name: 'Công giáo' },
  { code: 'PROTESTANT', name: 'Tin lành' },
  { code: 'CAO_DAI', name: 'Cao Đài' },
  { code: 'HOA_HAO', name: 'Hòa Hảo' },
];

const DEFAULT_CONDUCT = [
  { code: 'T', name: 'Tốt', orderIndex: 1 },
  { code: 'K', name: 'Khá', orderIndex: 2 },
  { code: 'TB', name: 'Trung bình', orderIndex: 3 },
  { code: 'Y', name: 'Yếu', orderIndex: 4 },
];

const DEFAULT_ACADEMIC = [
  { code: 'G', name: 'Giỏi', orderIndex: 1 },
  { code: 'K', name: 'Khá', orderIndex: 2 },
  { code: 'TB', name: 'Trung bình', orderIndex: 3 },
  { code: 'Y', name: 'Yếu', orderIndex: 4 },
  { code: 'KEM', name: 'Kém', orderIndex: 5 },
];

const PERIOD_DEFAULTS = [
  { periodNumber: 1, startTime: '07:00', endTime: '07:45', session: PeriodSession.MORNING },
  { periodNumber: 2, startTime: '07:50', endTime: '08:35', session: PeriodSession.MORNING },
  { periodNumber: 3, startTime: '08:40', endTime: '09:25', session: PeriodSession.MORNING },
  { periodNumber: 4, startTime: '09:40', endTime: '10:25', session: PeriodSession.MORNING },
  { periodNumber: 5, startTime: '10:30', endTime: '11:15', session: PeriodSession.MORNING },
  { periodNumber: 6, startTime: '13:00', endTime: '13:45', session: PeriodSession.AFTERNOON },
  { periodNumber: 7, startTime: '13:50', endTime: '14:35', session: PeriodSession.AFTERNOON },
  { periodNumber: 8, startTime: '14:40', endTime: '15:25', session: PeriodSession.AFTERNOON },
  { periodNumber: 9, startTime: '15:30', endTime: '16:15', session: PeriodSession.AFTERNOON },
  { periodNumber: 10, startTime: '16:20', endTime: '17:05', session: PeriodSession.AFTERNOON },
];

export async function seedSchoolDefaults(schoolId: string, schoolType: string) {
  await prisma.ethnicity.createMany({
    data: DEFAULT_ETHNICITIES.map((e) => ({ ...e, schoolId })),
  });
  await prisma.religion.createMany({
    data: DEFAULT_RELIGIONS.map((r) => ({ ...r, schoolId })),
  });
  await prisma.conductLevel.createMany({
    data: DEFAULT_CONDUCT.map((c) => ({ ...c, schoolId })),
  });
  await prisma.academicPerformanceLevel.createMany({
    data: DEFAULT_ACADEMIC.map((a) => ({ ...a, schoolId })),
  });
  await prisma.periodConfig.createMany({
    data: PERIOD_DEFAULTS.map((p) => ({ ...p, schoolId })),
  });

  const levels: SchoolLevel[] = [];
  if (schoolType === 'PRIMARY' || schoolType === 'COMBINED') levels.push(SchoolLevel.PRIMARY);
  if (schoolType === 'SECONDARY' || schoolType === 'COMBINED') levels.push(SchoolLevel.SECONDARY);
  if (schoolType === 'HIGH' || schoolType === 'COMBINED') levels.push(SchoolLevel.HIGH);

  for (const level of levels) {
    await prisma.gradingConfig.create({
      data: { schoolId, schoolLevel: level },
    });
  }

  const gradeMap: Array<{ gradeNumber: number; schoolLevel: SchoolLevel; name: string }> = [];
  if (schoolType === 'PRIMARY' || schoolType === 'COMBINED') {
    for (let i = 1; i <= 5; i++) {
      gradeMap.push({ gradeNumber: i, schoolLevel: SchoolLevel.PRIMARY, name: `Khối ${i}` });
    }
  }
  if (schoolType === 'SECONDARY' || schoolType === 'COMBINED') {
    for (let i = 6; i <= 9; i++) {
      gradeMap.push({ gradeNumber: i, schoolLevel: SchoolLevel.SECONDARY, name: `Khối ${i}` });
    }
  }
  if (schoolType === 'HIGH' || schoolType === 'COMBINED') {
    for (let i = 10; i <= 12; i++) {
      gradeMap.push({ gradeNumber: i, schoolLevel: SchoolLevel.HIGH, name: `Khối ${i}` });
    }
  }

  await prisma.gradeLevel.createMany({
    data: gradeMap.map((g) => ({ ...g, schoolId })),
  });
}

export async function listSchools(query: Record<string, unknown>) {
  const { page, limit, skip } = parsePagination(query);
  const search = parseSearch(query);
  const sort = parseSort(query, ['name', 'code', 'createdAt']);

  const where = {
    ...softDeleteFilter(),
    ...(search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' as const } },
            { code: { contains: search, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.school.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sort.field]: sort.order },
    }),
    prisma.school.count({ where }),
  ]);

  return { items, meta: buildMeta(page, limit, total) };
}

export async function getSchool(id: string) {
  const school = await prisma.school.findFirst({
    where: { id, ...softDeleteFilter() },
  });
  if (!school) throw new NotFoundError('Không tìm thấy trường');
  return school;
}

export async function createSchool(input: CreateSchoolInput) {
  const existing = await prisma.school.findFirst({
    where: { code: input.code, ...softDeleteFilter() },
  });
  if (existing) throw new ConflictError('Mã trường đã tồn tại');

  const existingUser = await prisma.user.findFirst({
    where: { email: input.adminEmail, ...softDeleteFilter() },
  });
  if (existingUser) throw new ConflictError('Email admin đã tồn tại');

  const schoolAdminRole = await prisma.role.findUnique({ where: { code: 'SCHOOL_ADMIN' } });
  if (!schoolAdminRole) throw new Error('SCHOOL_ADMIN role not found');

  const passwordHash = await hashPassword(input.adminPassword);

  const school = await prisma.$transaction(async (tx) => {
    const created = await tx.school.create({
      data: {
        code: input.code,
        name: input.name,
        schoolType: input.schoolType,
        address: input.address,
        phone: input.phone,
        email: input.email,
      },
    });

    await tx.user.create({
      data: {
        schoolId: created.id,
        email: input.adminEmail,
        passwordHash,
        fullName: input.adminFullName,
        userRoles: { create: { roleId: schoolAdminRole.id } },
      },
    });

    return created;
  });

  await seedSchoolDefaults(school.id, school.schoolType);
  return school;
}

export async function updateSchool(id: string, input: UpdateSchoolInput) {
  await getSchool(id);

  if (input.code) {
    const dup = await prisma.school.findFirst({
      where: { code: input.code, id: { not: id }, ...softDeleteFilter() },
    });
    if (dup) throw new ConflictError('Mã trường đã tồn tại');
  }

  return prisma.school.update({
    where: { id },
    data: {
      code: input.code,
      name: input.name,
      schoolType: input.schoolType,
      address: input.address,
      phone: input.phone,
      email: input.email,
      isActive: input.isActive,
    },
  });
}

export async function deleteSchool(id: string) {
  await getSchool(id);
  return prisma.school.update({
    where: { id },
    data: { deletedAt: new Date(), isActive: false },
  });
}
