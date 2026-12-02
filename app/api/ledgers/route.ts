import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import { User } from '@/lib/db/models/User';
import { getSessionFromRequest } from '@/lib/auth/jwt';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (session.role === 'salesman') {
      return NextResponse.json({ error: 'Salesmen can only view their own ledger' }, { status: 403 });
    }

    await connectDB();

    const ledgers = await User.aggregate([
      {
        $match: { role: 'salesman', isActive: true },
      },
      {
        $lookup: {
          from: 'dispatches',
          localField: '_id',
          foreignField: 'recipientId',
          as: 'dispatches',
        },
      },
      {
        $lookup: {
          from: 'transactions',
          localField: '_id',
          foreignField: 'relatedUserId',
          as: 'payments',
        },
      },
      {
        $project: {
          _id: 1,
          name: 1,
          nameUrdu: 1,
          username: 1,
          salesmanType: 1,
          phone: 1,
          totalDispatched: { $sum: '$dispatches.totalValue' },
          totalPaid: { $sum: '$payments.amount' },
          outstandingBalance: {
            $subtract: [
              { $sum: '$dispatches.totalValue' },
              { $sum: '$payments.amount' },
            ],
          },
          lastDispatchDate: { $max: '$dispatches.dispatchedAt' },
          lastPaymentDate: { $max: '$payments.transactionDate' },
        },
      },
      {
        $addFields: {
          status: {
            $switch: {
              branches: [
                { case: { $gt: ['$outstandingBalance', 0] }, then: 'in_debt' },
                { case: { $lt: ['$outstandingBalance', 0] }, then: 'credit' },
              ],
              default: 'cleared',
            },
          },
        },
      },
      { $sort: { outstandingBalance: -1 } },
    ]);

    return NextResponse.json({ ledgers });
  } catch (error: any) {
    console.error('Ledgers aggregation error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
