import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

const BASE_URL = 'https://hiarchitect.ir';
const DB_TIMEOUT_MS = 8000;

// XML-escape all special characters — used for ALL content that goes into XML
function escapeXml(str: string): string {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// Build an absolute image URL without double-encoding
function formatImageUrl(url: string, projectSlug: string): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  let clean = trimmed;
  if (!clean.includes('/')) {
    // bare filename → resolve under project folder
    clean = `/images/projects/${projectSlug}/${clean}`;
  } else if (clean.startsWith('images/')) {
    clean = '/' + clean;
  }
  return `${BASE_URL}${clean}`;
}

interface ImageEntry {
  loc: string;
  title: string;
  caption: string;
}

interface PageEntry {
  url: string;
  lastmod: string;
  changefreq: string;
  priority: string;
  images: ImageEntry[];
}

export async function GET() {
  const currentDate = new Date().toISOString().split('T')[0];

  // ── 1. Read project slugs from the filesystem (always reliable) ──────────
  const projectsDir = path.join(process.cwd(), 'public', 'images', 'projects');
  let fsSlugs: string[] = [];
  try {
    fsSlugs = fs
      .readdirSync(projectsDir)
      .filter(item => fs.statSync(path.join(projectsDir, item)).isDirectory());
  } catch (e) {
    console.error('Sitemap: could not read projects directory:', e);
  }

  // ── 2. Try to enrich with database data (with strict timeout) ────────────
  const dbProjectMap = new Map<string, any>();
  const dbImageMap = new Map<string, any[]>(); // projectId → images[]
  let academyCourses: any[] = [];

  try {
    const { connectDB, Project, ProjectImage, AcademyCourse } = await import('@/lib/database');

    await Promise.race([
      (async () => {
        await connectDB();

        const projects: any[] = await Project.find({ status: 'published' })
          .populate('category_id', 'name slug')
          .lean();

        for (const p of projects) {
          dbProjectMap.set(String(p.slug), p);
        }

        // Fetch all project images in one query
        const allImages: any[] = await ProjectImage.find({
          project_id: { $in: projects.map((p: any) => p._id) },
        })
          .sort({ sort_order: 1 })
          .lean();

        for (const img of allImages) {
          const pid = String(img.project_id);
          if (!dbImageMap.has(pid)) dbImageMap.set(pid, []);
          dbImageMap.get(pid)!.push(img);
        }

        academyCourses = await AcademyCourse.find({ status: 'published' })
          .select('slug title cover_image updated_at')
          .lean();
      })(),
      new Promise<never>((_, reject) =>
        setTimeout(
          () => reject(new Error(`DB timeout after ${DB_TIMEOUT_MS}ms`)),
          DB_TIMEOUT_MS
        )
      ),
    ]);
  } catch (err) {
    console.warn(
      'Sitemap: DB unavailable – using filesystem slugs only:',
      (err as Error).message
    );
  }

  // ── 3. Build pages ────────────────────────────────────────────────────────
  const staticPages: PageEntry[] = [
    {
      url: `${BASE_URL}/`,
      lastmod: currentDate,
      changefreq: 'daily',
      priority: '1.0',
      images: [],
    },
    {
      url: `${BASE_URL}/academy`,
      lastmod: currentDate,
      changefreq: 'weekly',
      priority: '0.9',
      images: [],
    },
    {
      url: `${BASE_URL}/registration`,
      lastmod: currentDate,
      changefreq: 'monthly',
      priority: '0.7',
      images: [],
    },
  ];

  // Combine filesystem slugs + any extra slugs only in DB
  const allSlugs = new Set<string>([
    ...fsSlugs,
    ...Array.from(dbProjectMap.keys()),
  ]);

  const projectPages: PageEntry[] = Array.from(allSlugs).map(slug => {
    const dbProject = dbProjectMap.get(slug);
    const categoryName = (dbProject?.category_id as any)?.name || 'معماری';
    const images: ImageEntry[] = [];

    if (dbProject) {
      // Main image first
      if (dbProject.main_image) {
        const imgUrl = formatImageUrl(dbProject.main_image, slug);
        if (imgUrl) {
          images.push({
            loc: imgUrl,
            title: `طراحی و اجرای پروژه ${dbProject.title} - ${categoryName} در لاهیجان`,
            caption: `طراحی داخلی و معماری پروژه ${dbProject.title} (${categoryName}) در لاهیجان توسط های آرشیتکت`,
          });
        }
      }

      // Gallery images
      const galleryImages = dbImageMap.get(String(dbProject._id)) || [];
      for (const img of galleryImages) {
        const imgUrl = formatImageUrl(img.image_url, slug);
        if (!imgUrl) continue;
        if (images.some(i => i.loc === imgUrl)) continue; // skip duplicate
        const typeLabel =
          img.category === 'execution' ? 'اجرا و ساخت' : 'طراحی سه بعدی و پلان';
        images.push({
          loc: imgUrl,
          title: `${typeLabel} پروژه ${dbProject.title} | معمار و آرشیتکت لاهیجان`,
          caption:
            img.alt_text ||
            `تصویر ${typeLabel} پروژه ${dbProject.title} در ${categoryName} - های آرشیتکت لاهیجان`,
        });
      }
    }

    return {
      url: `${BASE_URL}/project/${slug}`,
      lastmod: dbProject?.updated_at
        ? new Date(dbProject.updated_at).toISOString().split('T')[0]
        : currentDate,
      changefreq: 'weekly',
      priority: '0.85',
      images: images.slice(0, 1000),
    };
  });

  const academyPages: PageEntry[] = academyCourses.map((c: any) => ({
    url: `${BASE_URL}/academy/${encodeURIComponent(c.slug)}`,
    lastmod: c.updated_at ? new Date(c.updated_at).toISOString().split('T')[0] : currentDate,
    changefreq: 'weekly',
    priority: '0.8',
    images: c.cover_image
      ? [{ loc: c.cover_image.startsWith('http') ? c.cover_image : `${BASE_URL}${c.cover_image}`, title: c.title, caption: `دوره ${c.title} - آکادمی های آرشیتکت` }]
      : [],
  }));

  const allPages = [...staticPages, ...projectPages, ...academyPages];

  // ── 4. Generate XML ───────────────────────────────────────────────────────
  const hasImages = [...projectPages, ...academyPages].some(p => p.images.length > 0);

  let xmlUrls = '';
  for (const page of allPages) {
    let imageXml = '';
    if (hasImages && page.images.length > 0) {
      for (const img of page.images) {
        imageXml += `
    <image:image>
      <image:loc>${escapeXml(img.loc)}</image:loc>
      <image:title>${escapeXml(img.title)}</image:title>
      <image:caption>${escapeXml(img.caption)}</image:caption>
    </image:image>`;
      }
    }

    xmlUrls += `  <url>
    <loc>${escapeXml(page.url)}</loc>
    <lastmod>${page.lastmod}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>${imageXml}
  </url>\n`;
  }

  const imageNs = hasImages
    ? `\n        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"`
    : '';

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${imageNs}>
${xmlUrls}</urlset>`;

  return new NextResponse(sitemap, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, must-revalidate',
    },
  });
}
