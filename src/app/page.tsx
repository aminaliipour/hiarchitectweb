import type { Metadata } from "next";
import HeroSliderSimple from "./components/hero-slider-simple";
import ProjectGrid from "./components/project-grid";
import DesignStudio from "./components/design-studio";
import Community from "./components/community";
import Contact from "./components/contact";
import Footer from "./components/footer";
import Navigation from "./components/navigation";
import LandingOverlay from "./components/landing-overlay";
import TimelineClient from "./components/timeline-client";
import HeroButtons from "./components/hero-buttons";
import AcademyTeaser from "./components/academy-teaser";

export const metadata: Metadata = {
  // ── Core ──────────────────────────────────────────────────────────────────
  title: "دفتر معماری در لاهیجان | طراحی و اجرای پروژه - های آرشیتکت",
  description:
    "های آرشیتکت — دفتر تخصصی معماری و طراحی داخلی در لاهیجان. " +
    "ارائه خدمات طراحی معماری مسکونی و تجاری، دکوراسیون داخلی، طراحی ویلا، " +
    "نظارت مهندسی و مشاوره ساخت‌وساز در لاهیجان و سراسر استان گیلان.",

  // ── Open Graph ─────────────────────────────────────────────────────────────
  openGraph: {
    type: "website",
    locale: "fa_IR",
    url: "https://hiarchitect.ir",
    siteName: "های آرشیتکت",
    title: "دفتر معماری در لاهیجان | طراحی و اجرای پروژه - های آرشیتکت",
    description:
      "های آرشیتکت — دفتر تخصصی معماری و طراحی داخلی در لاهیجان. " +
      "خدمات طراحی معماری، دکوراسیون داخلی، طراحی ویلا و مشاوره ساخت‌وساز در لاهیجان و گیلان.",
    images: [
      {
        url: "https://hiarchitect.ir/images/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "های آرشیتکت — دفتر معماری در لاهیجان",
      },
    ],
  },

  // ── Twitter / X ────────────────────────────────────────────────────────────
  twitter: {
    card: "summary_large_image",
    title: "دفتر معماری در لاهیجان | های آرشیتکت",
    description:
      "خدمات تخصصی طراحی معماری، دکوراسیون داخلی و نظارت مهندسی در لاهیجان و گیلان.",
    images: ["https://hiarchitect.ir/images/og-image.jpg"],
  },

  // ── Local SEO keywords ─────────────────────────────────────────────────────
  keywords: [
    "دفتر معماری لاهیجان",
    "طراحی معماری لاهیجان",
    "معمار لاهیجان",
    "آرشیتکت لاهیجان",
    "های آرشیتکت",
    "طراحی داخلی لاهیجان",
    "دکوراسیون داخلی گیلان",
    "طراحی ویلا لاهیجان",
    "طراحی ویلا گیلان",
    "نظارت مهندسی لاهیجان",
    "مشاوره ساخت‌وساز گیلان",
    "طراحی مسکونی لاهیجان",
    "طراحی تجاری گیلان",
  ],

  // ── Canonical & robots ────────────────────────────────────────────────────
  alternates: {
    canonical: "https://hiarchitect.ir",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
};

export default function Home() {
  return (
    <>
      {/* Landing overlay — shown on first visit, covers the main content client-side */}
      <LandingOverlay />

      <main className="relative min-h-screen overflow-hidden bg-black text-white">
        <Navigation />

        {/* ═══ Hero Section ══════════════════════════════════════════════════
            SEO-optimized H1 overlaid at the top of the full-screen slider.
            pointer-events-none ensures the slider remains interactive.
        ═══════════════════════════════════════════════════════════════════ */}
        <section aria-labelledby="hero-heading" className="relative">
          <div className="absolute inset-x-0 top-0 z-20 pt-24 md:pt-32 pb-12 bg-gradient-to-b from-black/80 via-black/40 to-transparent pointer-events-none text-center px-4">
            <h1
              id="hero-heading"
              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]"
            >
             دفتر معماری های آرشیتکت  لاهیجان
            </h1>
            <p className="mt-3 text-sm sm:text-base md:text-lg text-[#D4AF37] font-medium tracking-widest drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
              طراحی معماری&nbsp;&nbsp;•&nbsp;&nbsp;دکوراسیون داخلی&nbsp;&nbsp;•&nbsp;&nbsp;نظارت بر اجرا
            </p>
            <HeroButtons />
          </div>
          <HeroSliderSimple />
        </section>

        {/* ═══ Projects Section ══════════════════════════════════════════════
            Semantic section with SEO H2 and a responsive Tailwind CSS grid.
            Project cards are rendered by ProjectGrid.
        ═══════════════════════════════════════════════════════════════════ */}
        <ProjectGrid />

        <TimelineClient />
        <DesignStudio />
        <AcademyTeaser />
        <Community />
        <Contact />
        <Footer />
      </main>
    </>
  );
}
