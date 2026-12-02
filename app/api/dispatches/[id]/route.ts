import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import { Dispatch } from '@/lib/db/models/Dispatch';
import { getSessionFromRequest } from '@/lib/auth/jwt';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionFromRequest(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    await connectDB();

    const dispatch = await Dispatch.findById(id)
      .populate('recipientId', 'name nameUrdu username salesmanType phone')
      .populate('dispatchedBy', 'name username')
      .lean();

    if (!dispatch) {
      return NextResponse.json({ error: 'Dispatch not found' }, { status: 404 });
    }

    // Salesman can only view their own dispatches
    if (session.role === 'salesman' && (dispatch.recipientId as any)?._id?.toString() !== session.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json({ dispatch });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
