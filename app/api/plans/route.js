import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorized } from '@/lib/auth';
import prisma from '@/lib/db';

export async function GET(request) {
  const user = await getCurrentUser(request);
  if (!user) return unauthorized();

  const plans = await prisma.plan.findMany({ where: { userId: user.id } });
  return NextResponse.json(plans);
}

export async function POST(request) {
  const user = await getCurrentUser(request);
  if (!user) return unauthorized();

  const { planName, durationInMonths, price } = await request.json();

  if (!planName?.trim())
    return NextResponse.json({ error: '❌ Plan name is required' }, { status: 400 });
  if (!durationInMonths || durationInMonths <= 0)
    return NextResponse.json({ error: '❌ Duration must be greater than 0' }, { status: 400 });
  if (!price || price <= 0)
    return NextResponse.json({ error: '❌ Price must be greater than 0' }, { status: 400 });

  const plan = await prisma.plan.create({
    data: {
      planName,
      durationInMonths: parseInt(durationInMonths),
      price: parseFloat(price),
      userId: user.id,
    },
  });

  return NextResponse.json(`✅ Plan created successfully with ID: ${plan.id}`);
}
