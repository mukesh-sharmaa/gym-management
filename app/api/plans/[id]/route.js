import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorized } from '@/lib/auth';
import prisma from '@/lib/db';

async function getPlan(id, userId) {
  return prisma.plan.findFirst({ where: { id: parseInt(id), userId } });
}

export async function GET(request, { params }) {
  const user = await getCurrentUser(request);
  if (!user) return unauthorized();

  const { id } = await params;
  const plan = await getPlan(id, user.id);
  if (!plan)
    return NextResponse.json({ error: `Plan not found with id: ${id}` }, { status: 404 });

  return NextResponse.json(plan);
}

export async function PUT(request, { params }) {
  const user = await getCurrentUser(request);
  if (!user) return unauthorized();

  const { id } = await params;
  const plan = await getPlan(id, user.id);
  if (!plan)
    return NextResponse.json({ error: `Plan not found with id: ${id}` }, { status: 404 });

  const { planName, durationInMonths, price } = await request.json();
  const data = {};

  if (planName !== undefined) data.planName = planName;
  if (durationInMonths !== undefined) {
    if (durationInMonths <= 0)
      return NextResponse.json({ error: '❌ Duration must be greater than 0' }, { status: 400 });
    data.durationInMonths = parseInt(durationInMonths);
  }
  if (price !== undefined) {
    if (price <= 0)
      return NextResponse.json({ error: '❌ Price must be greater than 0' }, { status: 400 });
    data.price = parseFloat(price);
  }

  await prisma.plan.update({ where: { id: plan.id }, data });
  return NextResponse.json('✅ Plan updated successfully');
}

export async function DELETE(request, { params }) {
  const user = await getCurrentUser(request);
  if (!user) return unauthorized();

  const { id } = await params;
  const plan = await getPlan(id, user.id);
  if (!plan)
    return NextResponse.json({ error: `Plan not found with id: ${id}` }, { status: 404 });

  await prisma.plan.delete({ where: { id: plan.id } });
  return NextResponse.json('🗑️ Plan deleted successfully');
}
