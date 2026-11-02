import React from 'react';
import fs from 'fs';
import path from 'path';
import { Document, Page, Text, View, StyleSheet, Font, renderToBuffer } from '@react-pdf/renderer';

const FONT_FAMILY = 'PersianFont';

let fontsRegistered = false;
let regularFontDataUrl: string | null = null;
let boldFontDataUrl: string | null = null;

function loadFontAsDataUrl(fileName: string): string {
  const candidates = [
    path.join(process.cwd(), 'public', 'fonts', fileName),
    path.resolve(__dirname, '..', '..', 'public', 'fonts', fileName),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      const base64 = fs.readFileSync(candidate).toString('base64');
      return `data:font/ttf;base64,${base64}`;
    }
  }

  throw new Error(`Font file not found: ${fileName}`);
}

function ensureFontsReady(): void {
  if (!regularFontDataUrl) {
    regularFontDataUrl = loadFontAsDataUrl('Morabba.ttf');
  }
  if (!boldFontDataUrl) {
    boldFontDataUrl = loadFontAsDataUrl('Morabba Bold.ttf');
  }

  if (!fontsRegistered) {
    Font.register({
      family: FONT_FAMILY,
      fonts: [
        {
          src: regularFontDataUrl,
          fontWeight: 400,
        },
        {
          src: boldFontDataUrl,
          fontWeight: 700,
        },
      ],
    });
    // Disable English hyphenation so Persian words/ligatures are never split mid-character
    Font.registerHyphenationCallback((word) => [word]);
    fontsRegistered = true;
  }

  // CRITICAL WORKAROUND for @react-pdf/pdfkit + fontkit singleton cache bug:
  // During PDF subsetting, pdfkit calls font.getGlyph(componentGid) without codePoints,
  // mutating cached glyphs to codePoints=[] in FontStore and causing subsequent renders
  // of Persian words (e.g. 'طراحی معماری، نما، داخلی') to crash in textkit reorderLine().
  // Resetting source.data forces a clean in-memory fontkit instance (<0.3ms, zero disk I/O).
  const registered = (Font.getRegisteredFonts() as Record<string, any>)[FONT_FAMILY];
  if (registered && Array.isArray(registered.sources)) {
    for (const source of registered.sources) {
      source.data = null;
      source.loadResultPromise = null;
    }
  }
}

// Serialize concurrent PDF renders so two simultaneous exports never share a mid-subset font instance
let renderQueue: Promise<unknown> = Promise.resolve();

function enqueueRender<T>(task: () => Promise<T>): Promise<T> {
  const next = renderQueue.then(task, task);
  renderQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

// Styles
const styles = StyleSheet.create({
  page: {
    fontFamily: FONT_FAMILY,
    fontSize: 11,
    paddingTop: 30,
    paddingHorizontal: 30,
    paddingBottom: 50,
    direction: 'rtl',
    textAlign: 'right',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    direction: 'rtl',
    marginBottom: 20,
    color: '#2c3e50',
  },
  section: {
    marginBottom: 16, // فاصله مناسب بین بخش‌ها
    direction: 'rtl',
    padding: 10, // padding داخلی برای بخش‌ها
    backgroundColor: '#f8f9fa', // پس‌زمینه ملایم
    borderRadius: 5, // گوشه‌های گرد
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#34495e',
    borderBottom: '2 solid #3498db',
    paddingBottom: 6,
    textAlign: 'right',
    direction: 'rtl',
  },
  row: {
    flexDirection: 'row-reverse',
    marginBottom: 6,
    alignItems: 'flex-start',
    paddingVertical: 4,
    borderBottom: '0.5 solid #ecf0f1',
  },
  label: {
    width: '40%',
    fontWeight: 'bold',
    color: '#2c3e50',
    paddingRight: 8,
    textAlign: 'right',
    direction: 'rtl',
    fontSize: 10,
  },
  value: {
    width: '60%',
    color: '#34495e',
    textAlign: 'right',
    direction: 'rtl',
    paddingLeft: 8,
    fontSize: 10,
    lineHeight: 1.4,
  },
  longText: {
    marginTop: 8,
    lineHeight: 1.6,
    color: '#34495e',
    textAlign: 'right',
    direction: 'rtl',
    padding: 8,
    backgroundColor: '#ffffff',
    borderRadius: 3,
    fontSize: 10,
  },
  workHistoryItem: {
    marginBottom: 8,
    padding: 8,
    backgroundColor: '#ffffff',
    borderRadius: 4,
    direction: 'rtl',
  },
  footer: {
    position: 'absolute',
    bottom: 20,
    left: 30,
    right: 30,
    textAlign: 'center',
    fontSize: 8,
    color: '#7f8c8d',
    direction: 'rtl', // راست‌چینی فوتر
  },
});

interface WorkHistoryEntry {
  job_title?: string;
  company?: string;
  start_date?: string;
  end_date?: string;
  reason_for_leaving?: string;
}

interface RegistrationData {
  id: string | number;
  full_name?: string;
  birth_date?: string | Date;
  national_id?: string;
  phone?: string;
  mobile?: string;
  email?: string;
  address?: string;
  education_level?: string;
  field_of_study?: string;
  university?: string;
  graduation_year?: string | number;
  gpa?: string | number;
  work_experience_years?: string | number;
  current_position?: string;
  work_history?: WorkHistoryEntry[] | string;
  preferred_position?: string;
  salary_expectation?: string;
  availability_date?: string | Date;
  work_schedule_preference?: string;
  skills?: string | any[];
  software_proficiency?: string | any[];
  languages?: string | any[];
  project_types?: string | any[];
  has_portfolio?: boolean;
  portfolio_url?: string;
  cover_letter?: string;
  additional_notes?: string;
  admin_notes?: string;
  why_join_company?: string;
  career_goal?: string;
  digital_interests?: string | any[];
  first_salary_plan?: string;
  shopping_preference?: string;
  attractive_traits?: string | any[];
  mountain_path_choice?: string;
  free_time_activity?: string;
  work_mistake_reaction?: string;
  soup_preference?: string;
  workspace_cleanliness?: string;
  previous_work_environment?: string;
  colleague_problem_help?: string;
  colleague_oversight?: string;
  overtime_request_reaction?: string;
  rejection_reaction?: string;
  worst_work_day?: string;
  best_work_day?: string;
  biggest_work_challenge?: string;
  what_motivates?: string;
  personal_strengths?: string;
  criticism_opinion?: string;
  teamwork_budget?: string;
  improvement_suggestion?: string;
  group_criticism?: string;
  group_management?: string;
  employment_reason?: string;
  goals_and_plans?: string;
  customer_service?: string;
  salary_choice?: string;
  company_research?: string;
  skill_opinion?: string;
  created_at?: string | Date;
  status?: string;
}

const EDUCATION_LABELS: Record<string, string> = {
  diploma: 'دیپلم',
  associate: 'فوق دیپلم',
  bachelor: 'کارشناسی',
  master: 'کارشناسی ارشد',
  doctorate: 'دکتری',
};

const STATUS_LABELS: Record<string, string> = {
  pending: 'در انتظار بررسی',
  reviewed: 'بررسی شده',
  accepted: 'پذیرفته شده',
  rejected: 'رد شده',
  interview: 'مصاحبه',
};

const ARABIC_TO_PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

function normalizePdfText(input: string): string {
  if (!input) return '';

  return input
    .replace(/\r\n?/g, '\n')
    .replace(/\t/g, '  ')
    // Strip ASCII control characters (except \n) and explicit BiDi override/embedding controls
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200E\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, '')
    // Strip astral-plane surrogate pairs (emojis) that lack glyphs in PDF fonts
    .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '')
    // Replace en-dash and em-dash (unmapped in Morabba.ttf) with standard hyphen
    .replace(/[\u2013\u2014]/g, '-')
    // Normalize Arabic letter variants and Arabic-Indic digits to standard Persian forms
    .replace(/ك/g, 'ک')
    .replace(/ي/g, 'ی')
    .replace(/[\u0660-\u0669]/g, (d) => ARABIC_TO_PERSIAN_DIGITS[d.charCodeAt(0) - 0x0660])
    .trim();
}

const hasContent = (val: unknown): boolean => {
  if (val === undefined || val === null) return false;
  if (typeof val === 'string') return normalizePdfText(val).length > 0;
  if (Array.isArray(val)) return val.some((item) => hasContent(item));
  if (typeof val === 'object') return Object.values(val as Record<string, unknown>).some((v) => hasContent(v));
  return true;
};

const formatSingleItem = (item: unknown): string => {
  if (item === undefined || item === null) return '';
  if (typeof item === 'object') {
    const obj = item as Record<string, unknown>;
    const parts = Object.values(obj)
      .filter((v) => v !== undefined && v !== null && String(v).trim() !== '')
      .map((v) => normalizePdfText(String(v)))
      .filter(Boolean);
    return parts.join(' - ');
  }
  return normalizePdfText(String(item));
};

const parseField = (field: unknown): string => {
  if (field === undefined || field === null || field === '') return '-';
  if (Array.isArray(field)) {
    const formatted = field.map(formatSingleItem).filter(Boolean);
    return formatted.length > 0 ? formatted.join('، ') : '-';
  }
  if (typeof field === 'string') {
    const trimmed = field.trim();
    if (!trimmed) return '-';
    if ((trimmed.startsWith('[') && trimmed.endsWith(']')) || (trimmed.startsWith('{') && trimmed.endsWith('}'))) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          const formatted = parsed.map(formatSingleItem).filter(Boolean);
          return formatted.length > 0 ? formatted.join('، ') : '-';
        }
        return formatSingleItem(parsed) || '-';
      } catch {
        return normalizePdfText(field) || '-';
      }
    }
    return normalizePdfText(field) || '-';
  }
  if (typeof field === 'object') {
    return formatSingleItem(field) || '-';
  }
  return normalizePdfText(String(field)) || '-';
};

const parseWorkHistory = (raw: WorkHistoryEntry[] | string | undefined): WorkHistoryEntry[] => {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.filter((entry) => entry && hasContent(entry));
  }
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter((entry) => entry && hasContent(entry));
      }
    } catch {
      return [];
    }
  }
  return [];
};

const formatDate = (dateVal?: string | Date): string => {
  if (!dateVal) return '-';
  try {
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return normalizePdfText(String(dateVal)) || '-';
    return normalizePdfText(d.toLocaleDateString('fa-IR')) || '-';
  } catch {
    return normalizePdfText(String(dateVal)) || '-';
  }
};

const FieldRow: React.FC<{ label: string; value: unknown }> = ({ label, value }) => (
  <View style={styles.row}>
    <Text style={styles.label}>{normalizePdfText(label)}:</Text>
    <Text style={styles.value}>{parseField(value)}</Text>
  </View>
);

const RegistrationPDF: React.FC<{ data: RegistrationData }> = ({ data }) => {
  const workHistoryList = parseWorkHistory(data.work_history);

  const hasEducation =
    hasContent(data.education_level) ||
    hasContent(data.field_of_study) ||
    hasContent(data.university) ||
    hasContent(data.graduation_year) ||
    hasContent(data.gpa);

  const hasWorkExperience =
    hasContent(data.work_experience_years) ||
    hasContent(data.current_position) ||
    workHistoryList.length > 0;

  const hasSkillsSection =
    hasContent(data.skills) ||
    hasContent(data.software_proficiency) ||
    hasContent(data.languages) ||
    hasContent(data.project_types);

  const hasCareerPrefs =
    hasContent(data.preferred_position) ||
    hasContent(data.salary_expectation) ||
    hasContent(data.availability_date) ||
    hasContent(data.work_schedule_preference);

  const hasPortfolioSection = Boolean(data.has_portfolio && hasContent(data.portfolio_url));

  const hasExtendedQuestions =
    hasContent(data.why_join_company) ||
    hasContent(data.career_goal) ||
    hasContent(data.criticism_opinion) ||
    hasContent(data.teamwork_budget) ||
    hasContent(data.improvement_suggestion) ||
    hasContent(data.group_criticism) ||
    hasContent(data.group_management) ||
    hasContent(data.employment_reason) ||
    hasContent(data.goals_and_plans) ||
    hasContent(data.customer_service) ||
    hasContent(data.salary_choice) ||
    hasContent(data.company_research) ||
    hasContent(data.skill_opinion);

  const hasBehavioralQuestions =
    hasContent(data.digital_interests) ||
    hasContent(data.first_salary_plan) ||
    hasContent(data.shopping_preference) ||
    hasContent(data.attractive_traits) ||
    hasContent(data.mountain_path_choice) ||
    hasContent(data.free_time_activity) ||
    hasContent(data.work_mistake_reaction) ||
    hasContent(data.soup_preference) ||
    hasContent(data.workspace_cleanliness) ||
    hasContent(data.previous_work_environment) ||
    hasContent(data.colleague_problem_help) ||
    hasContent(data.colleague_oversight) ||
    hasContent(data.overtime_request_reaction) ||
    hasContent(data.rejection_reaction);

  const hasReflections =
    hasContent(data.worst_work_day) ||
    hasContent(data.best_work_day) ||
    hasContent(data.biggest_work_challenge) ||
    hasContent(data.what_motivates) ||
    hasContent(data.personal_strengths);

  const showSecondPage =
    hasExtendedQuestions ||
    hasBehavioralQuestions ||
    hasReflections ||
    hasContent(data.additional_notes) ||
    hasContent(data.admin_notes);

  const footerText = normalizePdfText(
    `تاریخ تولید: ${new Date().toLocaleDateString('fa-IR')} | شناسه: ${String(data.id ?? '-')} | وضعیت: ${
      data.status ? STATUS_LABELS[data.status] || data.status : 'نامشخص'
    }`
  );

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Title */}
        <Text style={styles.title}>فرم درخواست همکاری متقاضی</Text>

        {/* Personal Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>اطلاعات شخصی</Text>
          <FieldRow label="نام و نام خانوادگی" value={data.full_name} />
          <FieldRow label="کد ملی" value={data.national_id} />
          <FieldRow label="تاریخ تولد" value={formatDate(data.birth_date)} />
          <FieldRow label="تلفن" value={data.phone} />
          <FieldRow label="موبایل" value={data.mobile} />
          <FieldRow label="ایمیل" value={data.email} />
          <FieldRow label="آدرس" value={data.address} />
        </View>

        {/* Education */}
        {hasEducation ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>اطلاعات تحصیلی</Text>
            <FieldRow
              label="سطح تحصیلات"
              value={data.education_level ? EDUCATION_LABELS[data.education_level] || data.education_level : '-'}
            />
            <FieldRow label="رشته تحصیلی" value={data.field_of_study} />
            <FieldRow label="دانشگاه" value={data.university} />
            <FieldRow label="سال فارغ‌التحصیلی" value={data.graduation_year} />
            <FieldRow label="معدل" value={data.gpa} />
          </View>
        ) : null}

        {/* Work Experience */}
        {hasWorkExperience ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>سوابق کاری</Text>
            {hasContent(data.work_experience_years) ? (
              <FieldRow label="سال‌های تجربه" value={data.work_experience_years} />
            ) : null}
            {hasContent(data.current_position) ? (
              <FieldRow label="موقعیت فعلی" value={data.current_position} />
            ) : null}
            {workHistoryList.map((entry, idx) => (
              <View key={idx} style={styles.workHistoryItem}>
                {hasContent(entry.job_title) ? <FieldRow label="عنوان شغلی" value={entry.job_title} /> : null}
                {hasContent(entry.company) ? <FieldRow label="نام مجموعه" value={entry.company} /> : null}
                {hasContent(entry.start_date) || hasContent(entry.end_date) ? (
                  <FieldRow
                    label="مدت همکاری"
                    value={`${parseField(entry.start_date)} تا ${parseField(entry.end_date)}`}
                  />
                ) : null}
                {hasContent(entry.reason_for_leaving) ? (
                  <FieldRow label="علت ترک کار" value={entry.reason_for_leaving} />
                ) : null}
              </View>
            ))}
          </View>
        ) : null}

        {/* Skills */}
        {hasSkillsSection ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>مهارت‌ها و زبان‌ها</Text>
            {hasContent(data.skills) ? <FieldRow label="مهارت‌ها" value={data.skills} /> : null}
            {hasContent(data.software_proficiency) ? (
              <FieldRow label="نرم‌افزارها" value={data.software_proficiency} />
            ) : null}
            {hasContent(data.languages) ? <FieldRow label="زبان‌ها" value={data.languages} /> : null}
            {hasContent(data.project_types) ? <FieldRow label="نوع پروژه‌ها" value={data.project_types} /> : null}
          </View>
        ) : null}

        {/* Career Preferences */}
        {hasCareerPrefs ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>ترجیحات شغلی</Text>
            <FieldRow label="موقعیت مورد نظر" value={data.preferred_position} />
            <FieldRow label="انتظار حقوق" value={data.salary_expectation} />
            <FieldRow label="تاریخ شروع کار" value={formatDate(data.availability_date)} />
            <FieldRow label="ترجیح ساعت کاری" value={data.work_schedule_preference} />
          </View>
        ) : null}

        {/* Portfolio */}
        {hasPortfolioSection ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>نمونه کار</Text>
            <FieldRow label="آدرس نمونه کار" value={data.portfolio_url} />
          </View>
        ) : null}

        {/* Cover Letter */}
        {hasContent(data.cover_letter) ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>انگیزه نامه</Text>
            <Text style={styles.longText}>{parseField(data.cover_letter)}</Text>
          </View>
        ) : null}

        {/* Footer */}
        <Text style={styles.footer} fixed>
          {footerText}
        </Text>
      </Page>

      {/* Second Page for Extended Questions */}
      {showSecondPage ? (
        <Page size="A4" style={styles.page}>
          <Text style={styles.title}>سوالات تکمیلی و رفتاری</Text>

          {/* Extended Questions */}
          {hasExtendedQuestions ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>سوالات تشریحی</Text>
              {hasContent(data.why_join_company) ? (
                <FieldRow label="دلیل پیوستن به شرکت" value={data.why_join_company} />
              ) : null}
              {hasContent(data.career_goal) ? <FieldRow label="هدف شغلی" value={data.career_goal} /> : null}
              {hasContent(data.criticism_opinion) ? (
                <FieldRow label="نظر درباره انتقاد" value={data.criticism_opinion} />
              ) : null}
              {hasContent(data.teamwork_budget) ? (
                <FieldRow label="بودجه کار تیمی" value={data.teamwork_budget} />
              ) : null}
              {hasContent(data.improvement_suggestion) ? (
                <FieldRow label="پیشنهاد بهبود" value={data.improvement_suggestion} />
              ) : null}
              {hasContent(data.group_criticism) ? (
                <FieldRow label="انتقاد گروهی" value={data.group_criticism} />
              ) : null}
              {hasContent(data.group_management) ? (
                <FieldRow label="مدیریت گروه" value={data.group_management} />
              ) : null}
              {hasContent(data.employment_reason) ? (
                <FieldRow label="دلیل جستجوی شغل جدید" value={data.employment_reason} />
              ) : null}
              {hasContent(data.goals_and_plans) ? (
                <FieldRow label="اهداف و برنامه‌ها" value={data.goals_and_plans} />
              ) : null}
              {hasContent(data.customer_service) ? (
                <FieldRow label="خدمات مشتری" value={data.customer_service} />
              ) : null}
              {hasContent(data.salary_choice) ? (
                <FieldRow label="انتخاب حقوق" value={data.salary_choice} />
              ) : null}
              {hasContent(data.company_research) ? (
                <FieldRow label="تحقیق درباره شرکت" value={data.company_research} />
              ) : null}
              {hasContent(data.skill_opinion) ? (
                <FieldRow label="نظر درباره مهارت" value={data.skill_opinion} />
              ) : null}
            </View>
          ) : null}

          {/* Behavioral Questions */}
          {hasBehavioralQuestions ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>سوالات رفتاری</Text>
              {hasContent(data.digital_interests) ? (
                <FieldRow label="علایق دیجیتال" value={data.digital_interests} />
              ) : null}
              {hasContent(data.first_salary_plan) ? (
                <FieldRow label="برنامه اولین حقوق" value={data.first_salary_plan} />
              ) : null}
              {hasContent(data.shopping_preference) ? (
                <FieldRow label="ترجیح خرید" value={data.shopping_preference} />
              ) : null}
              {hasContent(data.attractive_traits) ? (
                <FieldRow label="ویژگی‌های جذاب" value={data.attractive_traits} />
              ) : null}
              {hasContent(data.mountain_path_choice) ? (
                <FieldRow label="انتخاب مسیر کوهستانی" value={data.mountain_path_choice} />
              ) : null}
              {hasContent(data.free_time_activity) ? (
                <FieldRow label="فعالیت اوقات فراغت" value={data.free_time_activity} />
              ) : null}
              {hasContent(data.work_mistake_reaction) ? (
                <FieldRow label="واکنش به اشتباه کاری" value={data.work_mistake_reaction} />
              ) : null}
              {hasContent(data.soup_preference) ? (
                <FieldRow label="ترجیح سوپ" value={data.soup_preference} />
              ) : null}
              {hasContent(data.workspace_cleanliness) ? (
                <FieldRow label="نظافت محیط کار" value={data.workspace_cleanliness} />
              ) : null}
              {hasContent(data.previous_work_environment) ? (
                <FieldRow label="محیط کار قبلی" value={data.previous_work_environment} />
              ) : null}
              {hasContent(data.colleague_problem_help) ? (
                <FieldRow label="کمک به همکار" value={data.colleague_problem_help} />
              ) : null}
              {hasContent(data.colleague_oversight) ? (
                <FieldRow label="نظارت بر همکار" value={data.colleague_oversight} />
              ) : null}
              {hasContent(data.overtime_request_reaction) ? (
                <FieldRow label="واکنش به اضافه‌کاری" value={data.overtime_request_reaction} />
              ) : null}
              {hasContent(data.rejection_reaction) ? (
                <FieldRow label="واکنش به رد شدن" value={data.rejection_reaction} />
              ) : null}
            </View>
          ) : null}

          {/* Personal Reflection */}
          {hasReflections ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>تأملات شخصی</Text>
              {hasContent(data.worst_work_day) ? (
                <FieldRow label="بدترین روز کاری" value={data.worst_work_day} />
              ) : null}
              {hasContent(data.best_work_day) ? (
                <FieldRow label="بهترین روز کاری" value={data.best_work_day} />
              ) : null}
              {hasContent(data.biggest_work_challenge) ? (
                <FieldRow label="بزرگترین چالش کاری" value={data.biggest_work_challenge} />
              ) : null}
              {hasContent(data.what_motivates) ? (
                <FieldRow label="انگیزه‌دهنده‌ها" value={data.what_motivates} />
              ) : null}
              {hasContent(data.personal_strengths) ? (
                <FieldRow label="نقاط قوت شخصی" value={data.personal_strengths} />
              ) : null}
            </View>
          ) : null}

          {/* Additional Notes */}
          {hasContent(data.additional_notes) ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>توضیحات اضافی</Text>
              <Text style={styles.longText}>{parseField(data.additional_notes)}</Text>
            </View>
          ) : null}

          {/* Admin Notes */}
          {hasContent(data.admin_notes) ? (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>یادداشت مدیر</Text>
              <Text style={styles.longText}>{parseField(data.admin_notes)}</Text>
            </View>
          ) : null}

          {/* Footer */}
          <Text style={styles.footer} fixed>
            {footerText}
          </Text>
        </Page>
      ) : null}
    </Document>
  );
};

export async function generatePersianPDF(data: RegistrationData): Promise<Buffer> {
  return enqueueRender(async () => {
    ensureFontsReady();
    const doc = <RegistrationPDF data={data} />;
    return await renderToBuffer(doc);
  });
}

export type { RegistrationData };
