import { Schema, model } from 'mongoose';

const adminSetupSchema = new Schema(
  {
    _id: { type: String, required: true },
    completedAt: { type: Date, required: true },
  },
  { versionKey: false },
);
export const AdminSetup = model('AdminSetup', adminSetupSchema, 'admin_setup');
