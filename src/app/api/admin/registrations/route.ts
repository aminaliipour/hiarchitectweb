import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB, RegistrationForm } from '@/lib/database';
import { checkAuth } from '@/lib/auth';

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET - List all registrations with pagination and filters
export async function GET(request: NextRequest) {
  try {
    try {
      await checkAuth(request);
    } catch {
      return NextResponse.json({ error: 'احراز هویت الزامی است' }, { status: 401 });
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '10', 10) || 10));
    const status = searchParams.get('status');
    const search = searchParams.get('search')?.trim();

    const skip = (page - 1) * limit;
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

    const total = await RegistrationForm.countDocuments(filter);
    const docs = await RegistrationForm.find(filter)
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const registrations = docs.map((doc: any) => ({
      ...doc,
      id: doc._id.toString(),
      _id: doc._id.toString(),
      has_behavioral_answers: Boolean(
        (doc.digital_interests && doc.digital_interests.length > 0) || doc.first_salary_plan
      ),
      has_detailed_answers: Boolean(doc.why_join_company || doc.employment_reason),
      skills_count: Array.isArray(doc.skills) ? doc.skills.length : 0,
      languages_count: Array.isArray(doc.languages) ? doc.languages.length : 0,
    }));

    return NextResponse.json({
      success: true,
      registrations,
      data: registrations,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
        totalPages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching admin registrations');
    return NextResponse.json(
      { error: 'خطا در دریافت لیست فرم‌ها' },
      { status: 500 }
    );
  }
}

// PATCH - Update registration status and add notes
export async function PATCH(request: NextRequest) {
  try {
    let authUser;
    try {
      authUser = await checkAuth(request);
    } catch {
      return NextResponse.json({ error: 'احراز هویت الزامی است' }, { status: 401 });
    }

    await connectDB();
    const { id, status, notes, admin_notes } = await request.json();

    if (!id || !/^[0-9a-fA-F]{24}$/.test(id) || !mongoose.Types.ObjectId.isValid(id) || !status) {
      return NextResponse.json(
        { error: 'شناسه فرم و وضعیت الزامی است' },
        { status: 400 }
      );
    }

    const validStatuses = ['pending', 'reviewed', 'accepted', 'rejected', 'interview'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'وضعیت نامعتبر' },
        { status: 400 }
      );
    }

    const updated = await RegistrationForm.findByIdAndUpdate(
      id,
      {
        $set: {
          status,
          admin_notes: typeof admin_notes === 'string' ? admin_notes : (typeof notes === 'string' ? notes : undefined),
          updated_at: new Date(),
          reviewed_at: new Date(),
          reviewed_by: authUser.email || authUser.userId,
        }
      },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json(
        { error: 'فرم مورد نظر یافت نشد' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'وضعیت فرم به‌روزرسانی شد',
      data: {
        ...updated,
        id: updated._id.toString()
      }
    });

  } catch (error) {
    console.error('Error updating registration status');
    return NextResponse.json(
      { error: 'خطا در به‌روزرسانی وضعیت' },
      { status: 500 }
    );
  }
}

// DELETE - Delete a registration (soft delete by changing status)
export async function DELETE(request: NextRequest) {
  try {
    try {
      await checkAuth(request);
    } catch {
      return NextResponse.json({ error: 'احراز هویت الزامی است' }, { status: 401 });
    }

    await connectDB();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id || !/^[0-9a-fA-F]{24}$/.test(id) || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'شناسه فرم الزامی است' },
        { status: 400 }
      );
    }

    const result = await RegistrationForm.findOneAndUpdate(
      { _id: id, status: { $ne: 'deleted' } },
      { $set: { status: 'deleted', updated_at: new Date() } },
      { new: true }
    ).lean();

    if (!result) {
      return NextResponse.json(
        { error: 'فرم مورد نظر یافت نشد یا قبلاً حذف شده' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'فرم با موفقیت حذف شد'
    });

  } catch (error) {
    console.error('Error deleting registration');
    return NextResponse.json(
      { error: 'خطا در حذف فرم' },
      { status: 500 }
    );
  }
}
