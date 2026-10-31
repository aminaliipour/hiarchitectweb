import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB, RegistrationForm } from '@/lib/database';
import { checkAuth } from '@/lib/auth';
import { generatePersianPDF, type RegistrationData } from '../../../../lib/persianPdfGenerator';

export async function GET(request: NextRequest) {
  try {
    try {
      await checkAuth(request);
    } catch {
      return NextResponse.json({ error: 'احراز هویت الزامی است' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id || id === 'undefined' || !/^[0-9a-fA-F]{24}$/.test(id) || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'شناسه فرم معتبر نیست' }, { status: 400 });
    }

    await connectDB();

    // دریافت اطلاعات فرم از دیتابیس MongoDB
    const doc = await RegistrationForm.findById(id).lean();

    if (!doc || doc.status === 'deleted') {
      return NextResponse.json({ error: 'فرم یافت نشد' }, { status: 404 });
    }

    const registration: RegistrationData = {
      ...(doc as any),
      id: doc._id.toString(),
      birth_date: doc.birth_date ? new Date(doc.birth_date).toISOString() : undefined,
      availability_date: doc.availability_date ? new Date(doc.availability_date).toISOString() : undefined,
      created_at: doc.created_at ? new Date(doc.created_at).toISOString() : undefined,
      graduation_year: doc.graduation_year !== undefined ? String(doc.graduation_year) : undefined,
      gpa: doc.gpa !== undefined ? String(doc.gpa) : undefined,
      work_experience_years: doc.work_experience_years !== undefined ? String(doc.work_experience_years) : undefined,
    };

    // تولید PDF با استفاده از Persian PDF Generator
    const pdfOutput = await generatePersianPDF(registration);

    // Create safe filename with person's name (transliterate Persian to English)
    const persianToEnglishMap: { [key: string]: string } = {
      'آ': 'a', 'ا': 'a', 'ب': 'b', 'پ': 'p', 'ت': 't', 'ث': 's', 'ج': 'j', 'چ': 'ch',
      'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'z', 'ر': 'r', 'ز': 'z', 'ژ': 'zh', 'س': 's',
      'ش': 'sh', 'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'z', 'ع': 'a', 'غ': 'gh', 'ف': 'f',
      'ق': 'gh', 'ک': 'k', 'گ': 'g', 'ل': 'l', 'م': 'm', 'ن': 'n', 'و': 'v', 'ه': 'h',
      'ی': 'y', 'ء': '', 'ئ': 'y', 'ؤ': 'v', 'إ': 'a', 'أ': 'a', 'ة': 'h'
    };

    const transliterate = (text: string): string => {
      return text.split('').map(char => persianToEnglishMap[char] || char).join('');
    };

    const safeName = registration.full_name
      ? transliterate(registration.full_name)
          .replace(/[^a-zA-Z0-9\s]/g, '') // Keep only English letters, numbers and spaces
          .replace(/\s+/g, '-') // Replace spaces with hyphens
          .toLowerCase()
          .trim() || 'registration'
      : 'registration';

    const safeFileName = `${safeName}-${id}.pdf`;

    return new NextResponse(Buffer.from(pdfOutput), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${safeFileName}"`,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-store',
      },
    });

  } catch (error) {
    console.error('خطا در تولید PDF:', error);
    return NextResponse.json(
      { error: 'خطا در تولید PDF' },
      { status: 500 }
    );
  }
}
