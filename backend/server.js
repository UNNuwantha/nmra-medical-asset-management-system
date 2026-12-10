import dotenv from 'dotenv';
dotenv.config();
import app from './app.js';
import connectDB from './config/database.js';
import { ensureAdmin } from './scripts/ensureAdmin.js';

const PORT = process.env.PORT || 5000;
try {
  await connectDB();
  await ensureAdmin();
  app.listen(PORT, () => console.log(`NMRA API running on port ${PORT}`));
} catch (error) {
  console.error('Startup failed:', error.message);
  process.exit(1);
}
