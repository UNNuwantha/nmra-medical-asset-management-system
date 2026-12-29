import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  agreementNumber: { type: String, required: true, unique: true },
  title: { type: String, required: true }, provider: String,
  equipment: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Equipment' }],
  division: { type: mongoose.Schema.Types.ObjectId, ref: 'Division' },
  type: { type: String, enum: ['Warranty','CMC','AMC','One-time service','Service by in-house technicians','Service Agreement','Maintenance Contract'], default: 'Service Agreement' },
  requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  requesterRole: String,
  bmetApproval: { type: String, enum: ['Not required','Pending','Approved','Rejected'], default: 'Pending' },
  bmetApprover: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  procurementOfficer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  procurementStage: { type: String, enum: ['Not started','Quotation requested','Quotation received','BEC pending','BEC valid','BEC invalid','PPC / PO placement','Accepted by company','Completed'], default: 'Not started' },
  serviceFrequency: { type: String, enum: ['Yearly','Quarterly','Every 4 months','Half-yearly','Custom','Per service'], default: 'Yearly' },
  servicesPerYear: Number, yearlyServiceLimit: Number, serviceRecords: [{ serviceDate: Date, description: String, performedBy: String, reference: String }],
  startDate: Date, endDate: Date, value: Number, contactDetails: String, terms: String,
  status: { type: String, enum: ['Active','Expired','Terminated','Requested','Pending approval','Completed'], default: 'Active' }
}, { timestamps: true });
schema.pre('validate', function() {
 if (this.requesterRole === 'BMET' && this.bmetApproval === 'Pending') this.bmetApproval = 'Not required';
});
export default mongoose.model('Agreement', schema);
