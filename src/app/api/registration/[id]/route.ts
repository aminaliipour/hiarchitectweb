import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs/promises';
import { connectDB, RegistrationForm } from '@/lib/database';
import { checkAuth } from '@/lib/auth';

const VALID_STATUSES = new Set(['pending', 'reviewed', 'accepted', 'rejected', 'interview']);

function isValidObjectId(id: string | undefined): id is string {
  return Boolean(id && /^[0-9a-fA-F]{24}$/.test(id) && mongoose.Types.ObjectId.isValid(id));
}

function formatRegistrationDoc(doc: any) {
  const id = doc._id.toString();
  const certificates = Array.isArray(doc.certificates) ? doc.certificates : [];
  return {
    ...doc,
    id,
    _id: id,
    certificates,
    certificate_files: certificates,
  };
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    try {
      await checkAuth(request);
    } catch {
      return NextResponse.json(
        { success: false, message: 'احراز هویت الزامی است' },
        { status: 401 }
      );
    }

    await connectDB();
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: 'شناسه فرم نامعتبر است' },
        { status: 400 }
      );
    }

    const registration = await RegistrationForm.findById(id).lean();

    if (!registration || registration.status === 'deleted') {
      return NextResponse.json(
        { success: false, message: 'فرم یافت نشد' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: formatRegistrationDoc(registration)
    });

  } catch (error) {
    console.error('Error fetching registration detail');
    return NextResponse.json(
      { success: false, message: 'خطا در دریافت فرم' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    let authUser;
    try {
      authUser = await checkAuth(request);
    } catch {
      return NextResponse.json(
        { success: false, message: 'احراز هویت الزامی است' },
        { status: 401 }
      );
    }

    await connectDB();
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: 'شناسه فرم نامعتبر است' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { status, admin_notes, additional_notes } = body;

    if (!status || !VALID_STATUSES.has(status)) {
      return NextResponse.json(
        { success: false, message: 'وضعیت انتخاب‌شده نامعتبر است' },
        { status: 400 }
      );
    }

    const updateFields: Record<string, any> = {
      status,
      updated_at: new Date(),
      reviewed_at: new Date(),
      reviewed_by: authUser.email || authUser.userId,
    };

    if (typeof admin_notes === 'string') {
      updateFields.admin_notes = admin_notes.trim();
    }
    if (typeof additional_notes === 'string') {
      updateFields.additional_notes = additional_notes.trim();
    }

    const updated = await RegistrationForm.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json(
        { success: false, message: 'فرم یافت نشد' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'وضعیت فرم با موفقیت به‌روزرسانی شد',
      data: formatRegistrationDoc(updated)
    });

  } catch (error) {
    console.error('Error updating registration');
    return NextResponse.json(
      { success: false, message: 'خطا در به‌روزرسانی فرم' },
      { status: 500 }
    );
  }
}

export const PATCH = PUT;

async function safeDeleteUploadedFile(publicRelativeUrl: string | undefined) {
  if (!publicRelativeUrl || typeof publicRelativeUrl !== 'string') return;
  const uploadDir = path.resolve(process.cwd(), 'public', 'uploads', 'registrations');
  const fileName = path.basename(publicRelativeUrl);
  const resolvedPath = path.resolve(uploadDir, fileName);
  if (!resolvedPath.startsWith(uploadDir + path.sep)) return;
  try {
    await fs.unlink(resolvedPath);
  } catch {
    // Ignore if file already missing
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    try {
      await checkAuth(request);
    } catch {
      return NextResponse.json(
        { success: false, message: 'احراز هویت الزامی است' },
        { status: 401 }
      );
    }

    await connectDB();
    const { id } = await context.params;

    if (!isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: 'شناسه فرم نامعتبر است' },
        { status: 400 }
      );
    }

    const deleted = await RegistrationForm.findByIdAndDelete(id).lean();

    if (!deleted) {
      return NextResponse.json(
        { success: false, message: 'فرم یافت نشد' },
        { status: 404 }
      );
    }

    await safeDeleteUploadedFile(deleted.resume_file);
    await safeDeleteUploadedFile(deleted.portfolio_file);
    if (Array.isArray(deleted.certificates)) {
      for (const certUrl of deleted.certificates) {
        await safeDeleteUploadedFile(certUrl);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'فرم با موفقیت حذف شد'
    });

  } catch (error) {
    console.error('Error deleting registration');
    return NextResponse.json(
      { success: false, message: 'خطا در حذف فرم' },
      { status: 500 }
    );
  }
}
