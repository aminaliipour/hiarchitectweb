import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import fs from 'fs';
import { connectDB, AcademyCourse } from '@/lib/database';
import { checkAuth } from '@/lib/auth';
import { serializeCourse } from '@/lib/academy-server';
import { resolvePublicSubpath } from '@/lib/runtimePaths';
import { buildCoursePayload, uniqueSlug } from '../payload';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ id: string }> };

const unauthorized = () => NextResponse.json({ success: false, error: 'احراز هویت نشده' }, { status: 401 });

// GET /api/academy/:idOrSlug — drafts are only visible to admins
export async function GET(request: NextRequest, { params }: Ctx) {
  try {
    await connectDB();
    const { id } = await params;
    const key = decodeURIComponent(id);

    const doc = mongoose.Types.ObjectId.isValid(key)
      ? await AcademyCourse.findById(key).lean()
      : await AcademyCourse.findOne({ slug: key }).lean();

    if (!doc) {
      return NextResponse.json({ success: false, error: 'دوره یافت نشد' }, { status: 404 });
    }

    if (doc.status !== 'published') {
      try {
        await checkAuth(request);
      } catch {
        return NextResponse.json({ success: false, error: 'دوره یافت نشد' }, { status: 404 });
      }
    }

    return NextResponse.json({ success: true, course: serializeCourse(doc) });
  } catch (error) {
    console.error('Academy GET by id error:', error);
    return NextResponse.json({ success: false, error: 'خطا در دریافت دوره' }, { status: 500 });
  }
}

// PUT /api/academy/:id — full update from the admin form
// PATCH /api/academy/:id — partial (status / is_featured / sort_order quick toggles)
export async function PUT(request: NextRequest, { params }: Ctx) {
  try {
    await checkAuth(request);
  } catch {
    return unauthorized();
  }

  try {
    await connectDB();
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: 'شناسه نامعتبر است' }, { status: 400 });
    }

    const body = await request.json();
    if (!body.title || !String(body.title).trim()) {
      return NextResponse.json({ success: false, error: 'عنوان دوره الزامی است' }, { status: 400 });
    }

    const payload = buildCoursePayload(body);
    payload.slug = await uniqueSlug(body.slug || body.title, id);

    const course = await AcademyCourse.findByIdAndUpdate(id, payload, { new: true }).lean();
    if (!course) {
      return NextResponse.json({ success: false, error: 'دوره یافت نشد' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'دوره با موفقیت به‌روزرسانی شد', course: serializeCourse(course) });
  } catch (error) {
    console.error('Academy PUT error:', error);
    return NextResponse.json(
      { success: false, error: 'خطا در به‌روزرسانی دوره', message: error instanceof Error ? error.message : '' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest, { params }: Ctx) {
  try {
    await checkAuth(request);
  } catch {
    return unauthorized();
  }

  try {
    await connectDB();
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: 'شناسه نامعتبر است' }, { status: 400 });
    }

    const body = await request.json();
    const update: Record<string, unknown> = { updated_at: new Date() };
    if (body.status === 'published' || body.status === 'draft') update.status = body.status;
    if (typeof body.is_featured === 'boolean') update.is_featured = body.is_featured;
    if (typeof body.sort_order === 'number') update.sort_order = body.sort_order;

    const course = await AcademyCourse.findByIdAndUpdate(id, update, { new: true }).lean();
    if (!course) {
      return NextResponse.json({ success: false, error: 'دوره یافت نشد' }, { status: 404 });
    }
    return NextResponse.json({ success: true, course: serializeCourse(course) });
  } catch (error) {
    console.error('Academy PATCH error:', error);
    return NextResponse.json({ success: false, error: 'خطا در به‌روزرسانی دوره' }, { status: 500 });
  }
}

// DELETE /api/academy/:id — removes the course and the media files it uploaded
export async function DELETE(request: NextRequest, { params }: Ctx) {
  try {
    await checkAuth(request);
  } catch {
    return unauthorized();
  }

  try {
    await connectDB();
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: 'شناسه نامعتبر است' }, { status: 400 });
    }

    const course = await AcademyCourse.findByIdAndDelete(id).lean();
    if (!course) {
      return NextResponse.json({ success: false, error: 'دوره یافت نشد' }, { status: 404 });
    }

    // Clean up files that live in our own academy upload folder and aren't used by another course
    const urls = new Set<string>(
      [
        course.cover_image,
        course.intro_video,
        course.instructor_image,
        ...(course.gallery || []).map((g) => g.url),
        ...(course.lessons || []).map((l) => l.video_url),
      ].filter((u): u is string => !!u && u.startsWith('/api/academy/media/'))
    );

    for (const url of urls) {
      try {
        const stillUsed = await AcademyCourse.exists({
          $or: [
            { cover_image: url },
            { intro_video: url },
            { instructor_image: url },
            { 'gallery.url': url },
            { 'lessons.video_url': url },
          ],
        });
        if (stillUsed) continue;
        const rel = decodeURIComponent(url.replace('/api/academy/media/', ''));
        const filePath = resolvePublicSubpath(['uploads', 'academy'], ...rel.split('/'));
        if (filePath && fs.existsSync(filePath)) fs.unlinkSync(filePath);
      } catch (e) {
        console.warn('Academy: could not delete file', url, e);
      }
    }

    return NextResponse.json({ success: true, message: 'دوره با موفقیت حذف شد' });
  } catch (error) {
    console.error('Academy DELETE error:', error);
    return NextResponse.json({ success: false, error: 'خطا در حذف دوره' }, { status: 500 });
  }
}
