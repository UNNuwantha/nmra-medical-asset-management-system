import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  partCode: { type: String, required: true, unique: true, uppercase: true },
  name: { type: String, required: true }, description: String, category: String,
  quantity: { type: Number, default: 0, min: 0 }, reorderLevel: { type: Number, default: 0 },
  unit: { type: String, default: 'Unit' }, unitCost: Number, supplier: String, storageLocation: String
}, { timestamps: true });
export default mongoose.model('Part', schema);
