import { NextResponse } from 'next/server';

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'https://carsale-1.onrender.com/api';
const apiPublicUrl = apiUrl.replace(/\/api\/?$/, '');
const UPSTREAM_TIMEOUT_MS = 25_000;
const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string; filename: string }> },
) {
  const { id, filename } = await context.params;
  if (!OBJECT_ID_PATTERN.test(id) || !filename || filename.includes('/') || filename.includes('..')) {
    return new NextResponse('Invalid image request', {
      status: 400,
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  const upstreamUrl = `${apiPublicUrl}/images/gridfs/${id}/${encodeURIComponent(filename)}`;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(upstreamUrl, {
        cache: 'no-store',
        signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
      });

      if (response.status === 404) {
        return new NextResponse('Image not found', {
          status: 404,
          headers: {
            'Cache-Control': 'public, max-age=60, s-maxage=60',
          },
        });
      }

      if (response.ok) {
        const buffer = await response.arrayBuffer();
        const contentType = response.headers.get('content-type') || 'application/octet-stream';
        return new NextResponse(buffer, {
          status: 200,
          headers: {
            'Content-Type': contentType,
            'Content-Length': String(buffer.byteLength),
            'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
            'CDN-Cache-Control': 'public, max-age=31536000, immutable',
            'Vercel-CDN-Cache-Control': 'public, max-age=31536000, immutable',
          },
        });
      }

      if (response.status < 500 && response.status !== 429) {
        return new NextResponse('Image unavailable', {
          status: response.status,
          headers: { 'Cache-Control': 'no-store' },
        });
      }
    } catch {
      // Transient timeout or cold-start error; retry once before returning 503.
    }

    if (attempt === 0) {
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
  }

  return new NextResponse('Image temporarily unavailable', {
    status: 503,
    headers: {
      'Cache-Control': 'no-store',
      'Retry-After': '5',
    },
  });
}
