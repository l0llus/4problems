import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import * as users from '../repositories/user.repository.js';
import { ConflictError, UnauthorizedError } from '../errors/index.js';

export async function signUp(email, password) {
  if (await users.findByEmail(email)) throw new ConflictError('User with this email already exists');
  const hash = await bcrypt.hash(password, 10); // сіль генерується автоматично
  return users.create(email, hash);
}

export async function signIn(email, password) {
  const user = await users.findByEmail(email);
  const ok = user && (await bcrypt.compare(password, user.password_hash));
  if (!ok) throw new UnauthorizedError('Invalid email or password');

  const token = jwt.sign({ role: user.role }, config.jwtSecret, {
    algorithm: 'HS256',
    subject: String(user.id),
    expiresIn: config.jwtExpiresIn,
  });
  return token;
}