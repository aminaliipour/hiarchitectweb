"use client";
import dynamic from "next/dynamic";

const Timeline = dynamic(() => import("./timeline"), {
  ssr: false,
  loading: () => (
    <section id="timeline" className="relative bg-black py-24">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-white mb-4">سفر ما</h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            مسیری که طی کرده‌ایم و ماحصل تجربه‌هایمان
          </p>
        </div>
        <div className="flex items-center justify-center min-h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-500"></div>
        </div>
      </div>
    </section>
  ),
});

export default function TimelineClient() {
  return <Timeline />;
}
