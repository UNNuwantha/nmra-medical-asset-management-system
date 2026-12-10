import mongoose from 'mongoose';
const options = { timestamps: true, versionKey: false };
export const schemaOptions = options;
export const ref = (model) => ({ type: mongoose.Schema.Types.ObjectId, ref: model });
