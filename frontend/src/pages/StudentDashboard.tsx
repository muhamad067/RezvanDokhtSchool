import { useDashboardDrawer } from '../hooks/useDashboardDrawer'
import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { BADGES, createMockRecordId, FEEDBACK_STATUS_DESCRIPTIONS, STUDENTS, useSchoolMockData, type Assignment, type FileAttachment, type SchoolNews, type SubmissionStatus } from '../data/schoolMockData'
import { StudentAvatar } from '../components/StudentProfileManager'
import AssignmentAttachments from '../components/AssignmentAttachments'
import AnnouncementDetailDialog from '../components/AnnouncementDetailDialog'
import FileUploadControl from '../components/FileUploadControl'
import { formatPersianDate, formatPersianDateTime } from '../utils/persianDate'

type IconName = 'home' | 'book' | 'star' | 'calendar' | 'news' | 'award' | 'heart' | 'menu' | 'close' | 'bell' | 'search' | 'arrow' | 'sparkle' | 'logout'
const links: { label: string; icon: IconName; href: string }[] = [
  { label: 'خانه', icon: 'home', href: '#student-home' }, { label: 'تکالیف من', icon: 'book', href: '#student-assignments' },
  { label: 'نمرات من', icon: 'star', href: '#student-evaluations' }, { label: 'برنامه هفتگی', icon: 'calendar', href: '#student-timetable' },
  { label: 'اخبار و فعالیت‌ها', icon: 'news', href: '#student-news' }, { label: 'افتخارات من', icon: 'award', href: '#student-achievements' }, { label: 'صدای من', icon: 'heart', href: '#student-voice' },
]
const levelStyle = { 'نیاز به تلاش بیشتر': 'bg-[#F5EAF0] text-[#8D7180]', 'قابل قبول': 'bg-[#F7F1E5] text-[#8D7449]', 'خوب': 'bg-[#EAF1EC] text-[#52786B]', 'خیلی خوب': 'bg-[#E7F0EB] text-[#315C52]' }
const statusStyle: Record<SubmissionStatus | 'بسته‌شده', string> = { 'انجام‌نشده': 'bg-[#F3EFED] text-[#7B706F]', 'ارسال‌شده': 'bg-[#F7F1E5] text-[#8D7449]', 'بررسی‌شده': 'bg-[#EAF1EC] text-[#52786B]', 'نیازمند اصلاح': 'bg-[#F5EAF0] text-[#8D7180]', 'بسته‌شده': 'bg-[#F5EAF0] text-[#8D7180]' }

function Icon({ name, className = 'h-5 w-5' }: { name: IconName; className?: string }) {
  const paths: Record<IconName, ReactNode> = {
    home: <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1V10Z"/>,
    book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></>,
    star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z"/>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
    news: <><path d="M4 4h16v16H4z"/><path d="M8 8h8M8 12h8M8 16h5"/></>,
    award: <><circle cx="12" cy="8" r="6"/><path d="m8.2 13-1.2 8 5-3 5 3-1.2-8"/></>,
    heart: <path d="M20.8 8.8c0 5.1-8.8 11-8.8 11s-8.8-5.9-8.8-11A4.8 4.8 0 0 1 12 6.1a4.8 4.8 0 0 1 8.8 2.7Z"/>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16"/></>, close: <><path d="m18 6-12 12M6 6l12 12"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>, arrow: <path d="M7 17 17 7M7 7h10v10"/>,
    sparkle: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z"/><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"/></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></>,
  }
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">{paths[name]}</svg>
}

function StudentSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const [activeHash, setActiveHash] = useState(() => window.location.hash || '#student-home')
  useEffect(() => {
    const updateHash = () => setActiveHash(window.location.hash || '#student-home')
    window.addEventListener('hashchange', updateHash)
    return () => window.removeEventListener('hashchange', updateHash)
  }, [])
  return <aside className="flex w-full flex-col bg-white px-4 py-5"><div className="mb-7 flex items-center gap-3 px-2"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#315C52] text-[#E7D7B8]"><Icon name="sparkle"/></span><div><p className="font-bold">رضوان دخت</p><p className="mt-1 text-[10px] text-[#998A91]">دنیای قشنگ یادگیری</p></div></div><nav className="space-y-1" aria-label="ناوبری دانش‌آموز">{links.map((item) => <a key={item.href} onClick={onNavigate} href={item.href} aria-current={activeHash === item.href ? 'page' : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-[12px] transition ${activeHash === item.href ? 'bg-[#315C52] font-semibold text-white' : 'text-[#68756F] hover:bg-[#F8F0F2] hover:text-[#8D7180]'}`}><Icon name={item.icon} className="h-[18px] w-[18px]"/>{item.label}</a>)}</nav><div className="mt-auto pt-5"><div className="rounded-2xl bg-[#F8F4F1] p-3.5 text-[10px] leading-5 text-[#82767B]">هر روز چیز تازه‌ای یاد می‌گیری؛ به خودت افتخار کن.</div><a href="#student-logout" onClick={onNavigate} className="mt-2 flex items-center gap-3 rounded-xl px-3 py-3 text-xs text-[#8D7180] hover:bg-[#F8F0F2]"><Icon name="logout" className="h-4 w-4"/>خروج از حساب</a></div></aside>
}

function Panel({ id, title, caption, action, children }: { id?: string; title: string; caption?: string; action?: ReactNode; children: ReactNode }) {
  return <section id={id} className="scroll-mt-24 rounded-2xl border border-[#EEE6E5] bg-white p-5 shadow-[0_8px_24px_-20px_rgba(41,59,54,.24)] sm:p-6"><div className="mb-4 flex items-end justify-between gap-3"><div><h2 className="text-base font-bold text-[#293B36] sm:text-lg">{title}</h2>{caption && <p className="mt-1.5 text-[10px] leading-5 text-[#93878B]">{caption}</p>}</div>{action}</div>{children}</section>
}

function AssignmentSubmission({ assignment, onClose }: { assignment: Assignment; onClose: () => void }) {
  const [data, updateData] = useSchoolMockData()
  const initialSubmission = assignment.submissions.find((item) => item.studentId === 'sara')
  const [answer, setAnswer] = useState(initialSubmission?.answer ?? '')
  const [attachments, setAttachments] = useState<FileAttachment[]>(initialSubmission?.attachments ?? (initialSubmission?.attachment ? [initialSubmission.attachment] : []))
  const [fileError, setFileError] = useState('')
  const [confirmation, setConfirmation] = useState(false)
  const liveAssignment = data.assignments.find((item) => item.id === assignment.id) ?? assignment
  const submission = liveAssignment.submissions.find((item) => item.studentId === 'sara')
  const assignmentAttachments = liveAssignment.attachments ?? (liveAssignment.attachment ? [liveAssignment.attachment] : [])
  const submissionAttachments = submission?.attachments ?? (submission?.attachment ? [submission.attachment] : [])
  const canEdit = liveAssignment.active !== false && (!submission || submission.status === 'انجام‌نشده' || submission.status === 'نیازمند اصلاح')

  async function chooseSubmissionFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (!files.length) return
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
    const accepted: File[] = []
    const errors: string[] = []
    for (const file of files) {
      if (!allowedTypes.includes(file.type)) errors.push(`«${file.name}»: فقط PDF یا تصویر JPG، PNG و WebP پذیرفته می‌شود.`)
      else if (file.size > 2 * 1024 * 1024) errors.push(`«${file.name}»: حجم فایل باید حداکثر ۲ مگابایت باشد.`)
      else accepted.push(file)
    }
    setFileError(errors.join(' '))
    const readFile = (file: File) => new Promise<FileAttachment>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => typeof reader.result === 'string' ? resolve({ name: file.name, mimeType: file.type, dataUrl: reader.result }) : reject(new Error('read'))
      reader.onerror = () => reject(new Error('read'))
      reader.readAsDataURL(file)
    })
    try { const newAttachments = await Promise.all(accepted.map(readFile)); setAttachments((current) => [...current, ...newAttachments]) }
    catch { setFileError((current) => `${current} خواندن یکی از فایل‌ها انجام نشد؛ دوباره تلاش کنید.`.trim()) }
  }

  function submitAnswer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const current = data.assignments.find((item) => item.id === assignment.id)
    if (!current || current.active === false || !data.students.some((student) => student.id === 'sara' && student.classId === current.classId)) return
    const submittedAt = new Date().toISOString()
    updateData((currentData) => ({ ...currentData, assignments: currentData.assignments.map((item) => item.id !== assignment.id ? item : { ...item, submissions: item.submissions.some((entry) => entry.studentId === 'sara') ? item.submissions.map((entry) => entry.studentId === 'sara' ? { ...entry, answer, attachments, attachment: undefined, fileName: attachments[0]?.name, status: 'ارسال‌شده', submittedAt, evaluation: undefined } : entry) : [...item.submissions, { studentId: 'sara', answer, attachments, fileName: attachments[0]?.name, status: 'ارسال‌شده', submittedAt }] }) }))
    setConfirmation(true)
  }

  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#293B36]/45 p-3 sm:p-6" onClick={onClose}><section role="dialog" aria-modal="true" aria-labelledby="assignment-dialog-title" onClick={(event) => event.stopPropagation()} className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7">
    <div className="flex items-start justify-between gap-4"><div><span className="rounded-full bg-[#F5EAF0] px-2.5 py-1 text-[9px] text-[#8D7180]">{liveAssignment.subject}</span><h2 id="assignment-dialog-title" className="mt-3 text-lg font-bold">{liveAssignment.title}</h2></div><button type="button" aria-label="بستن" onClick={onClose} className="rounded-lg px-2 py-1 text-[#8D7180]">✕</button></div>
    <div className="mt-4 flex flex-wrap gap-3 text-[10px] text-[#93878B]"><span>دبیر: {liveAssignment.teacher}</span><span>تاریخ انتشار: {formatPersianDate(liveAssignment.publishedAt)}</span><span>مهلت: {formatPersianDate(liveAssignment.deadline)}</span><span>{liveAssignment.active === false ? 'بسته‌شده' : 'فعال'}</span></div>
    <div className="mt-4 rounded-xl bg-[#F8F4F1] p-4"><p className="mb-2 text-[10px] font-bold text-[#52645D]">دستور کامل تکلیف</p><p className="whitespace-pre-wrap text-xs leading-7 text-[#68756F]">{liveAssignment.description}</p>{assignmentAttachments.length > 0 && <div className="mt-4"><p className="mb-2 text-[10px] font-semibold">پیوست‌های دبیر</p><AssignmentAttachments attachments={assignmentAttachments}/></div>}</div>
    {submission?.feedback && <div className="mt-4 rounded-xl border border-[#D9B9C5] bg-[#FBF6F8] p-4"><p className="text-[10px] font-bold text-[#8D7180]">بازخورد دبیر</p><p className="mt-2 whitespace-pre-wrap text-xs leading-6 text-[#68756F]">{submission.feedback}</p>{submission.feedbackUpdatedAt && <p className="mt-2 text-[9px] text-[#A09298]">زمان ثبت بازخورد: {formatPersianDateTime(submission.feedbackUpdatedAt)}</p>}</div>}
    {confirmation && <p role="status" className="mt-4 rounded-xl bg-[#EAF1EC] px-4 py-3 text-xs text-[#52786B]">پاسخت در داده‌های نمونه‌ی این مرورگر ثبت شد؛ به سرور ارسال نشده است.</p>}
    {canEdit ? <form onSubmit={submitAnswer} className="mt-5 space-y-3"><label className="block text-[11px] font-semibold text-[#52645D]">پاسخ من<Textarea value={answer} onChange={(event) => setAnswer(event.target.value)} required rows={5} placeholder="پاسخت را اینجا بنویس..." className="mt-2"/></label>
      <div><FileUploadControl label="افزودن فایل (اختیاری)" accept="application/pdf,image/jpeg,image/png,image/webp" multiple onChange={chooseSubmissionFiles}/><p className="mt-2 text-[9px] text-[#958B8E]">هر فایل حداکثر ۲ مگابایت</p>{fileError && <p role="alert" className="mt-2 text-[10px] text-[#A44F59]">{fileError}</p>}</div>
      {attachments.length > 0 && <div><p className="mb-2 text-[10px] font-semibold text-[#52645D]">پیوست‌های پاسخ · حذف فقط با انتخاب شما</p><AssignmentAttachments attachments={attachments} onRemove={(index) => setAttachments((current) => current.filter((_, itemIndex) => itemIndex !== index))}/></div>}
      <button className="rounded-xl bg-[#315C52] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#293B36]">ارسال تکلیف</button><p className="text-[9px] text-[#A09298]">این پیش‌نمایش پاسخ و فایل‌ها را به سرور ارسال نمی‌کند.</p></form>
      : (!submission || (liveAssignment.active === false && submission.status === 'انجام‌نشده' && !submission.answer.trim() && !submissionAttachments.length)) ? <div className="mt-5 rounded-xl bg-[#F8F4F1] p-4 text-xs leading-6 text-[#8D7180]">این تکلیف بسته است و دیگر نمی‌توانی پاسخ تازه‌ای بفرستی.</div>
        : <div className="mt-5 space-y-3 rounded-xl bg-[#F8F4F1] p-4"><div className="flex items-center justify-between gap-3"><p className="text-[10px] font-bold">پاسخی که فرستادی</p><span className={`rounded-full px-2.5 py-1 text-[9px] ${statusStyle[submission?.status ?? 'ارسال‌شده']}`}>{submission?.status}</span></div><p className="whitespace-pre-wrap text-xs leading-6 text-[#68756F]">{submission?.answer || 'پاسخ متنی ثبت نشده است.'}</p><p className="text-[9px] text-[#A09298]">تاریخ ارسال: {formatPersianDateTime(submission?.submittedAt)}</p><AssignmentAttachments attachments={submissionAttachments} emptyText="فایلی همراه پاسخ ارسال نشده است."/>{submission?.status === 'نیازمند اصلاح' && <p className="text-[10px] text-[#8D7180]">می‌توانی پاسخ را اصلاح کنی و دوباره بفرستی.</p>}</div>}
  </section></div>
}

function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`w-full rounded-xl border border-[#EAE3E0] bg-[#FCFAF8] px-3 py-2.5 text-xs leading-6 text-[#293B36] outline-none focus:border-[#8D7180] ${props.className ?? ''}`}/>
}

export default function StudentDashboard() {
  const [data, updateData] = useSchoolMockData()
  const [menuOpen, setMenuOpen] = useState(false)
  useDashboardDrawer(menuOpen, setMenuOpen)
  const [searchOpen, setSearchOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [activeAssignment, setActiveAssignment] = useState<Assignment | null>(null)
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<SchoolNews | null>(null)
  const [category, setCategory] = useState('پیشنهاد')
  const [message, setMessage] = useState('')
  const [suggestionNotice, setSuggestionNotice] = useState(false)
  const [messageError, setMessageError] = useState('')
  const student = data.students.find((item) => item.id === STUDENTS[0].id) ?? STUDENTS[0]
  const assignments = useMemo(() => data.assignments.filter((item) => item.classId === student.classId && item.title.toLocaleLowerCase().includes(search.toLocaleLowerCase())), [data.assignments, search, student.classId])
  const news = data.news.filter((item) => item.type === 'مدرسه‌ای' || (item.type === 'ویژه کلاس' && item.classId === student.classId)).filter((item) => `${item.title} ${item.description}`.includes(search))
  const unfinished = data.assignments.filter((item) => item.classId === student.classId && item.active !== false).filter((item) => { const submission = item.submissions.find((entry) => entry.studentId === student.id); return !submission || submission.status === 'انجام‌نشده' || submission.status === 'نیازمند اصلاح' }).length
  const evaluationList = data.evaluations.filter((item) => item.studentId === student.id)
  const studentAchievements = data.achievements.filter((item) => item.studentId === student.id)
  const achievementPoints = studentAchievements.reduce((total, item) => total + (item.points ?? BADGES.find((badge) => badge.icon === item.badge && badge.name === item.title)?.points ?? 0), 0)
  const rewardThreshold = data.rewardThreshold
  const rewardQualified = achievementPoints >= rewardThreshold
  const remainingRewardPoints = Math.max(0, rewardThreshold - achievementPoints)
  const myFeedback = data.feedbackMessages.filter((item) => item.studentId === student.id)
  const days = [...new Set(data.periods.map((period) => period.day))]
  const [selectedTimetableDay, setSelectedTimetableDay] = useState(() => {
    const currentWeekday = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { weekday: 'long' }).format(new Date())
    return days.includes(currentWeekday) ? currentWeekday : days[0] ?? ''
  })
  const visibleTimetableDay = days.includes(selectedTimetableDay) ? selectedTimetableDay : days[0] ?? ''
  const timetableLessons = data.timetable
    .filter((lesson) => lesson.classId === student.classId && lesson.day === visibleTimetableDay)
    .sort((a, b) => (data.periods.find((period) => period.id === a.periodId)?.number ?? 0) - (data.periods.find((period) => period.id === b.periodId)?.number ?? 0))

  function moveTimetableDay(direction: -1 | 1) {
    if (!days.length) return
    const currentIndex = days.indexOf(visibleTimetableDay)
    setSelectedTimetableDay(days[(currentIndex + direction + days.length) % days.length])
  }

  function sendSuggestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const content = message.trim()
    if (!content) { setMessageError('متن پیام را وارد کنید.'); return }
    setMessageError('')
    updateData((current) => ({ ...current, feedbackMessages: [{ id: createMockRecordId('message'), sender: student.name, senderRole: 'student', studentId: student.id, classId: student.classId, category, message: content, date: new Date().toISOString(), status: 'جدید', replies: [] }, ...current.feedbackMessages] }))
    setMessage(''); setSuggestionNotice(true)
  }

  return <main dir="rtl" className="dashboard-shell min-h-screen bg-[#F8F4F1] text-[#293B36]">
    <aside className="dashboard-sidebar fixed inset-y-0 right-0 z-30 hidden w-[248px] flex-col border-l border-[#EEE6E5] bg-white lg:flex"><StudentSidebar/></aside>
    {menuOpen && <div className="dashboard-drawer fixed inset-0 z-40 bg-[#293B36]/35 lg:hidden" onClick={() => setMenuOpen(false)}><div id="dashboard-navigation" data-dashboard-drawer role="dialog" aria-modal="true" aria-label="ناوبری داشبورد" className="dashboard-drawer-panel h-full w-[min(84vw,310px)] overflow-y-auto shadow-2xl" onClick={(event) => event.stopPropagation()}><div className="flex justify-end bg-white p-2"><button type="button" onClick={() => setMenuOpen(false)} aria-label="بستن منو" className="p-2 text-[#8D7180]">✕</button></div><StudentSidebar onNavigate={() => setMenuOpen(false)}/></div></div>}
    <div className="dashboard-content min-h-screen lg:pr-[248px]">
      <header className="dashboard-header sticky top-0 z-20 border-b border-[#EEE6E5] bg-[#F8F4F1]/95 backdrop-blur-md"><div className="dashboard-header-row mx-auto flex max-w-[1500px] items-center gap-3 px-4 py-3 sm:px-7 lg:px-9"><button type="button" aria-label="باز کردن منو" aria-expanded={menuOpen} aria-controls="dashboard-navigation" onClick={() => setMenuOpen(true)} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#E9DFDF] bg-white text-[#315C52] lg:hidden"><Icon name="menu"/></button><div className="hidden h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#315C52] text-[#E7D7B8] lg:grid"><Icon name="sparkle"/></div>{searchOpen && <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-xl border border-[#E9DFDF] bg-white px-3 md:hidden"><Icon name="search" className="h-4 w-4 shrink-0 text-[#8D7180]"/><input autoFocus aria-label="جستجو در تکالیف و اخبار" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="جستجو..." className="w-full bg-transparent text-xs outline-none"/></label>}<label className="hidden h-10 w-56 items-center gap-2 rounded-xl border border-[#E9DFDF] bg-white px-3 md:flex"><Icon name="search" className="h-4 w-4 text-[#8D7180]"/><input aria-label="جستجو در تکالیف و اخبار" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="جستجو..." className="w-full bg-transparent text-xs outline-none"/></label><button type="button" aria-label="باز کردن جستجو" aria-expanded={searchOpen} onClick={() => setSearchOpen((open) => !open)} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#E9DFDF] bg-white text-[#315C52] md:hidden"><Icon name="search" className="h-[18px] w-[18px]"/></button><div className="flex items-center gap-2 border-r border-[#E7DADA] pr-3 sm:gap-3 sm:pr-4"><StudentAvatar studentId={student.id} className="h-9 w-9"/><div className="hidden sm:block"><p className="text-xs font-semibold">{student.name}</p><p className="mt-1 text-[10px] text-[#998A91]">پایه چهارم · کلاس الف</p></div></div></div></header>
      <div className="dashboard-page mx-auto max-w-[1500px] space-y-6 px-4 py-5 sm:px-7 sm:py-7 lg:px-9">
        <section id="student-home" className="relative scroll-mt-24 overflow-hidden rounded-[1.75rem] bg-[#315C52] px-5 py-6 text-white shadow-[0_18px_40px_-26px_rgba(49,92,82,.5)] sm:px-8 sm:py-8"><div className="pointer-events-none absolute -left-12 -top-20 h-56 w-56 rounded-full border border-[#E7D7B8]/20"/><div className="relative flex items-center justify-between gap-4"><div className="max-w-xl"><p className="text-sm font-medium text-[#F3E8D4]">یک روز تازه برای یادگیری</p><h1 className="mt-3 text-2xl font-bold leading-relaxed sm:text-3xl">سلام، سارا جان! <span aria-hidden="true">🌸</span></h1><p className="mt-2 max-w-lg text-xs leading-6 text-white/80 sm:text-sm">امروز هم فرصت تازه‌ای داری تا چیزهای قشنگ یاد بگیری. آماده‌ای؟</p><div className="mt-5 flex flex-wrap gap-2"><span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px]">پایه چهارم</span><span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px]">کلاس الف</span></div></div><StudentAvatar studentId={student.id} className="h-20 w-20 shrink-0 border-2 border-[#E7D7B8]/70 shadow-inner sm:h-28 sm:w-28"/></div></section>
        <section aria-label="خلاصه وضعیت من" className="dashboard-stats grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4"><Summary icon="✨" label="پیشرفت توصیفی" value={evaluationList[0]?.level ?? 'قابل قبول'} detail="هر روز یک قدم رو به جلو" tone="bg-[#F7F1E5]"/><Summary icon="📘" label="تکالیف باقی‌مانده" value={`${unfinished} تکلیف`} detail="یکی را امروز شروع کن" tone="bg-[#F5EAF0]"/><Summary icon="🌷" label="افتخارهای من" value={`${studentAchievements.length} نشان · ${achievementPoints} امتیاز`} detail="تلاش‌هایت دیده می‌شوند" tone="bg-[#EAF1EC]"/><Summary icon="🔔" label="خبرهای تازه" value={`${news.length} خبر`} detail="اخبار کلاس و مدرسه" tone="bg-[#F1ECF4]"/></section>
        <section id="student-assignments" className="scroll-mt-24"><Panel id="student-assignment-list" title="تکالیف من" caption="دستورها را بخوان، پاسخت را آماده کن و برای دبیر بفرست." action={<span className="text-[10px] text-[#8D7180]">{assignments.length} تکلیف</span>}><div className="grid grid-cols-1 gap-3 lg:grid-cols-2">{assignments.map((assignment) => { const submission = assignment.submissions.find((item) => item.studentId === student.id); const isClosedUnsubmitted = assignment.active === false && (!submission || (submission.status === 'انجام‌نشده' && !submission.answer.trim() && !submission.attachment)); const status = isClosedUnsubmitted ? 'بسته‌شده' : submission?.status ?? 'انجام‌نشده'; return <article key={assignment.id} className="rounded-xl border border-[#EEE6E5] bg-[#FCFAF8] p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2"><span className="rounded-lg bg-[#F5EAF0] px-2.5 py-1.5 text-[9px] font-bold text-[#8D7180]">{assignment.subject}</span><h3 className="text-xs font-bold">{assignment.title}</h3></div><span className={`rounded-full px-2.5 py-1 text-[9px] ${statusStyle[status]}`}>{status}</span></div><p className="mt-2 line-clamp-2 text-[10px] leading-5 text-[#82767B]">{assignment.description}</p><div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[9px] text-[#998D91]"><span>دبیر: {assignment.teacher}</span><span>انتشار: {formatPersianDate(assignment.publishedAt)}</span><span>مهلت: {formatPersianDate(assignment.deadline)}</span></div>{submission?.feedback && <p className="mt-3 rounded-lg bg-[#F5EAF0] p-2.5 text-[10px] leading-5 text-[#765D6A]">بازخورد دبیر: {submission.feedback}</p>}<button type="button" onClick={() => setActiveAssignment(assignment)} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#315C52] px-3 py-2 text-[10px] font-semibold text-white hover:bg-[#293B36]">{status === 'بسته‌شده' ? 'مشاهده تکلیف بسته‌شده' : status === 'انجام‌نشده' ? 'خواندن و پاسخ دادن' : status === 'نیازمند اصلاح' ? 'اصلاح و ارسال دوباره' : 'مشاهده تکلیف و پاسخ'}<Icon name="arrow" className="h-3.5 w-3.5"/></button></article>})}{assignments.length === 0 && <p className="text-xs text-[#958B8E]">تکلیفی پیدا نشد.</p>}</div></Panel></section>
        <section id="student-evaluations" className="scroll-mt-24"><Panel title="ارزشیابی توصیفی من" caption="پیشرفت تو با توصیف‌های آموزنده دیده می‌شود؛ این بخش رتبه‌بندی یا نمره‌ی عددی ندارد."><div className="grid grid-cols-1 gap-3 md:grid-cols-2">{evaluationList.map((item) => <article key={item.id} className="rounded-xl border border-[#EEE6E5] p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-xs font-bold">{item.subject}</h3><span className={`rounded-full px-3 py-1 text-[9px] font-semibold ${levelStyle[item.level]}`}>{item.level}</span></div><p className="mt-2 text-[10px] leading-5 text-[#82767B]">{item.comment}</p><p className="mt-2 text-[9px] text-[#A09298]">از {item.teacher} · {formatPersianDate(item.updatedAt)}</p></article>)}</div></Panel></section>
        <section id="student-timetable" className="scroll-mt-24"><Panel title="برنامه هفتگی من" caption={`برنامه‌ی ${data.classes.find((item) => item.id === student.classId)?.name ?? 'کلاس شما'} · فقط برای مشاهده`}>
          {days.length ? <div dir="rtl" className="overflow-hidden rounded-2xl border border-[#EAE3E0] bg-[#FCFAF8] p-3 sm:p-4">
            <div dir="ltr" className="grid grid-cols-[auto_1fr_auto] items-center gap-2 border-b border-[#EEE6E5] pb-3">
              <button type="button" onClick={() => moveTimetableDay(-1)} aria-label="روز قبل" title="روز قبل" className="grid h-10 w-10 place-items-center rounded-xl border border-[#E7D7B8] bg-[#F7F1E5] text-[#8D7449] transition hover:bg-[#EFE4CC] focus:outline-none focus:ring-2 focus:ring-[#E7D7B8]">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
              </button>
              <h3 dir="rtl" className="text-center text-sm font-bold text-[#315C52] sm:text-base">{visibleTimetableDay}</h3>
              <button type="button" onClick={() => moveTimetableDay(1)} aria-label="روز بعد" title="روز بعد" className="grid h-10 w-10 place-items-center rounded-xl border border-[#D9B9C5] bg-[#F5EAF0] text-[#8D7180] transition hover:bg-[#EEDDE5] focus:outline-none focus:ring-2 focus:ring-[#D9B9C5]">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 rotate-180" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
              </button>
            </div>
            <div className="space-y-2 pt-3">
              {timetableLessons.length ? timetableLessons.map((lesson, index) => {
                const period = data.periods.find((item) => item.id === lesson.periodId)
                const tones = [
                  'border-[#D9B9C5]/70 bg-[#F8F0F3]',
                  'border-[#D9D0E0] bg-[#F3EFF6]',
                  'border-[#E7D7B8] bg-[#F8F4EA]',
                  'border-[#C9DBD4] bg-[#EEF4F0]',
                ]
                return <article key={lesson.id} className={`flex items-center gap-3 rounded-xl border p-3 ${tones[index % tones.length]}`}>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/80 text-[10px] font-bold text-[#52645D]">{period?.number ?? '—'}</span>
                  <div className="min-w-0 flex-1"><p className="text-[9px] text-[#8D7180]">زنگ {period?.number ?? '—'}</p><p className="mt-1 truncate text-xs font-semibold text-[#293B36]">{lesson.subject}</p></div>
                  {(period?.startTime || period?.endTime) && <span dir="ltr" className="shrink-0 rounded-lg bg-white/75 px-2 py-1 text-[9px] text-[#68756F]">{period.startTime ?? '—'}{period.endTime ? ` تا ${period.endTime}` : ''}</span>}
                </article>
              }) : <div className="rounded-xl border border-dashed border-[#D9D0E0] bg-[#F7F4F8] px-4 py-6 text-center"><span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-white text-[#8D7180]" aria-hidden="true">✦</span><p className="mt-2 text-xs font-semibold text-[#52645D]">برای این روز درسی ثبت نشده است</p><p className="mt-1 text-[10px] text-[#958B8E]">برنامه‌ی روزهای دیگر را با دکمه‌های کناری ببین.</p></div>}
            </div>
          </div> : <div className="rounded-xl border border-dashed border-[#D9D0E0] bg-[#F7F4F8] px-4 py-6 text-center text-xs text-[#68756F]">روزهای برنامه‌ی هفتگی هنوز تنظیم نشده‌اند.</div>}
        </Panel></section>
        <section id="student-news" className="scroll-mt-24"><Panel title="اخبار و فعالیت‌ها" caption="خبرهای مدرسه برای همه، و فعالیت‌های کلاس چهارم الف برای کلاس شما."><div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">{news.map((item) => <button type="button" key={item.id} onClick={() => setSelectedAnnouncement(item)} className="w-full cursor-pointer rounded-xl border border-[#EEE6E5] p-4 text-right transition hover:border-[#D9B9C5] hover:bg-[#FCFAF8]"><div className="flex items-center justify-between gap-2"><span className={`rounded-full px-2.5 py-1 text-[9px] ${item.type === 'مدرسه‌ای' ? 'bg-[#F7F1E5] text-[#8D7449]' : 'bg-[#F5EAF0] text-[#8D7180]'}`}>{item.type === 'مدرسه‌ای' ? 'خبر مدرسه' : 'ویژه کلاس چهارم الف'}</span><span className="text-[9px] text-[#A09298]">{formatPersianDate(item.date)}</span></div><h3 className="mt-3 text-xs font-bold">{item.title}</h3><p className="mt-2 line-clamp-2 text-[10px] leading-5 text-[#82767B]">{item.description}</p><p className="mt-2 text-[9px] text-[#A09298]">{item.author}</p><span className="mt-2 inline-block text-[9px] font-semibold text-[#315C52]">مشاهده جزئیات</span></button>)}</div></Panel></section>
        <section id="student-achievements" className="scroll-mt-24"><Panel title="افتخارات من" caption="نشان‌هایی که دبیران برای تلاش‌ها و مهربانی‌هایت ثبت کرده‌اند."><div className="mb-4 rounded-xl border border-[#EAE3E0] bg-[#F8F4F1] p-4"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-[10px] text-[#82767B]">مجموع امتیازهای من</p><p className="mt-1 text-lg font-bold text-[#315C52]">{new Intl.NumberFormat('fa-IR').format(achievementPoints)} <span className="text-[10px] font-medium">امتیاز</span></p></div><span className={`rounded-full px-3 py-1.5 text-[10px] font-semibold ${rewardQualified ? 'bg-[#EAF1EC] text-[#315C52]' : 'bg-[#F5EAF0] text-[#8D7180]'}`}>{rewardQualified ? 'به حد نصاب جایزه رسیدی' : `${new Intl.NumberFormat('fa-IR').format(remainingRewardPoints)} امتیاز تا جایزه`}</span></div><p className="mt-2 text-[9px] text-[#958B8E]">حد نصاب فعلی جایزه: {new Intl.NumberFormat('fa-IR').format(rewardThreshold)} امتیاز</p></div><div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">{studentAchievements.map((item) => <article key={item.id} className="flex items-center gap-3 rounded-xl bg-[#FAF6F4] p-4"><span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full bg-[#F7F1E5] text-xl">{item.badgeImage ? <img src={item.badgeImage} alt="" className="h-full w-full object-cover"/> : item.badge}</span><div><h3 className="text-xs font-bold">{item.title}</h3><p className="mt-1 text-[10px] leading-5 text-[#82767B]">{item.description}</p><p className="mt-1 text-[9px] text-[#A09298]">{formatPersianDate(item.date)}{item.points ? ` · ${item.points} امتیاز` : ''}</p></div></article>)}</div>{studentAchievements.length === 0 && <p className="text-[10px] text-[#958B8E]">هنوز نشانی ثبت نشده است؛ تلاش‌هایت به‌زودی دیده می‌شوند.</p>}<div className="mt-5 border-t border-[#EEE6E5] pt-4"><p className="mb-2 text-[10px] font-semibold">نشان‌های فعال برای دریافت</p><div className="flex flex-wrap gap-2">{data.badges.filter((badge) => badge.active !== false && !studentAchievements.some((achievement) => achievement.badgeId === badge.id || (!achievement.badgeId && achievement.title === badge.name && achievement.badge === badge.icon))).map((badge) => <span key={badge.id} className="inline-flex items-center gap-1.5 rounded-full border border-[#EEE6E5] bg-white px-3 py-1.5 text-[9px] text-[#82767B]">{badge.image ? <img src={badge.image} alt="" className="h-5 w-5 rounded-full object-cover"/> : badge.icon} {badge.name} · {new Intl.NumberFormat('fa-IR').format(badge.points)} امتیاز</span>)}</div></div></Panel></section>
        <section id="student-voice" className="scroll-mt-24"><Panel title="صدای من" caption="پیشنهاد یا پیامت را برای مدیر مدرسه بفرست. پیام‌ها خصوصی هستند و در پیش‌نمایش فقط برای نمایش باقی می‌مانند."><form onSubmit={sendSuggestion} className="max-w-3xl space-y-3"><label className="block text-[10px] font-semibold text-[#52645D]">موضوع پیام<select value={category} onChange={(event) => setCategory(event.target.value)} className="mt-1.5 block w-full rounded-xl border border-[#EAE3E0] bg-[#FCFAF8] px-3 py-2.5 text-xs"><option>پیشنهاد</option><option>بازخورد</option><option>درخواست کمک</option><option>موضوع دیگر</option></select></label><label className="block text-[10px] font-semibold text-[#52645D]">پیامت<Textarea rows={4} value={message} onChange={(event) => { setMessage(event.target.value); setMessageError('') }} placeholder="هرچه دوست داری با مدیر مدرسه در میان بگذاری..." className="mt-1.5"/></label>{messageError && <p role="alert" className="text-[10px] text-[#A44F59]">{messageError}</p>}<button className="rounded-xl bg-[#315C52] px-4 py-2.5 text-xs font-semibold text-white">ارسال پیام به مدیر</button></form>{suggestionNotice && <p role="status" className="mt-3 rounded-xl bg-[#EAF1EC] p-3 text-[10px] text-[#52786B]">پیامت در داده‌های نمونهٔ همین مرورگر نمایش داده می‌شود؛ به سرور ارسال نشده است.</p>}<div className="mt-5 space-y-3">{myFeedback.map((item) => <article key={item.id} className="rounded-xl border border-[#EEE6E5] bg-[#FCFAF8] p-3"><div className="flex justify-between gap-2 text-[10px]"><b>{item.category}</b><span>{item.status} · {formatPersianDateTime(item.date)}</span></div><p className="mt-1 text-[9px] text-[#8D7180]">{FEEDBACK_STATUS_DESCRIPTIONS[item.status]}</p><p className="mt-2 text-[10px] leading-5">{item.message}</p>{item.replies.map((reply) => <div key={reply.id} className="mt-2 rounded-lg bg-white p-3 text-[10px]"><b>{reply.sender} · {formatPersianDateTime(reply.date)}</b><p className="mt-1 leading-5">{reply.message}</p></div>)}</article>)}</div></Panel></section>
        <footer id="student-logout" className="pb-2 text-center text-[10px] text-[#A09298]">با مهر، مدرسه رضوان دخت · پیش‌نمایش دانش‌آموز 🌷</footer>
      </div>
    </div>
    {activeAssignment && <AssignmentSubmission key={activeAssignment.id} assignment={activeAssignment} onClose={() => setActiveAssignment(null)}/>}
    {selectedAnnouncement && <AnnouncementDetailDialog announcement={selectedAnnouncement} onClose={() => setSelectedAnnouncement(null)}/>}
  </main>
}

function Summary({ icon, label, value, detail, tone }: { icon: string; label: string; value: string; detail: string; tone: string }) {
  return <article className="rounded-2xl border border-[#EEE6E5] bg-white p-4 shadow-[0_8px_24px_-20px_rgba(41,59,54,.25)]"><div className="flex items-start justify-between gap-2"><div><p className="text-[10px] text-[#90858A]">{label}</p><p className="mt-2 text-base font-bold text-[#293B36] sm:text-lg">{value}</p></div><span className={`grid h-9 w-9 place-items-center rounded-xl text-lg ${tone}`}>{icon}</span></div><p className="mt-2 text-[9px] text-[#9E9297]">{detail}</p></article>
}












