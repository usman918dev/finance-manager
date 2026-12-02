import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import { User } from '@/lib/db/models/User';
import { getSessionFromRequest } from '@/lib/auth/jwt';
import bcrypt from 'bcryptjs';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role');
    const activeOnly = searchParams.get('active') !== 'false';

    const filter: Record<string, any> = {};
    if (activeOnly) filter.isActive = true;
    if (role) filter.role = role;

    // Munshi needs to view salesmen to dispatch and receive payments
    if (session.role === 'munshi' && !role) {
      filter.role = 'salesman';
    }

    const users = await User.find(filter)
      .select('-passwordHash')
      .sort({ role: 1, name: 1 })
      .lean();

    return NextResponse.json({ users });
  } catch (error: any) {
    console.error('Error fetching users:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized: Admin required' }, { status: 403 });
    }

    const { name, nameUrdu, username, password, role, salesmanType, phone } = await request.json();

    if (!name || !nameUrdu || !username || !password || !role) {
      return NextResponse.json({ error: 'Required fields are missing' }, { status: 400 });
    }

    await connectDB();

    const existing = await User.findOne({ username: username.toLowerCase().trim() });
    if (existing) {
      return NextResponse.json({ error: 'Username is already taken' }, { status: 400 });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      name: name.trim(),
      nameUrdu: nameUrdu.trim(),
      username: username.toLowerCase().trim(),
      passwordHash,
      role,
      salesmanType: role === 'salesman' ? salesmanType || 'field' : null,
      phone: phone || '',
      isActive: true,
    });

    return NextResponse.json(
      {
        success: true,
        user: {
          _id: newUser._id,
          name: newUser.name,
          nameUrdu: newUser.nameUrdu,
          username: newUser.username,
          role: newUser.role,
          salesmanType: newUser.salesmanType,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
