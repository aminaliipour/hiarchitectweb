import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { Readable } from 'stream';
import { pipeline } from 'stream/promises';
import { checkAuth } from '@/lib/auth';
import { resolvePublicSubpath } from '@/lib/runtimePaths';

export const dynamic = 'force-dynamic';
export const maxDuration = 600;

const IMAGE_EXT = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif', 'svg']);
const VIDEO_EXT = new Set(['mp4', 'webm', 'ogg', 'ogv', 'mov', 'm4v', 'mkv']);

// POST /api/academy/upload  (multipart: file)
// Stores the file under public/uploads/academy/YYYY-MM/ and returns a URL served by /api/academy/media
export async function POST(request: NextRequest) {
  try {
    await checkAuth(request);
  } catch {
    return NextResponse.json({ success: false, error: 'احراز هویت نشده' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file || typeof file === 'string') {
      return NextResponse.json({ success: false, error: 'فایل الزامی است' }, { status: 400 });
    }

    const ext = (file.name.split('.').pop() || '').toLowerCase();
    const isImage = IMAGE_EXT.has(ext);
    const isVideo = VIDEO_EXT.has(ext);
    if (!isImage && !isVideo) {
      return NextResponse.json(
        { success: false, error: 'فقط فایل تصویر یا ویدیو مجاز است' },
        { status: 400 }
      );
    }

    const now = new Date();
    const monthDir = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const filePath = resolvePublicSubpath(['uploads', 'academy'], monthDir, filename);
    if (!filePath) {
      return NextResponse.json({ success: false, error: 'مسیر نامعتبر' }, { status: 400 });
    }
    fs.mkdirSync(path.dirname(filePath), { recursive: true });

    // Stream to disk so large videos don't have to sit fully in memory
    await pipeline(
      Readable.fromWeb(file.stream() as unknown as import('stream/web').ReadableStream),
      fs.createWriteStream(filePath)
    );

    return NextResponse.json({
      success: true,
      url: `/api/academy/media/${monthDir}/${filename}`,
      type: isVideo ? 'video' : 'image',
      name: file.name,
      size: file.size,
    });
  } catch (error) {
    console.error('Academy upload error:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در آپلود فایل', message: error instanceof Error ? error.message : '' },
      { status: 500 }
    );
  }
}
