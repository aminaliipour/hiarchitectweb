import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB, RegistrationForm } from '@/lib/database';
import { checkAuth } from '@/lib/auth';
import { generatePersianPDF, type RegistrationData } from '../../../../lib/persianPdfGenerator';

function toSafeDateString(val: unknown): string | undefined {
  if (val === undefined || val === null || val === '') return undefined;
  const d = new Date(val as string | number | Date);
  if (!isNaN(d.getTime())) {
    return d.toISOString();
  }
  return String(val);
}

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
      ...(doc as unknown as RegistrationData),
      id: doc._id.toString(),
      birth_date: toSafeDateString(doc.birth_date),
      availability_date: toSafeDateString(doc.availability_date),
      created_at: toSafeDateString(doc.created_at),
      graduation_year: doc.graduation_year != null ? String(doc.graduation_year) : undefined,
      gpa: doc.gpa != null ? String(doc.gpa) : undefined,
      work_experience_years: doc.work_experience_years != null ? String(doc.work_experience_years) : undefined,
    };

    // تولید PDF با استفاده از Persian PDF Generator
    const pdfOutput = await generatePersianPDF(registration);

    // Create safe filename with person's name (transliterate Persian to English)
    const persianToEnglishMap: { [key: string]: string } = {
      'آ': 'a', 'ا': 'a', 'ب': 'b', 'پ': 'p', 'ت': 't', 'ث': 's', 'ج': 'j', 'چ': 'ch',
      'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'z', 'ر': 'r', 'ز': 'z', 'ژ': 'zh', 'س': 's',
      'ش': 'sh', 'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'z', 'ع': 'a', 'غ': 'gh', 'ف': 'f',
      'ق': 'gh', 'ک': 'k', 'گ': 'g', 'ل': 'l', 'م': 'm', 'ن': 'n', 'و': 'v', 'ه': 'h',
      'ی': 'y', 'ء': '', 'ئ': 'y', 'ؤ': 'v', 'إ': 'a', 'أ': 'a', 'ة': 'h', 'ك': 'k', 'ي': 'y'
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

    return new NextResponse(new Uint8Array(pdfOutput), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${safeFileName}"`,
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'Cache-Control': 'no-store',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error(`خطا در تولید PDF: ${message}`);
    return NextResponse.json(
      { error: 'خطا در تولید PDF' },
      { status: 500 }
    );
  }
}
