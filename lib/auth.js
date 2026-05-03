import { verifyToken } from './jwt';
import prisma from './db';

export async function getCurrentUser(request) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader?.startsWith('Bearer ')) return null;

  const token = authHeader.slice(7);
  try {
    const payload = await verifyToken(token);
    const user = await prisma.user.findUnique({ where: { email: payload.sub } });
    return user;
  } catch {
    return null;
  }
}

export function unauthorized() {
  return Response.json({ error: 'Unauthorized' }, { status: 401 });
}
