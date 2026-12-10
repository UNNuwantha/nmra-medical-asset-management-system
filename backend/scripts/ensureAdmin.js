import bcrypt from 'bcryptjs';
import { User } from '../models/index.js';
export async function ensureAdmin() {
  const exists = await User.countDocuments();
  if (exists) return;
  const email = (process.env.ADMIN_EMAIL || 'admin@nmra.gov.lk').toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!password || password.length < 12) throw new Error('Set ADMIN_PASSWORD to at least 12 characters in backend/.env');
  const hash = await bcrypt.hash(password, 12);
  await User.create({ name: process.env.ADMIN_NAME || 'System Administrator', email, password: hash, role: 'admin' });
  console.log(`Initial administrator created: ${email}`);
}
