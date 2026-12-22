"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ChevronLeft,
  Clock,
  Layers,
  User,
  BarChart3,
  CalendarDays,
  MapPin,
  CheckCircle2,
  Circle,
  ChevronDown,
  PlayCircle,
  Lock,
  Images,
  BookOpen,
  GraduationCap,
  Phone,
} from "lucide-react";
import CourseCard from "./course-card";
import EnrollModal from "./enroll-modal";
import { Lightbox, PlayBadge, VideoModal, VideoPlayer, mediaIsVideo } from "./media";
import { toPersianDigits, type AcademyCourseData } from "@/lib/academy-shared";

type TabKey = "overview" | "syllabus" | "gallery" | "instructor";

export default function CourseDetail({
  course,
  related,
}: {
  course: AcademyCourseData;
  related: AcademyCourseData[];
}) {
  const [tab, setTab] = useState<TabKey>("overview");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [videoModal, setVideoModal] = useState<{ src: string; title: string } | null>(null);
  const [openLesson, setOpenLesson] = useState<number | null>(0);
  const [playIntro, setPlayIntro] = useState(false);
  const [enrollOpen, setEnrollOpen] = useState(false);

  const tabs: { key: TabKey; label: string; icon: typeof BookOpen; count?: number; show: boolean }[] = [
    { key: "overview", label: "معرفی دوره", icon: BookOpen, show: true },
    { key: "syllabus", label: "سرفصل‌ها", icon: Layers, count: course.lessons.length, show: course.lessons.length > 0 },
    { key: "gallery", label: "گالری", icon: Images, count: course.gallery.length, show: course.gallery.length > 0 },
    {
      key: "instructor",
      label: "مدرس",
      icon: GraduationCap,
      show: !!(course.instructor && (course.instructor_bio || course.instructor_image)),
    },
  ];

  const info = [
    { icon: Clock, label: "مدت دوره", value: course.duration },
    { icon: Layers, label: "تعداد جلسات", value: course.lessons.length ? `${course.lessons.length} جلسه` : "" },
    { icon: BarChart3, label: "سطح", value: course.level },
    { icon: User, label: "مدرس", value: course.instructor },
    { icon: CalendarDays, label: "شروع دوره", value: course.start_date },
    { icon: MapPin, label: "محل برگزاری", value: course.location },
  ].filter((i) => i.value);


  return (
    <>
      {/* ═══ Hero ═══════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden pt-28 md:pt-36">
        {course.cover_image && (
          <div className="pointer-events-none absolute inset-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={course.cover_image} alt="" className="h-full w-full scale-110 object-cover opacity-25 blur-2xl" />
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/85 to-black" />
          </div>
        )}
        <div className="academy-blueprint pointer-events-none absolute inset-0 opacity-50" />

        <div className="relative mx-auto max-w-7xl px-6 pb-14 lg:px-8">
          {/* Breadcrumb */}
          <nav className="mb-8 flex items-center gap-2 text-sm text-gray-500" aria-label="مسیر">
            <Link href="/" className="hover:text-[#D4AF37]">خانه</Link>
            <ChevronLeft className="h-3.5 w-3.5" />
            <Link href="/academy" className="hover:text-[#D4AF37]">آکادمی</Link>
            {course.category && (
              <>
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>{course.category}</span>
              </>
            )}
          </nav>

          <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr]">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
              <div className="flex flex-wrap gap-2">
                {course.category && (
                  <span className="rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3 py-1 text-xs text-[#D4AF37]">
                    {course.category}
                  </span>
                )}
                {course.level && (
                  <span className="rounded-full border border-white/15 px-3 py-1 text-xs text-gray-300">{course.level}</span>
                )}
              </div>

              <h1 className="mt-5 text-4xl font-bold leading-[1.35] text-white md:text-5xl">{course.title}</h1>
              {course.subtitle && <p className="mt-5 text-lg leading-9 text-gray-400">{course.subtitle}</p>}

              <div className="mt-8 flex flex-wrap gap-x-7 gap-y-3 text-sm text-gray-300">
                {course.duration && (
                  <span className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-[#D4AF37]" />
                    {toPersianDigits(course.duration)}
                  </span>
                )}
                {course.lessons.length > 0 && (
                  <span className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-[#D4AF37]" />
                    {toPersianDigits(course.lessons.length)} جلسه
                  </span>
                )}
                {course.instructor && (
                  <span className="flex items-center gap-2">
                    <User className="h-4 w-4 text-[#D4AF37]" />
                    {course.instructor}
                  </span>
                )}
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setEnrollOpen(true)}
                  className="group inline-flex items-center gap-2 rounded-full bg-[#D4AF37] px-8 py-4 font-bold text-black transition hover:bg-[#F3D77A] hover:shadow-[0_0_40px_rgba(212,175,55,0.4)]"
                >
                  ثبت‌نام در دوره
                  <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                </button>
                {course.price && (
                  <span className="text-2xl font-bold text-white">{toPersianDigits(course.price)}</span>
                )}
              </div>
            </motion.div>

            {/* Media */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="relative"
            >
              <div className="absolute -inset-3 rounded-[2.2rem] border border-[#D4AF37]/15" />
              <div className="relative aspect-video overflow-hidden rounded-[1.8rem] border border-white/10 bg-zinc-900 shadow-2xl">
                {playIntro && course.intro_video ? (
                  <VideoPlayer src={course.intro_video} poster={course.cover_image} autoPlay />
                ) : (
                  <>
                    {course.cover_image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={course.cover_image} alt={course.title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="academy-blueprint flex h-full w-full items-center justify-center">
                        <GraduationCap className="h-20 w-20 text-[#D4AF37]/40" />
                      </div>
                    )}
                    {course.intro_video && (
                      <button
                        onClick={() => setPlayIntro(true)}
                        className="group absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/30 transition hover:bg-black/40"
                        aria-label="پخش ویدیو معرفی"
                      >
                        <PlayBadge size="lg" />
                        <span className="rounded-full bg-black/60 px-4 py-1.5 text-sm text-white backdrop-blur-md">
                          ویدیو معرفی دوره
                        </span>
                      </button>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ═══ Tabs ═══════════════════════════════════════════════════════ */}
      <div className="z-30 border-y border-white/[0.06] bg-black/85 backdrop-blur-xl md:sticky md:top-0">
        <div className="no-scrollbar mx-auto flex max-w-7xl gap-1 overflow-x-auto px-6 py-3 md:px-24 lg:px-8 xl:px-24" role="tablist">
          {tabs
            .filter((t) => t.show)
            .map((t) => {
              const active = tab === t.key;
              const Icon = t.icon;
              return (
                <button
                  key={t.key}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(t.key)}
                  className={`relative flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm transition-colors ${
                    active ? "text-black" : "text-gray-400 hover:text-white"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="course-tab"
                      className="absolute inset-0 rounded-full bg-[#D4AF37]"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                  <Icon className="relative h-4 w-4" />
                  <span className="relative font-medium">{t.label}</span>
                  {t.count ? (
                    <span className={`relative text-xs ${active ? "text-black/60" : "text-gray-600"}`}>
                      {toPersianDigits(t.count)}
                    </span>
                  ) : null}
                </button>
              );
            })}
        </div>
      </div>

      {/* ═══ Content ════════════════════════════════════════════════════ */}
      <section className="relative py-14">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-[1fr_340px] lg:px-8">
          <div className="min-w-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={tab}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                {tab === "overview" && (
                  <div className="space-y-12">
                    {course.description ? (
                      <div>
                        <SectionTitle>درباره این دوره</SectionTitle>
                        <div className="whitespace-pre-line text-[15px] leading-9 text-gray-300">{course.description}</div>
                      </div>
                    ) : null}

                    {course.outcomes.length > 0 && (
                      <div>
                        <SectionTitle>در این دوره چه می‌آموزید؟</SectionTitle>
                        <ul className="grid gap-3 sm:grid-cols-2">
                          {course.outcomes.map((o, i) => (
                            <motion.li
                              key={i}
                              initial={{ opacity: 0, x: 10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: i * 0.05 }}
                              className="flex items-start gap-3 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 text-sm leading-7 text-gray-300"
                            >
                              <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[#D4AF37]" />
                              {o}
                            </motion.li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {course.requirements.length > 0 && (
                      <div>
                        <SectionTitle>پیش‌نیازها</SectionTitle>
                        <ul className="space-y-3">
                          {course.requirements.map((r, i) => (
                            <li key={i} className="flex items-start gap-3 text-sm leading-7 text-gray-400">
                              <Circle className="mt-2 h-2 w-2 shrink-0 fill-[#D4AF37] text-[#D4AF37]" />
                              {r}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Gallery teaser on overview */}
                    {course.gallery.length > 0 && (
                      <div>
                        <div className="mb-6 flex items-center justify-between">
                          <SectionTitle noMargin>تصاویر و ویدیوها</SectionTitle>
                          {course.gallery.length > 4 && (
                            <button onClick={() => setTab("gallery")} className="text-sm text-[#D4AF37] hover:underline">
                              مشاهده همه ({toPersianDigits(course.gallery.length)})
                            </button>
                          )}
                        </div>
                        <GalleryGrid items={course.gallery.slice(0, 4)} onOpen={setLightboxIndex} compact />
                      </div>
                    )}

                    {!course.description && course.outcomes.length === 0 && course.gallery.length === 0 && (
                      <p className="text-gray-500">توضیحات این دوره به‌زودی تکمیل می‌شود.</p>
                    )}
                  </div>
                )}

                {tab === "syllabus" && (
                  <div>
                    <SectionTitle>سرفصل‌های دوره</SectionTitle>
                    <ol className="space-y-3">
                      {course.lessons.map((lesson, i) => {
                        const open = openLesson === i;
                        const hasBody = !!(lesson.description || lesson.video_url);
                        return (
                          <li
                            key={i}
                            className={`overflow-hidden rounded-2xl border transition-colors ${
                              open ? "border-[#D4AF37]/30 bg-[#D4AF37]/[0.04]" : "border-white/[0.07] bg-white/[0.02]"
                            }`}
                          >
                            <button
                              onClick={() => setOpenLesson(open ? null : i)}
                              className="flex w-full items-center gap-4 p-5 text-right"
                              disabled={!hasBody}
                            >
                              <span
                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
                                  open ? "bg-[#D4AF37] text-black" : "bg-white/[0.05] text-[#D4AF37]"
                                }`}
                              >
                                {toPersianDigits(String(i + 1).padStart(2, "0"))}
                              </span>
                              <span className="flex-1">
                                <span className="block font-medium text-white">{lesson.title}</span>
                                <span className="mt-1 flex items-center gap-3 text-xs text-gray-500">
                                  {lesson.duration && (
                                    <span className="flex items-center gap-1">
                                      <Clock className="h-3 w-3" />
                                      {toPersianDigits(lesson.duration)}
                                    </span>
                                  )}
                                  {lesson.video_url &&
                                    (lesson.is_free ? (
                                      <span className="flex items-center gap-1 text-[#D4AF37]">
                                        <PlayCircle className="h-3 w-3" />
                                        پیش‌نمایش رایگان
                                      </span>
                                    ) : (
                                      <span className="flex items-center gap-1">
                                        <Lock className="h-3 w-3" />
                                        ویژه دانشجویان
                                      </span>
                                    ))}
                                </span>
                              </span>
                              {hasBody && (
                                <ChevronDown
                                  className={`h-5 w-5 shrink-0 text-gray-500 transition-transform ${open ? "rotate-180 text-[#D4AF37]" : ""}`}
                                />
                              )}
                            </button>
                            <AnimatePresence initial={false}>
                              {open && hasBody && (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.3 }}
                                >
                                  <div className="space-y-4 px-5 pb-5 pr-[4.75rem]">
                                    {lesson.description && (
                                      <p className="whitespace-pre-line text-sm leading-8 text-gray-400">{lesson.description}</p>
                                    )}
                                    {lesson.video_url && lesson.is_free && (
                                      <button
                                        onClick={() => setVideoModal({ src: lesson.video_url!, title: lesson.title })}
                                        className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 px-4 py-2 text-sm text-[#D4AF37] transition hover:bg-[#D4AF37] hover:text-black"
                                      >
                                        <PlayCircle className="h-4 w-4" />
                                        پخش پیش‌نمایش
                                      </button>
                                    )}
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                )}

                {tab === "gallery" && (
                  <div>
                    <SectionTitle>گالری دوره</SectionTitle>
                    <GalleryGrid items={course.gallery} onOpen={setLightboxIndex} />
                  </div>
                )}

                {tab === "instructor" && (
                  <div className="flex flex-col gap-8 rounded-3xl border border-white/[0.07] bg-white/[0.02] p-8 sm:flex-row">
                    {course.instructor_image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={course.instructor_image}
                        alt={course.instructor}
                        className="h-40 w-40 shrink-0 rounded-3xl border border-[#D4AF37]/30 object-cover"
                      />
                    ) : (
                      <div className="flex h-40 w-40 shrink-0 items-center justify-center rounded-3xl border border-[#D4AF37]/30 bg-[#D4AF37]/10">
                        <User className="h-14 w-14 text-[#D4AF37]" />
                      </div>
                    )}
                    <div>
                      <span className="text-sm text-[#D4AF37]">مدرس دوره</span>
                      <h3 className="mt-2 text-2xl font-bold text-white">{course.instructor}</h3>
                      {course.instructor_bio && (
                        <p className="mt-4 whitespace-pre-line leading-8 text-gray-400">{course.instructor_bio}</p>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Sidebar */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-b from-zinc-900 to-zinc-950">
              <div className="h-1 bg-gradient-to-l from-transparent via-[#D4AF37] to-transparent" />
              <div className="p-7">
                <span className="text-sm text-gray-500">هزینه دوره</span>
                <div className="mt-1 text-3xl font-bold text-white">
                  {course.price ? toPersianDigits(course.price) : <span className="text-lg text-gray-400">تماس بگیرید</span>}
                </div>

                {info.length > 0 && (
                  <dl className="mt-7 space-y-4 border-t border-white/[0.06] pt-6">
                    {info.map(({ icon: Icon, label, value }) => (
                      <div key={label} className="flex items-center justify-between gap-4 text-sm">
                        <dt className="flex items-center gap-2 text-gray-500">
                          <Icon className="h-4 w-4 text-[#D4AF37]" />
                          {label}
                        </dt>
                        <dd className="text-left text-gray-200">{toPersianDigits(value!)}</dd>
                      </div>
                    ))}
                  </dl>
                )}

                <button
                  type="button"
                  onClick={() => setEnrollOpen(true)}
                  className="mt-8 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#D4AF37] py-4 font-bold text-black transition hover:bg-[#F3D77A]"
                >
                  ثبت‌نام در دوره
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <Link
                  href="/#contact"
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 py-3.5 text-sm text-gray-300 transition hover:border-[#D4AF37]/40 hover:text-[#D4AF37]"
                >
                  <Phone className="h-4 w-4" />
                  مشاوره رایگان
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* ═══ Related ════════════════════════════════════════════════════ */}
      {related.length > 0 && (
        <section className="border-t border-white/[0.06] py-20">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="mb-10 flex items-end justify-between">
              <h2 className="text-3xl font-bold text-white">دوره‌های دیگر</h2>
              <Link href="/academy" className="flex items-center gap-1 text-sm text-[#D4AF37] hover:underline">
                همه دوره‌ها
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((c, i) => (
                <CourseCard key={c.id} course={c} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      <Lightbox items={course.gallery} index={lightboxIndex} onClose={() => setLightboxIndex(null)} onIndexChange={setLightboxIndex} />
      <EnrollModal open={enrollOpen} onClose={() => setEnrollOpen(false)} courseId={course.id} courseTitle={course.title} />
      <VideoModal src={videoModal?.src || null} title={videoModal?.title} onClose={() => setVideoModal(null)} />
    </>
  );
}

function SectionTitle({ children, noMargin }: { children: React.ReactNode; noMargin?: boolean }) {
  return (
    <h2 className={`flex items-center gap-3 text-2xl font-bold text-white ${noMargin ? "" : "mb-6"}`}>
      <span className="h-6 w-1 rounded-full bg-[#D4AF37]" />
      {children}
    </h2>
  );
}

function GalleryGrid({
  items,
  onOpen,
  compact,
}: {
  items: AcademyCourseData["gallery"];
  onOpen: (i: number) => void;
  compact?: boolean;
}) {
  return (
    <div className={`grid gap-3 ${compact ? "grid-cols-2 md:grid-cols-4" : "grid-cols-2 md:grid-cols-3"}`}>
      {items.map((m, i) => {
        const video = mediaIsVideo(m);
        const large = !compact && i % 5 === 0;
        return (
          <motion.button
            key={i}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: Math.min(i * 0.04, 0.4) }}
            onClick={() => onOpen(i)}
            className={`group relative overflow-hidden rounded-2xl border border-white/[0.06] bg-zinc-900 ${
              large ? "col-span-2 row-span-2 aspect-square md:aspect-auto" : "aspect-square"
            }`}
          >
            {video ? (
              m.url.match(/\.(mp4|webm|ogg|ogv|mov|m4v)(\?.*)?$/i) ? (
                <video src={`${m.url}#t=0.5`} muted playsInline preload="metadata" className="h-full w-full object-cover" />
              ) : (
                <div className="academy-blueprint h-full w-full" />
              )
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={m.url}
                alt={m.caption || ""}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
            {video && (
              <span className="absolute inset-0 flex items-center justify-center">
                <PlayBadge size="sm" />
              </span>
            )}
            {m.caption && (
              <span className="absolute inset-x-0 bottom-0 translate-y-2 p-3 text-right text-xs text-white opacity-0 transition-all group-hover:translate-y-0 group-hover:opacity-100">
                {m.caption}
              </span>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
