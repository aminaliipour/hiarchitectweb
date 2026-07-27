import { NextRequest, NextResponse } from 'next/server';
import { connectDB, Project, ProjectImage } from '@/lib/database';

export async function POST(request: NextRequest) {
    try {
        await connectDB();

        const body = await request.json();
        const { projectSlug, filename } = body;

        if (!projectSlug || !filename) {
            return NextResponse.json(
                { error: 'اسلاگ پروژه و نام فایل الزامی است' },
                { status: 400 }
            );
        }

        // Find project
        const project = await Project.findOne({ slug: projectSlug });
        if (!project) {
            return NextResponse.json(
                { error: 'پروژه یافت نشد' },
                { status: 404 }
            );
        }

        const imageUrl = `/images/projects/${projectSlug}/${filename}`;

        // 1. Update project's main_image field
        await Project.findOneAndUpdate(
            { slug: projectSlug },
            { main_image: imageUrl }
        );

        // 2. Reorder: push all images up by 1, then set selected to sort_order 0
        //    so it will always be first in the gallery query (sorted by sort_order asc)
        await ProjectImage.updateMany(
            { project_id: project._id },
            { $inc: { sort_order: 1 } }
        );
        await ProjectImage.findOneAndUpdate(
            { project_id: project._id, image_url: imageUrl },
            { sort_order: 0 }
        );

        return NextResponse.json({
            success: true,
            message: 'تصویر اصلی با موفقیت تغییر کرد',
            mainImage: imageUrl,
        });

    } catch (error) {
        console.error('Set main image error:', error);
        return NextResponse.json(
            { error: 'خطا در تنظیم تصویر اصلی' },
            { status: 500 }
        );
    }
}
