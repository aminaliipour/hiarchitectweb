'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import AdminLayout from '../../../components/admin-layout';
import CourseForm from '../../components/course-form';
import type { AcademyCourseData } from '@/lib/academy-shared';

export default function EditAcademyCoursePage() {
  const { id } = useParams<{ id: string }>();
  const [justCreated, setJustCreated] = useState(false);
  const [course, setCourse] = useState<AcademyCourseData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setJustCreated(new URLSearchParams(window.location.search).get('created') === '1');
    fetch(`/api/academy/${id}`, { credentials: 'include', cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => (d.success ? setCourse(d.course) : setError(d.error || 'دوره یافت نشد')))
      .catch(() => setError('خطا در دریافت دوره'));
  }, [id]);

  return (
    <AdminLayout title={course ? `ویرایش: ${course.title}` : 'ویرایش دوره'}>
      {justCreated && (
        <div className="mb-6 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          <CheckCircle2 className="h-4 w-4" />
          دوره ساخته شد. می‌توانید ادامه‌ی محتوا را اضافه کنید.
        </div>
      )}
      {error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center text-red-700">
          {error}
          <div className="mt-4">
            <Link href="/admin/academy" className="text-sm underline">
              بازگشت به لیست
            </Link>
          </div>
        </div>
      ) : !course ? (
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-amber-500" />
        </div>
      ) : (
        <CourseForm key={course.id} course={course} />
      )}
    </AdminLayout>
  );
}
