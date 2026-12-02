import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IProduct extends Document {
  name: string;
  nameUrdu: string;
  unit: 'kg' | 'piece' | 'dozen' | 'tray';
  wholesalePrice: number;
  retailPrice: number;
  category: 'sweets' | 'bread' | 'savory' | 'other';
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    name:           { type: String, required: true, trim: true },
    nameUrdu:       { type: String, required: true, trim: true },
    unit:           { type: String, enum: ['kg', 'piece', 'dozen', 'tray'], required: true },
    wholesalePrice: { type: Number, required: true, min: 0 },
    retailPrice:    { type: Number, required: true, min: 0 },
    category:       { type: String, enum: ['sweets', 'bread', 'savory', 'other'], required: true },
    isActive:       { type: Boolean, default: true },
  },
  { timestamps: true }
);

ProductSchema.index({ category: 1, isActive: 1 });

export const Product: Model<IProduct> =
  mongoose.models.Product ?? mongoose.model<IProduct>('Product', ProductSchema);
