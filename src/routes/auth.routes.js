import { Router } from 'express';
import * as ctrl from '../controllers/auth.controller.js';
import { validate } from '../middlewares/validate.js';
import { authLimiter } from '../middlewares/rateLimit.js';
import { signUpSchema, signInSchema } from '../validators/auth.validator.js';

const router = Router();
router.use(authLimiter);
router.post('/sign-up', validate(signUpSchema), ctrl.signUp);
router.post('/sign-in', validate(signInSchema), ctrl.signIn);
export default router;