'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import AdminLayout from '../components/admin-layout';
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Star,
  GraduationCap,
  Layers,
  Images,
  Search,
  ExternalLink,
  PlayCircle,
  BarChart3,
  Users,
} from 'lucide-react';
import type { AcademyCourseData } from '@/lib/academy-shared';

export default function AdminAcademyPage() {
  const [courses, setCourses] = useState<AcademyCourseData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  const load = async () => {
    try {
      const res = await fetch('/api/academy?all=true', { credentials: 'include', cache: 'no-store' });
      if (res.status === 401) {
        window.location.href = '/admin/login';
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'خطا');
      setCourses(data.courses);
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'خطا در دریافت دوره‌ها');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const patch = async (id: string, body: Record<string, unknown>) => {
    setBusy(id);
    try {
      const res = await fetch(`/api/academy/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);
      setCourses((list) => list.map((c) => (c.id === id ? data.course : c)));
    } catch (e) {
      alert(e instanceof Error && e.message ? e.message : 'خطا در به‌روزرسانی');
    } finally {
      setBusy(null);
    }
  };

  const remove = async (course: AcademyCourseData) => {
    if (!confirm(`دوره «${course.title}» و فایل‌های آپلود شده‌ی آن برای همیشه حذف شود؟`)) return;
    setBusy(course.id);
    try {
      const res = await fetch(`/api/academy/${course.id}`, { method: 'DELETE', credentials: 'include' });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error);
      setCourses((list) => list.filter((c) => c.id !== course.id));
    } catch (e) {
      alert(e instanceof Error && e.message ? e.message : 'خطا در حذف');
    } finally {
      setBusy(null);
    }
  };

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter(
      (c) =>
        (filter === 'all' || c.status === filter) &&
        (!q || [c.title, c.category, c.instructor].filter(Boolean).some((v) => v!.toLowerCase().includes(q)))
    );
  }, [courses, filter, query]);

  const stats = [
    { label: 'کل دوره‌ها', value: courses.length, icon: GraduationCap, color: 'bg-amber-100 text-amber-700' },
    { label: 'منتشر شده', value: courses.filter((c) => c.status === 'published').length, icon: Eye, color: 'bg-green-100 text-green-700' },
    { label: 'کل جلسات', value: courses.reduce((s, c) => s + c.lessons.length, 0), icon: Layers, color: 'bg-blue-100 text-blue-700' },
    { label: 'کل بازدید', value: courses.reduce((s, c) => s + (c.view_count || 0), 0), icon: BarChart3, color: 'bg-purple-100 text-purple-700' },
  ];

  return (
    <AdminLayout title="مدیریت آکادمی">
      <div className="space-y-6">
        {/* Header */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-l from-gray-900 via-gray-900 to-amber-900 p-6 text-white md:p-8">
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(rgba(212,175,55,.4) 1px, transparent 1px), linear-gradient(90deg, rgba(212,175,55,.4) 1px, transparent 1px)',
              backgroundSize: '40px 40px',
            }}
          />
          <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="flex items-center gap-3 text-2xl font-bold">
                <GraduationCap className="h-7 w-7 text-amber-400" />
                آکادمی های آرشیتکت
              </h1>
              <p className="mt-2 text-sm text-gray-300">دوره‌ها، ویدیوها، تصاویر و سرفصل‌های آکادمی را از اینجا مدیریت کنید.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/admin/academy/enrollments"
                className="flex items-center gap-2 rounded-xl border border-amber-400/50 bg-amber-400/10 px-4 py-2.5 text-sm text-amber-300 hover:bg-amber-400/20"
              >
                <Users className="h-4 w-4" />
                ثبت‌نام‌کنندگان
              </Link>
              <a
                href="/academy"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2.5 text-sm hover:bg-white/10"
              >
                <ExternalLink className="h-4 w-4" />
                مشاهده آکادمی
              </a>
              <Link
                href="/admin/academy/new"
                className="flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-black hover:bg-amber-400"
              >
                <Plus className="h-4 w-4" />
                دوره جدید
              </Link>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <span className={`rounded-xl p-3 ${color}`}>
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs text-gray-500">{label}</p>
                <p className="text-2xl font-bold text-gray-900">{value.toLocaleString('fa-IR')}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-1 rounded-xl bg-white p-1 shadow-sm ring-1 ring-gray-200">
            {([
              ['all', 'همه'],
              ['published', 'منتشر شده'],
              ['draft', 'پیش‌نویس'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`rounded-lg px-4 py-2 text-sm transition ${filter === key ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                {label}
              </button>
            ))}
          </div>
          <label className="relative md:w-72">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجوی دوره..."
              className="w-full rounded-xl border border-gray-300 bg-white py-2.5 pl-3 pr-9 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </label>
        </div>

        {/* List */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-amber-500" />
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-700">{error}</div>
        ) : visible.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-gray-300 bg-white py-16 text-center">
            <GraduationCap className="mx-auto h-12 w-12 text-gray-300" />
            <p className="mt-4 text-gray-500">{courses.length === 0 ? 'هنوز دوره‌ای ثبت نشده است.' : 'دوره‌ای با این فیلتر وجود ندارد.'}</p>
            {courses.length === 0 && (
              <Link href="/admin/academy/new" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-amber-600">
                <Plus className="h-4 w-4" />
                ساخت اولین دوره
              </Link>
            )}
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">
            {visible.map((c) => (
              <article
                key={c.id}
                className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:shadow-md ${
                  busy === c.id ? 'pointer-events-none opacity-60' : ''
                } ${c.status === 'draft' ? 'border-dashed border-gray-300' : 'border-gray-200'}`}
              >
                <div className="relative aspect-[16/9] bg-gray-900">
                  {c.cover_image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.cover_image} alt="" className={`h-full w-full object-cover ${c.status === 'draft' ? 'opacity-60 grayscale' : ''}`} />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <GraduationCap className="h-12 w-12 text-gray-700" />
                    </div>
                  )}
                  <div className="absolute right-3 top-3 flex gap-2">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        c.status === 'published' ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      {c.status === 'published' ? 'منتشر شده' : 'پیش‌نویس'}
                    </span>
                    {c.is_featured && (
                      <span className="flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-xs font-medium text-black">
                        <Star className="h-3 w-3 fill-current" /> ویژه
                      </span>
                    )}
                  </div>
                  {c.intro_video && (
                    <span className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-black/70 px-2 py-1 text-xs text-white">
                      <PlayCircle className="h-3.5 w-3.5" /> ویدیو معرفی
                    </span>
                  )}
                </div>

                <div className="p-5">
                  {c.category && <span className="text-xs font-medium text-amber-700">{c.category}</span>}
                  <h3 className="mt-1 line-clamp-1 text-lg font-bold text-gray-900">{c.title}</h3>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <Layers className="h-3.5 w-3.5" /> {c.lessons.length.toLocaleString('fa-IR')} جلسه
                    </span>
                    <span className="flex items-center gap-1">
                      <Images className="h-3.5 w-3.5" /> {c.gallery.length.toLocaleString('fa-IR')} رسانه
                    </span>
                    <span className="flex items-center gap-1">
                      <BarChart3 className="h-3.5 w-3.5" /> {(c.view_count || 0).toLocaleString('fa-IR')} بازدید
                    </span>
                  </div>

                  <div className="mt-5 flex items-center gap-2 border-t border-gray-100 pt-4">
                    <Link
                      href={`/admin/academy/edit/${c.id}`}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-gray-900 py-2 text-sm text-white hover:bg-black"
                    >
                      <Pencil className="h-4 w-4" /> ویرایش
                    </Link>
                    <button
                      onClick={() => patch(c.id, { status: c.status === 'published' ? 'draft' : 'published' })}
                      title={c.status === 'published' ? 'تبدیل به پیش‌نویس' : 'انتشار'}
                      className={`rounded-lg border p-2 ${
                        c.status === 'published' ? 'border-gray-200 text-gray-500 hover:bg-gray-50' : 'border-green-200 text-green-600 hover:bg-green-50'
                      }`}
                    >
                      {c.status === 'published' ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                    <button
                      onClick={() => patch(c.id, { is_featured: !c.is_featured })}
                      title={c.is_featured ? 'حذف از ویژه' : 'ویژه کردن'}
                      className={`rounded-lg border p-2 ${c.is_featured ? 'border-amber-300 bg-amber-50 text-amber-600' : 'border-gray-200 text-gray-400 hover:bg-gray-50'}`}
                    >
                      <Star className={`h-4 w-4 ${c.is_featured ? 'fill-current' : ''}`} />
                    </button>
                    {c.status === 'published' && (
                      <a
                        href={`/academy/${encodeURIComponent(c.slug)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="مشاهده در سایت"
                        className="rounded-lg border border-gray-200 p-2 text-gray-500 hover:bg-gray-50"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                    <button
                      onClick={() => remove(c)}
                      title="حذف"
                      className="rounded-lg border border-red-200 p-2 text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
