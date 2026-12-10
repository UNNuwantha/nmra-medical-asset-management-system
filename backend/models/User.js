import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['Super Administrator','NMRA Administrator','Biomedical Engineer','Technician','Procurement Officer','Inventory Officer','Department Head','Auditor','admin','bme','technician','procurement','division_user','viewer'], default: 'viewer' },
  division: { type: mongoose.Schema.Types.ObjectId, ref: 'Division', default: null },
  phone: String, active: { type: Boolean, default: true }, lastLogin: Date
}, { timestamps: true });
export default mongoose.model('User', schema);
