import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorized } from '@/lib/auth';
import prisma from '@/lib/db';

export async function PUT(request, { params }) {
  const user = await getCurrentUser(request);
  if (!user) return unauthorized();

  const { id } = await params;
  const member = await prisma.member.findFirst({
    where: { id: parseInt(id), userId: user.id },
  });
  if (!member) return NextResponse.json({ error: 'Member not found' }, { status: 404 });

  const { name, email, phone, planId, startDate, endDate } = await request.json();
  const data = {};

  if (name !== undefined) data.name = name;
  if (email !== undefined) data.email = email || null;
  if (phone !== undefined) data.phone = phone;

  if (planId) {
    const plan = await prisma.plan.findFirst({ where: { id: parseInt(planId), userId: user.id } });
    if (!plan) return NextResponse.json({ error: 'Plan not found' }, { status: 400 });
    data.planId = plan.id;

    if (startDate) {
      const start = new Date(startDate);
      data.startDate = start;
      data.endDate = endDate ? new Date(endDate) : new Date(start.setMonth(start.getMonth() + plan.durationInMonths));
    }
  } else {
    if (startDate) data.startDate = new Date(startDate);
    if (endDate) data.endDate = new Date(endDate);
  }

  const updated = await prisma.member.update({
    where: { id: member.id },
    data,
    include: { plan: true },
  });
  return NextResponse.json(updated);
}

export async function DELETE(request, { params }) {
  const user = await getCurrentUser(request);
  if (!user) return unauthorized();

  const { id } = await params;
  const member = await prisma.member.findFirst({
    where: { id: parseInt(id), userId: user.id },
  });
  if (!member) return NextResponse.json({ error: 'Member not found' }, { status: 404 });

  await prisma.member.delete({ where: { id: member.id } });
  return NextResponse.json('Member deleted');
}
