import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  action: { type: String, required: true }, entity: String, entityId: String,
  details: String, ipAddress: String
}, { timestamps: true });
export default mongoose.model('AuditLog', schema);
