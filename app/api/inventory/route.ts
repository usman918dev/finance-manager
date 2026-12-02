import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import { Inventory } from '@/lib/db/models/Inventory';
import { Product } from '@/lib/db/models/Product';
import { getSessionFromRequest } from '@/lib/auth/jwt';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    // Fetch all active products
    const products = await Product.find({ isActive: true }).sort({ category: 1, name: 1 }).lean();
    
    // Fetch all inventory records
    const inventoryRecords = await Inventory.find().lean();
    const inventoryMap = new Map<string, any>();
    inventoryRecords.forEach((inv) => {
      inventoryMap.set(inv.productId.toString(), inv);
    });

    // Merge product details with inventory
    const inventory = products.map((prod) => {
      const inv = inventoryMap.get(prod._id.toString());
      return {
        _id: inv?._id?.toString() || null,
        productId: prod._id.toString(),
        productName: prod.name,
        productNameUrdu: prod.nameUrdu,
        category: prod.category,
        unit: prod.unit,
        wholesalePrice: prod.wholesalePrice,
        retailPrice: prod.retailPrice,
        quantity: inv ? inv.quantity : 0,
        lastUpdated: inv ? inv.lastUpdated : null,
      };
    });

    return NextResponse.json({ inventory });
  } catch (error: any) {
    console.error('Inventory GET error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
