import { Router } from 'express';
import * as schoolController from './school.controller.js';
import { authMiddleware, requireSuperAdmin } from '../../shared/middleware/auth.middleware.js';
import { authorize } from '../../shared/middleware/authorize.middleware.js';
import { PERMISSIONS } from '../../shared/constants/permissions.js';

const router = Router();

router.use(authMiddleware, requireSuperAdmin);

router.get('/', authorize(PERMISSIONS.SCHOOL_READ), schoolController.list);
router.post('/', authorize(PERMISSIONS.SCHOOL_WRITE), schoolController.create);
router.get('/:id', authorize(PERMISSIONS.SCHOOL_READ), schoolController.getById);
router.patch('/:id', authorize(PERMISSIONS.SCHOOL_WRITE), schoolController.update);
router.delete('/:id', authorize(PERMISSIONS.SCHOOL_WRITE), schoolController.remove);

export default router;
