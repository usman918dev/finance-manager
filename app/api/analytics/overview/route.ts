import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import { Dispatch } from '@/lib/db/models/Dispatch';
import { Transaction } from '@/lib/db/models/Transaction';
import { User } from '@/lib/db/models/User';
import { getSessionFromRequest } from '@/lib/auth/jwt';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    if (!session || (session.role !== 'admin' && session.role !== 'munshi')) {
      return NextResponse.json({ error: 'Unauthorized: Admin or Munshi required' }, { status: 403 });
    }

    await connectDB();

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    // 1. Total Dispatched (This Month)
    const monthDispatches = await Dispatch.aggregate([
      { $match: { dispatchedAt: { $gte: startOfMonth, $lte: endOfMonth } } },
      { $group: { _id: null, total: { $sum: '$totalValue' }, count: { $sum: 1 } } },
    ]);
    const totalDispatchedMonth = monthDispatches[0]?.total || 0;

    // 2. Total Collected (This Month)
    const monthPayments = await Transaction.aggregate([
      {
        $match: {
          transactionDate: { $gte: startOfMonth, $lte: endOfMonth },
          type: 'payment_received',
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]);
    const totalCollectedMonth = monthPayments[0]?.total || 0;

    // 3. Outstanding Debt (All Time across all salesmen)
    const allDispatches = await Dispatch.aggregate([
      { $group: { _id: null, total: { $sum: '$totalValue' } } },
    ]);
    const allPayments = await Transaction.aggregate([
      { $match: { type: 'payment_received' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const grandDispatched = allDispatches[0]?.total || 0;
    const grandPaid = allPayments[0]?.total || 0;
    const outstandingDebtAllTime = Math.max(0, grandDispatched - grandPaid);

    // 4. Shop Revenue (This Month) - Find shop accounts
    const shopUsers = await User.find({ salesmanType: 'shop' }).select('_id');
    const shopUserIds = shopUsers.map((u) => u._id);

    const shopPayments = await Transaction.aggregate([
      {
        $match: {
          relatedUserId: { $in: shopUserIds },
          transactionDate: { $gte: startOfMonth, $lte: endOfMonth },
          type: 'payment_received',
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const shopRevenueMonth = shopPayments[0]?.total || 0;

    return NextResponse.json({
      kpis: {
        totalDispatchedMonth,
        totalCollectedMonth,
        outstandingDebtAllTime,
        shopRevenueMonth,
      },
    });
  } catch (error: any) {
    console.error('Analytics overview error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
