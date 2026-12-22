import type { Metadata } from "next";
import Navigation from "../components/navigation";
import Footer from "../components/footer";
import AcademyExplorer from "./components/academy-explorer";
import { getPublishedCourses } from "@/lib/academy-server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "آکادمی معماری و طراحی داخلی",
  description:
    "آکادمی های آرشیتکت — دوره‌های تخصصی آموزش طراحی معماری، طراحی داخلی، نرم‌افزارهای معماری، رندرینگ و اجرا در لاهیجان و به‌صورت آنلاین.",
  alternates: { canonical: "https://hiarchitect.ir/academy" },
  openGraph: {
    type: "website",
    locale: "fa_IR",
    url: "https://hiarchitect.ir/academy",
    siteName: "های آرشیتکت",
    title: "آکادمی های آرشیتکت | دوره‌های معماری و طراحی داخلی",
    description: "دوره‌های تخصصی آموزش معماری و طراحی داخلی، بر پایه تجربه پروژه‌های واقعی.",
  },
};

export default async function AcademyPage() {
  const courses = await getPublishedCourses();

  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: courses.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `https://hiarchitect.ir/academy/${encodeURIComponent(c.slug)}`,
      name: c.title,
    })),
  };

  return (
    <main className="relative min-h-screen overflow-x-clip bg-black text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }} />
      <Navigation />
      <AcademyExplorer courses={courses} />
      <Footer />
    </main>
  );
}
