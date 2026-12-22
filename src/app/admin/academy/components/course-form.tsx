'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Save,
  Eye,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Upload,
  Film,
  GripVertical,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import MediaField, { ProgressBar, uploadAcademyFile } from './media-field';
import {
  ACADEMY_CATEGORY_SUGGESTIONS,
  ACADEMY_LEVELS,
  isVideoUrl,
  slugify,
  type AcademyCourseData,
  type AcademyLesson,
  type AcademyMedia,
} from '@/lib/academy-shared';

type FormState = Omit<AcademyCourseData, 'id' | 'view_count' | 'created_at' | 'updated_at' | 'outcomes' | 'requirements'> & {
  outcomes: string;
  requirements: string;
};

const empty: FormState = {
  title: '',
  slug: '',
  subtitle: '',
  description: '',
  category: '',
  level: '',
  instructor: '',
  instructor_bio: '',
  instructor_image: '',
  duration: '',
  price: '',
  start_date: '',
  location: '',
  register_url: '',
  cover_image: '',
  intro_video: '',
  outcomes: '',
  requirements: '',
  gallery: [],
  lessons: [],
  status: 'draft',
  is_featured: false,
  sort_order: 0,
};

function fromCourse(c?: AcademyCourseData): FormState {
  if (!c) return empty;
  return { ...empty, ...c, outcomes: c.outcomes.join('\n'), requirements: c.requirements.join('\n') };
}

const inputCls =
  'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20';

function move<T>(arr: T[], from: number, to: number): T[] {
  if (to < 0 || to >= arr.length) return arr;
  const copy = [...arr];
  const [item] = copy.splice(from, 1);
  copy.splice(to, 0, item);
  return copy;
}

export default function CourseForm({ course }: { course?: AcademyCourseData }) {
  const router = useRouter();
  const isEdit = !!course;
  const [form, setForm] = useState<FormState>(fromCourse(course));
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [uploads, setUploads] = useState<{ id: string; name: string; progress: number; error?: string }[]>([]);
  const galleryInput = useRef<HTMLInputElement>(null);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));

  // ── Gallery ──────────────────────────────────────────────────────────
  const addGalleryFiles = async (files: FileList | File[]) => {
    const list = Array.from(files);
    for (const file of list) {
      const id = `${Date.now()}-${Math.random()}`;
      setUploads((u) => [...u, { id, name: file.name, progress: 0 }]);
      try {
        const res = await uploadAcademyFile(file, (p) =>
          setUploads((u) => u.map((x) => (x.id === id ? { ...x, progress: p } : x)))
        );
        setForm((f) => ({ ...f, gallery: [...f.gallery, { type: res.type, url: res.url, caption: '' }] }));
        setUploads((u) => u.filter((x) => x.id !== id));
      } catch (e) {
        setUploads((u) => u.map((x) => (x.id === id ? { ...x, error: e instanceof Error ? e.message : 'خطا' } : x)));
      }
    }
    if (galleryInput.current) galleryInput.current.value = '';
  };

  const updateGallery = (i: number, patch: Partial<AcademyMedia>) =>
    setForm((f) => ({ ...f, gallery: f.gallery.map((g, idx) => (idx === i ? { ...g, ...patch } : g)) }));

  // ── Lessons ──────────────────────────────────────────────────────────
  const addLesson = () =>
    setForm((f) => ({
      ...f,
      lessons: [...f.lessons, { title: '', duration: '', description: '', video_url: '', is_free: false }],
    }));

  const updateLesson = (i: number, patch: Partial<AcademyLesson>) =>
    setForm((f) => ({ ...f, lessons: f.lessons.map((l, idx) => (idx === i ? { ...l, ...patch } : l)) }));

  // ── Save ─────────────────────────────────────────────────────────────
  const save = async (statusOverride?: 'published' | 'draft') => {
    setMessage(null);
    if (!form.title.trim()) {
      setMessage({ type: 'err', text: 'عنوان دوره الزامی است' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (uploads.some((u) => !u.error)) {
      setMessage({ type: 'err', text: 'لطفاً تا پایان آپلود فایل‌ها صبر کنید' });
      return;
    }

    setSaving(true);
    try {
      const body = { ...form, status: statusOverride || form.status };
      const res = await fetch(isEdit ? `/api/academy/${course!.id}` : '/api/academy', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(body),
      });
      if (res.status === 401) {
        setMessage({ type: 'err', text: 'وارد پنل نشده‌اید یا نشست شما تمام شده — در حال انتقال به صفحه ورود...' });
        setTimeout(() => (window.location.href = '/admin/login'), 1500);
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'خطا در ذخیره');

      if (isEdit) {
        setForm(fromCourse(data.course));
        setMessage({ type: 'ok', text: 'تغییرات با موفقیت ذخیره شد' });
      } else {
        router.push(`/admin/academy/edit/${data.course.id}?created=1`);
      }
    } catch (e) {
      setMessage({ type: 'err', text: e instanceof Error ? e.message : 'خطا در ذخیره' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="grid gap-6 xl:grid-cols-[1fr_320px]"
    >
      <div className="min-w-0 space-y-6">
        {message && (
          <div
            className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
              message.type === 'ok' ? 'border-green-200 bg-green-50 text-green-800' : 'border-red-200 bg-red-50 text-red-800'
            }`}
          >
            {message.type === 'ok' ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
            {message.text}
          </div>
        )}

        {/* ── Basic info ─────────────────────────────────────────── */}
        <Card title="اطلاعات اصلی دوره" step="۱">
          <div className="grid gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <Label required>عنوان دوره</Label>
              <input
                className={`${inputCls} text-base`}
                value={form.title}
                onChange={(e) => {
                  set('title', e.target.value);
                  if (!slugTouched) set('slug', slugify(e.target.value));
                }}
                placeholder="مثلاً: دوره جامع طراحی داخلی مسکونی"
              />
            </div>
            <div className="md:col-span-2">
              <Label>نامک (آدرس صفحه)</Label>
              <div className="flex items-center overflow-hidden rounded-lg border border-gray-300 focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-500/20">
                <span className="border-l border-gray-200 bg-gray-50 px-3 py-2.5 text-xs text-gray-500" dir="ltr">
                  /academy/
                </span>
                <input
                  className="w-full px-3 py-2.5 text-sm focus:outline-none"
                  dir="ltr"
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    set('slug', e.target.value);
                  }}
                />
              </div>
            </div>
            <div className="md:col-span-2">
              <Label>زیرعنوان / توضیح کوتاه</Label>
              <input
                className={inputCls}
                value={form.subtitle}
                onChange={(e) => set('subtitle', e.target.value)}
                placeholder="یک جمله که روی کارت دوره نمایش داده می‌شود"
              />
            </div>
            <div>
              <Label>دسته‌بندی (سربرگ)</Label>
              <input
                className={inputCls}
                list="academy-categories"
                value={form.category}
                onChange={(e) => set('category', e.target.value)}
                placeholder="انتخاب یا تایپ دسته جدید"
              />
              <datalist id="academy-categories">
                {ACADEMY_CATEGORY_SUGGESTIONS.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
              <p className="mt-1 text-xs text-gray-400">هر دسته به‌صورت یک سربرگ در صفحه آکادمی نمایش داده می‌شود.</p>
            </div>
            <div>
              <Label>سطح</Label>
              <select className={inputCls} value={form.level} onChange={(e) => set('level', e.target.value)}>
                <option value="">— انتخاب —</option>
                {ACADEMY_LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <Label>توضیحات کامل</Label>
              <textarea
                className={`${inputCls} min-h-[180px] leading-7`}
                value={form.description}
                onChange={(e) => set('description', e.target.value)}
                placeholder="درباره دوره، مخاطبان، روش تدریس و ..."
              />
            </div>
          </div>
        </Card>

        {/* ── Media ──────────────────────────────────────────────── */}
        <Card title="کاور و ویدیو معرفی" step="۲">
          <div className="grid gap-6 md:grid-cols-2">
            <MediaField label="تصویر کاور" kind="image" value={form.cover_image || ''} onChange={(v) => set('cover_image', v)} hint="پیشنهاد: افقی ۱۶:۱۰" />
            <MediaField label="ویدیو معرفی" kind="video" value={form.intro_video || ''} onChange={(v) => set('intro_video', v)} hint="MP4 یا لینک آپارات / یوتیوب" />
          </div>
        </Card>

        {/* ── Gallery ────────────────────────────────────────────── */}
        <Card
          title="گالری تصاویر و ویدیوها"
          step="۳"
          action={
            <button
              type="button"
              onClick={() => galleryInput.current?.click()}
              className="flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-sm font-medium text-white hover:bg-amber-600"
            >
              <Upload className="h-4 w-4" />
              افزودن فایل
            </button>
          }
        >
          <input
            ref={galleryInput}
            type="file"
            multiple
            accept="image/*,video/*"
            className="hidden"
            onChange={(e) => e.target.files && addGalleryFiles(e.target.files)}
          />

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (e.dataTransfer.files?.length) addGalleryFiles(e.dataTransfer.files);
            }}
          >
            {form.gallery.length === 0 && uploads.length === 0 ? (
              <button
                type="button"
                onClick={() => galleryInput.current?.click()}
                className="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 py-12 text-gray-500 transition hover:border-amber-400 hover:bg-amber-50 hover:text-amber-700"
              >
                <Upload className="h-7 w-7" />
                <span className="text-sm">چند عکس یا ویدیو را با هم انتخاب کنید یا اینجا رها کنید</span>
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                {form.gallery.map((g, i) => (
                  <div key={g.url + i} className="group overflow-hidden rounded-xl border border-gray-200 bg-white">
                    <div className="relative aspect-square bg-gray-900">
                      {g.type === 'video' || isVideoUrl(g.url) ? (
                        <video src={g.url} preload="metadata" muted className="h-full w-full object-cover" />
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={g.url} alt="" className="h-full w-full object-cover" />
                      )}
                      {(g.type === 'video' || isVideoUrl(g.url)) && (
                        <span className="absolute right-2 top-2 flex items-center gap-1 rounded bg-black/70 px-1.5 py-0.5 text-[10px] text-white">
                          <Film className="h-3 w-3" /> ویدیو
                        </span>
                      )}
                      <div className="absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-black/70 to-transparent p-2 opacity-100 transition md:opacity-0 md:group-hover:opacity-100">
                        <div className="flex gap-1">
                          <IconBtn onClick={() => set('gallery', move(form.gallery, i, i - 1))} label="جابجایی به راست">
                            <ChevronRight className="h-4 w-4" />
                          </IconBtn>
                          <IconBtn onClick={() => set('gallery', move(form.gallery, i, i + 1))} label="جابجایی به چپ">
                            <ChevronLeft className="h-4 w-4" />
                          </IconBtn>
                        </div>
                        <IconBtn danger onClick={() => set('gallery', form.gallery.filter((_, idx) => idx !== i))} label="حذف">
                          <Trash2 className="h-4 w-4" />
                        </IconBtn>
                      </div>
                    </div>
                    <input
                      className="w-full border-t border-gray-100 px-2.5 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-amber-400"
                      placeholder="توضیح تصویر (اختیاری)"
                      value={g.caption || ''}
                      onChange={(e) => updateGallery(i, { caption: e.target.value })}
                    />
                  </div>
                ))}

                {uploads.map((u) => (
                  <div key={u.id} className="flex aspect-square flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-amber-300 bg-amber-50 p-4 text-center">
                    {u.error ? (
                      <>
                        <AlertCircle className="h-6 w-6 text-red-500" />
                        <span className="line-clamp-2 text-xs text-red-600">{u.error}</span>
                        <button type="button" className="text-xs text-gray-500 underline" onClick={() => setUploads((x) => x.filter((y) => y.id !== u.id))}>
                          بستن
                        </button>
                      </>
                    ) : (
                      <>
                        <Loader2 className="h-6 w-6 animate-spin text-amber-600" />
                        <span className="line-clamp-1 w-full text-xs text-gray-600" dir="ltr">{u.name}</span>
                        <ProgressBar value={u.progress} />
                        <span className="text-xs text-amber-700">{u.progress}٪</span>
                      </>
                    )}
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => galleryInput.current?.click()}
                  className="flex aspect-square flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 text-gray-400 transition hover:border-amber-400 hover:text-amber-600"
                >
                  <Plus className="h-6 w-6" />
                  <span className="text-xs">افزودن</span>
                </button>
              </div>
            )}
          </div>
        </Card>

        {/* ── Lessons ────────────────────────────────────────────── */}
        <Card
          title="سرفصل‌ها و جلسات"
          step="۴"
          action={
            <button
              type="button"
              onClick={addLesson}
              className="flex items-center gap-1.5 rounded-lg border border-amber-500 px-3 py-2 text-sm font-medium text-amber-700 hover:bg-amber-50"
            >
              <Plus className="h-4 w-4" />
              جلسه جدید
            </button>
          }
        >
          {form.lessons.length === 0 ? (
            <p className="rounded-xl bg-gray-50 py-8 text-center text-sm text-gray-500">هنوز جلسه‌ای اضافه نشده است.</p>
          ) : (
            <ol className="space-y-4">
              {form.lessons.map((lesson, i) => (
                <li key={i} className="rounded-xl border border-gray-200 bg-gray-50/50 p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex flex-col items-center gap-1 pt-1 text-gray-400">
                      <GripVertical className="h-4 w-4" />
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500 text-xs font-bold text-white">{i + 1}</span>
                      <button type="button" onClick={() => set('lessons', move(form.lessons, i, i - 1))} className="hover:text-amber-600" aria-label="بالا">
                        <ChevronUp className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => set('lessons', move(form.lessons, i, i + 1))} className="hover:text-amber-600" aria-label="پایین">
                        <ChevronDown className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid flex-1 gap-3 md:grid-cols-[1fr_140px]">
                      <input className={inputCls} placeholder="عنوان جلسه" value={lesson.title} onChange={(e) => updateLesson(i, { title: e.target.value })} />
                      <input className={inputCls} placeholder="مدت (مثلاً ۹۰ دقیقه)" value={lesson.duration} onChange={(e) => updateLesson(i, { duration: e.target.value })} />
                      <textarea
                        className={`${inputCls} md:col-span-2 min-h-[70px]`}
                        placeholder="توضیحات جلسه (اختیاری)"
                        value={lesson.description}
                        onChange={(e) => updateLesson(i, { description: e.target.value })}
                      />
                      <div className="md:col-span-2">
                        <MediaField compact label="ویدیو جلسه (اختیاری)" kind="video" value={lesson.video_url || ''} onChange={(v) => updateLesson(i, { video_url: v })} />
                        {lesson.video_url && (
                          <label className="mt-3 flex items-center gap-2 text-sm text-gray-700">
                            <input
                              type="checkbox"
                              checked={lesson.is_free}
                              onChange={(e) => updateLesson(i, { is_free: e.target.checked })}
                              className="h-4 w-4 rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                            />
                            نمایش رایگان برای همه (پیش‌نمایش)
                          </label>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => confirm('این جلسه حذف شود؟') && set('lessons', form.lessons.filter((_, idx) => idx !== i))}
                      className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600"
                      aria-label="حذف جلسه"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </Card>

        {/* ── Outcomes & details ─────────────────────────────────── */}
        <Card title="دستاوردها و پیش‌نیازها" step="۵">
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <Label>در این دوره چه می‌آموزید؟</Label>
              <textarea
                className={`${inputCls} min-h-[160px] leading-7`}
                value={form.outcomes}
                onChange={(e) => set('outcomes', e.target.value)}
                placeholder={'هر مورد در یک خط\nمثلاً: طراحی پلان حرفه‌ای\nرندر واقع‌گرایانه'}
              />
            </div>
            <div>
              <Label>پیش‌نیازها</Label>
              <textarea
                className={`${inputCls} min-h-[160px] leading-7`}
                value={form.requirements}
                onChange={(e) => set('requirements', e.target.value)}
                placeholder={'هر مورد در یک خط\nمثلاً: آشنایی مقدماتی با اتوکد'}
              />
            </div>
          </div>
        </Card>

        <Card title="مدرس و جزئیات برگزاری" step="۶">
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <Label>نام مدرس</Label>
              <input className={inputCls} value={form.instructor} onChange={(e) => set('instructor', e.target.value)} />
            </div>
            <div>
              <Label>مدت کل دوره</Label>
              <input className={inputCls} value={form.duration} onChange={(e) => set('duration', e.target.value)} placeholder="مثلاً ۲۴ ساعت / ۸ هفته" />
            </div>
            <div className="md:col-span-2">
              <Label>بیوگرافی مدرس</Label>
              <textarea className={`${inputCls} min-h-[100px]`} value={form.instructor_bio} onChange={(e) => set('instructor_bio', e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <MediaField compact label="عکس مدرس" kind="image" value={form.instructor_image || ''} onChange={(v) => set('instructor_image', v)} />
            </div>
            <div>
              <Label>هزینه</Label>
              <input className={inputCls} value={form.price} onChange={(e) => set('price', e.target.value)} placeholder="مثلاً ۴٬۵۰۰٬۰۰۰ تومان یا رایگان" />
            </div>
            <div>
              <Label>تاریخ شروع</Label>
              <input className={inputCls} value={form.start_date} onChange={(e) => set('start_date', e.target.value)} placeholder="مثلاً ۱۵ بهمن ۱۴۰۵" />
            </div>
            <div>
              <Label>محل برگزاری</Label>
              <input className={inputCls} value={form.location} onChange={(e) => set('location', e.target.value)} placeholder="حضوری - لاهیجان / آنلاین" />
            </div>
          </div>
        </Card>
      </div>

      {/* ── Sidebar ─────────────────────────────────────────────── */}
      <aside className="space-y-6 xl:sticky xl:top-6 xl:self-start">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <h3 className="mb-4 font-semibold text-gray-900">انتشار</h3>

          <div className="grid grid-cols-2 gap-2 rounded-xl bg-gray-100 p-1">
            {(['draft', 'published'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => set('status', s)}
                className={`rounded-lg py-2 text-sm font-medium transition ${
                  form.status === s ? (s === 'published' ? 'bg-green-600 text-white shadow' : 'bg-white text-gray-900 shadow') : 'text-gray-500'
                }`}
              >
                {s === 'published' ? 'منتشر شده' : 'پیش‌نویس'}
              </button>
            ))}
          </div>

          <label className="mt-5 flex cursor-pointer items-center justify-between rounded-xl border border-gray-200 px-4 py-3">
            <span className="text-sm text-gray-700">دوره ویژه (نمایش در صدر)</span>
            <input
              type="checkbox"
              checked={form.is_featured}
              onChange={(e) => set('is_featured', e.target.checked)}
              className="h-5 w-5 rounded border-gray-300 text-amber-600 focus:ring-amber-500"
            />
          </label>

          <div className="mt-4">
            <Label>ترتیب نمایش</Label>
            <input type="number" className={inputCls} value={form.sort_order} onChange={(e) => set('sort_order', Number(e.target.value))} />
            <p className="mt-1 text-xs text-gray-400">عدد کمتر = نمایش زودتر</p>
          </div>

          <div className="mt-6 space-y-2">
            <button
              type="submit"
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gray-900 py-3 font-medium text-white transition hover:bg-black disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {isEdit ? 'ذخیره تغییرات' : 'ذخیره دوره'}
            </button>
            {form.status === 'draft' && (
              <button
                type="button"
                disabled={saving}
                onClick={() => save('published')}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-3 font-medium text-white transition hover:bg-amber-600 disabled:opacity-60"
              >
                ذخیره و انتشار
              </button>
            )}
            {isEdit && form.status === 'published' && (
              <a
                href={`/academy/${encodeURIComponent(form.slug)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-300 py-3 text-sm text-gray-700 transition hover:bg-gray-50"
              >
                <Eye className="h-4 w-4" />
                مشاهده در سایت
              </a>
            )}
            <Link href="/admin/academy" className="block py-2 text-center text-sm text-gray-500 hover:text-gray-800">
              بازگشت به لیست دوره‌ها
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm leading-7 text-amber-900">
          <p className="mb-1 font-semibold">راهنما</p>
          <ul className="list-disc space-y-1 pr-4 text-amber-800">
            <li>دوره‌های «پیش‌نویس» در سایت نمایش داده نمی‌شوند.</li>
            <li>برای ویدیوهای حجیم، لینک آپارات سریع‌تر است.</li>
            <li>یادتان باشد بعد از آپلود، «ذخیره» را بزنید.</li>
          </ul>
        </div>
      </aside>
    </form>
  );
}

function Card({ title, step, action, children }: { title: string; step?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white shadow-sm">
      <header className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
        <h3 className="flex items-center gap-3 font-semibold text-gray-900">
          {step && <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-100 text-xs font-bold text-amber-700">{step}</span>}
          {title}
        </h3>
        {action}
      </header>
      <div className="p-6">{children}</div>
    </section>
  );
}

function Label({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="mb-2 block text-sm font-medium text-gray-700">
      {children}
      {required && <span className="mr-1 text-red-500">*</span>}
    </label>
  );
}

function IconBtn({ children, onClick, label, danger }: { children: React.ReactNode; onClick: () => void; label: string; danger?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`rounded-md p-1 text-white ${danger ? 'bg-red-600 hover:bg-red-700' : 'bg-white/20 backdrop-blur hover:bg-white/40'}`}
    >
      {children}
    </button>
  );
}
