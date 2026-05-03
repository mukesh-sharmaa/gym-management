import { NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function GET() {
  let dbStatus = 'UP';
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    dbStatus = 'DOWN';
  }

  return NextResponse.json({
    status: dbStatus === 'UP' ? 'UP' : 'DEGRADED',
    timestamp: new Date().toISOString(),
    service: 'Gym Management API',
    database: dbStatus,
  });
}
