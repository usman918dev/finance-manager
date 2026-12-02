import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IInventory extends Document {
  productId: Types.ObjectId;
  quantity: number;
  unit: string;
  lastUpdated: Date;
  updatedBy: Types.ObjectId;
}

const InventorySchema = new Schema<IInventory>(
  {
    productId:   { type: Schema.Types.ObjectId, ref: 'Product', required: true, unique: true },
    quantity:    { type: Number, required: true, default: 0 },
    unit:        { type: String, required: true },
    lastUpdated: { type: Date, default: Date.now },
    updatedBy:   { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: false }
);

InventorySchema.index({ productId: 1 });

export const Inventory: Model<IInventory> =
  mongoose.models.Inventory ?? mongoose.model<IInventory>('Inventory', InventorySchema);
