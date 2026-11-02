import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { connectDB, Project, ProjectImage } from '@/lib/database';
import { checkAuth } from '@/lib/auth';
import { resolvePublicSubpath } from '@/lib/runtimePaths';

// GET - Get all images for a specific project by slug
export async function GET(request: NextRequest) {
    try {
        await connectDB();

        const { searchParams } = new URL(request.url);
        const slug = searchParams.get('slug');

        if (!slug) {
            return NextResponse.json(
                { error: 'اسلاگ پروژه الزامی است' },
                { status: 400 }
            );
        }

        // Find project by slug
        const project = await Project.findOne({ slug }).lean() as any;

        if (!project) {
            return NextResponse.json(
                { error: 'پروژه یافت نشد' },
                { status: 404 }
            );
        }

        // Get all images for this project
        const images = await ProjectImage.find({ project_id: project._id })
            .sort({ category: 1, sort_order: 1 })
            .lean();

        // Determine main image: prefer Project.main_image, fallback to first image
        const mainImageUrl: string = project.main_image || (images[0] as any)?.image_url || '';
        const mainImageFilename = mainImageUrl.split('/').pop() || '';

        // Format the response to match frontend expectations
        const formattedImages = images.map((img: any) => {
            const filename = img.image_url.split('/').pop() || '';
            const isMain = mainImageFilename
                ? filename === mainImageFilename
                : img.image_url === mainImageUrl;

            return {
                filename,
                url: img.image_url,
                isMainImage: isMain,
                category: img.category || 'design',
                uploadedAt: img.created_at?.toISOString() || new Date().toISOString(),
                size: 0,
                lastModified: img.created_at?.toISOString() || new Date().toISOString(),
            };
        });

        return NextResponse.json({
            success: true,
            gallery: formattedImages,
            mainImage: mainImageFilename,   // used by project-grid.tsx
            total: formattedImages.length,
        });
    } catch (error) {
        console.error('Get project gallery error:', error);
        return NextResponse.json(
            { error: 'خطا در دریافت تصاویر پروژه' },
            { status: 500 }
        );
    }
}

// DELETE - Delete an image from project gallery
export async function DELETE(request: NextRequest) {
    try {
        try {
            await checkAuth(request);
        } catch {
            return NextResponse.json(
                { error: 'احراز هویت الزامی است' },
                { status: 401 }
            );
        }

        await connectDB();

        const { searchParams } = new URL(request.url);
        const slug = searchParams.get('slug');
        const filename = searchParams.get('filename');

        if (!slug || !filename) {
            return NextResponse.json(
                { error: 'اسلاگ پروژه و نام فایل الزامی است' },
                { status: 400 }
            );
        }

        const safeFileName = path.basename(filename);
        const safeSlug = slug.replace(/[^a-zA-Z0-9-_]/g, '').toLowerCase();
        if (!safeSlug || !safeFileName || safeFileName !== filename) {
            return NextResponse.json(
                { error: 'پارامترهای ورودی معتبر نیستند' },
                { status: 400 }
            );
        }

        // Find project by slug
        const project = await Project.findOne({ slug }).lean();

        if (!project) {
            return NextResponse.json(
                { error: 'پروژه یافت نشد' },
                { status: 404 }
            );
        }

        // Build image URL
        const imageUrl = `/images/projects/${slug}/${safeFileName}`;

        // Find and delete the image record
        const deletedImage = await ProjectImage.findOneAndDelete({
            project_id: project._id,
            image_url: imageUrl
        });

        if (!deletedImage) {
            return NextResponse.json(
                { error: 'تصویر یافت نشد' },
                { status: 404 }
            );
        }

        // Try to delete physical file safely inside public/images/projects
        try {
            const imagePath = resolvePublicSubpath(['images', 'projects'], safeSlug, safeFileName);
            if (imagePath && fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
            }
        } catch (fileError) {
            console.error('Error deleting image file:', fileError);
        }

        return NextResponse.json({
            success: true,
            message: 'تصویر با موفقیت حذف شد'
        });

    } catch (error) {
        console.error('Delete gallery image error:', error);
        return NextResponse.json(
            { error: 'خطا در حذف تصویر' },
            { status: 500 }
        );
    }
}
