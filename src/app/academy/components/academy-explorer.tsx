"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Search, GraduationCap, Layers, BookOpen, PlayCircle, ArrowLeft, Sparkles, UsersRound } from "lucide-react";
import CourseCard from "./course-card";
import AcademyOutcomes from "./academy-outcomes";
import { PlayBadge, VideoModal } from "./media";
import { toPersianDigits, type AcademyCourseData } from "@/lib/academy-shared";

const ALL = "__all__";

export default function AcademyExplorer({ courses }: { courses: AcademyCourseData[] }) {
  const [activeTab, setActiveTab] = useState<string>(ALL);
  const [query, setQuery] = useState("");
  const [videoSrc, setVideoSrc] = useState<string | null>(null);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    courses.forEach((c) => {
      if (c.category) counts.set(c.category, (counts.get(c.category) || 0) + 1);
    });
    return Array.from(counts.entries()).map(([name, count]) => ({ name, count }));
  }, [courses]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((c) => {
      if (activeTab !== ALL && c.category !== activeTab) return false;
      if (!q) return true;
      return [c.title, c.subtitle, c.instructor, c.category, c.description]
        .filter(Boolean)
        .some((v) => v!.toLowerCase().includes(q));
    });
  }, [courses, activeTab, query]);

  const spotlight = courses.find((c) => c.is_featured) || courses[0];
  const totalLessons = courses.reduce((sum, c) => sum + c.lessons.length, 0);

  const tabs = [{ name: ALL, label: "همه دوره‌ها", count: courses.length }, ...categories.map((c) => ({ name: c.name, label: c.name, count: c.count }))];

  return (
    <>
      {/* ═══ Hero ═══════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden pt-32 pb-20 md:pt-40 md:pb-28">
        <div className="academy-blueprint pointer-events-none absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-[#D4AF37]/[0.07] blur-[120px]" />

        {/* Architectural lines */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute right-0 top-[38%] h-px w-full origin-right bg-gradient-to-l from-[#D4AF37]/50 via-[#D4AF37]/10 to-transparent"
        />
        <motion.div
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 1.6, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute bottom-0 right-[12%] top-0 w-px origin-top bg-gradient-to-b from-transparent via-[#D4AF37]/30 to-transparent"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 lg:grid-cols-[1.1fr_1fr] lg:px-8">
          <div>
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/[0.06] px-4 py-1.5 text-sm text-[#D4AF37]"
            >
              <GraduationCap className="h-4 w-4" />
              Hi Architect Academy
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="mt-6 text-5xl font-bold leading-[1.25] text-white md:text-6xl lg:text-7xl"
            >
              آکادمی
              <span className="relative mr-3 inline-block bg-gradient-to-l from-[#F3D77A] via-[#D4AF37] to-[#A8862A] bg-clip-text text-transparent">
                های آرشیتکت
                <motion.svg
                  viewBox="0 0 300 20"
                  className="absolute -bottom-3 right-0 h-4 w-full"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                >
                  <motion.path
                    d="M5 15 Q 150 -5 295 12"
                    fill="none"
                    stroke="#D4AF37"
                    strokeWidth="3"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.2, delay: 0.8 }}
                  />
                </motion.svg>
              </span>
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.25 }}
              className="mt-10 max-w-xl"
            >
              <h2 className="flex items-center gap-3 text-xl font-bold text-[#D4AF37] md:text-2xl">
                <span className="h-px w-8 bg-[#D4AF37]" />
                مسیر ورود از دانشگاه به بازار کار معماری
              </h2>
              <div className="mt-5 space-y-4 text-base leading-9 text-gray-400 md:text-lg">
                <p>
                  <span className="text-white">دانشگاه، نقطه شروع یادگیری معماری است؛</span> اما ورود به بازار کار، دنیای
                  متفاوتی دارد.
                </p>
                <p>
                  در بازار واقعی، یک معمار فقط با طراحی و نرم‌افزار سروکار ندارد؛ بلکه باید بتواند پروژه را بشناسد، نیاز
                  کارفرما را درک کند، فرآیند پروژه را مدیریت کند، از مرحله طرح تا اجرا پیش برود و در نهایت، پروژه را به یک
                  نتیجه واقعی و قابل اجرا برساند.
                </p>
                <p className="border-r-2 border-[#D4AF37] pr-4 text-gray-200">
                  آکادمی های آرشیتکت با همین هدف شکل گرفته است؛
                  <br />
                  تا فاصله بین آنچه در دانشگاه یاد می‌گیریم و آنچه در بازار کار به آن نیاز داریم، کمتر شود.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="mt-10 flex flex-wrap gap-4"
            >
              <a
                href="#courses"
                className="group inline-flex items-center gap-2 rounded-full bg-[#D4AF37] px-7 py-3.5 font-bold text-black transition hover:bg-[#F3D77A] hover:shadow-[0_0_40px_rgba(212,175,55,0.4)]"
              >
                مشاهده دوره‌ها
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
              </a>
              <Link
                href="/#contact"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 px-7 py-3.5 text-white transition hover:border-[#D4AF37]/50 hover:text-[#D4AF37]"
              >
                مشاوره و ثبت‌نام
              </Link>
            </motion.div>

            {/* Stats */}
            <motion.dl
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="mt-14 grid max-w-md grid-cols-3 divide-x divide-x-reverse divide-white/10"
            >
              {[
                { icon: BookOpen, value: courses.length, label: "دوره" },
                { icon: Layers, value: totalLessons, label: "جلسه آموزشی" },
                { icon: GraduationCap, value: Math.max(categories.length, courses.length ? 1 : 0), label: "حوزه تخصصی" },
              ].map(({ icon: Icon, value, label }) => (
                <div key={label} className="px-4 first:pr-0">
                  <dt className="flex items-center gap-1.5 text-xs text-gray-500">
                    <Icon className="h-3.5 w-3.5 text-[#D4AF37]" />
                    {label}
                  </dt>
                  <dd className="mt-1 text-3xl font-bold text-white">{toPersianDigits(value)}</dd>
                </div>
              ))}
            </motion.dl>
          </div>

          {/* Spotlight */}
          {spotlight && (
            <motion.div
              initial={{ opacity: 0, scale: 0.94, rotate: -2 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              <div className="absolute -inset-4 rounded-[2.5rem] border border-[#D4AF37]/15" />
              <div className="absolute -inset-8 hidden rounded-[3rem] border border-white/[0.04] md:block" />
              <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-zinc-900 shadow-2xl">
                <div className="relative aspect-[4/3]">
                  {spotlight.cover_image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={spotlight.cover_image} alt={spotlight.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="academy-blueprint h-full w-full" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />

                  {spotlight.intro_video && (
                    <button
                      onClick={() => setVideoSrc(spotlight.intro_video!)}
                      className="absolute inset-0 flex items-center justify-center"
                      aria-label="پخش ویدیو معرفی"
                    >
                      <PlayBadge size="lg" />
                    </button>
                  )}

                  <div className="absolute inset-x-0 bottom-0 p-7">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#D4AF37] px-3 py-1 text-xs font-bold text-black">
                      <Sparkles className="h-3 w-3" />
                      دوره منتخب
                    </span>
                    <h2 className="mt-3 text-2xl font-bold text-white md:text-3xl">{spotlight.title}</h2>
                    {spotlight.subtitle && <p className="mt-2 line-clamp-2 text-sm text-gray-300">{spotlight.subtitle}</p>}
                    <Link
                      href={`/academy/${encodeURIComponent(spotlight.slug)}`}
                      className="mt-4 inline-flex items-center gap-1 text-sm text-[#D4AF37] hover:underline"
                    >
                      جزئیات دوره
                      <ArrowLeft className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </section>

      {/* ═══ Outcomes ═══════════════════════════════════════════════════ */}
      <AcademyOutcomes />

      {/* ═══ Tabs + Grid ═════════════════════════════════════════════════ */}
      <section id="courses" className="relative scroll-mt-24 pb-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="z-30 -mx-6 mb-10 border-b border-white/[0.06] bg-black/80 px-6 py-4 backdrop-blur-xl md:sticky md:top-0 md:px-24 lg:-mx-8">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1" role="tablist" aria-label="دسته‌بندی دوره‌ها">
                {tabs.map((tab) => {
                  const active = activeTab === tab.name;
                  return (
                    <button
                      key={tab.name}
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTab(tab.name)}
                      className={`relative shrink-0 rounded-full px-5 py-2.5 text-sm transition-colors ${
                        active ? "text-black" : "text-gray-400 hover:text-white"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="academy-tab"
                          className="absolute inset-0 rounded-full bg-[#D4AF37]"
                          transition={{ type: "spring", stiffness: 400, damping: 32 }}
                        />
                      )}
                      <span className="relative flex items-center gap-2 font-medium">
                        {tab.label}
                        <span className={`text-xs ${active ? "text-black/60" : "text-gray-600"}`}>
                          {toPersianDigits(tab.count)}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <label className="relative block md:w-72">
                <Search className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="جستجو در دوره‌ها..."
                  className="w-full rounded-full border border-white/10 bg-white/[0.03] py-2.5 pl-4 pr-11 text-sm text-white placeholder-gray-500 outline-none transition focus:border-[#D4AF37]/50 focus:bg-white/[0.05]"
                />
              </label>
            </div>
          </div>

          {/* Limited & private note */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-10 flex flex-col gap-4 rounded-2xl border border-[#D4AF37]/25 bg-[#D4AF37]/[0.05] p-5 sm:flex-row sm:items-center md:p-6"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#D4AF37]">
              <UsersRound className="h-6 w-6" />
            </span>
            <div>
              <span className="inline-flex rounded-full bg-[#D4AF37] px-2.5 py-0.5 text-xs font-bold text-black">ظرفیت محدود</span>
              <p className="mt-2 leading-8 text-gray-300">
                این دوره‌ها به صورت <span className="font-bold text-white">محدود و خصوصی</span> برگزار می‌شوند تا امکان
                تعامل مستقیم، بررسی دقیق‌تر مسائل و مشارکت فعال هر فرد در طول جلسات فراهم باشد.
              </p>
            </div>
          </motion.div>

          {courses.length === 0 ? (
            <EmptyState />
          ) : filtered.length === 0 ? (
            <div className="py-24 text-center text-gray-500">دوره‌ای با این مشخصات پیدا نشد.</div>
          ) : (
            <motion.div layout className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {filtered.map((course, i) => (
                  <CourseCard key={course.id} course={course} index={i} />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </section>

      {/* ═══ CTA ═════════════════════════════════════════════════════════ */}
      <section className="relative pb-28">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-[2rem] border border-[#D4AF37]/20 bg-gradient-to-br from-[#D4AF37]/[0.12] via-zinc-950 to-zinc-950 p-10 md:p-16">
            <div className="academy-blueprint pointer-events-none absolute inset-0 opacity-40" />
            <div className="relative flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-3xl font-bold text-white md:text-4xl">سوالی درباره دوره‌ها دارید؟</h2>
                <p className="mt-3 max-w-lg leading-8 text-gray-400">
                  برای مشاوره رایگان، انتخاب دوره مناسب و اطلاع از زمان شروع کلاس‌ها با ما در تماس باشید.
                </p>
              </div>
              <Link
                href="/#contact"
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-8 py-4 font-bold text-black transition hover:bg-[#D4AF37]"
              >
                <PlayCircle className="h-5 w-5" />
                درخواست مشاوره
              </Link>
            </div>
          </div>
        </div>
      </section>

      <VideoModal src={videoSrc} title={spotlight?.title} onClose={() => setVideoSrc(null)} />
    </>
  );
}

function EmptyState() {
  return (
    <div className="relative mx-auto max-w-xl overflow-hidden rounded-3xl border border-dashed border-white/10 px-8 py-20 text-center">
      <div className="academy-blueprint pointer-events-none absolute inset-0 opacity-50" />
      <GraduationCap className="relative mx-auto h-14 w-14 text-[#D4AF37]" />
      <h3 className="relative mt-6 text-2xl font-bold text-white">به‌زودی...</h3>
      <p className="relative mt-3 leading-8 text-gray-400">
        دوره‌های آکادمی های آرشیتکت در حال آماده‌سازی هستند. برای اطلاع از شروع ثبت‌نام با ما در تماس باشید.
      </p>
    </div>
  );
}
