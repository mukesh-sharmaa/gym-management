import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorized } from '@/lib/auth';
import prisma from '@/lib/db';

export async function GET(request) {
  const user = await getCurrentUser(request);
  if (!user) return unauthorized();

  const members = await prisma.member.findMany({
    where: { userId: user.id },
    include: { plan: true },
  });
  return NextResponse.json(members);
}

export async function POST(request) {
  const user = await getCurrentUser(request);
  if (!user) return unauthorized();

  const { name, email, phone, planId, startDate, endDate } = await request.json();

  if (!planId) return NextResponse.json({ error: 'planId is required' }, { status: 400 });

  const plan = await prisma.plan.findFirst({ where: { id: parseInt(planId), userId: user.id } });
  if (!plan) return NextResponse.json({ error: 'Plan not found' }, { status: 400 });

  const start = new Date(startDate);
  let end;
  if (endDate) {
    end = new Date(endDate);
  } else {
    end = new Date(start);
    end.setMonth(end.getMonth() + plan.durationInMonths);
  }

  const member = await prisma.member.create({
    data: { name, email: email || null, phone, userId: user.id, planId: plan.id, startDate: start, endDate: end },
    include: { plan: true },
  });

  return NextResponse.json(member);
}
