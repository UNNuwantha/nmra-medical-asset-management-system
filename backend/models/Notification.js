import mongoose from 'mongoose';
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  title: { type: String, required: true }, message: { type: String, required: true },
  type: { type: String, enum: ['info','warning','success','error'], default: 'info' },
  read: { type: Boolean, default: false }, link: String
}, { timestamps: true });
export default mongoose.model('Notification', schema);
