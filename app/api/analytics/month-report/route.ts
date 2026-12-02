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

    const { searchParams } = new URL(request.url);
    const now = new Date();
    const month = parseInt(searchParams.get('month') || String(now.getMonth() + 1), 10);
    const year = parseInt(searchParams.get('year') || String(now.getFullYear()), 10);

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);

    await connectDB();

    // 1. Dispatch Summary by Salesman
    const dispatchSummary = await Dispatch.aggregate([
      { $match: { dispatchedAt: { $gte: startDate, $lte: endDate } } },
      {
        $group: {
          _id: '$recipientId',
          totalDispatched: { $sum: '$totalValue' },
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'recipient',
        },
      },
      { $unwind: '$recipient' },
      {
        $project: {
          salesmanName: '$recipient.name',
          salesmanNameUrdu: '$recipient.nameUrdu',
          salesmanType: '$recipient.salesmanType',
          totalDispatched: 1,
          count: 1,
        },
      },
      { $sort: { totalDispatched: -1 } },
    ]);

    // 2. Collection Summary by Payment Method
    const collectionSummary = await Transaction.aggregate([
      {
        $match: {
          transactionDate: { $gte: startDate, $lte: endDate },
          type: 'payment_received',
        },
      },
      {
        $group: {
          _id: '$paymentMethod',
          totalAmount: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]);

    // 3. Shop Cash Log
    const shopUsers = await User.find({ salesmanType: 'shop' }).select('_id');
    const shopUserIds = shopUsers.map((u) => u._id);

    const shopCashLogs = await Transaction.find({
      relatedUserId: { $in: shopUserIds },
      transactionDate: { $gte: startDate, $lte: endDate },
      type: 'payment_received',
    })
      .sort({ transactionDate: 1 })
      .populate('relatedUserId', 'name nameUrdu')
      .populate('receivedBy', 'name')
      .lean();

    // 4. Outstanding Balances across all active salesmen
    const outstandingBalances = await User.aggregate([
      { $match: { role: 'salesman', isActive: true } },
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
          name: 1,
          nameUrdu: 1,
          salesmanType: 1,
          phone: 1,
          totalDispatched: { $sum: '$dispatches.totalValue' },
          totalPaid: { $sum: '$payments.amount' },
          outstanding: {
            $subtract: [
              { $sum: '$dispatches.totalValue' },
              { $sum: '$payments.amount' },
            ],
          },
        },
      },
      { $sort: { outstanding: -1 } },
    ]);

    // Totals
    const totalDispatchedMonth = dispatchSummary.reduce((sum, d) => sum + d.totalDispatched, 0);
    const totalCollectedMonth = collectionSummary.reduce((sum, c) => sum + c.totalAmount, 0);
    const totalOutstandingAll = outstandingBalances.reduce((sum, s) => sum + s.outstanding, 0);
    const netCashEstimate = totalCollectedMonth - Math.max(0, totalOutstandingAll);

    return NextResponse.json({
      period: { month, year, startDate, endDate },
      totals: {
        totalDispatchedMonth,
        totalCollectedMonth,
        totalOutstandingAll,
        netCashEstimate,
      },
      dispatchSummary,
      collectionSummary,
      shopCashLogs,
      outstandingBalances,
    });
  } catch (error: any) {
    console.error('Month report error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
