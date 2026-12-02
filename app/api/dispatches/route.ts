import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import { Dispatch } from '@/lib/db/models/Dispatch';
import { Inventory } from '@/lib/db/models/Inventory';
import { Product } from '@/lib/db/models/Product';
import { User } from '@/lib/db/models/User';
import { getSessionFromRequest } from '@/lib/auth/jwt';
import { createDispatchSchema } from '@/lib/validations/dispatch.schema';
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
    const recipientId = searchParams.get('recipientId');
    const latestOnly = searchParams.get('latest') === 'true';

    const filter: Record<string, any> = {};

    // If logged in as salesman, restrict strictly to their own dispatches
    if (session.role === 'salesman') {
      filter.recipientId = new mongoose.Types.ObjectId(session.id);
    } else if (recipientId) {
      if (!mongoose.Types.ObjectId.isValid(recipientId)) {
        return NextResponse.json({ error: 'Invalid recipient ID' }, { status: 400 });
      }
      filter.recipientId = new mongoose.Types.ObjectId(recipientId);
    }

    const dispatches = await Dispatch.find(filter)
      .sort({ dispatchedAt: -1 })
      .limit(latestOnly ? 1 : 0)
      .populate('recipientId', 'name nameUrdu username salesmanType')
      .populate('dispatchedBy', 'name username')
      .lean();

    return NextResponse.json({ dispatches });
  } catch (error: any) {
    console.error('Error fetching dispatches:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    if (!session || (session.role !== 'munshi' && session.role !== 'admin')) {
      return NextResponse.json({ error: 'Unauthorized: Munshi or Admin required' }, { status: 403 });
    }

    const body = await request.json();
    const validated = createDispatchSchema.parse(body);

    await connectDB();

    // Verify recipient exists and is salesman
    const recipient = await User.findById(validated.recipientId);
    if (!recipient || recipient.role !== 'salesman') {
      return NextResponse.json({ error: 'Recipient must be an active salesman or shop account' }, { status: 400 });
    }

    // Record the dispatch even when stock is insufficient; the resulting negative
    // inventory makes the shortfall visible until more stock is entered.
    for (const item of validated.items) {
      await Inventory.findOneAndUpdate(
        { productId: new mongoose.Types.ObjectId(item.productId) },
        {
          $inc: { quantity: -item.quantity },
          $set: {
            lastUpdated: new Date(),
            updatedBy: new mongoose.Types.ObjectId(session.id),
          },
          $setOnInsert: { unit: item.unit },
        },
        { upsert: true }
      );
    }

    // Generate unique sequential dispatch number
    const count = await Dispatch.countDocuments();
    const year = new Date().getFullYear();
    const dispatchNumber = `DSP-${year}-${String(count + 1).padStart(4, '0')}`;

    const totalValue = validated.items.reduce((sum, it) => sum + it.lineTotal, 0);

    const dispatch = await Dispatch.create({
      dispatchNumber,
      recipientId: new mongoose.Types.ObjectId(validated.recipientId),
      dispatchedBy: new mongoose.Types.ObjectId(session.id),
      items: validated.items.map((it) => ({
        productId: new mongoose.Types.ObjectId(it.productId),
        productName: it.productName,
        quantity: it.quantity,
        unit: it.unit,
        wholesalePrice: it.wholesalePrice,
        lineTotal: it.lineTotal,
      })),
      totalValue,
      status: 'confirmed',
      notes: validated.notes || '',
      dispatchedAt: new Date(),
    });

    return NextResponse.json({ success: true, dispatch }, { status: 201 });
  } catch (error: any) {
    console.error('Create dispatch error:', error);
    return NextResponse.json({ error: error.message || 'Validation failed' }, { status: 400 });
  }
}
