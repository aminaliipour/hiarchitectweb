import { NextResponse } from 'next/server';
import { connectDB, Project, ProjectImage, ProjectCategory } from '@/lib/database';

export const dynamic = 'force-dynamic';

// تابع کمکی برای فرمت‌دهی آدرس تصاویر و حل مشکل آدرس‌های نامعتبر در سرچ کنسول
function formatImageUrl(url: string, projectSlug: string): string {
  if (!url) return '';
  
  // ۱. اگر آدرس از قبل کامل است (شروع با http یا https)
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return encodeURI(url);
  }
  
  let cleanUrl = url.trim();
  
  // ۲. اگر فقط نام فایل است و فاقد اسلش است
  if (!cleanUrl.includes('/')) {
    const safeProjectFolder = projectSlug.replace(/[^a-zA-Z0-9-_]/g, '').toLowerCase();
    cleanUrl = `/images/projects/${safeProjectFolder}/${cleanUrl}`;
  }
  
  // ۳. اگر آدرس نسبی با images/ شروع شده ولی اسلش ابتدایی ندارد
  if (cleanUrl.startsWith('images/')) {
    cleanUrl = '/' + cleanUrl;
  }
  
  const baseUrl = 'https://hiarchitect.ir';
  return encodeURI(`${baseUrl}${cleanUrl}`);
}

export async function GET() {
  try {
    // اتصال به دیتابیس
    await connectDB();

    const baseUrl = 'https://hiarchitect.ir';
    const currentDate = new Date().toISOString().split('T')[0];

    // ۱. صفحات استاتیک اصلی سایت
    const staticPages = [
      {
        url: `${baseUrl}/`,
        lastmod: currentDate,
        changefreq: 'daily',
        priority: '1.0',
        images: [
          {
            loc: `${baseUrl}/images/Hi-logo.png`,
            title: 'شرکت معماری های آرشیتکت | طراحی و اجرای پروژه‌های معماری',
            caption: 'دفتر معماری های آرشیتکت لاهیجان - ارائه خدمات تخصصی طراحی معماری، دکوراسیون داخلی، نظارت و اجرای پروژه‌های مدرن در لاهیجان و گیلان'
          },
          {
            loc: `${baseUrl}/images/Hi-logo-icon.png`,
            title: 'آیکون دفتر معماری های آرشیتکت لاهیجان',
            caption: 'لوگو و نشان تجاری شرکت مهندسی و معماری های آرشیتکت لاهیجان و شمال کشور'
          }
        ]
      },
      {
        url: `${baseUrl}/registration`,
        lastmod: currentDate,
        changefreq: 'monthly',
        priority: '0.7',
        images: []
      }
    ];

    // ۲. دریافت پروژه‌های منتشر شده از دیتابیس
    const dbProjects = await Project.find({ status: 'published' })
      .populate('category_id', 'name slug')
      .sort({ created_at: -1 })
      .lean();

    const projectPages = [];

    for (const project of dbProjects) {
      const categoryName = (project.category_id as any)?.name || 'معماری';
      
      // دریافت تصاویر گالری برای هر پروژه
      const dbImages = await ProjectImage.find({ project_id: project._id })
        .sort({ sort_order: 1 })
        .lean();

      // ساخت لیست تصاویر سئو شده برای این پروژه
      const projectImages = [];

      // اگر تصویر شاخص تعریف شده باشد، آن را به عنوان تصویر اول قرار می‌دهیم
      if (project.main_image) {
        const mainImgUrl = formatImageUrl(project.main_image, project.slug);
        
        projectImages.push({
          loc: mainImgUrl,
          title: `طراحی و اجرای پروژه ${project.title} - ${categoryName} در لاهیجان`,
          caption: `طراحی داخلی و معماری پروژه مدرن ${project.title} (${categoryName}) واقع در لاهیجان، گیلان توسط شرکت فنی و مهندسی های آرشیتکت`
        });
      }

      // اضافه کردن بقیه تصاویر پروژه با کپشن‌های حاوی کلمات کلیدی
      for (let i = 0; i < dbImages.length; i++) {
        const img = dbImages[i];
        const imgUrl = formatImageUrl(img.image_url, project.slug);
        
        // جلوگیری از تکرار تصویر شاخص
        if (project.main_image && formatImageUrl(img.image_url, project.slug) === formatImageUrl(project.main_image, project.slug)) {
          continue;
        }

        const typeLabel = img.category === 'execution' ? 'اجرا و ساخت' : 'طراحی سه بعدی و پلان';
        
        projectImages.push({
          loc: imgUrl,
          title: `${typeLabel} پروژه ${project.title} | معمار و آرشیتکت لاهیجان`,
          caption: img.alt_text || `تصویر مربوط به ${typeLabel} پروژه ${project.title} در دسته بندی ${categoryName} - طراحی شده توسط بهترین معماران لاهیجان و شمال ایران در استودیو های آرشیتکت`
        });
      }

      // افزودن صفحه پروژه به لیست نهایی
      projectPages.push({
        url: `${baseUrl}/project/${project.slug}`,
        lastmod: project.updated_at 
          ? new Date(project.updated_at).toISOString().split('T')[0] 
          : currentDate,
        changefreq: 'weekly',
        priority: '0.85',
        images: projectImages
      });
    }

    const allPages = [...staticPages, ...projectPages];

    // ۳. ساخت فایل XML با تگ‌های تصویر گوگل
    let xmlUrls = '';
    
    for (const page of allPages) {
      let imageXml = '';
      if (page.images && page.images.length > 0) {
        // گوگل در هر URL حداکثر ۱۰۰۰ تصویر را در نقشه سایت پشتیبانی می‌کند
        const slicedImages = page.images.slice(0, 1000);
        for (const img of slicedImages) {
          imageXml += `
    <image:image>
      <image:loc>${img.loc}</image:loc>
      <image:title>${escapeXml(img.title)}</image:title>
      <image:caption>${escapeXml(img.caption)}</image:caption>
    </image:image>`;
        }
      }

      xmlUrls += `  <url>
    <loc>${page.url}</loc>
    <lastmod>${page.lastmod}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>${imageXml}
  </url>\n`;
    }

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd
        http://www.google.com/schemas/sitemap-image/1.1
        http://www.google.com/schemas/sitemap-image/1.1/sitemap-image.xsd">
${xmlUrls}</urlset>`;

    return new NextResponse(sitemap, {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=86400, must-revalidate'
      }
    });

  } catch (error) {
    console.error('Sitemap generation error:', error);
    // در صورت وجود خطا، یک نقشه سایت پایه‌ای بازمی‌گردانیم تا گوگل خطا نگیرد
    const fallbackDate = new Date().toISOString().split('T')[0];
    const fallbackSitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://hiarchitect.ir/</loc>
    <lastmod>${fallbackDate}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`;
    
    return new NextResponse(fallbackSitemap, {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'no-store, no-cache, must-revalidate'
      }
    });
  }
}

// تابع کمکی برای فرار از کاراکترهای خاص در XML
function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
}
