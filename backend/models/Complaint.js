import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  complaintNumber: { type: String, unique: true, required: true },
  equipment: { type: mongoose.Schema.Types.ObjectId, ref: 'Equipment' },
  unlistedEquipment: { type: Boolean, default: false },
  equipmentDescription: String, equipmentLocation: String,
  division: { type: mongoose.Schema.Types.ObjectId, ref: 'Division' },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  subject: { type: String, required: true }, description: { type: String, required: true },
  priority: { type: String, enum: ['Critical','High','Medium','Low'], default: 'Medium' },
  status: { type: String, enum: ['Submitted','Pending Department Head','Accepted','Not Accepted','Assigned to technicians','Need local agent from company','Need to purchase a part (by technicians)','Resolved','Not Working','Out of order','Condemned'], default: 'Submitted' },
  warrantyStatus: { type: String, enum: ['Having warranties','Not having warranties','Unknown'], default: 'Unknown' },
  workflowRoute: { type: String, enum: ['Local agent through procurement','Local technicians','Technician part purchase',''], default: '' },
  departmentHeadDecision: { type: String, enum: ['Pending','Accepted','Not Accepted'], default: 'Pending' },
  departmentHead: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, departmentHeadName: String, serviceAgreementReference: String,
  decisionDate: Date, decisionRemarks: String,
  serviceAgreement: { type: mongoose.Schema.Types.ObjectId, ref: 'Agreement' },
  reportedAt: { type: Date, default: Date.now }, resolvedAt: Date, attachments: [String]
}, { timestamps: true });
schema.pre('validate', function() {
 if (this.unlistedEquipment && !this.equipmentDescription) throw new Error('Equipment description is required for unlisted equipment');
 if (this.warrantyStatus === 'Having warranties') this.workflowRoute = 'Local agent through procurement';
 if (this.warrantyStatus === 'Not having warranties' && !this.workflowRoute) this.workflowRoute = 'Local technicians';
});
export default mongoose.model('Complaint', schema);
