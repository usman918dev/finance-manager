import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import { Transaction } from '@/lib/db/models/Transaction';
import { User } from '@/lib/db/models/User';
import { getSessionFromRequest } from '@/lib/auth/jwt';
import { transactionSchema } from '@/lib/validations/transaction.schema';
import mongoose from 'mongoose';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    const filter: Record<string, any> = {};

    if (session.role === 'salesman') {
      filter.relatedUserId = new mongoose.Types.ObjectId(session.id);
    } else if (userId) {
      filter.relatedUserId = new mongoose.Types.ObjectId(userId);
    }

    const transactions = await Transaction.find(filter)
      .sort({ transactionDate: -1 })
      .populate('relatedUserId', 'name nameUrdu username salesmanType')
      .populate('receivedBy', 'name username')
      .lean();

    return NextResponse.json({ transactions });
  } catch (error: any) {
    console.error('Error fetching transactions:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const validated = transactionSchema.parse(body);

    await connectDB();

    // Check permissions:
    // 1. Munshi and Admin can record payment for any salesman
    // 2. A shop salesman (salesmanType === 'shop') can record their own daily cash
    const isMunshiOrAdmin = session.role === 'munshi' || session.role === 'admin';
    const isShopSalesmanSelf = session.role === 'salesman' && session.salesmanType === 'shop' && validated.relatedUserId === session.id;

    if (!isMunshiOrAdmin && !isShopSalesmanSelf) {
      return NextResponse.json(
        { error: 'Unauthorized to record this transaction' },
        { status: 403 }
      );
    }

    // Verify target salesman exists
    const salesman = await User.findById(validated.relatedUserId);
    if (!salesman || salesman.role !== 'salesman') {
      return NextResponse.json({ error: 'Target user must be a salesman or shop account' }, { status: 400 });
    }

    const transaction = await Transaction.create({
      type: validated.type,
      relatedUserId: new mongoose.Types.ObjectId(validated.relatedUserId),
      receivedBy: new mongoose.Types.ObjectId(session.id),
      amount: validated.amount,
      paymentMethod: validated.paymentMethod,
      notes: validated.notes || '',
      transactionDate: validated.transactionDate ? new Date(validated.transactionDate) : new Date(),
    });

    return NextResponse.json({ success: true, transaction }, { status: 201 });
  } catch (error: any) {
    console.error('Record transaction error:', error);
    return NextResponse.json({ error: error.message || 'Validation failed' }, { status: 400 });
  }
}
