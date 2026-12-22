'use client';

import AdminLayout from '../../components/admin-layout';
import CourseForm from '../components/course-form';

export default function NewAcademyCoursePage() {
  return (
    <AdminLayout title="دوره جدید آکادمی">
      <CourseForm />
    </AdminLayout>
  );
}
