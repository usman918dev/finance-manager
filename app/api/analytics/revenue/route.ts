import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import { Dispatch } from '@/lib/db/models/Dispatch';
import { Transaction } from '@/lib/db/models/Transaction';
import { getSessionFromRequest } from '@/lib/auth/jwt';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized: Admin required' }, { status: 403 });
    }

    await connectDB();

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    thirtyDaysAgo.setHours(0, 0, 0, 0);

    // Group dispatches by date (YYYY-MM-DD)
    const dispatchesByDay = await Dispatch.aggregate([
      { $match: { dispatchedAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$dispatchedAt' } },
          dispatched: { $sum: '$totalValue' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Group collections by date (YYYY-MM-DD)
    const collectionsByDay = await Transaction.aggregate([
      {
        $match: {
          transactionDate: { $gte: thirtyDaysAgo },
          type: 'payment_received',
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$transactionDate' } },
          collected: { $sum: '$amount' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Merge by date
    const dateMap = new Map<string, { date: string; dispatched: number; collected: number }>();

    // Seed all 30 days
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      dateMap.set(key, { date: key, dispatched: 0, collected: 0 });
    }

    dispatchesByDay.forEach((item) => {
      if (dateMap.has(item._id)) {
        dateMap.get(item._id)!.dispatched = item.dispatched;
      }
    });

    collectionsByDay.forEach((item) => {
      if (dateMap.has(item._id)) {
        dateMap.get(item._id)!.collected = item.collected;
      }
    });

    const chartData = Array.from(dateMap.values());

    return NextResponse.json({ chartData });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
