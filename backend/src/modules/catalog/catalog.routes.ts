import { Router } from 'express';
import * as catalogController from './catalog.controller.js';
import {
  authMiddleware,
  requireSchoolContext,
} from '../../shared/middleware/auth.middleware.js';
import { authorize, authorizeAny } from '../../shared/middleware/authorize.middleware.js';
import { PERMISSIONS } from '../../shared/constants/permissions.js';

const router = Router();

router.use(authMiddleware, requireSchoolContext);

router.get(
  '/summary',
  authorizeAny(PERMISSIONS.CATALOG_READ, PERMISSIONS.CATALOG_WRITE),
  catalogController.summary,
);

router.get('/school-years', authorize(PERMISSIONS.CATALOG_READ), catalogController.listSchoolYears);
router.post('/school-years', authorize(PERMISSIONS.CATALOG_WRITE), catalogController.createSchoolYear);

router.get('/semesters', authorize(PERMISSIONS.CATALOG_READ), catalogController.listSemesters);
router.post('/semesters', authorize(PERMISSIONS.CATALOG_WRITE), catalogController.createSemester);

router.get('/grade-levels', authorize(PERMISSIONS.CATALOG_READ), catalogController.listGradeLevels);
router.post('/grade-levels', authorize(PERMISSIONS.CATALOG_WRITE), catalogController.createGradeLevel);

router.get('/classes', authorize(PERMISSIONS.CATALOG_READ), catalogController.listClasses);
router.post('/classes', authorize(PERMISSIONS.CATALOG_WRITE), catalogController.createClass);

router.get('/subjects', authorize(PERMISSIONS.CATALOG_READ), catalogController.listSubjects);
router.post('/subjects', authorize(PERMISSIONS.CATALOG_WRITE), catalogController.createSubject);

export default router;
