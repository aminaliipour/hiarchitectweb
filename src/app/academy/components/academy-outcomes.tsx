"use client";

import { motion } from "framer-motion";
import {
  Compass,
  MessagesSquare,
  Route,
  Workflow,
  Network,
  Palette,
  ClipboardCheck,
  Boxes,
  ArrowLeft,
  GraduationCap,
  Building2,
} from "lucide-react";
import { toPersianDigits } from "@/lib/academy-shared";

const outcomes = [
  { icon: Compass, text: "مسیر ورود و فعالیت در بازار معماری را بهتر بشناسید." },
  { icon: MessagesSquare, text: "نیازها و خواسته‌های کارفرما را تحلیل کنید." },
  { icon: Route, text: "پروژه را از مرحله شناخت تا اجرا درک کنید." },
  { icon: Workflow, text: "فرآیندهای کاری یک پروژه را ساختارمند کنید." },
  { icon: Network, text: "ارتباط بین طراحی، مدیریت و اجرا را بشناسید." },
  { icon: Palette, text: "با متریال‌ها و روند انتخاب آن‌ها آشنا شوید." },
  { icon: ClipboardCheck, text: "گزارش‌گیری و کنترل پیشرفت پروژه را انجام دهید." },
];

const ease = [0.22, 1, 0.36, 1] as const;

/** «در پایان این مسیر چه چیزی به دست می‌آورید؟» — academy outcomes section. */
export default function AcademyOutcomes() {
  return (
    <section className="relative py-20 md:py-28">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-white/10 to-transparent" />
      <div className="pointer-events-none absolute right-1/4 top-1/3 h-80 w-80 rounded-full bg-[#D4AF37]/[0.06] blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid gap-14 lg:grid-cols-[1fr_1.25fr] lg:gap-20">
          {/* ── Intro / mindset shift ─────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease }}
            className="lg:sticky lg:top-28 lg:self-start"
          >
            <span className="text-sm tracking-wider text-[#D4AF37]">دستاورد دوره‌ها</span>
            <h2 className="mt-4 text-3xl font-bold leading-[1.5] text-white md:text-4xl">
              در پایان این مسیر
              <br />
              <span className="text-[#D4AF37]">چه چیزی به دست می‌آورید؟</span>
            </h2>

            <p className="mt-7 leading-9 text-gray-400">
              هدف آکادمی این نیست که صرفاً اطلاعات بیشتری درباره معماری به شما بدهد؛
            </p>
            <p className="mt-2 leading-9 text-gray-200">هدف این است که نگاه شما را تغییر دهد:</p>

            {/* Student → Active architect */}
            <div className="mt-6 flex items-stretch gap-3">
              <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-5 text-center">
                <GraduationCap className="h-6 w-6 text-gray-500" />
                <span className="text-sm text-gray-400">«دانشجو بودن»</span>
              </div>
              <div className="flex items-center">
                <motion.span
                  initial={{ x: 8, opacity: 0 }}
                  whileInView={{ x: 0, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.4, duration: 0.6 }}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[#D4AF37] text-black shadow-[0_0_30px_rgba(212,175,55,0.4)]"
                >
                  <ArrowLeft className="h-5 w-5" />
                </motion.span>
              </div>
              <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-2xl border border-[#D4AF37]/40 bg-[#D4AF37]/[0.08] px-4 py-5 text-center">
                <Building2 className="h-6 w-6 text-[#D4AF37]" />
                <span className="text-sm font-bold text-white">«معمار فعال در بازار»</span>
              </div>
            </div>

            <p className="mt-8 leading-9 text-gray-400">
              در پایان دو دوره، شما با تصویر جامع‌تری از بازار معماری و فرآیند واقعی یک پروژه آشنا خواهید بود و
              می‌توانید:
            </p>
          </motion.div>

          {/* ── Outcomes list ─────────────────────────────────────── */}
          <div>
            <ul className="grid gap-4 sm:grid-cols-2">
              {outcomes.map(({ icon: Icon, text }, i) => (
                <motion.li
                  key={text}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.55, delay: (i % 2) * 0.08, ease }}
                  className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-gradient-to-b from-white/[0.035] to-transparent p-6 transition-colors duration-500 hover:border-[#D4AF37]/35"
                >
                  <span className="pointer-events-none absolute -left-2 -top-4 select-none text-7xl font-bold text-white/[0.03] transition-colors duration-500 group-hover:text-[#D4AF37]/10">
                    {toPersianDigits(String(i + 1).padStart(2, "0"))}
                  </span>
                  <span className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-[#D4AF37]/10 text-[#D4AF37] transition-colors duration-500 group-hover:bg-[#D4AF37] group-hover:text-black">
                    <Icon className="h-5 w-5" />
                  </span>
                  <p className="relative mt-5 leading-8 text-gray-200">{text}</p>
                </motion.li>
              ))}
            </ul>

            {/* The most important outcome */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.6, ease }}
              className="relative mt-4 overflow-hidden rounded-2xl border border-[#D4AF37]/40 bg-gradient-to-l from-[#D4AF37]/[0.18] via-[#D4AF37]/[0.06] to-transparent p-7 md:p-8"
            >
              <div className="academy-blueprint pointer-events-none absolute inset-0 opacity-50" />
              <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#D4AF37] text-black shadow-[0_0_40px_rgba(212,175,55,0.35)]">
                  <Boxes className="h-7 w-7" />
                </span>
                <div>
                  <span className="text-sm font-bold text-[#D4AF37]">و مهم‌تر از همه</span>
                  <p className="mt-2 text-lg leading-9 text-white md:text-xl">
                    پروژه را نه فقط از زاویه طراحی، بلکه به عنوان{" "}
                    <span className="font-bold text-[#F3D77A]">یک سیستم کامل</span> ببینید.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
