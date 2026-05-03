import { NextResponse } from 'next/server';
import { getCurrentUser, unauthorized } from '@/lib/auth';
import prisma from '@/lib/db';

function parseDate(str) {
  if (!str) return null;
  str = str.trim();

  const patterns = [
    { re: /^(\d{4})-(\d{1,2})-(\d{1,2})$/, y: 1, m: 2, d: 3 },
    { re: /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/, y: 3, m: 2, d: 1 },
    { re: /^(\d{1,2})-(\d{1,2})-(\d{4})$/, y: 3, m: 2, d: 1 },
    { re: /^(\d{4})\/(\d{1,2})\/(\d{1,2})$/, y: 1, m: 2, d: 3 },
    { re: /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/, y: 3, m: 2, d: 1 },
  ];

  for (const { re, y, m, d } of patterns) {
    const match = str.match(re);
    if (match) {
      const date = new Date(parseInt(match[y]), parseInt(match[m]) - 1, parseInt(match[d]));
      if (!isNaN(date.getTime())) return date;
    }
  }

  const fallback = new Date(str);
  return isNaN(fallback.getTime()) ? null : fallback;
}

export async function POST(request) {
  const user = await getCurrentUser(request);
  if (!user) return unauthorized();

  const formData = await request.formData();
  const file = formData.get('file');
  if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 });

  const text = await file.text();
  const lines = text.split('\n').filter((l) => l.trim());
  if (lines.length < 2) return NextResponse.json({ error: 'CSV file has no data rows' }, { status: 400 });

  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
  let success = 0;
  const errors = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map((v) => v.trim().replace(/^"|"$/g, ''));
    const row = Object.fromEntries(headers.map((h, idx) => [h, values[idx] || '']));
    const rowNum = i + 1;
    const name = row['name'];

    try {
      if (!row['name']) throw new Error('Name is required');
      if (!row['phone']) throw new Error('Phone is required');
      if (!row['planid']) throw new Error('planId is required');
      if (!row['startdate']) throw new Error('startDate is required');
      if (!row['enddate']) throw new Error('endDate is required');

      const plan = await prisma.plan.findFirst({
        where: { id: parseInt(row['planid']), userId: user.id },
      });
      if (!plan) throw new Error(`Plan not found with id: ${row['planid']}`);

      const startDate = parseDate(row['startdate']);
      const endDate = parseDate(row['enddate']);
      if (!startDate) throw new Error('Invalid start date format');
      if (!endDate) throw new Error('Invalid end date format');

      await prisma.member.create({
        data: {
          name: row['name'],
          email: row['email'] || null,
          phone: row['phone'],
          userId: user.id,
          planId: plan.id,
          startDate,
          endDate,
        },
      });
      success++;
    } catch (e) {
      errors.push(`• Row ${rowNum} (Name: ${name || 'N/A'}): ${e.message}`);
    }
  }

  let message = `✅ Successfully imported: ${success}\n⚠️ Failed: ${errors.length}`;
  if (errors.length > 0) {
    message += '\n\nError details:\n' + errors.slice(0, 5).join('\n');
    if (errors.length > 5) message += `\n... and ${errors.length - 5} more errors`;
  }

  return NextResponse.json(message);
}
