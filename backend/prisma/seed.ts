import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { ALL_PERMISSIONS, ROLE_PERMISSIONS } from '../src/shared/constants/permissions.js';
import { ROLES } from '../src/shared/constants/roles.js';
import { seedSchoolDefaults } from '../src/modules/school/school.service.js';

const prisma = new PrismaClient();

async function seedPermissionsAndRoles() {
  for (const perm of ALL_PERMISSIONS) {
    await prisma.permission.upsert({
      where: { code: perm.code },
      update: { name: perm.name, module: perm.module },
      create: perm,
    });
  }

  for (const [roleCode, roleName] of Object.entries({
    [ROLES.SUPER_ADMIN]: 'Quản trị hệ thống',
    [ROLES.SCHOOL_ADMIN]: 'Quản trị trường',
    [ROLES.ACADEMIC_STAFF]: 'Cán bộ học vụ',
    [ROLES.TEACHER]: 'Giáo viên',
  })) {
    const role = await prisma.role.upsert({
      where: { code: roleCode },
      update: { name: roleName },
      create: { code: roleCode, name: roleName, isSystem: true },
    });

    const permCodes = ROLE_PERMISSIONS[roleCode] ?? [];
    for (const code of permCodes) {
      const permission = await prisma.permission.findUnique({ where: { code } });
      if (permission) {
        await prisma.rolePermission.upsert({
          where: {
            roleId_permissionId: { roleId: role.id, permissionId: permission.id },
          },
          update: {},
          create: { roleId: role.id, permissionId: permission.id },
        });
      }
    }
  }
}

async function seedSuperAdmin() {
  const role = await prisma.role.findUnique({ where: { code: ROLES.SUPER_ADMIN } });
  if (!role) throw new Error('SUPER_ADMIN role missing');

  const email = 'superadmin@sms.local';
  const passwordHash = await bcrypt.hash('Admin@123456', 12);

  await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      passwordHash,
      fullName: 'Super Admin',
      userRoles: { create: { roleId: role.id } },
    },
  });

  console.log('Super Admin:', email, '/ Admin@123456');
}

async function seedDemoSchool() {
  const existing = await prisma.school.findFirst({ where: { code: 'DEMO-THPT' } });
  if (existing) {
    console.log('Demo school already exists, skipping');
    return;
  }

  const schoolAdminRole = await prisma.role.findUnique({ where: { code: ROLES.SCHOOL_ADMIN } });
  const teacherRole = await prisma.role.findUnique({ where: { code: ROLES.TEACHER } });
  if (!schoolAdminRole || !teacherRole) throw new Error('Roles missing');

  const passwordHash = await bcrypt.hash('Admin@123456', 12);

  const school = await prisma.school.create({
    data: {
      code: 'DEMO-THPT',
      name: 'Trường THPT Demo',
      schoolType: 'HIGH',
      address: '123 Đường Demo, TP.HCM',
      phone: '0281234567',
      email: 'demo@school.local',
    },
  });

  await prisma.user.create({
    data: {
      schoolId: school.id,
      email: 'admin@demo.local',
      passwordHash,
      fullName: 'Admin Demo',
      userRoles: { create: { roleId: schoolAdminRole.id } },
    },
  });

  const teacherUser = await prisma.user.create({
    data: {
      schoolId: school.id,
      email: 'teacher@demo.local',
      passwordHash,
      fullName: 'Nguyễn Văn Giáo',
      userRoles: { create: { roleId: teacherRole.id } },
    },
  });

  await prisma.teacher.create({
    data: {
      schoolId: school.id,
      userId: teacherUser.id,
      teacherCode: 'GV001',
      fullName: 'Nguyễn Văn Giáo',
      gender: 'MALE',
    },
  });

  await seedSchoolDefaults(school.id, school.schoolType);

  console.log('Demo School Admin: admin@demo.local / Admin@123456');
  console.log('Demo Teacher: teacher@demo.local / Admin@123456');
}

async function main() {
  console.log('Seeding...');
  await seedPermissionsAndRoles();
  await seedSuperAdmin();
  await seedDemoSchool();
  console.log('Seed completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
