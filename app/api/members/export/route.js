import { getCurrentUser, unauthorized } from '@/lib/auth';
import prisma from '@/lib/db';

export async function GET(request) {
  const user = await getCurrentUser(request);
  if (!user) return unauthorized();

  const members = await prisma.member.findMany({
    where: { userId: user.id },
    include: { plan: true },
  });

  const rows = [
    ['ID', 'Name', 'Email', 'Phone', 'Plan', 'Start Date', 'End Date'],
    ...members.map((m) => [
      m.id,
      m.name,
      m.email || '',
      m.phone,
      m.plan.planName,
      new Date(m.startDate).toISOString().split('T')[0],
      new Date(m.endDate).toISOString().split('T')[0],
    ]),
  ];

  const csv = rows.map((r) => r.join(',')).join('\n');

  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename="members.csv"',
    },
  });
}
