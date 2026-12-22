import mongoose from 'mongoose';
import { AcademyCourse } from '@/lib/database';
import { slugify } from '@/lib/academy-shared';

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : v == null ? '' : String(v).trim());

const strList = (v: unknown): string[] => {
  if (Array.isArray(v)) return v.map(str).filter(Boolean);
  if (typeof v === 'string') return v.split('\n').map((s) => s.trim()).filter(Boolean);
  return [];
};

/** Whitelists & normalises fields coming from the admin form. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function buildCoursePayload(body: any): Record<string, any> {
  const payload: Record<string, any> = {
    title: str(body.title),
    subtitle: str(body.subtitle),
    description: str(body.description),
    category: str(body.category),
    level: str(body.level),
    instructor: str(body.instructor),
    instructor_bio: str(body.instructor_bio),
    instructor_image: str(body.instructor_image),
    duration: str(body.duration),
    price: str(body.price),
    start_date: str(body.start_date),
    location: str(body.location),
    register_url: str(body.register_url),
    cover_image: str(body.cover_image),
    intro_video: str(body.intro_video),
    outcomes: strList(body.outcomes),
    requirements: strList(body.requirements),
    gallery: Array.isArray(body.gallery)
      ? body.gallery
          .filter((g: any) => g && str(g.url))
          .map((g: any) => ({ type: g.type === 'video' ? 'video' : 'image', url: str(g.url), caption: str(g.caption) }))
      : [],
    lessons: Array.isArray(body.lessons)
      ? body.lessons
          .filter((l: any) => l && str(l.title))
          .map((l: any) => ({
            title: str(l.title),
            duration: str(l.duration),
            description: str(l.description),
            video_url: str(l.video_url),
            is_free: !!l.is_free,
          }))
      : [],
    status: body.status === 'published' ? 'published' : 'draft',
    is_featured: !!body.is_featured,
    updated_at: new Date(),
  };

  if (body.sort_order !== undefined && body.sort_order !== '' && body.sort_order !== null) {
    const n = Number(body.sort_order);
    if (!Number.isNaN(n)) payload.sort_order = n;
  }

  return payload;
}

/** Produces a slug that no other course uses. */
export async function uniqueSlug(source: string, excludeId?: string): Promise<string> {
  const base = slugify(source) || `course-${Date.now().toString(36)}`;
  let candidate = base;
  let i = 2;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const filter: Record<string, unknown> = { slug: candidate };
    if (excludeId && mongoose.Types.ObjectId.isValid(excludeId)) {
      filter._id = { $ne: new mongoose.Types.ObjectId(excludeId) };
    }
    const exists = await AcademyCourse.exists(filter);
    if (!exists) return candidate;
    candidate = `${base}-${i++}`;
  }
}
