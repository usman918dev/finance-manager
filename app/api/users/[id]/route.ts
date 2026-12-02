import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db/mongoose';
import { User } from '@/lib/db/models/User';
import { getSessionFromRequest } from '@/lib/auth/jwt';
import bcrypt from 'bcryptjs';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionFromRequest(request);
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized: Admin required' }, { status: 403 });
    }

    const { id } = await params;
    const { name, nameUrdu, role, salesmanType, phone, isActive, newPassword } = await request.json();

    await connectDB();

    const updateFields: Record<string, any> = {};
    if (name !== undefined) updateFields.name = name.trim();
    if (nameUrdu !== undefined) updateFields.nameUrdu = nameUrdu.trim();
    if (role !== undefined) updateFields.role = role;
    if (salesmanType !== undefined) updateFields.salesmanType = salesmanType;
    if (phone !== undefined) updateFields.phone = phone;
    if (isActive !== undefined) updateFields.isActive = isActive;

    if (newPassword && newPassword.trim()) {
      const salt = await bcrypt.genSalt(10);
      updateFields.passwordHash = await bcrypt.hash(newPassword.trim(), salt);
    }

    const updatedUser = await User.findByIdAndUpdate(id, updateFields, { new: true }).select('-passwordHash');

    if (!updatedUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, user: updatedUser });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
