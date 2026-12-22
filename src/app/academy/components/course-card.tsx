"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Clock, Layers, User, ArrowLeft, Sparkles, PlayCircle } from "lucide-react";
import { toPersianDigits, type AcademyCourseData } from "@/lib/academy-shared";

export default function CourseCard({ course, index = 0 }: { course: AcademyCourseData; index?: number }) {
  const lessonCount = course.lessons.length;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.5, delay: Math.min(index * 0.07, 0.5), ease: [0.22, 1, 0.36, 1] }}
      className="group relative"
    >
      <Link
        href={`/academy/${encodeURIComponent(course.slug)}`}
        className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-b from-zinc-900/80 to-zinc-950 transition-all duration-500 hover:-translate-y-1.5 hover:border-[#D4AF37]/40 hover:shadow-[0_20px_60px_-15px_rgba(212,175,55,0.25)]"
      >
        {/* Cover */}
        <div className="relative aspect-[16/10] overflow-hidden">
          {course.cover_image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={course.cover_image}
              alt={course.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-110"
            />
          ) : (
            <div className="academy-blueprint flex h-full w-full items-center justify-center bg-zinc-900">
              <span className="text-5xl font-bold text-[#D4AF37]/30">Hi</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/20 to-transparent" />

          {/* Badges */}
          <div className="absolute right-4 top-4 flex flex-wrap gap-2">
            {course.is_featured && (
              <span className="flex items-center gap-1 rounded-full bg-[#D4AF37] px-3 py-1 text-xs font-bold text-black">
                <Sparkles className="h-3 w-3" />
                ویژه
              </span>
            )}
            {course.level && (
              <span className="rounded-full border border-white/20 bg-black/50 px-3 py-1 text-xs text-white backdrop-blur-md">
                {course.level}
              </span>
            )}
          </div>

          {course.intro_video && (
            <span className="absolute left-4 top-4 flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-xs text-[#D4AF37] backdrop-blur-md">
              <PlayCircle className="h-3.5 w-3.5" />
              ویدیو معرفی
            </span>
          )}

          {course.category && (
            <span className="absolute bottom-4 right-4 text-xs tracking-wider text-[#D4AF37]">
              {course.category}
            </span>
          )}
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col p-6 pt-4">
          <h3 className="text-xl font-bold leading-relaxed text-white transition-colors group-hover:text-[#F3D77A]">
            {course.title}
          </h3>
          {course.subtitle && (
            <p className="mt-2 line-clamp-2 text-sm leading-7 text-gray-400">{course.subtitle}</p>
          )}

          <div className="mb-6 mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-gray-400">
            {course.duration && (
              <span className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#D4AF37]" />
                {toPersianDigits(course.duration)}
              </span>
            )}
            {lessonCount > 0 && (
              <span className="flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-[#D4AF37]" />
                {toPersianDigits(lessonCount)} جلسه
              </span>
            )}
            {course.instructor && (
              <span className="flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-[#D4AF37]" />
                {course.instructor}
              </span>
            )}
          </div>

          <div className="mt-auto flex items-center justify-between border-t border-white/[0.06] pt-5">
            <span className="text-base font-bold text-white">
              {course.price ? toPersianDigits(course.price) : <span className="text-gray-500 font-normal text-sm">اطلاعات بیشتر</span>}
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AF37]/30 text-[#D4AF37] transition-all duration-500 group-hover:w-28 group-hover:bg-[#D4AF37] group-hover:text-black">
              <span className="hidden whitespace-nowrap text-xs font-bold group-hover:inline">مشاهده دوره&nbsp;</span>
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
