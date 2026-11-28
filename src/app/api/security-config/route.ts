import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const configuredKey =
    process.env.TURNSTILE_SITE_KEY || process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '';
  const cleanKey = configuredKey.includes('replace-') ? '' : configuredKey.trim();
  const turnstileRequired = process.env.TURNSTILE_REQUIRED === 'true' && Boolean(cleanKey);

  return NextResponse.json(
    {
      turnstileRequired,
      turnstileSiteKey: turnstileRequired ? cleanKey : '',
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
