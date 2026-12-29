import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  referenceNumber: { type: String, required: true, unique: true },
  equipment: { type: mongoose.Schema.Types.ObjectId, ref: 'Equipment' },
  job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' },
  agreement: { type: mongoose.Schema.Types.ObjectId, ref: 'Agreement' },
  description: { type: String, required: true },
  division: { type: mongoose.Schema.Types.ObjectId, ref: 'Division' },
  requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  estimatedValue: Number, supplier: String, poNumber: String,
  stage: { type: String, enum: ['Request Raised','Under Review','Quotation requested','Quotation retrieval','Quotation received','BEC','BEC Valid','BEC Invalid','PPC / PO Placement','PO Issued','Goods Arrived','Inspection','Accepted by company','Completed','Cancelled'], default: 'Request Raised' },
  quotationDocumentUrl: String, requestLetterUrl: String, receiptLetterUrl: String, acceptanceLetterUrl: String,
  becDecision: { type: String, enum: ['Pending','Valid','Invalid'], default: 'Pending' }, becRejectionReason: String, becRejectionDetails: String,
  requestDate: { type: Date, default: Date.now }, expectedDate: Date, receivedDate: Date, notes: String
}, { timestamps: true });
schema.pre('validate', function() {
 if (this.becDecision === 'Invalid' && !this.becRejectionReason) throw new Error('BEC rejection reason is required');
 if (this.becRejectionReason === 'Other' && !this.becRejectionDetails) throw new Error('Describe the Other rejection reason');
});
export default mongoose.model('Procurement', schema);
