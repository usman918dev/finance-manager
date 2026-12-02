import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUser extends Document {
  name: string;
  nameUrdu: string;
  username: string;
  passwordHash: string;
  role: 'admin' | 'munshi' | 'salesman';
  salesmanType: 'field' | 'shop' | null;
  phone?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name:         { type: String, required: true, trim: true },
    nameUrdu:     { type: String, required: true, trim: true },
    username:     { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role:         { type: String, enum: ['admin', 'munshi', 'salesman'], required: true },
    salesmanType: { type: String, enum: ['field', 'shop', null], default: null },
    phone:        { type: String },
    isActive:     { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Index for fast lookups
UserSchema.index({ role: 1, isActive: 1 });
UserSchema.index({ username: 1 });

export const User: Model<IUser> =
  mongoose.models.User ?? mongoose.model<IUser>('User', UserSchema);
