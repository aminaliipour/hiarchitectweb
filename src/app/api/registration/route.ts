import { NextRequest, NextResponse } from 'next/server';
import { connectDB, RegistrationForm } from '@/lib/database';
import { checkAuth } from '@/lib/auth';
import path from 'path';
import crypto from 'crypto';
import { writeFile, mkdir } from 'fs/promises';

const MAX_FILE_SIZE = 15 * 1024 * 1024; // 15MB
const ALLOWED_EXTENSIONS = new Set(['.pdf', '.doc', '.docx', '.zip', '.rar', '.jpg', '.jpeg', '.png']);

// Convert Persian/Arabic digits to English digits
function normalizeDigits(input: string | null | undefined): string {
  if (!input) return '';
  return input
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
    .trim();
}

function safeString(value: FormDataEntryValue | null): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed || trimmed === 'null' || trimmed === 'undefined') return undefined;
  return trimmed;
}

function safeParseInt(value: FormDataEntryValue | null): number | undefined {
  if (typeof value !== 'string') return undefined;
  const normalized = normalizeDigits(value);
  if (!normalized) return undefined;
  const parsed = parseInt(normalized, 10);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function safeParseFloat(value: FormDataEntryValue | null): number | undefined {
  if (typeof value !== 'string') return undefined;
  const normalized = normalizeDigits(value).replace('/', '.');
  if (!normalized) return undefined;
  const parsed = parseFloat(normalized);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function safeParseDate(value: FormDataEntryValue | null): Date | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const parsed = new Date(trimmed);
  return !isNaN(parsed.getTime()) ? parsed : undefined;
}

// Safe JSON parsing helper
function safeJSONParse<T>(value: FormDataEntryValue | null, fallback: T): T {
  if (typeof value !== 'string' || !value || value === 'null' || value === 'undefined') {
    return fallback;
  }
  try {
    const parsed = JSON.parse(value);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function sanitizeHttpUrl(rawUrl: string | undefined): string | undefined {
  if (!rawUrl) return undefined;
  const candidate = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function hasValidMagicBytes(buffer: Buffer, ext: string): boolean {
  if (buffer.length < 4) return false;
  switch (ext) {
    case '.pdf':
      return buffer.subarray(0, 4).toString('ascii') === '%PDF';
    case '.png':
      return buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
    case '.jpg':
    case '.jpeg':
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case '.zip':
    case '.docx':
      return buffer[0] === 0x50 && buffer[1] === 0x4b;
    case '.doc':
      return buffer[0] === 0xd0 && buffer[1] === 0xcf && buffer[2] === 0x11 && buffer[3] === 0xe0;
    case '.rar':
      return buffer[0] === 0x52 && buffer[1] === 0x61 && buffer[2] === 0x72 && buffer[3] === 0x21;
    default:
      return false;
  }
}

async function saveUploadedFile(file: File, prefix: string, uploadDir: string): Promise<string> {
  if (file.size > MAX_FILE_SIZE) {
    throw new Error('حجم فایل بیش از حد مجاز (۱۵ مگابایت) است');
  }

  const cleanOriginal = path.basename(file.name || '');
  const ext = path.extname(cleanOriginal).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new Error(`فرمت فایل ${ext || 'انتخاب شده'} مجاز نیست`);
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!hasValidMagicBytes(buffer, ext)) {
    throw new Error('محتوای فایل با پسوند آن مطابقت ندارد');
  }

  // TODO(security): Integrate antivirus scanning and private authenticated file storage outside public webroot.
  const uniqueName = `${prefix}-${crypto.randomUUID()}${ext}`;
  const resolvedUploadDir = path.resolve(uploadDir);
  const resolvedTarget = path.resolve(resolvedUploadDir, uniqueName);
  if (!resolvedTarget.startsWith(resolvedUploadDir + path.sep)) {
    throw new Error('مسیر ذخیره‌سازی نامعتبر است');
  }

  await writeFile(resolvedTarget, buffer);
  return `/uploads/registrations/${uniqueName}`;
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const formData = await request.formData();

    // Extract all form fields (Personal, Behavioral, Education, Open-Ended, Skills, Preferences)
    const registrationData = {
      full_name: safeString(formData.get('full_name')) || '',
      birth_date: safeParseDate(formData.get('birth_date')),
      national_id: normalizeDigits(safeString(formData.get('national_id'))) || undefined,
      phone: normalizeDigits(safeString(formData.get('phone'))) || undefined,
      mobile: normalizeDigits(safeString(formData.get('mobile'))),
      email: safeString(formData.get('email')) || '',
      address: safeString(formData.get('address')),

      // Behavioral Questions
      digital_interests: safeJSONParse<string[]>(formData.get('digital_interests'), []),
      first_salary_plan: safeString(formData.get('first_salary_plan')),
      shopping_preference: safeString(formData.get('shopping_preference')),
      attractive_traits: safeJSONParse<string[]>(formData.get('attractive_traits'), []),
      mountain_path_choice: safeString(formData.get('mountain_path_choice')),
      free_time_activity: safeString(formData.get('free_time_activity')),
      work_mistake_reaction: safeString(formData.get('work_mistake_reaction')),
      soup_preference: safeString(formData.get('soup_preference')),
      workspace_cleanliness: safeString(formData.get('workspace_cleanliness')),
      previous_work_environment: safeString(formData.get('previous_work_environment')),
      colleague_problem_help: safeString(formData.get('colleague_problem_help')),
      colleague_oversight: safeString(formData.get('colleague_oversight')),
      overtime_request_reaction: safeString(formData.get('overtime_request_reaction')),
      rejection_reaction: safeString(formData.get('rejection_reaction')),

      // Education & Work Experience
      education_level: safeString(formData.get('education_level')),
      field_of_study: safeString(formData.get('field_of_study')),
      university: safeString(formData.get('university')),
      graduation_year: safeParseInt(formData.get('graduation_year')),
      gpa: safeParseFloat(formData.get('gpa')),
      work_experience_years: safeParseInt(formData.get('work_experience_years')),
      current_position: safeString(formData.get('current_position')),
      work_history: safeJSONParse<any[]>(formData.get('work_history'), []),

      // Extended & Open-Ended Questions
      why_join_company: safeString(formData.get('why_join_company')),
      criticism_opinion: safeString(formData.get('criticism_opinion')),
      teamwork_budget: safeString(formData.get('teamwork_budget')),
      improvement_suggestion: safeString(formData.get('improvement_suggestion')),
      group_criticism: safeString(formData.get('group_criticism')),
      group_management: safeString(formData.get('group_management')),
      employment_reason: safeString(formData.get('employment_reason')),
      goals_and_plans: safeString(formData.get('goals_and_plans')),
      customer_service: safeString(formData.get('customer_service')),
      salary_choice: safeString(formData.get('salary_choice')),
      company_research: safeString(formData.get('company_research')),
      skill_opinion: safeString(formData.get('skill_opinion')),
      career_goal: safeString(formData.get('career_goal')),

      // Personal Reflection
      worst_work_day: safeString(formData.get('worst_work_day')),
      best_work_day: safeString(formData.get('best_work_day')),
      biggest_work_challenge: safeString(formData.get('biggest_work_challenge')),
      what_motivates: safeString(formData.get('what_motivates')),
      personal_strengths: safeString(formData.get('personal_strengths')),

      // Skills & Portfolio
      skills: safeJSONParse<string[]>(formData.get('skills'), []),
      software_proficiency: safeJSONParse<string[]>(formData.get('software_proficiency'), []),
      languages: safeJSONParse<string[]>(formData.get('languages'), []),
      has_portfolio: formData.get('has_portfolio') === 'true',
      portfolio_url: sanitizeHttpUrl(safeString(formData.get('portfolio_url'))),
      project_types: safeJSONParse<string[]>(formData.get('project_types'), []),

      // Career Preferences
      preferred_position: safeString(formData.get('preferred_position')),
      salary_expectation: safeString(formData.get('salary_expectation')),
      availability_date: safeParseDate(formData.get('availability_date')),
      work_schedule_preference: safeString(formData.get('work_schedule_preference')),

      // Additional Information
      cover_letter: safeString(formData.get('cover_letter')),
      additional_notes: safeString(formData.get('additional_notes')),

      status: 'pending'
    };

    // Validate required fields
    if (!registrationData.full_name || !registrationData.email || !registrationData.mobile) {
      return NextResponse.json(
        { error: 'نام و نام خانوادگی، ایمیل و شماره موبایل الزامی است' },
        { status: 400 }
      );
    }

    // Handle file uploads
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'registrations');
    const files = {
      resume: undefined as string | undefined,
      portfolio: undefined as string | undefined,
      certificates: [] as string[]
    };

    await mkdir(uploadDir, { recursive: true });

    // Process resume file
    const resumeFile = formData.get('resume_file');
    if (resumeFile instanceof File && resumeFile.size > 0) {
      files.resume = await saveUploadedFile(resumeFile, 'resume', uploadDir);
    }

    // Process portfolio file
    const portfolioFile = formData.get('portfolio_file');
    if (portfolioFile instanceof File && portfolioFile.size > 0) {
      files.portfolio = await saveUploadedFile(portfolioFile, 'portfolio', uploadDir);
    }

    // Process certificate files
    for (let i = 0; i < 10; i++) {
      const certFile = formData.get(`certificate_${i}`);
      if (certFile instanceof File && certFile.size > 0) {
        const savedCert = await saveUploadedFile(certFile, `cert${i}`, uploadDir);
        files.certificates.push(savedCert);
      }
    }

    // Add files to registration data
    const finalData = {
      ...registrationData,
      resume_file: files.resume,
      portfolio_file: files.portfolio,
      certificates: files.certificates
    };

    const registration = await RegistrationForm.create(finalData);
    const createdId = registration._id.toString();

    // TODO(security): Add rate-limiting and CAPTCHA on public registration submission endpoint.
    return NextResponse.json({
      success: true,
      message: 'فرم ثبت نام با موفقیت ارسال شد',
      id: createdId,
      files_uploaded: {
        resume: !!files.resume,
        portfolio: !!files.portfolio,
        certificates: files.certificates.length
      }
    });

  } catch (error) {
    console.error('Registration submission error');

    const safeMessage =
      error instanceof Error &&
      (error.message.includes('فایل') || error.message.includes('فرمت') || error.message.includes('حجم'))
        ? error.message
        : 'خطا در ثبت فرم';

    return NextResponse.json(
      { error: safeMessage, message: safeMessage },
      { status: safeMessage === 'خطا در ثبت فرم' ? 500 : 400 }
    );
  }
}

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function GET(request: NextRequest) {
  try {
    try {
      await checkAuth(request);
    } catch {
      return NextResponse.json(
        { success: false, error: 'احراز هویت الزامی است' },
        { status: 401 }
      );
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '10', 10) || 10));
    const status = searchParams.get('status');
    const search = searchParams.get('search')?.trim();

    const skip = (page - 1) * limit;

    // Build filter
    const filter: Record<string, any> = { status: { $ne: 'deleted' } };
    if (status && status !== 'all') {
      filter.status = status;
    }
    if (search) {
      const escapedSearch = escapeRegex(search);
      filter.$or = [
        { full_name: { $regex: escapedSearch, $options: 'i' } },
        { email: { $regex: escapedSearch, $options: 'i' } },
        { mobile: { $regex: escapedSearch, $options: 'i' } }
      ];
    }

    // Get total count
    const total = await RegistrationForm.countDocuments(filter);

    // Get data
    const rawRegistrations = await RegistrationForm.find(filter)
      .select('full_name email mobile education_level work_experience_years preferred_position status created_at updated_at reviewed_at')
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const registrations = rawRegistrations.map((doc: any) => ({
      ...doc,
      id: doc._id.toString(),
      _id: doc._id.toString(),
    }));

    return NextResponse.json({
      success: true,
      data: registrations,
      registrations, // For backward compatibility
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching registrations');
    return NextResponse.json(
      {
        success: false,
        error: 'خطا در دریافت لیست فرم‌ها',
        message: 'خطا در دریافت لیست فرم‌ها',
        data: [],
        pagination: { page: 1, limit: 10, total: 0, pages: 0 }
      },
      { status: 500 }
    );
  }
}
