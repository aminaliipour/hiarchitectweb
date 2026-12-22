"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Instagram, Phone, Mail, MapPin, MessageCircle, ArrowUpRight, GraduationCap } from "lucide-react";

// ── NAP data ─────────────────────────────────────────────────────────────────
// Keep these values in sync with:
//   • JSON-LD in local-business-schema.tsx
//   • <meta> geo tags in layout.tsx
const NAP = {
  name: "شرکت معماری های آرشیتکت",
  address: {
    street: "میدان بسیج، پلاک 0",
    city: "لاهیجان",
    region: "گیلان",
    country: "ایران",
  },
  phone: "+989111381772",           // ← replace with real number
  phoneHref: "tel:+989111381772",  // ← replace with real number
  email: "info@hiarchitect.ir",
};

const quickLinks = [
  { label: "خانه",       href: "/#hero"          },
  { label: "پروژه‌ها",   href: "/#projects"      },
  { label: "خدمات",      href: "/#design-studio" },
  { label: "آکادمی",     href: "/academy"        },
  { label: "درباره ما",  href: "/#timeline"      },
  { label: "تماس",       href: "/#contact"       },
];

const services = [
  "طراحی معماری مسکونی",
  "طراحی معماری تجاری",
  "دکوراسیون داخلی",
  "طراحی ویلا",
  "نظارت مهندسی",
  "مشاوره ساخت‌وساز",
  "بازسازی ساختمان",
];

// ─────────────────────────────────────────────────────────────────────────────

export default function Footer() {
  const [year, setYear] = useState(2025);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer
      className="bg-zinc-950 text-gray-300"
      dir="rtl"
      aria-label="پاورقی سایت"
    >
      {/* ── Gold top border ──────────────────────────────────────────────── */}
      <div className="h-[2px] w-full bg-gradient-to-l from-transparent via-[#D4AF37] to-transparent" />

      {/* ── Main grid ────────────────────────────────────────────────────── */}
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4">

          {/* ── Column 1 — NAP ─────────────────────────────────────────── */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            {/* Logo */}
            <Link href="/" aria-label="صفحه اصلی های آرشیتکت">
              <Image
                src="/images/Hi.png"
                alt="لوگوی شرکت معماری های آرشیتکت"
                width={140}
                height={70}
                className="object-contain"
              />
            </Link>

            {/* Business name — H3 for NAP SEO signal */}
            <h3 className="text-lg font-bold text-white leading-snug">
              {NAP.name}
            </h3>

            <p className="text-sm text-gray-400 leading-relaxed">
              دفتر تخصصی طراحی معماری، دکوراسیون داخلی و نظارت مهندسی در
              لاهیجان و استان گیلان.
            </p>

            {/* NAP block — <address> is the correct semantic element for contact info */}
            <address className="not-italic space-y-3 text-sm">
              {/* Physical address */}
              <span className="flex items-start gap-2 text-gray-400">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D4AF37]" aria-hidden="true" />
                <span>
                  {NAP.address.country}،{NAP.address.region}،
                  <strong className="text-gray-300">{NAP.address.city}</strong>،{" "}
                  {NAP.address.street}
                </span>
              </span>

              {/* Phone — tel: link for click-to-call & crawler parsing */}
              <a
                href={NAP.phoneHref}
                className="flex items-center gap-2 text-gray-400 transition-colors hover:text-[#D4AF37]"
              >
                <Phone className="h-4 w-4 shrink-0 text-[#D4AF37]" aria-hidden="true" />
                <span dir="ltr">{NAP.phone}</span>
              </a>

              {/* Email */}
              <a
                href={`mailto:${NAP.email}`}
                className="flex items-center gap-2 text-gray-400 transition-colors hover:text-[#D4AF37]"
              >
                <Mail className="h-4 w-4 shrink-0 text-[#D4AF37]" aria-hidden="true" />
                <span dir="ltr">{NAP.email}</span>
              </a>
            </address>

            {/* Social icons */}
            <div className="flex items-center gap-4 pt-1">
              <a
                href="https://instagram.com/hi.architect.ir"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="اینستاگرام های آرشیتکت"
                className="text-gray-500 transition-colors hover:text-[#D4AF37]"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href="https://t.me/hiarchitect"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="تلگرام های آرشیتکت"
                className="text-gray-500 transition-colors hover:text-[#D4AF37]"
              >
                <MessageCircle className="h-5 w-5" />
              </a>
              <a
                href={NAP.phoneHref}
                aria-label="تماس تلفنی"
                className="text-gray-500 transition-colors hover:text-[#D4AF37]"
              >
                <Phone className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* ── Column 2 — Quick links ──────────────────────────────────── */}
          <div>
            <h4 className="mb-6 text-sm font-semibold uppercase tracking-widest text-white">
              دسترسی سریع
            </h4>
            <ul className="space-y-3">
              {quickLinks.map(({ label, href }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="group inline-flex items-center gap-1.5 text-sm text-gray-400 transition-colors hover:text-[#D4AF37]"
                  >
                    <span className="opacity-0 transition-opacity group-hover:opacity-100">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Column 3 — Services ─────────────────────────────────────── */}
          <div>
            <h4 className="mb-6 text-sm font-semibold uppercase tracking-widest text-white">
              خدمات ما
            </h4>
            <ul className="space-y-3">
              {services.map((service) => (
                <li
                  key={service}
                  className="text-sm text-gray-400 before:ml-2 before:text-[#D4AF37] before:content-['—']"
                >
                  {service}
                </li>
              ))}
            </ul>
          </div>

          {/* ── Column 4 — Working hours ────────────────────────────────── */}
          <div>
            <h4 className="mb-6 text-sm font-semibold uppercase tracking-widest text-white">
              ساعات کاری
            </h4>

            <ul className="space-y-3 text-sm">
              {[
                { days: "شنبه تا چهارشنبه", hours: "۹:۰۰ – ۱۸:۰۰" },
                { days: "پنج‌شنبه",          hours: "۹:۰۰ – ۱۴:۰۰" },
                { days: "جمعه",              hours: "تعطیل"         },
              ].map(({ days, hours }) => (
                <li key={days} className="flex justify-between gap-4 text-gray-400">
                  <span>{days}</span>
                  <span className={hours === "تعطیل" ? "text-gray-600" : "text-[#D4AF37]"}>
                    {hours}
                  </span>
                </li>
              ))}
            </ul>

            {/* CTA */}
            <a
              href="/#contact"
              className="mt-8 inline-flex items-center gap-2 rounded border border-[#D4AF37]/40 px-4 py-2.5 text-sm text-[#D4AF37] transition-colors hover:bg-[#D4AF37]/10"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              درخواست مشاوره رایگان
            </a>

            <Link
              href="/academy"
              className="mt-3 flex w-fit items-center gap-2 rounded bg-[#D4AF37] px-4 py-2.5 text-sm font-bold text-black transition-colors hover:bg-[#F3D77A]"
            >
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              آکادمی های آرشیتکت
            </Link>
          </div>
        </div>
      </div>

      {/* ── Bottom bar ───────────────────────────────────────────────────── */}
      <div className="border-t border-zinc-800">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-5 text-xs text-gray-500 sm:flex-row lg:px-8">
          <p>
            © <time suppressHydrationWarning>{year}</time>{" "}
            <strong className="text-gray-400">{NAP.name}</strong>. تمامی حقوق محفوظ است.
          </p>
          <p>
            طراحی و توسعه توسط{" "}
            <span className="text-[#D4AF37]">امین علیپور</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
