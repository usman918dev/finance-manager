import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import { Inventory } from '@/lib/db/models/Inventory';
import { getSessionFromRequest } from '@/lib/auth/jwt';
import mongoose from 'mongoose';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionFromRequest(request);
    if (!session || (session.role !== 'munshi' && session.role !== 'admin')) {
      return NextResponse.json({ error: 'Unauthorized: Munshi or Admin access required' }, { status: 403 });
    }

    const { id } = await params;
    const { quantity } = await request.json();

    const newQty = Number(quantity);
    if (isNaN(newQty) || newQty < 0) {
      return NextResponse.json({ error: 'Quantity must be a non-negative number' }, { status: 400 });
    }

    await connectDB();

    const updated = await Inventory.findByIdAndUpdate(
      id,
      {
        $set: {
          quantity: newQty,
          lastUpdated: new Date(),
          updatedBy: new mongoose.Types.ObjectId(session.id),
        },
      },
      { new: true }
    );

    if (!updated) {
      return NextResponse.json({ error: 'Inventory record not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, inventory: updated });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
