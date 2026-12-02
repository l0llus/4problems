import * as service from '../services/auth.service.js';
import { asyncHandler } from '../middlewares/asyncHandler.js';

export const signUp = asyncHandler(async (req, res) => {
  const { email, password } = req.validated.body;
  const user = await service.signUp(email, password);
  res.status(201).json(user);
});

export const signIn = asyncHandler(async (req, res) => {
  const { email, password } = req.validated.body;
  const token = await service.signIn(email, password);
  res.status(200).json({ token });
});