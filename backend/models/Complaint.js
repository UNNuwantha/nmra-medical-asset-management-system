import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  complaintNumber: { type: String, unique: true, required: true },
  equipment: { type: mongoose.Schema.Types.ObjectId, ref: 'Equipment', required: true },
  division: { type: mongoose.Schema.Types.ObjectId, ref: 'Division' },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  subject: { type: String, required: true }, description: { type: String, required: true },
  priority: { type: String, enum: ['Critical','High','Medium','Low'], default: 'Medium' },
  status: { type: String, enum: ['Not Working','Out of order','Condemned'], default: 'Not Working' },
  reportedAt: { type: Date, default: Date.now }, resolvedAt: Date, attachments: [String]
}, { timestamps: true });
export default mongoose.model('Complaint', schema);
