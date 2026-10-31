import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB, RegistrationForm } from '@/lib/database';
import { checkAuth } from '@/lib/auth';

// GET - Get detailed registration information
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    try {
      await checkAuth(request);
    } catch {
      return NextResponse.json({ error: 'احراز هویت الزامی است' }, { status: 401 });
    }

    await connectDB();
    const { id } = await context.params;

    if (!id || !/^[0-9a-fA-F]{24}$/.test(id) || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'شناسه فرم الزامی است' },
        { status: 400 }
      );
    }

    const registration = await RegistrationForm.findById(id).lean();

    if (!registration || registration.status === 'deleted') {
      return NextResponse.json(
        { error: 'فرم مورد نظر یافت نشد' },
        { status: 404 }
      );
    }

    const formattedRegistration = {
      ...registration,
      id: registration._id.toString(),
      _id: registration._id.toString(),
      digital_interests: registration.digital_interests || [],
      attractive_traits: registration.attractive_traits || [],
      skills: registration.skills || [],
      software_proficiency: registration.software_proficiency || [],
      languages: registration.languages || [],
      project_types: registration.project_types || [],
      work_history: registration.work_history || [],
      certificates: registration.certificates || [],
      certificate_files: registration.certificates || [],
    };

    return NextResponse.json({
      success: true,
      registration: formattedRegistration,
      data: formattedRegistration
    });

  } catch (error) {
    console.error('Error fetching registration details');
    return NextResponse.json(
      { error: 'خطا در دریافت جزئیات فرم' },
      { status: 500 }
    );
  }
}
