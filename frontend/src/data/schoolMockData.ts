import { useEffect, useState } from 'react'

export type SubmissionStatus = 'انجام‌نشده' | 'ارسال‌شده' | 'بررسی‌شده' | 'نیازمند اصلاح'
export type EvaluationLevel = 'نیاز به تلاش بیشتر' | 'قابل قبول' | 'خوب' | 'خیلی خوب'
export type AttendanceStatus = 'present' | 'absent' | 'excused'
export type Student = { id: string; name: string; classId: string; avatar: string; studentCode: string; nationalId?: string; fatherName?: string; active: boolean }
export type StudentRecord = Student
export type Teacher = { id: string; name: string; teacherCode: string; nationalId?: string; classIds: string[]; subjectIds: string[]; active: boolean }
export type SchoolClass = { id: string; name: string; grade: string; active: boolean; academicYear?: string }
export type Subject = { id: string; name: string; active: boolean }
export type Period = { id: string; day: string; number: number; startTime?: string; endTime?: string }
export type TimetableItem = { id: string; classId: string; day: string; time?: string; subject: string; periodId: string }
export type ClassTimetable = { classId: string; assignments: TimetableItem[] }
export type AttendanceEntry = { studentId: string; status: AttendanceStatus }
export type AttendanceRecord = { id: string; date: string; classId: string; teacherId: string; finalized: boolean; submittedAt?: string; entries: AttendanceEntry[] }
export type FeedbackReply = { id: string; sender: string; senderRole: 'administrator' | 'student' | 'parent'; message: string; date: string }
export type FeedbackStatus = 'جدید' | 'در حال بررسی' | 'بسته‌شده'
export const FEEDBACK_STATUS_DESCRIPTIONS: Record<FeedbackStatus, string> = {
  'جدید': 'پیام تازه دریافت شده و هنوز بررسی نشده است.',
  'در حال بررسی': 'مدیریت در حال پیگیری این پیام است.',
  'بسته‌شده': 'پیگیری پیام به پایان رسیده است.',
}
export type FeedbackMessage = { id: string; sender: string; senderRole: 'student' | 'parent'; studentId?: string; classId?: string; category: string; message: string; date: string; status: FeedbackStatus; viewedAt?: string; reaction?: 'تشکر' | 'تأیید' | 'مشاهده شد'; replies: FeedbackReply[] }
export type Suggestion = FeedbackMessage
export type AchievementBadge = { id: string; name: string; icon: string; color: string; points: number; active?: boolean; image?: string }
export type FileAttachment = { name: string; mimeType: string; dataUrl: string }
export type Submission = { studentId: string; answer: string; fileName?: string; attachment?: FileAttachment; attachments?: FileAttachment[]; submittedAt?: string; status: SubmissionStatus; feedback?: string; feedbackUpdatedAt?: string; evaluation?: EvaluationLevel }
export type Assignment = { id: string; classId: string; subject: string; title: string; description: string; teacher: string; teacherId: string; publishedAt: string; deadline: string; attachment?: FileAttachment; attachments?: FileAttachment[]; active?: boolean; submissions: Submission[] }
export type Evaluation = { id: string; studentId: string; subject: string; level: EvaluationLevel; comment: string; teacher: string; updatedAt: string }
export type SchoolNews = { id: string; type: 'مدرسه‌ای' | 'ویژه کلاس'; classId?: string; title: string; description: string; date: string; author: string; attachment?: FileAttachment }
export type Achievement = { id: string; studentId: string; title: string; description: string; badge: string; badgeId?: string; badgeImage?: string; date: string; points?: number }
export type SchoolMockData = {
  students: Student[]; teachers: Teacher[]; classes: SchoolClass[]; subjects: Subject[]; periods: Period[]; timetable: TimetableItem[]; attendance: AttendanceRecord[];
  assignments: Assignment[]; evaluations: Evaluation[]; feedbackMessages: FeedbackMessage[]; news: SchoolNews[]; achievements: Achievement[];
  studentAvatars: Record<string, string>; profileImages: Record<string, string>; badges: AchievementBadge[]; rewardThreshold: number; deletedFeedbackMessageIds?: string[]
}

export const STUDENTS: Student[] = [
  { id: 'sara', name: 'سارا محمدی', classId: '4-A', avatar: '🌷', studentCode: '۴۰۱۰۱', active: true },
  { id: 'ava', name: 'آوا رضایی', classId: '4-A', avatar: '🌼', studentCode: '۴۰۱۰۲', active: true },
  { id: 'nora', name: 'نورا کریمی', classId: '4-A', avatar: '🪻', studentCode: '۴۰۱۰۳', active: true },
  { id: 'mahan', name: 'مهسا احمدی', classId: '4-A', avatar: '🌸', studentCode: '۴۰۱۰۴', active: true },
]
export const EVALUATION_LEVELS: EvaluationLevel[] = ['نیاز به تلاش بیشتر', 'قابل قبول', 'خوب', 'خیلی خوب']
export const BADGES: AchievementBadge[] = [
  { id: 'star', name: 'تلاش درخشان', icon: '🌟', color: 'bg-[#F7F1E5]', points: 10 }, { id: 'heart', name: 'همراه مهربان', icon: '💛', color: 'bg-[#F5EAF0]', points: 10 },
  { id: 'book', name: 'دوست کتاب‌ها', icon: '📚', color: 'bg-[#EAF1EC]', points: 15 }, { id: 'art', name: 'هنرمند کوچک', icon: '🎨', color: 'bg-[#F1ECF4]', points: 15 },
  { id: 'seedling', name: 'رشد روزانه', icon: '🌱', color: 'bg-[#EAF1EC]', points: 5 }, { id: 'teamwork', name: 'همراه گروه', icon: '🤝', color: 'bg-[#F5EAF0]', points: 10 },
  { id: 'curious', name: 'پرسشگر دانا', icon: '💡', color: 'bg-[#F7F1E5]', points: 10 }, { id: 'pen', name: 'نویسنده‌ی خلاق', icon: '✍️', color: 'bg-[#F1ECF4]', points: 15 },
]

const weekdays = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه']
const initialPeriods: Period[] = weekdays.flatMap((day) => Array.from({ length: 5 }, (_, index) => ({
  id: `period-${day}-${index + 1}`,
  day,
  number: index + 1,
})))

const initialData: SchoolMockData = {
  badges: BADGES.map((badge) => ({ ...badge, active: true })), rewardThreshold: 100,
  students: STUDENTS,
  teachers: [{ id: 'teacher-nazanin', name: 'خانم نازنین احمدی', teacherCode: 'د-۱۰۰۱', classIds: ['4-A'], subjectIds: ['farsi', 'math', 'science', 'art'] }].map((teacher) => ({ ...teacher, active: true })),
  classes: [{ id: '4-A', name: 'کلاس الف', grade: 'پایه چهارم', active: true, academicYear: '۱۴۰۵–۱۴۰۶' }],
  subjects: [
    { id: 'farsi', name: 'فارسی', active: true }, { id: 'math', name: 'ریاضی', active: true }, { id: 'science', name: 'علوم', active: true },
    { id: 'art', name: 'هنر', active: true }, { id: 'sport', name: 'ورزش', active: true }, { id: 'social', name: 'مطالعات', active: true }, { id: 'quran', name: 'قرآن', active: true },
  ],
  periods: initialPeriods,
  timetable: [
    { id: 't1', classId: '4-A', day: 'شنبه', subject: 'فارسی', periodId: 'period-شنبه-1' }, { id: 't2', classId: '4-A', day: 'شنبه', subject: 'ریاضی', periodId: 'period-شنبه-2' }, { id: 't3', classId: '4-A', day: 'شنبه', subject: 'هنر', periodId: 'period-شنبه-3' },
    { id: 't4', classId: '4-A', day: 'یکشنبه', subject: 'علوم', periodId: 'period-یکشنبه-1' }, { id: 't5', classId: '4-A', day: 'یکشنبه', subject: 'فارسی', periodId: 'period-یکشنبه-2' }, { id: 't6', classId: '4-A', day: 'دوشنبه', subject: 'ریاضی', periodId: 'period-دوشنبه-1' },
    { id: 't7', classId: '4-A', day: 'سه‌شنبه', subject: 'فارسی', periodId: 'period-سه‌شنبه-1' }, { id: 't8', classId: '4-A', day: 'چهارشنبه', subject: 'علوم', periodId: 'period-چهارشنبه-1' },
  ],
  attendance: [
    { id: 'att-2026-12-14-4-A', date: '2026-12-14', classId: '4-A', teacherId: 'teacher-nazanin', finalized: true, submittedAt: '2026-12-14T08:15:00', entries: [{ studentId: 'sara', status: 'present' }, { studentId: 'ava', status: 'absent' }, { studentId: 'nora', status: 'present' }, { studentId: 'mahan', status: 'excused' }] },
    { id: 'att-2026-12-13-4-A', date: '2026-12-13', classId: '4-A', teacherId: 'teacher-nazanin', finalized: true, submittedAt: '2026-12-13T08:12:00', entries: [{ studentId: 'sara', status: 'present' }, { studentId: 'ava', status: 'present' }, { studentId: 'nora', status: 'absent' }, { studentId: 'mahan', status: 'present' }] },
  ],
  studentAvatars: { sara: '🌷', ava: '🌼', nora: '🪻', mahan: '🌸' },
  profileImages: {},
  assignments: [
    { id: 'a-farsi', classId: '4-A', subject: 'فارسی', title: 'داستان کوتاه من', description: 'یک داستان کوتاه درباره‌ی روزی که به یک دوست کمک کردی بنویس. داستانت دست‌کم پنج جمله داشته باشد و برایش یک عنوان انتخاب کن.', teacher: 'خانم نازنین احمدی', teacherId: 'teacher-nazanin', publishedAt: '2026-12-12', deadline: '2026-12-16', submissions: [{ studentId: 'sara', answer: '', status: 'انجام‌نشده' }, { studentId: 'ava', answer: 'روزی در حیاط مدرسه...', submittedAt: '2026-12-13T10:15:00', status: 'ارسال‌شده' }, { studentId: 'nora', answer: 'من به دوستم کمک کردم...', submittedAt: '2026-12-13T09:40:00', status: 'بررسی‌شده', feedback: 'داستان دلنشینی نوشتی. آفرین!', evaluation: 'خیلی خوب' }] },
    { id: 'a-math', classId: '4-A', subject: 'ریاضی', title: 'تمرین فصل چهارم', description: 'تمرین‌های صفحه‌ی ۴۲، پرسش‌های ۱ تا ۵ را در دفتر ریاضی حل کن. راه‌حل خود را هم بنویس.', teacher: 'خانم نازنین احمدی', teacherId: 'teacher-nazanin', publishedAt: '2026-12-11', deadline: '2026-12-17', submissions: [{ studentId: 'sara', answer: 'پاسخ پرسش اول...', submittedAt: '2026-12-13T11:00:00', status: 'ارسال‌شده' }, { studentId: 'ava', answer: '', status: 'انجام‌نشده' }, { studentId: 'mahan', answer: 'حل تمرین‌ها...', submittedAt: '2026-12-13T08:30:00', status: 'نیازمند اصلاح', feedback: 'لطفاً راه‌حل پرسش سوم را کامل‌تر بنوی.' }] },
  ],
  evaluations: [
    { id: 'e1', studentId: 'sara', subject: 'فارسی', level: 'خوب', comment: 'در نوشتن داستان‌ها خلاقیت خوبی نشان می‌دهی.', teacher: 'خانم نازنین احمدی', updatedAt: '2026-12-12' },
    { id: 'e2', studentId: 'sara', subject: 'علوم', level: 'خیلی خوب', comment: 'با دقت مشاهده می‌کنی و پرسش‌های خوبی می‌پرسی.', teacher: 'خانم نازنین احمدی', updatedAt: '2026-12-11' },
    { id: 'e3', studentId: 'sara', subject: 'ریاضی', level: 'قابل قبول', comment: 'تمرین مرتب به تو کمک می‌کند راه‌حل‌ها را بهتر توضیح بدهی.', teacher: 'خانم نازنین احمدی', updatedAt: '2026-12-10' },
  ],
  feedbackMessages: [{ id: 'm1', sender: 'سارا محمدی', senderRole: 'student', studentId: 'sara', classId: '4-A', category: 'پیشنهاد', message: 'اگر در کتابخانه ساعت قصه‌خوانی داشته باشیم خیلی جالب می‌شود.', date: '2026-12-13T09:20:00', status: 'جدید', replies: [] }],
  news: [
    { id: 'n1', type: 'مدرسه‌ای', title: 'نمایشگاه هنرهای دانش‌آموزی', description: 'آثار نقاشی و کاردستی‌تان را برای نمایشگاه آماده کنید.', date: '2026-12-14', author: 'مدیریت مدرسه' },
    { id: 'n2', type: 'ویژه کلاس', classId: '4-A', title: 'جشن قصه‌خوانی کلاس چهارم', description: 'هر نفر یک داستان کوتاه برای خواندن در کلاس انتخاب کند.', date: '2026-12-15', author: 'خانم نازنین احمدی' },
  ],
  achievements: [{ id: 'ach1', studentId: 'sara', title: 'همراه مهربان', description: 'برای همکاری و مهربانی با دوستانت.', badge: '💛', date: 'این هفته', points: 10 }],
}

const STORAGE_KEY = 'rezvandokht-school-prototype-v2'
let cachedSnapshot: SchoolMockData | null = null
const listeners = new Set<() => void>()

function parseStoredState(storage: Storage): Partial<SchoolMockData> | null {
  try {
    const stored = storage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) as Partial<SchoolMockData> : null
  } catch {
    return null
  }
}

function mergeById<T extends { id: string }>(canonical: T[] | undefined, legacy: T[] | undefined): T[] | undefined {
  if (!canonical && !legacy) return undefined
  const merged = new Map<string, T>()
  legacy?.forEach((item) => merged.set(item.id, item))
  canonical?.forEach((item) => merged.set(item.id, item))
  return [...merged.values()]
}

// Merge unique legacy records into the shared snapshot while keeping the localStorage
// version authoritative for records with the same ID. Replies are append-only records.
function mergeSnapshots(canonical: Partial<SchoolMockData>, legacy: Partial<SchoolMockData>): Partial<SchoolMockData> {
  const merged: Partial<SchoolMockData> = { ...legacy, ...canonical }
  const collections = ['students', 'teachers', 'classes', 'subjects', 'periods', 'timetable', 'attendance', 'assignments', 'evaluations', 'feedbackMessages', 'news', 'achievements', 'badges'] as const
  for (const key of collections) {
    const value = mergeById(canonical[key] as { id: string }[] | undefined, legacy[key] as { id: string }[] | undefined)
    if (value) (merged as Record<string, unknown>)[key] = value
  }

  if (canonical.feedbackMessages || legacy.feedbackMessages) {
    const legacyMessages = new Map((legacy.feedbackMessages ?? []).map((message) => [message.id, message]))
    merged.feedbackMessages = (canonical.feedbackMessages ?? legacy.feedbackMessages ?? []).map((message) => {
      const old = legacyMessages.get(message.id)
      if (!old) return message
      const replies = mergeById(message.replies, old.replies) ?? []
      return { ...old, ...message, replies }
    })
    const deletedIds = new Set([...(canonical.deletedFeedbackMessageIds ?? []), ...(legacy.deletedFeedbackMessageIds ?? [])])
    merged.deletedFeedbackMessageIds = [...deletedIds]
    merged.feedbackMessages = merged.feedbackMessages.filter((message) => !deletedIds.has(message.id))
  }

  if (canonical.assignments || legacy.assignments) {
    const legacyAssignments = new Map((legacy.assignments ?? []).map((assignment) => [assignment.id, assignment]))
    merged.assignments = (canonical.assignments ?? legacy.assignments ?? []).map((assignment) => {
      const old = legacyAssignments.get(assignment.id)
      if (!old) return assignment
      const oldSubmissions = new Map(old.submissions.map((submission) => [submission.studentId, submission]))
      const submissions = assignment.submissions.map((submission) => {
        const oldSubmission = oldSubmissions.get(submission.studentId)
        if (!oldSubmission) return submission
        const currentIsEmpty = submission.status === 'انجام‌نشده' && !submission.answer.trim() && !submission.attachment
        return currentIsEmpty && (oldSubmission.answer.trim() || oldSubmission.attachment || oldSubmission.status !== 'انجام‌نشده') ? oldSubmission : submission
      })
      old.submissions.forEach((submission) => { if (!submissions.some((item) => item.studentId === submission.studentId)) submissions.push(submission) })
      return { ...old, ...assignment, submissions }
    })
  }

  return merged
}

function hydrateState(saved: Partial<SchoolMockData>): SchoolMockData {
  // Migrate old attendance records without deleting their dates or student entries.
  const attendance = saved.attendance?.map((record) => ({
    ...record,
    entries: record.entries.map((entry) => ({ ...entry, status: (entry.status as string) === 'late' ? 'present' as const : entry.status })),
  }))
  // Keep older feedback threads visible and move the retired reply state into active review.
  const feedbackMessages = saved.feedbackMessages?.map((message) => ({ ...message, status: (message.status as string) === 'پاسخ‌داده‌شده' ? 'در حال بررسی' as const : message.status }))
  const achievements = saved.achievements?.map((achievement) => ({ ...achievement, points: achievement.points ?? BADGES.find((badge) => badge.icon === achievement.badge && badge.name === achievement.title)?.points ?? 0 }))
  const badges = saved.badges?.map((badge) => ({ ...badge, active: badge.active ?? true }))
  return { ...initialData, ...saved, ...(badges ? { badges } : {}), ...(attendance ? { attendance } : {}), ...(feedbackMessages ? { feedbackMessages } : {}), ...(achievements ? { achievements } : {}) }
}

function persistState(data: SchoolMockData): void {
  if (typeof window === 'undefined') return
  const serialized = JSON.stringify(data)
  try { window.localStorage.setItem(STORAGE_KEY, serialized) } catch { /* Continue with the tab-local fallback. */ }
  try { window.sessionStorage.setItem(STORAGE_KEY, serialized) } catch { /* State remains available in memory. */ }
}

export function createMockRecordId(prefix: string): string {
  const token = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`
  return `${prefix}-${token}`
}

function readState(): SchoolMockData {
  if (typeof window === 'undefined') return initialData
  const shared = parseStoredState(window.localStorage)
  const tabSnapshot = parseStoredState(window.sessionStorage)
  const saved = shared ? mergeSnapshots(shared, tabSnapshot ?? {}) : tabSnapshot
  const data = hydrateState(saved ?? initialData)
  // One-time migration and a per-tab mirror preserve existing session data while
  // making the shared localStorage snapshot canonical across same-origin tabs.
  persistState(data)
  return data
}

export function getSchoolMockData(): SchoolMockData {
  if (!cachedSnapshot) cachedSnapshot = readState()
  return cachedSnapshot
}

export function updateSchoolMockData(updater: (current: SchoolMockData) => SchoolMockData): void {
  const shared = typeof window === 'undefined' ? null : parseStoredState(window.localStorage)
  const current = shared ? hydrateState(shared) : getSchoolMockData()
  cachedSnapshot = updater(current)
  persistState(cachedSnapshot)
  listeners.forEach((listener) => listener())
}

let storageSyncInitialized = false
function initializeStorageSync(): void {
  if (storageSyncInitialized || typeof window === 'undefined') return
  storageSyncInitialized = true
  window.addEventListener('storage', (event) => {
    if (event.storageArea !== window.localStorage || event.key !== STORAGE_KEY || !event.newValue) return
    try {
      cachedSnapshot = hydrateState(JSON.parse(event.newValue) as Partial<SchoolMockData>)
      try { window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(cachedSnapshot)) } catch { /* Keep the shared snapshot in memory. */ }
      listeners.forEach((listener) => listener())
    } catch {
      // Ignore malformed writes from outside this application.
    }
  })
}

export function useSchoolMockData(): [SchoolMockData, typeof updateSchoolMockData] {
  const [data, setData] = useState(getSchoolMockData)
  useEffect(() => {
    initializeStorageSync()
    const listener = () => setData(getSchoolMockData())
    listeners.add(listener)
    return () => { listeners.delete(listener) }
  }, [])
  return [data, updateSchoolMockData]
}


