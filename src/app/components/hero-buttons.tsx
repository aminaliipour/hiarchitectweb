"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { GraduationCap, LayoutGrid } from "lucide-react";

/** Call-to-action buttons shown over the homepage hero slider. */
export default function HeroButtons() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.4 }}
      className="pointer-events-auto mt-7 flex flex-wrap items-center justify-center gap-3"
    >
      <Link
        href="/academy"
        className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-[#D4AF37] px-6 py-3 text-sm font-bold text-black shadow-[0_0_30px_rgba(212,175,55,0.35)] transition hover:bg-[#F3D77A] sm:text-base"
      >
        <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
        <GraduationCap className="relative h-5 w-5" />
        <span className="relative">آکادمی های آرشیتکت</span>
        <span className="relative rounded-full bg-black px-2 py-0.5 text-[10px] text-[#D4AF37]">جدید</span>
      </Link>
      <a
        href="#projects"
        className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/30 px-6 py-3 text-sm text-white backdrop-blur-md transition hover:border-[#D4AF37] hover:text-[#D4AF37] sm:text-base"
      >
        <LayoutGrid className="h-5 w-5" />
        نمونه پروژه‌ها
      </a>
    </motion.div>
  );
}
