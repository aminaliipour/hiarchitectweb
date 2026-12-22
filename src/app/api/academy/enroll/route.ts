import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB, AcademyCourse, AcademyEnrollment } from '@/lib/database';

export const dynamic = 'force-dynamic';

/** Converts Persian/Arabic digits to latin and strips spaces/dashes. */
function normalizePhone(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[\s\-()]/g, '')
    .replace(/^\+98/, '0')
    .replace(/^0098/, '0');
}

// POST /api/academy/enroll  { course_id, name, phone } — public
export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const name = String(body.name || '').trim().slice(0, 100);
    const phone = normalizePhone(String(body.phone || ''));
    const courseId = String(body.course_id || '');

    if (name.length < 2) {
      return NextResponse.json({ success: false, error: 'لطفاً نام و نام خانوادگی را وارد کنید' }, { status: 400 });
    }
    // Iranian mobile (09xxxxxxxxx) or landline (0 + 10 digits)
    if (!/^0\d{10}$/.test(phone)) {
      return NextResponse.json({ success: false, error: 'شماره تماس معتبر نیست (مثال: ۰۹۱۲۳۴۵۶۷۸۹)' }, { status: 400 });
    }
    if (!mongoose.Types.ObjectId.isValid(courseId)) {
      return NextResponse.json({ success: false, error: 'دوره نامعتبر است' }, { status: 400 });
    }

    await connectDB();
    const course = await AcademyCourse.findOne({ _id: courseId, status: 'published' }).select('title slug').lean();
    if (!course) {
      return NextResponse.json({ success: false, error: 'دوره یافت نشد' }, { status: 404 });
    }

    // Same phone for the same course in the last 24h → don't duplicate, just confirm
    const recent = await AcademyEnrollment.exists({
      course_id: course._id,
      phone,
      created_at: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    });

    if (!recent) {
      await AcademyEnrollment.create({
        course_id: course._id,
        course_title: course.title,
        course_slug: course.slug,
        name,
        phone,
      });
    }

    return NextResponse.json({ success: true, message: 'ثبت‌نام شما انجام شد. به‌زودی با شما تماس می‌گیریم.' });
  } catch (error) {
    console.error('Academy enroll error:', error);
    return NextResponse.json({ success: false, error: 'خطا در ثبت اطلاعات، لطفاً دوباره تلاش کنید' }, { status: 500 });
  }
}
