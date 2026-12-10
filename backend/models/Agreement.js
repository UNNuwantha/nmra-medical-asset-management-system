import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  agreementNumber: { type: String, required: true, unique: true },
  title: { type: String, required: true }, provider: String,
  equipment: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Equipment' }],
  division: { type: mongoose.Schema.Types.ObjectId, ref: 'Division' },
  type: { type: String, enum: ['Warranty','Service Agreement','Maintenance Contract'], default: 'Service Agreement' },
  startDate: Date, endDate: Date, value: Number, contactDetails: String, terms: String,
  status: { type: String, enum: ['Active','Expired','Terminated'], default: 'Active' }
}, { timestamps: true });
export default mongoose.model('Agreement', schema);
