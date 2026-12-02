import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface IDispatchItem {
  productId: Types.ObjectId;
  productName: string;
  quantity: number;
  unit: string;
  wholesalePrice: number;
  lineTotal: number;
}

export interface IDispatch extends Document {
  dispatchNumber: string;
  recipientId: Types.ObjectId;
  dispatchedBy: Types.ObjectId;
  items: IDispatchItem[];
  totalValue: number;
  status: 'pending' | 'confirmed' | 'returned';
  notes?: string;
  dispatchedAt: Date;
  createdAt: Date;
}

const DispatchItemSchema = new Schema<IDispatchItem>(
  {
    productId:      { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    productName:    { type: String, required: true },
    quantity:       { type: Number, required: true, min: 0.01 },
    unit:           { type: String, required: true },
    wholesalePrice: { type: Number, required: true, min: 0 },
    lineTotal:      { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const DispatchSchema = new Schema<IDispatch>(
  {
    dispatchNumber: { type: String, required: true, unique: true },
    recipientId:    { type: Schema.Types.ObjectId, ref: 'User', required: true },
    dispatchedBy:   { type: Schema.Types.ObjectId, ref: 'User', required: true },
    items:          { type: [DispatchItemSchema], required: true, default: [] },
    totalValue:     { type: Number, required: true, min: 0 },
    status:         { type: String, enum: ['pending', 'confirmed', 'returned'], default: 'confirmed' },
    notes:          { type: String, default: '' },
    dispatchedAt:   { type: Date, default: Date.now },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

DispatchSchema.index({ recipientId: 1, dispatchedAt: -1 });
DispatchSchema.index({ dispatchedAt: -1 });
DispatchSchema.index({ status: 1 });

export const Dispatch: Model<IDispatch> =
  mongoose.models.Dispatch ?? mongoose.model<IDispatch>('Dispatch', DispatchSchema);
