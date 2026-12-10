import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';

export async function register(req, res) {
  const { name, email, password, phone, role } = req.body;
  const registrationRoles=['Super Administrator','NMRA Administrator','Biomedical Engineer','Technician','Procurement Officer','Inventory Officer','Department Head','Auditor'];
  if (!name?.trim() || !email?.trim() || !password || !role) {
    return res.status(400).json({ message: 'Name, email, password and role are required' });
  }
  if (password.length < 10) {
    return res.status(400).json({ message: 'Password must contain at least 10 characters' });
  }
  if (!registrationRoles.includes(role)) {
    return res.status(400).json({ message: 'Invalid role selected' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (await User.exists({ email: normalizedEmail })) {
    return res.status(409).json({ message: 'An account with this email address already exists' });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: passwordHash,
    phone: phone?.trim() || undefined,
    role,
    active: false
  });

  res.status(201).json({
    message: 'Registration submitted successfully. Your account is pending administrator approval.'
  });
}

export async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password').populate('division', 'name code');
  if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ message: 'Invalid email or password' });
  if (!user.active) return res.status(403).json({ message: 'Your account is pending administrator approval' });
  user.lastLogin = new Date(); await user.save();
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });
  const safe = user.toObject(); delete safe.password;
  res.json({ token, user: safe });
}
export async function me(req, res) { res.json({ user: req.user }); }
