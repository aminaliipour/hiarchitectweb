import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Navigation from "../../components/navigation";
import Footer from "../../components/footer";
import CourseDetail from "../components/course-detail";
import { getPublishedCourseBySlug, getPublishedCourses } from "@/lib/academy-server";
import { connectDB, AcademyCourse } from "@/lib/database";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

const BASE = "https://hiarchitect.ir";
const abs = (u?: string) => (!u ? undefined : u.startsWith("http") ? u : `${BASE}${u}`);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const course = await getPublishedCourseBySlug(decodeURIComponent(slug));
  if (!course) return { title: "دوره یافت نشد" };

  const description = (course.subtitle || course.description || "").slice(0, 160);
  const url = `${BASE}/academy/${encodeURIComponent(course.slug)}`;
  return {
    title: `${course.title} | آکادمی`,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "fa_IR",
      url,
      siteName: "های آرشیتکت",
      title: course.title,
      description,
      images: course.cover_image ? [{ url: abs(course.cover_image)!, alt: course.title }] : undefined,
    },
  };
}

export default async function CoursePage({ params }: Props) {
  const { slug } = await params;
  const course = await getPublishedCourseBySlug(decodeURIComponent(slug));
  if (!course) notFound();

  // Count the visit without blocking the render
  connectDB()
    .then(() => AcademyCourse.updateOne({ _id: course.id }, { $inc: { view_count: 1 } }))
    .catch(() => {});

  const all = await getPublishedCourses();
  const others = all.filter((c) => c.id !== course.id);
  const related = [
    ...others.filter((c) => course.category && c.category === course.category),
    ...others.filter((c) => !course.category || c.category !== course.category),
  ].slice(0, 3);

  const schema = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: course.subtitle || course.description,
    image: abs(course.cover_image),
    provider: { "@type": "Organization", name: "های آرشیتکت", sameAs: BASE },
    ...(course.instructor ? { instructor: { "@type": "Person", name: course.instructor } } : {}),
    inLanguage: "fa",
  };

  return (
    <main className="relative min-h-screen overflow-x-clip bg-black text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <Navigation />
      <CourseDetail course={course} related={related} />
      <Footer />
    </main>
  );
}
