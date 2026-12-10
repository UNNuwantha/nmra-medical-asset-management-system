import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  referenceNumber: { type: String, required: true, unique: true },
  equipment: { type: mongoose.Schema.Types.ObjectId, ref: 'Equipment' },
  description: { type: String, required: true },
  division: { type: mongoose.Schema.Types.ObjectId, ref: 'Division' },
  requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  estimatedValue: Number, supplier: String, poNumber: String,
  stage: { type: String, enum: ['Request Raised','Under Review','TEC','Approval Pending','PO Issued','Goods Arrived','Inspection','Completed','Cancelled'], default: 'Request Raised' },
  requestDate: { type: Date, default: Date.now }, expectedDate: Date, receivedDate: Date, notes: String
}, { timestamps: true });
export default mongoose.model('Procurement', schema);
