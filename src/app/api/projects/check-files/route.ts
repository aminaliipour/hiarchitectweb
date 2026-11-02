import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { checkAuth } from '@/lib/auth';
import { resolvePublicSubpath } from '@/lib/runtimePaths';

export async function GET(request: NextRequest) {
  try {
    try {
      await checkAuth(request);
    } catch {
      return NextResponse.json({ error: 'احراز هویت الزامی است' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const projectSlug = searchParams.get('slug');

    if (!projectSlug) {
      return NextResponse.json({ error: 'Project slug is required' }, { status: 400 });
    }

    const safeProjectFolder = projectSlug.replace(/[^a-zA-Z0-9-_]/g, '').toLowerCase();
    if (!safeProjectFolder) {
      return NextResponse.json({ error: 'Invalid project slug' }, { status: 400 });
    }

    const projectDir = resolvePublicSubpath(['images', 'projects'], safeProjectFolder);
    if (!projectDir) {
      return NextResponse.json({ error: 'Invalid project path' }, { status: 400 });
    }

    const exists = fs.existsSync(projectDir);
    const info: {
      projectSlug: string;
      safeProjectFolder: string;
      exists: boolean;
      files: Array<{
        name: string;
        size: number;
        created: Date;
        modified: Date;
        isFile: boolean;
      }>;
    } = {
      projectSlug,
      safeProjectFolder,
      exists,
      files: [],
    };

    if (exists) {
      const files = fs.readdirSync(projectDir);
      for (const file of files) {
        const safeName = path.basename(file);
        const filePath = resolvePublicSubpath(['images', 'projects'], safeProjectFolder, safeName);
        if (!filePath) continue;
        const stats = fs.statSync(filePath);
        info.files.push({
          name: safeName,
          size: stats.size,
          created: stats.birthtime,
          modified: stats.mtime,
          isFile: stats.isFile(),
        });
      }
    }

    return NextResponse.json(info, {
      headers: {
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    console.error('File check error:', error);
    return NextResponse.json(
      { error: 'Error checking files' },
      { status: 500 }
    );
  }
}
