import mongoose, { Schema, Document, Model, Types } from 'mongoose';

export interface ITransaction extends Document {
  type: 'payment_received' | 'return_credit';
  relatedUserId: Types.ObjectId; // salesman or shop
  receivedBy: Types.ObjectId;    // munshi or admin
  amount: number;
  paymentMethod: 'cash' | 'bank_transfer' | 'easypaisa';
  notes?: string;
  transactionDate: Date;
  createdAt: Date;
}

const TransactionSchema = new Schema<ITransaction>(
  {
    type:            { type: String, enum: ['payment_received', 'return_credit'], required: true, default: 'payment_received' },
    relatedUserId:   { type: Schema.Types.ObjectId, ref: 'User', required: true },
    receivedBy:      { type: Schema.Types.ObjectId, ref: 'User', required: true },
    amount:          { type: Number, required: true, min: 0 },
    paymentMethod:   { type: String, enum: ['cash', 'bank_transfer', 'easypaisa'], default: 'cash', required: true },
    notes:           { type: String, default: '' },
    transactionDate: { type: Date, default: Date.now },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

TransactionSchema.index({ relatedUserId: 1, transactionDate: -1 });
TransactionSchema.index({ transactionDate: -1 });
TransactionSchema.index({ type: 1 });

export const Transaction: Model<ITransaction> =
  mongoose.models.Transaction ?? mongoose.model<ITransaction>('Transaction', TransactionSchema);
