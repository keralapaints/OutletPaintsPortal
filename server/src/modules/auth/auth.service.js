import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { ApiError } from '../../utils/ApiError.js';
import { User } from './user.model.js';

const SALT_ROUNDS = 12;

export const hashPassword = (password) => bcrypt.hash(password, SALT_ROUNDS);

function signToken(user) {
  return jwt.sign({ sub: String(user._id), role: user.role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });
}

export async function login({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');
  // Same message for a wrong email and a wrong password, so accounts cannot be guessed.
  const invalid = ApiError.unauthorized('The email or password is not correct.');
  if (!user || !user.isActive) throw invalid;

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) throw invalid;

  return { token: signToken(user), user: user.toSafeObject() };
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+passwordHash');
  if (!user) throw ApiError.notFound('Account not found.');

  const matches = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!matches) throw ApiError.badRequest('Your current password is not correct.');

  user.passwordHash = await hashPassword(newPassword);
  await user.save();
}

/** Creates the first administrator from the .env values when no user exists yet. */
export async function ensureAdminUser() {
  const count = await User.countDocuments();
  if (count > 0) return null;

  const { name, email, password } = env.admin;
  if (!email || !password) {
    console.warn('No users exist and ADMIN_EMAIL / ADMIN_PASSWORD are not set. Nobody can sign in yet.');
    return null;
  }

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    passwordHash: await hashPassword(password),
    role: 'admin',
  });
  console.log(`Administrator account created for ${user.email}`);
  return user;
}
