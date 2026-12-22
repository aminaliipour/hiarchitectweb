"use client";

import { useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, X, Play } from "lucide-react";
import { getVideoEmbedUrl, isVideoUrl, type AcademyMedia } from "@/lib/academy-shared";

/** Renders any video source: Aparat/YouTube link → iframe, file → <video>. */
export function VideoPlayer({
  src,
  poster,
  autoPlay = false,
  className = "",
}: {
  src: string;
  poster?: string;
  autoPlay?: boolean;
  className?: string;
}) {
  const embed = getVideoEmbedUrl(src);
  if (embed) {
    return (
      <iframe
        src={embed}
        className={`h-full w-full ${className}`}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        title="ویدیو"
      />
    );
  }
  return (
    <video
      src={src}
      poster={poster || undefined}
      controls
      autoPlay={autoPlay}
      playsInline
      preload="metadata"
      className={`h-full w-full bg-black object-contain ${className}`}
    />
  );
}

export function mediaIsVideo(m: AcademyMedia) {
  return m.type === "video" || isVideoUrl(m.url) || !!getVideoEmbedUrl(m.url);
}

/** Small play badge used over video thumbnails. */
export function PlayBadge({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const dims = size === "lg" ? "h-20 w-20" : size === "sm" ? "h-10 w-10" : "h-14 w-14";
  const icon = size === "lg" ? "h-8 w-8" : size === "sm" ? "h-4 w-4" : "h-6 w-6";
  return (
    <span className={`relative flex ${dims} items-center justify-center`}>
      <span className="absolute inset-0 animate-ping rounded-full bg-[#D4AF37]/30" />
      <span className="relative flex h-full w-full items-center justify-center rounded-full bg-[#D4AF37] text-black shadow-[0_0_40px_rgba(212,175,55,0.5)]">
        <Play className={`${icon} -translate-x-[1px] fill-current`} />
      </span>
    </span>
  );
}

/** Fullscreen lightbox for a list of images/videos with keyboard navigation. */
export function Lightbox({
  items,
  index,
  onClose,
  onIndexChange,
}: {
  items: AcademyMedia[];
  index: number | null;
  onClose: () => void;
  onIndexChange: (i: number) => void;
}) {
  const open = index !== null && items[index];

  const go = useCallback(
    (dir: 1 | -1) => {
      if (index === null) return;
      onIndexChange((index + dir + items.length) % items.length);
    },
    [index, items.length, onIndexChange]
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      // RTL: left arrow = next
      if (e.key === "ArrowLeft") go(1);
      if (e.key === "ArrowRight") go(-1);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, go, onClose]);

  return (
    <AnimatePresence>
      {open && index !== null && (
        <motion.div
          className="fixed inset-0 z-[100] flex flex-col bg-black/95 backdrop-blur-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <div className="flex items-center justify-between px-6 py-4 text-sm text-gray-400">
            <span>
              {index + 1} / {items.length}
            </span>
            <button
              onClick={onClose}
              className="rounded-full border border-white/10 p-2 text-white transition hover:border-[#D4AF37] hover:text-[#D4AF37]"
              aria-label="بستن"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative flex flex-1 items-center justify-center px-4 pb-4 md:px-20">
            <AnimatePresence mode="wait">
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25 }}
                className="flex max-h-full w-full max-w-6xl flex-col items-center"
                onClick={(e) => e.stopPropagation()}
              >
                {mediaIsVideo(items[index]) ? (
                  <div className="aspect-video w-full overflow-hidden rounded-2xl">
                    <VideoPlayer src={items[index].url} autoPlay />
                  </div>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={items[index].url}
                    alt={items[index].caption || ""}
                    className="max-h-[78vh] w-auto rounded-2xl object-contain"
                  />
                )}
                {items[index].caption && (
                  <p className="mt-4 text-center text-gray-300">{items[index].caption}</p>
                )}
              </motion.div>
            </AnimatePresence>

            {items.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    go(-1);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full border border-white/10 bg-black/50 p-3 text-white transition hover:border-[#D4AF37] hover:text-[#D4AF37] md:right-6"
                  aria-label="قبلی"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    go(1);
                  }}
                  className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full border border-white/10 bg-black/50 p-3 text-white transition hover:border-[#D4AF37] hover:text-[#D4AF37] md:left-6"
                  aria-label="بعدی"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Simple modal that plays one video. */
export function VideoModal({ src, title, onClose }: { src: string | null; title?: string; onClose: () => void }) {
  useEffect(() => {
    if (!src) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [src, onClose]);

  return (
    <AnimatePresence>
      {src && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.92, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.92, y: 20 }}
            className="w-full max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg text-white">{title}</h3>
              <button
                onClick={onClose}
                className="rounded-full border border-white/10 p-2 text-white transition hover:border-[#D4AF37] hover:text-[#D4AF37]"
                aria-label="بستن"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="aspect-video overflow-hidden rounded-2xl border border-white/10 bg-black">
              <VideoPlayer src={src} autoPlay />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
