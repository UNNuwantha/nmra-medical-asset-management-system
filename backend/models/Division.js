import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  code: { type: String, trim: true, uppercase: true },
  type: { type: String, enum: ['Biological','Chemical','Micro','Micro Biological'], default: 'Biological' },
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Division', default: null },
  address: String, contactPerson: String, phone: String, active: { type: Boolean, default: true }
}, { timestamps: true });
export default mongoose.model('Division', schema);
