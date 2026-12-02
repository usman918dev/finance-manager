import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import { User } from '@/lib/db/models/User';
import { Dispatch } from '@/lib/db/models/Dispatch';
import { Transaction } from '@/lib/db/models/Transaction';
import { getSessionFromRequest } from '@/lib/auth/jwt';
import mongoose from 'mongoose';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const session = await getSessionFromRequest(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { userId } = await params;

    // Salesmen can only access their own ledger
    if (session.role === 'salesman' && session.id !== userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await connectDB();

    const userObjId = new mongoose.Types.ObjectId(userId);
    const user = await User.findById(userObjId).select('name nameUrdu username salesmanType phone').lean();
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Fetch all dispatches for this user
    const dispatches = await Dispatch.find({ recipientId: userObjId })
      .sort({ dispatchedAt: 1 })
      .lean();

    // Fetch all transactions for this user
    const transactions = await Transaction.find({ relatedUserId: userObjId })
      .sort({ transactionDate: 1 })
      .lean();

    // Merge into single chronological timeline
    type TimelineItem = {
      id: string;
      date: Date;
      type: 'dispatch' | 'payment' | 'return';
      description: string;
      reference?: string;
      debit: number;  // Dispatched (increases debt)
      credit: number; // Paid (decreases debt)
      runningBalance: number;
      method?: string;
      itemsCount?: number;
    };

    const combined: Array<{
      date: Date;
      item: any;
      kind: 'dispatch' | 'payment';
    }> = [];

    dispatches.forEach((d) => {
      combined.push({ date: new Date(d.dispatchedAt), item: d, kind: 'dispatch' });
    });

    transactions.forEach((t) => {
      combined.push({ date: new Date(t.transactionDate), item: t, kind: 'payment' });
    });

    // Sort ascending to compute running balance
    combined.sort((a, b) => a.date.getTime() - b.date.getTime());

    let runningBalance = 0;
    let totalDispatched = 0;
    let totalPaid = 0;

    const timeline: TimelineItem[] = combined.map((entry) => {
      if (entry.kind === 'dispatch') {
        const d = entry.item;
        totalDispatched += d.totalValue;
        runningBalance += d.totalValue;
        return {
          id: d._id.toString(),
          date: entry.date,
          type: 'dispatch',
          description: `Dispatch #${d.dispatchNumber}`,
          reference: d.dispatchNumber,
          debit: d.totalValue,
          credit: 0,
          runningBalance,
          itemsCount: d.items.length,
        };
      } else {
        const t = entry.item;
        totalPaid += t.amount;
        runningBalance -= t.amount;
        return {
          id: t._id.toString(),
          date: entry.date,
          type: t.type === 'return_credit' ? 'return' : 'payment',
          description: t.type === 'return_credit' ? 'Return Credit' : `Payment Received (${t.paymentMethod})`,
          reference: t.notes || undefined,
          debit: 0,
          credit: t.amount,
          runningBalance,
          method: t.paymentMethod,
        };
      }
    });

    // Reverse timeline so newest appears first for display
    const newestFirst = [...timeline].reverse();

    const outstandingBalance = totalDispatched - totalPaid;
    const status = outstandingBalance > 0 ? 'in_debt' : outstandingBalance < 0 ? 'credit' : 'cleared';

    return NextResponse.json({
      user,
      summary: {
        totalDispatched,
        totalPaid,
        outstandingBalance,
        status,
        lastDispatchDate: dispatches.length > 0 ? dispatches[dispatches.length - 1].dispatchedAt : null,
        lastPaymentDate: transactions.length > 0 ? transactions[transactions.length - 1].transactionDate : null,
      },
      timeline: newestFirst,
    });
  } catch (error: any) {
    console.error('Single ledger fetch error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
