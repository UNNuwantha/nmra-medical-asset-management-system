import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  jobNumber: { type: String, unique: true, required: true },
  complaint: { type: mongoose.Schema.Types.ObjectId, ref: 'Complaint' },
  equipment: { type: mongoose.Schema.Types.ObjectId, ref: 'Equipment', required: true },
  assignedTechnician: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  jobType: { type: String, enum: ['Preventive Maintenance','Corrective Maintenance','Calibration','Inspection / Safety Check','Installation / Commissioning','Decommissioning / Condemnation'], required: true },
  status: { type: String, enum: ['Working','Not Working','Out of order','Condemned'], default: 'Working' },
  findings: String, workDone: String, partsUsed: [{ part: { type: mongoose.Schema.Types.ObjectId, ref: 'Part' }, quantity: Number }],
  startDate: Date, completedDate: Date, estimatedCost: Number, actualCost: Number, remarks: String
}, { timestamps: true });
export default mongoose.model('Job', schema);
