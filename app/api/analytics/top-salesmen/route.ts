import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import { Dispatch } from '@/lib/db/models/Dispatch';
import { getSessionFromRequest } from '@/lib/auth/jwt';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized: Admin required' }, { status: 403 });
    }

    await connectDB();

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const topSalesmen = await Dispatch.aggregate([
      { $match: { dispatchedAt: { $gte: startOfMonth } } },
      {
        $group: {
          _id: '$recipientId',
          totalValue: { $sum: '$totalValue' },
          dispatchCount: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'salesman',
        },
      },
      { $unwind: '$salesman' },
      {
        $project: {
          name: '$salesman.name',
          nameUrdu: '$salesman.nameUrdu',
          salesmanType: '$salesman.salesmanType',
          totalValue: 1,
          dispatchCount: 1,
        },
      },
      { $sort: { totalValue: -1 } },
      { $limit: 10 },
    ]);

    return NextResponse.json({ topSalesmen });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
