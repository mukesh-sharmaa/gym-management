import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { generateToken } from '@/lib/jwt';
import bcrypt from 'bcryptjs';

export async function POST(request) {
  const { emailOrPhone, password } = await request.json();

  const user = await prisma.user.findFirst({
    where: { OR: [{ email: emailOrPhone }, { phone: emailOrPhone }] },
  });

  if (!user) {
    return NextResponse.json({ error: 'Invalid email/phone' }, { status: 401 });
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
  }

  const token = await generateToken(user.email);
  return NextResponse.json({ message: 'Login successful', adminName: user.adminName, token });
}
