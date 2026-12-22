'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import AdminLayout from '../../components/admin-layout';
import { Users, Phone, Search, Copy, Check, RefreshCw, ArrowRight, GraduationCap } from 'lucide-react';

interface Enrollment {
  id: string;
  course_id: string;
  course_title: string;
  course_slug: string;
  name: string;
  phone: string;
  created_at: string;
}

const formatDate = (iso: string) => {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
};

const toFa = (s: string | number) => String(s).replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);

export default function AcademyEnrollmentsPage() {
  const [items, setItems] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [course, setCourse] = useState('all');
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/academy/enrollments', { credentials: 'include', cache: 'no-store' });
      if (res.status === 401) {
        window.location.href = '/admin/login';
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'خطا');
      setItems(data.enrollments);
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'خطا در دریافت لیست');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const courses = useMemo(() => {
    const map = new Map<string, { title: string; count: number }>();
    items.forEach((e) => {
      const key = e.course_id || e.course_title;
      const cur = map.get(key);
      map.set(key, { title: e.course_title, count: (cur?.count || 0) + 1 });
    });
    return Array.from(map.entries()).map(([key, v]) => ({ key, ...v }));
  }, [items]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (e) =>
        (course === 'all' || (e.course_id || e.course_title) === course) &&
        (!q || e.name.toLowerCase().includes(q) || e.phone.includes(q) || e.course_title.toLowerCase().includes(q))
    );
  }, [items, course, query]);

  const copy = async (e: Enrollment) => {
    try {
      await navigator.clipboard.writeText(e.phone);
      setCopied(e.id);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  const todayCount = items.filter((e) => new Date(e.created_at).toDateString() === new Date().toDateString()).length;

  return (
    <AdminLayout title="ثبت‌نام‌های آکادمی">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <Link href="/admin/academy" className="mb-2 inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800">
              <ArrowRight className="h-4 w-4" />
              بازگشت به دوره‌ها
            </Link>
            <h1 className="flex items-center gap-2 text-2xl font-bold text-gray-900">
              <Users className="h-6 w-6 text-amber-600" />
              لیست ثبت‌نام‌کنندگان
            </h1>
            <p className="mt-1 text-sm text-gray-500">افرادی که از صفحه دوره‌ها فرم ثبت‌نام را پر کرده‌اند.</p>
          </div>
          <button
            onClick={load}
            className="flex items-center gap-2 self-start rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            به‌روزرسانی
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-xs text-gray-500">کل ثبت‌نام‌ها</p>
            <p className="mt-1 text-3xl font-bold text-gray-900">{toFa(items.length)}</p>
          </div>
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <p className="text-xs text-gray-500">امروز</p>
            <p className="mt-1 text-3xl font-bold text-amber-600">{toFa(todayCount)}</p>
          </div>
          <div className="col-span-2 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm lg:col-span-1">
            <p className="text-xs text-gray-500">تعداد دوره‌ها با ثبت‌نام</p>
            <p className="mt-1 text-3xl font-bold text-gray-900">{toFa(courses.length)}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-3 md:flex-row">
          <select
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            className="rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 md:w-80"
          >
            <option value="all">همه دوره‌ها ({toFa(items.length)})</option>
            {courses.map((c) => (
              <option key={c.key} value={c.key}>
                {c.title} ({toFa(c.count)})
              </option>
            ))}
          </select>
          <label className="relative flex-1">
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جستجوی نام یا شماره..."
              className="w-full rounded-xl border border-gray-300 bg-white py-2.5 pl-3 pr-9 text-sm focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </label>
        </div>

        {/* List */}
        {loading && items.length === 0 ? (
          <div className="flex justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-amber-500" />
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-700">{error}</div>
        ) : visible.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-gray-300 bg-white py-16 text-center">
            <GraduationCap className="mx-auto h-12 w-12 text-gray-300" />
            <p className="mt-4 text-gray-500">{items.length === 0 ? 'هنوز کسی ثبت‌نام نکرده است.' : 'موردی با این فیلتر پیدا نشد.'}</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            {/* Desktop table */}
            <table className="hidden w-full text-right text-sm md:table">
              <thead className="bg-gray-50 text-xs text-gray-500">
                <tr>
                  <th className="px-5 py-3 font-medium">#</th>
                  <th className="px-5 py-3 font-medium">نام و نام خانوادگی</th>
                  <th className="px-5 py-3 font-medium">شماره تماس</th>
                  <th className="px-5 py-3 font-medium">دوره</th>
                  <th className="px-5 py-3 font-medium">تاریخ ثبت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {visible.map((e, i) => (
                  <tr key={e.id} className="hover:bg-amber-50/40">
                    <td className="px-5 py-4 text-gray-400">{toFa(i + 1)}</td>
                    <td className="px-5 py-4 font-medium text-gray-900">{e.name}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <a href={`tel:${e.phone}`} dir="ltr" className="font-mono text-gray-800 hover:text-amber-700">
                          {e.phone}
                        </a>
                        <button onClick={() => copy(e)} title="کپی شماره" className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700">
                          {copied === e.id ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
                        </button>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-gray-600">{e.course_title}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-xs text-gray-500">{formatDate(e.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Mobile cards */}
            <ul className="divide-y divide-gray-100 md:hidden">
              {visible.map((e) => (
                <li key={e.id} className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-gray-900">{e.name}</p>
                      <p className="mt-1 text-xs text-gray-500">{e.course_title}</p>
                      <p className="mt-1 text-xs text-gray-400">{formatDate(e.created_at)}</p>
                    </div>
                    <a
                      href={`tel:${e.phone}`}
                      className="flex shrink-0 items-center gap-1.5 rounded-lg bg-green-600 px-3 py-2 text-xs font-medium text-white"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      تماس
                    </a>
                  </div>
                  <p className="mt-2 font-mono text-sm text-gray-700" dir="ltr">
                    {e.phone}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
