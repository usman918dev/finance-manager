import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import { Inventory } from '@/lib/db/models/Inventory';
import { Product } from '@/lib/db/models/Product';
import { getSessionFromRequest } from '@/lib/auth/jwt';
import mongoose from 'mongoose';

export async function POST(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    if (!session || (session.role !== 'munshi' && session.role !== 'admin')) {
      return NextResponse.json({ error: 'Unauthorized: Munshi or Admin access required' }, { status: 403 });
    }

    const body = await request.json();
    const items: Array<{ productId: string; quantity: number }> = Array.isArray(body.items)
      ? body.items
      : [{ productId: body.productId, quantity: body.quantity }];

    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'No items provided' }, { status: 400 });
    }

    await connectDB();

    const results = [];
    for (const item of items) {
      const qty = Number(item.quantity);
      if (isNaN(qty) || qty <= 0) continue;

      const product = await Product.findById(item.productId);
      if (!product) continue;

      const updated = await Inventory.findOneAndUpdate(
        { productId: new mongoose.Types.ObjectId(item.productId) },
        {
          $inc: { quantity: qty },
          $set: {
            unit: product.unit,
            lastUpdated: new Date(),
            updatedBy: new mongoose.Types.ObjectId(session.id),
          },
        },
        { upsert: true, new: true }
      );
      results.push(updated);
    }

    return NextResponse.json({ success: true, count: results.length, results });
  } catch (error: any) {
    console.error('Inventory Add error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
