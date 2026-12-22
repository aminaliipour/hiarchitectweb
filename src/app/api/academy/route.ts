import { NextRequest, NextResponse } from 'next/server';
import { connectDB, AcademyCourse } from '@/lib/database';
import { checkAuth } from '@/lib/auth';
import { serializeCourse } from '@/lib/academy-server';
import { buildCoursePayload, uniqueSlug } from './payload';

export const dynamic = 'force-dynamic';

// GET /api/academy            → published courses (public)
// GET /api/academy?all=true   → every course incl. drafts (admin only)
// GET /api/academy?featured=true&limit=6
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const all = searchParams.get('all') === 'true';
    const featured = searchParams.get('featured') === 'true';
    const limit = Math.min(Number(searchParams.get('limit')) || 0, 100);

    if (all) {
      try {
        await checkAuth(request);
      } catch {
        return NextResponse.json({ success: false, error: 'احراز هویت نشده' }, { status: 401 });
      }
    }

    await connectDB();

    const filter: Record<string, unknown> = {};
    if (!all) filter.status = 'published';
    if (featured) filter.is_featured = true;

    let query = AcademyCourse.find(filter).sort({ is_featured: -1, sort_order: 1, created_at: -1 });
    if (limit) query = query.limit(limit);
    const docs = await query.lean();

    return NextResponse.json({ success: true, courses: docs.map(serializeCourse) });
  } catch (error) {
    console.error('Academy GET error:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در دریافت دوره‌ها', message: error instanceof Error ? error.message : '' },
      { status: 500 }
    );
  }
}

// POST /api/academy → create a course (admin only)
export async function POST(request: NextRequest) {
  try {
    await checkAuth(request);
  } catch {
    return NextResponse.json({ success: false, error: 'احراز هویت نشده' }, { status: 401 });
  }

  try {
    await connectDB();
    const body = await request.json();

    if (!body.title || !String(body.title).trim()) {
      return NextResponse.json({ success: false, error: 'عنوان دوره الزامی است' }, { status: 400 });
    }

    const payload = buildCoursePayload(body);
    payload.slug = await uniqueSlug(body.slug || body.title);

    if (body.sort_order === undefined || body.sort_order === '' || body.sort_order === null) {
      const last = await AcademyCourse.findOne().sort({ sort_order: -1 }).lean();
      payload.sort_order = last ? (last.sort_order || 0) + 1 : 1;
    }

    const course = await AcademyCourse.create(payload);
    return NextResponse.json({ success: true, message: 'دوره با موفقیت ایجاد شد', course: serializeCourse(course.toObject()) });
  } catch (error) {
    console.error('Academy POST error:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در ایجاد دوره', message: error instanceof Error ? error.message : '' },
      { status: 500 }
    );
  }
}
