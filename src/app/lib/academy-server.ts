import { connectDB, AcademyCourse } from './database';
import type { AcademyCourseData } from './academy-shared';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeCourse(c: any): AcademyCourseData {
  return {
    id: c._id.toString(),
    title: c.title,
    slug: c.slug,
    subtitle: c.subtitle || '',
    description: c.description || '',
    category: c.category || '',
    level: c.level || '',
    instructor: c.instructor || '',
    instructor_bio: c.instructor_bio || '',
    instructor_image: c.instructor_image || '',
    duration: c.duration || '',
    price: c.price || '',
    start_date: c.start_date || '',
    location: c.location || '',
    register_url: c.register_url || '',
    cover_image: c.cover_image || '',
    intro_video: c.intro_video || '',
    outcomes: c.outcomes || [],
    requirements: c.requirements || [],
    gallery: (c.gallery || []).map((g: any) => ({ type: g.type, url: g.url, caption: g.caption || '' })),
    lessons: (c.lessons || []).map((l: any) => ({
      title: l.title,
      duration: l.duration || '',
      description: l.description || '',
      video_url: l.video_url || '',
      is_free: !!l.is_free,
    })),
    status: c.status,
    is_featured: !!c.is_featured,
    sort_order: c.sort_order ?? 0,
    view_count: c.view_count ?? 0,
    created_at: c.created_at ? new Date(c.created_at).toISOString() : '',
    updated_at: c.updated_at ? new Date(c.updated_at).toISOString() : '',
  };
}

/** Published courses, for public pages. Never throws — returns [] if the DB is unreachable. */
export async function getPublishedCourses(): Promise<AcademyCourseData[]> {
  try {
    await connectDB();
    const docs = await AcademyCourse.find({ status: 'published' })
      .sort({ is_featured: -1, sort_order: 1, created_at: -1 })
      .lean();
    return docs.map(serializeCourse);
  } catch (error) {
    console.error('Academy: failed to load courses', error);
    return [];
  }
}

export async function getPublishedCourseBySlug(slug: string): Promise<AcademyCourseData | null> {
  try {
    await connectDB();
    const doc = await AcademyCourse.findOne({ slug, status: 'published' }).lean();
    return doc ? serializeCourse(doc) : null;
  } catch (error) {
    console.error('Academy: failed to load course', error);
    return null;
  }
}
