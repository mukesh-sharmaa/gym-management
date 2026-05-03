import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorized } from '@/lib/auth';
import prisma from '@/lib/db';

export async function PUT(request, { params }) {
  const user = await getCurrentUser(request);
  if (!user) return unauthorized();

  const { id } = await params;
  const member = await prisma.member.findFirst({
    where: { id: parseInt(id), userId: user.id },
    include: { plan: true },
  });
  if (!member) return NextResponse.json({ error: 'Member not found' }, { status: 404 });

  const { planId, newEndDate } = await request.json();

  let plan = member.plan;
  if (planId) {
    plan = await prisma.plan.findFirst({ where: { id: parseInt(planId), userId: user.id } });
    if (!plan) return NextResponse.json({ error: 'Plan not found' }, { status: 400 });
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const oldEnd = new Date(member.endDate);
  oldEnd.setHours(0, 0, 0, 0);

  const newStart = today > oldEnd ? new Date(today) : new Date(oldEnd.setDate(oldEnd.getDate() + 1));

  let end;
  if (newEndDate) {
    end = new Date(newEndDate);
  } else {
    end = new Date(newStart);
    end.setMonth(end.getMonth() + plan.durationInMonths);
  }

  const updated = await prisma.member.update({
    where: { id: member.id },
    data: { planId: plan.id, startDate: newStart, endDate: end },
    include: { plan: true },
  });
  return NextResponse.json(updated);
}
