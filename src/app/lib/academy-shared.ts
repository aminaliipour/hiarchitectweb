// Shared Academy types & helpers — safe to import from client components (no mongoose here).

export type AcademyMediaType = 'image' | 'video';

export interface AcademyMedia {
  type: AcademyMediaType;
  url: string;
  caption?: string;
}

export interface AcademyLesson {
  title: string;
  duration?: string;
  description?: string;
  video_url?: string;
  is_free: boolean;
}

export interface AcademyCourseData {
  id: string;
  title: string;
  slug: string;
  subtitle?: string;
  description?: string;
  category?: string;
  level?: string;
  instructor?: string;
  instructor_bio?: string;
  instructor_image?: string;
  duration?: string;
  price?: string;
  start_date?: string;
  location?: string;
  register_url?: string;
  cover_image?: string;
  intro_video?: string;
  outcomes: string[];
  requirements: string[];
  gallery: AcademyMedia[];
  lessons: AcademyLesson[];
  status: 'published' | 'draft';
  is_featured: boolean;
  sort_order: number;
  view_count: number;
  created_at: string;
  updated_at: string;
}

export const ACADEMY_LEVELS = ['مقدماتی', 'متوسط', 'پیشرفته', 'همه سطوح'] as const;

export const ACADEMY_CATEGORY_SUGGESTIONS = [
  'طراحی معماری',
  'طراحی داخلی',
  'نرم‌افزار',
  'رندرینگ و ویژوال',
  'اجرا و نظارت',
  'کارگاه حضوری',
];

const VIDEO_EXT = /\.(mp4|webm|ogg|ogv|mov|m4v|mkv)(\?.*)?$/i;

export function isVideoUrl(url?: string): boolean {
  if (!url) return false;
  return VIDEO_EXT.test(url);
}

/**
 * Converts known video-host links (Aparat, YouTube) into an embeddable iframe URL.
 * Returns null for direct video files / unknown hosts.
 */
export function getVideoEmbedUrl(url?: string): string | null {
  if (!url) return null;
  const u = url.trim();

  // Aparat: https://www.aparat.com/v/XXXX  or  /video/video/embed/videohash/XXXX/vt/frame
  const aparat = u.match(/aparat\.com\/(?:v\/|video\/video\/embed\/videohash\/)([A-Za-z0-9]+)/);
  if (aparat) return `https://www.aparat.com/video/video/embed/videohash/${aparat[1]}/vt/frame`;

  // YouTube
  const yt = u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;

  return null;
}

export function slugify(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[\u200c\s_]+/g, '-')
    // keep latin letters, digits, persian/arabic letters and dashes
    .replace(/[^a-z0-9\u0600-\u06FF-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
export function toPersianDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => PERSIAN_DIGITS[Number(d)]);
}
