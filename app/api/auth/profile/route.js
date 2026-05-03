import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorized } from '@/lib/auth';
import prisma from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function GET(request) {
  const user = await getCurrentUser(request);
  if (!user) return unauthorized();

  const { password, ...profile } = user;
  return NextResponse.json(profile);
}

export async function PUT(request) {
  const user = await getCurrentUser(request);
  if (!user) return unauthorized();

  const { adminName, phone, password, gymName, gymAddress, gymContactNumber } =
    await request.json();

  if (phone && phone !== user.phone) {
    const taken = await prisma.user.findFirst({ where: { phone, NOT: { id: user.id } } });
    if (taken) return NextResponse.json({ error: 'Phone already exists' }, { status: 400 });
  }

  const data = {};
  if (adminName !== undefined) data.adminName = adminName;
  if (phone !== undefined) data.phone = phone;
  if (gymName !== undefined) data.gymName = gymName;
  if (gymAddress !== undefined) data.gymAddress = gymAddress;
  if (gymContactNumber !== undefined) data.gymContactNumber = gymContactNumber;
  if (password) data.password = await bcrypt.hash(password, 10);

  await prisma.user.update({ where: { id: user.id }, data });
  return NextResponse.json('Profile updated successfully');
}
