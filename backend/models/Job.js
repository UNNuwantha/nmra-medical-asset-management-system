import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  jobNumber: { type: String, unique: true, required: true },
  jobDoneId: { type: String, unique: true, sparse: true },
  complaint: { type: mongoose.Schema.Types.ObjectId, ref: 'Complaint' },
  equipment: { type: mongoose.Schema.Types.ObjectId, ref: 'Equipment', required: true },
  assignedTechnician: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  jobType: { type: String, enum: ['Preventive Maintenance','Corrective Maintenance','Calibration','Inspection / Safety Check','Installation / Commissioning','Decommissioning / Condemnation'], required: true },
  status: { type: String, enum: ['Working','Not Working','Out of order','Work Done','Follow Up','Job Completed (by technicians)','Need to purchase a part (by technicians)','Need local agent from company','Condemned'], default: 'Working' },
  resolutionPath: { type: String, enum: ['Technician completed','Technician inventory / petty cash','Purchase request through procurement','Company local agent','Company quotation / BEC / PPC',''], default: '' },
  technicianCanComplete: { type: Boolean, default: false },
  purchaseReason: String,
  partSource: { type: String, enum: ['Technician inventory / petty cash','Cash request through procurement',''] },
  cashAmount: Number,
  warrantyStatus: { type: String, enum: ['Having warranties','Not having warranties','Unknown'], default: 'Unknown' },
  procurementOfficer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  companyName: String, quotationStatus: { type: String, enum: ['Not requested','Requested','Received','Delayed'], default: 'Not requested' },
  becDecision: { type: String, enum: ['Pending','Valid','Invalid'], default: 'Pending' },
  becRejectionReason: { type: String, enum: ['Wear & tear','End-user fault','Manufacturing fault','Power surge','Unforeseen event','Management fault','Other','Improper operation / misuse','Inadequate cleaning / decontamination','Unauthorized modification / repair','Failure to follow SOP / training','Poor preventive maintenance','Incorrect installation / commissioning','Overloading / excessive use','Flood / water ingress','Lightning / thunderstorm','Fire / smoke','Storm / wind damage','Accidental physical damage','Pest / rodent damage','Electrical supply instability',''], default: '' },
  becRejectionDetails: String,
  faultDivision: String,
  ppcStatus: { type: String, enum: ['Not started','Pending','PO placed','Approved'], default: 'Not started' },
  condemnedReview: { type: Boolean, default: false },
  beyondEconomicalRepair: { type: Boolean, default: false },
  findings: String, workDone: String, partsUsed: [{ part: { type: mongoose.Schema.Types.ObjectId, ref: 'Part' }, quantity: Number }],
  startDate: Date, completedDate: Date, estimatedCost: Number, actualCost: Number, remarks: String
}, { timestamps: true });
schema.pre('validate', function() {
  if (this.becDecision === 'Invalid' && !this.becRejectionReason) throw new Error('BEC rejection reason is required');
  if (this.becRejectionReason === 'Other' && !this.becRejectionDetails) throw new Error('Describe the Other rejection reason');
  if (this.status === 'Job Completed (by technicians)' || this.status === 'Work Done') {
    if (!this.jobDoneId) this.jobDoneId = `JD-${Date.now()}-${Math.floor(Math.random()*9000+1000)}`;
    if (!this.completedDate) this.completedDate = new Date();
  }
});
export default mongoose.model('Job', schema);
