import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  assetNumber: { type: String, required: true, unique: true, trim: true, uppercase: true },
  name: { type: String, required: true, trim: true }, category: String, manufacturer: String,
  model: String, serialNumber: String, description: String,
  division: { type: mongoose.Schema.Types.ObjectId, ref: 'Division' },
  location: String, purchaseDate: Date, purchaseCost: Number, supplier: String,
  warrantyEnd: Date, status: { type: String, enum: ['Working','Out of order','Condemned','Condemmed'], default: 'Working' },
  condition: { type: String, enum: ['New','Good','Fair','Poor','Damaged'], default: 'Good' },
  personalFileUrl: String, personalFileName: String, procurementRecords: [{ title: String, documentUrl: String, documentDate: Date, notes: String }],
  assignedTo: String, notes: String, createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });
export default mongoose.model('Equipment', schema);
