import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function POST(request) {
  const { adminName, email, phone, password, gymName, gymAddress, gymContactNumber } =
    await request.json();

  if (await prisma.user.findUnique({ where: { email } })) {
    return NextResponse.json({ error: 'Email already exists' }, { status: 400 });
  }
  if (await prisma.user.findUnique({ where: { phone } })) {
    return NextResponse.json({ error: 'Phone already exists' }, { status: 400 });
  }

  await prisma.user.create({
    data: {
      adminName,
      email,
      phone,
      password: await bcrypt.hash(password, 10),
      gymName,
      gymAddress,
      gymContactNumber,
      role: 'ADMIN',
    },
  });

  return NextResponse.json('User registered successfully');
}
