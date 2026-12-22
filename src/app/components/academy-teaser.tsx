"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, GraduationCap, PlayCircle, Layers, Images } from "lucide-react";
import CourseCard from "../academy/components/course-card";
import type { AcademyCourseData } from "@/lib/academy-shared";

/** Homepage section that introduces the Academy and shows up to 3 courses. */
export default function AcademyTeaser() {
  const [courses, setCourses] = useState<AcademyCourseData[]>([]);

  useEffect(() => {
    fetch("/api/academy?limit=3", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.courses && setCourses(d.courses))
      .catch(() => {});
  }, []);

  return (
    <section id="academy" className="relative overflow-hidden bg-black py-24 md:py-32">
      <div className="academy-blueprint pointer-events-none absolute inset-0 opacity-50" />
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-[#D4AF37]/10 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid items-end gap-10 lg:grid-cols-[1.2fr_1fr]">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7 }}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/[0.06] px-4 py-1.5 text-sm text-[#D4AF37]">
              <GraduationCap className="h-4 w-4" />
              آکادمی های آرشیتکت
            </span>
            <h2 className="mt-6 text-4xl font-bold leading-tight text-white md:text-5xl">
              معماری را از <span className="text-[#D4AF37]">دل پروژه‌های واقعی</span> بیاموزید
            </h2>
            <p className="mt-5 max-w-xl leading-8 text-gray-400">
              دوره‌های تخصصی طراحی معماری و داخلی با ویدیو، تصاویر پروژه و تمرین عملی — همراه با تیم های آرشیتکت.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="flex flex-col gap-6 lg:items-end"
          >
            <div className="flex flex-wrap gap-3 text-sm text-gray-300">
              {[
                { icon: PlayCircle, label: "آموزش ویدیویی" },
                { icon: Layers, label: "سرفصل‌های کاربردی" },
                { icon: Images, label: "نمونه‌کار واقعی" },
              ].map(({ icon: Icon, label }) => (
                <span key={label} className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2">
                  <Icon className="h-4 w-4 text-[#D4AF37]" />
                  {label}
                </span>
              ))}
            </div>
            <Link
              href="/academy"
              className="group inline-flex items-center gap-2 rounded-full bg-[#D4AF37] px-7 py-3.5 font-bold text-black transition hover:bg-[#F3D77A] hover:shadow-[0_0_40px_rgba(212,175,55,0.4)]"
            >
              ورود به آکادمی
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            </Link>
          </motion.div>
        </div>

        {courses.length > 0 && (
          <div className="mt-16 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((c, i) => (
              <CourseCard key={c.id} course={c} index={i} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
