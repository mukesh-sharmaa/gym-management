import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorized } from '@/lib/auth';
import prisma from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function POST(request) {
  const user = await getCurrentUser(request);
  if (!user) return unauthorized();

  const { currentPassword, newPassword } = await request.json();

  if (newPassword.length < 8) {
    return NextResponse.json(
      { error: 'New password must be at least 8 characters long' },
      { status: 400 }
    );
  }

  if (!(await bcrypt.compare(currentPassword, user.password))) {
    return NextResponse.json({ error: 'Current password is incorrect' }, { status: 400 });
  }

  if (await bcrypt.compare(newPassword, user.password)) {
    return NextResponse.json(
      { error: 'New password must be different from the current password' },
      { status: 400 }
    );
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { password: await bcrypt.hash(newPassword, 10) },
  });

  return NextResponse.json('Password changed successfully');
}
