import { authenticate, requireRole } from '../middlewares/auth.js';
import { Router } from 'express';
import * as ctrl from '../controllers/book.controller.js';
import { validate } from '../middlewares/validate.js';
import {
  bookCreateSchema, bookPatchSchema, idParamSchema, listQuerySchema,
} from '../validators/book.validator.js';

const router = Router();

router.get('/', validate(listQuerySchema, 'query'), ctrl.list);
router.get('/count', validate(listQuerySchema, 'query'), ctrl.count);   // ВАЖЛИВО: до '/:id'
router.get('/:id', validate(idParamSchema, 'params'), ctrl.getOne);

// Сюди в наступному кроці додамо перевірку токена
router.post('/', authenticate, validate(bookCreateSchema), ctrl.create);
router.put('/:id', authenticate, validate(idParamSchema, 'params'), validate(bookCreateSchema), ctrl.replace);
router.patch('/:id', authenticate, validate(idParamSchema, 'params'), validate(bookPatchSchema), ctrl.patch);
router.delete('/:id', authenticate, requireRole('ADMIN'), validate(idParamSchema, 'params'), ctrl.remove);
export default router;
