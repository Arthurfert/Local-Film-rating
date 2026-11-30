import { NextResponse } from 'next/server';
import { getEffectiveSecret, createSessionToken, createSessionCookie, checkSession } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  if (await checkSession()) {
    return NextResponse.json({ success: true });
  }

  // Le cookie ne doit être marqué Secure que si la requête arrive réellement
  // en HTTPS. En HTTP (IP LAN, VPN, Docker local), un cookie Secure est rejeté
  // par le navigateur et toutes les routes API répondraient 401.
  const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
  const secure = forwardedProto
    ? forwardedProto === 'https'
    : new URL(request.url).protocol === 'https:';

  const secret = await getEffectiveSecret();
  const token = createSessionToken(secret);
  const response = NextResponse.json({ success: true });
  const cookie = createSessionCookie(token, secure);
  response.cookies.set(cookie.name, cookie.value, cookie.options);
  return response;
}
