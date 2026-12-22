"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, User, Phone, Loader2, CheckCircle2, GraduationCap } from "lucide-react";

export default function EnrollModal({
  open,
  onClose,
  courseId,
  courseTitle,
}: {
  open: boolean;
  onClose: () => void;
  courseId: string;
  courseTitle: string;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setError("");
    const t = setTimeout(() => nameRef.current?.focus(), 150);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/academy/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ course_id: courseId, name, phone }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.error || "خطا در ثبت اطلاعات");
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در ثبت اطلاعات");
    } finally {
      setLoading(false);
    }
  };

  const close = () => {
    onClose();
    if (done) {
      setTimeout(() => {
        setDone(false);
        setName("");
        setPhone("");
      }, 300);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/80 p-0 backdrop-blur-md sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
          role="dialog"
          aria-modal="true"
          aria-labelledby="enroll-title"
        >
          <motion.div
            initial={{ y: 40, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden rounded-t-3xl border border-white/10 bg-zinc-950 sm:rounded-3xl"
          >
            <div className="academy-blueprint pointer-events-none absolute inset-0 opacity-40" />
            <div className="h-1 bg-gradient-to-l from-transparent via-[#D4AF37] to-transparent" />

            <button
              onClick={close}
              className="absolute left-4 top-5 z-10 rounded-full border border-white/10 p-2 text-gray-400 transition hover:border-[#D4AF37] hover:text-[#D4AF37]"
              aria-label="بستن"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative p-7 sm:p-8">
              {done ? (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="py-6 text-center">
                  <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#D4AF37]/15">
                    <CheckCircle2 className="h-10 w-10 text-[#D4AF37]" />
                  </span>
                  <h3 className="mt-6 text-2xl font-bold text-white">ثبت‌نام شما انجام شد</h3>
                  <p className="mt-3 leading-8 text-gray-400">
                    اطلاعات شما برای دوره «{courseTitle}» ثبت شد. همکاران ما به‌زودی با شما تماس می‌گیرند.
                  </p>
                  <button
                    onClick={close}
                    className="mt-8 w-full rounded-2xl border border-white/15 py-3.5 text-white transition hover:border-[#D4AF37] hover:text-[#D4AF37]"
                  >
                    بستن
                  </button>
                </motion.div>
              ) : (
                <>
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D4AF37]/15">
                    <GraduationCap className="h-6 w-6 text-[#D4AF37]" />
                  </span>
                  <h3 id="enroll-title" className="mt-5 text-2xl font-bold text-white">
                    ثبت‌نام در دوره
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-gray-400">
                    <span className="text-[#D4AF37]">{courseTitle}</span>
                    <br />
                    نام و شماره‌تان را وارد کنید تا برای هماهنگی با شما تماس بگیریم.
                  </p>

                  <form onSubmit={submit} className="mt-7 space-y-4">
                    <label className="block">
                      <span className="mb-2 block text-sm text-gray-300">نام و نام خانوادگی</span>
                      <span className="relative block">
                        <User className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                        <input
                          ref={nameRef}
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                          minLength={2}
                          maxLength={100}
                          autoComplete="name"
                          placeholder="مثلاً: سارا محمدی"
                          className="w-full rounded-2xl border border-white/10 bg-white/[0.04] py-3.5 pl-4 pr-11 text-white placeholder-gray-600 outline-none transition focus:border-[#D4AF37]/60 focus:bg-white/[0.06]"
                        />
                      </span>
                    </label>

                    <label className="block">
                      <span className="mb-2 block text-sm text-gray-300">شماره تماس</span>
                      <span className="relative block">
                        <Phone className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                        <input
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          required
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          dir="ltr"
                          placeholder="09123456789"
                          className="w-full rounded-2xl border border-white/10 bg-white/[0.04] py-3.5 pl-4 pr-11 text-right text-white placeholder-gray-600 outline-none transition focus:border-[#D4AF37]/60 focus:bg-white/[0.06]"
                        />
                      </span>
                    </label>

                    {error && (
                      <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">{error}</p>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#D4AF37] py-4 font-bold text-black transition hover:bg-[#F3D77A] disabled:opacity-60"
                    >
                      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                      ثبت درخواست
                    </button>
                  </form>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
