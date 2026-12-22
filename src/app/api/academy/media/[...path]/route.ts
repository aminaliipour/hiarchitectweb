import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { Readable } from 'stream';
import { resolvePublicSubpath } from '@/lib/runtimePaths';

export const dynamic = 'force-dynamic';

const MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.m4v': 'video/mp4',
  '.webm': 'video/webm',
  '.ogg': 'video/ogg',
  '.ogv': 'video/ogg',
  '.mov': 'video/quicktime',
  '.mkv': 'video/x-matroska',
};

const toWeb = (stream: fs.ReadStream) => Readable.toWeb(stream) as unknown as ReadableStream;

// Serves academy uploads with HTTP Range support so videos can be seeked/streamed.
export async function GET(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: segments } = await params;
  const filePath = resolvePublicSubpath(['uploads', 'academy'], ...segments.map((s) => decodeURIComponent(s)));
  if (!filePath) return new NextResponse('Forbidden', { status: 403 });

  let stat: fs.Stats;
  try {
    stat = fs.statSync(filePath);
    if (!stat.isFile()) throw new Error('not a file');
  } catch {
    return new NextResponse('Not found', { status: 404 });
  }

  const contentType = MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
  const baseHeaders: Record<string, string> = {
    'Content-Type': contentType,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=31536000, immutable',
    'Last-Modified': stat.mtime.toUTCString(),
    ETag: `"${stat.mtime.getTime().toString(36)}-${stat.size.toString(36)}"`,
    'X-Content-Type-Options': 'nosniff',
  };
  if (contentType === 'image/svg+xml') {
    baseHeaders['Content-Security-Policy'] = "default-src 'none'; style-src 'unsafe-inline'; sandbox";
  }

  const range = request.headers.get('range');
  if (range) {
    const match = /bytes=(\d*)-(\d*)/.exec(range);
    if (match) {
      let start = match[1] ? parseInt(match[1], 10) : NaN;
      let end = match[2] ? parseInt(match[2], 10) : NaN;
      if (Number.isNaN(start)) {
        // suffix range: last N bytes
        start = Math.max(stat.size - (Number.isNaN(end) ? 0 : end), 0);
        end = stat.size - 1;
      } else if (Number.isNaN(end) || end >= stat.size) {
        end = stat.size - 1;
      }
      if (start > end || start >= stat.size) {
        return new NextResponse(null, { status: 416, headers: { 'Content-Range': `bytes */${stat.size}` } });
      }
      return new NextResponse(toWeb(fs.createReadStream(filePath, { start, end })), {
        status: 206,
        headers: {
          ...baseHeaders,
          'Content-Range': `bytes ${start}-${end}/${stat.size}`,
          'Content-Length': String(end - start + 1),
        },
      });
    }
  }

  return new NextResponse(toWeb(fs.createReadStream(filePath)), {
    status: 200,
    headers: { ...baseHeaders, 'Content-Length': String(stat.size) },
  });
}
