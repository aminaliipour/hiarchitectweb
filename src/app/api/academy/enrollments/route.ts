import { NextRequest, NextResponse } from 'next/server';
import { connectDB, AcademyEnrollment } from '@/lib/database';
import { checkAuth } from '@/lib/auth';

export const dynamic = 'force-dynamic';

// GET /api/academy/enrollments — admin only, newest first
export async function GET(request: NextRequest) {
  try {
    await checkAuth(request);
  } catch {
    return NextResponse.json({ success: false, error: 'احراز هویت نشده' }, { status: 401 });
  }

  try {
    await connectDB();
    const docs = await AcademyEnrollment.find().sort({ created_at: -1 }).limit(5000).lean();
    return NextResponse.json({
      success: true,
      enrollments: docs.map((e) => ({
        id: e._id.toString(),
        course_id: e.course_id ? e.course_id.toString() : '',
        course_title: e.course_title,
        course_slug: e.course_slug || '',
        name: e.name,
        phone: e.phone,
        created_at: new Date(e.created_at).toISOString(),
      })),
    });
  } catch (error) {
    console.error('Academy enrollments GET error:', error);
    return NextResponse.json({ success: false, error: 'خطا در دریافت لیست ثبت‌نام‌ها' }, { status: 500 });
  }
}
