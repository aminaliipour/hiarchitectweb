/**
 * LocalBusinessSchema
 *
 * Server Component — renders a focused <script type="application/ld+json"> tag
 * for the architecture firm's LocalBusiness structured data.
 *
 * Inject this component inside the <head> of layout.tsx so every page on the
 * site benefits from Local SEO signals (Google Local Pack, Maps, Knowledge Panel).
 *
 * schema.org types used:
 *   - LocalBusiness  → tells Google this is a physical business with an address/geo
 *   - ProfessionalService  → most accurate subtype for an architecture firm
 */

const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": ["LocalBusiness", "ProfessionalService"],
  "@id": "https://hiarchitect.ir/#localbusiness",

  // ── Identity ──────────────────────────────────────────────────────────────
  name: "های آرشیتکت",
  alternateName: ["HiArchitect", "Hi Architect", "آرشیتکت لاهیجان", "دفتر معماری لاهیجان"],
  description:
    "دفتر تخصصی معماری، طراحی داخلی و مشاوره ساخت‌وساز در لاهیجان و استان گیلان. " +
    "ارائه خدمات طراحی معماری مسکونی و تجاری، دکوراسیون داخلی، طراحی ویلا، " +
    "نظارت مهندسی و بازسازی ساختمان.",
  url: "https://hiarchitect.ir",
  slogan: "طراحی با کیفیت، اجرا با دقت",
  foundingDate: "2020",

  // ── Contact ───────────────────────────────────────────────────────────────
  // Replace XXXXXXXX with the real local number (013 = Guilan area code)
  telephone: "+98-13-XXXXXXXX",
  email: "info@hiarchitect.ir",

  // ── Address & geo (Lahijan, Gilan) ────────────────────────────────────────
  address: {
    "@type": "PostalAddress",
    addressLocality: "لاهیجان",
    addressRegion: "گیلان",
    addressCountry: "IR",
  },
  geo: {
    "@type": "GeoCoordinates",
    // Placeholder coordinates — replace with exact pin location
    latitude: 37.2059,
    longitude: 50.0053,
  },
  hasMap: "https://maps.google.com/?q=37.2059,50.0053",

  // ── Branding ──────────────────────────────────────────────────────────────
  logo: {
    "@type": "ImageObject",
    url: "https://hiarchitect.ir/images/Hi-logo-icon.png",
    width: 400,
    height: 400,
  },
  image: "https://hiarchitect.ir/images/Hi-logo.png",

  // ── Business details ──────────────────────────────────────────────────────
  priceRange: "$$",
  currenciesAccepted: "IRR",
  paymentAccepted: "Cash, Check, Bank Transfer",

  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday"],
      opens: "09:00",
      closes: "18:00",
    },
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Thursday"],
      opens: "09:00",
      closes: "14:00",
    },
  ],

  // ── Service area ──────────────────────────────────────────────────────────
  areaServed: [
    { "@type": "City", name: "لاهیجان" },
    { "@type": "State", name: "گیلان" },
    { "@type": "City", name: "رشت" },
    { "@type": "City", name: "لنگرود" },
    { "@type": "City", name: "رودسر" },
    { "@type": "City", name: "بندر انزلی" },
    { "@type": "City", name: "آستانه اشرفیه" },
  ],
  serviceArea: {
    "@type": "GeoCircle",
    geoMidpoint: {
      "@type": "GeoCoordinates",
      latitude: 37.2059,
      longitude: 50.0053,
    },
    // ~100 km radius covering most of Gilan province
    geoRadius: "100000",
  },

  // ── Services offered ──────────────────────────────────────────────────────
  knowsAbout: [
    "طراحی معماری",
    "طراحی داخلی",
    "دکوراسیون داخلی",
    "طراحی ویلا",
    "نظارت مهندسی",
    "مشاوره ساخت‌وساز",
    "طراحی مسکونی",
    "طراحی تجاری",
    "بازسازی ساختمان",
    "طراحی نما",
  ],

  // ── Social profiles ───────────────────────────────────────────────────────
  sameAs: [
    "https://instagram.com/hi.architect.ir",
    "https://t.me/hiarchitect",
  ],

  // ── Link back to the parent Organisation node in the @graph ──────────────
  parentOrganization: {
    "@id": "https://hiarchitect.ir/#organization",
  },
};

export default function LocalBusinessSchema() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
    />
  );
}
