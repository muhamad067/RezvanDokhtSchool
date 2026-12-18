import { useDashboardDrawer } from '../hooks/useDashboardDrawer'
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { BADGES, useSchoolMockData, updateSchoolMockData, type AchievementBadge, type FileAttachment } from '../data/schoolMockData'
import AdminAttendance from '../components/AdminAttendance'
import FeedbackInbox from '../components/FeedbackInbox'
import AdminTimetableManager from '../components/AdminTimetableManager'
import StudentProfileManager from '../components/StudentProfileManager'
import AnnouncementDetailDialog from '../components/AnnouncementDetailDialog'
import FileUploadControl from '../components/FileUploadControl'
import AnnouncementAttachments from '../components/AnnouncementAttachments'
import { readAnnouncementAttachment } from '../utils/announcementAttachment'
import StudentManagement from './StudentManagement'
import TeacherManagement from './TeacherManagement'
import ClassManagement from './ClassManagement'
import AdminGradesEvaluations from './AdminGradesEvaluations'
import { formatPersianDate, todayISO } from '../utils/persianDate'

type IconName = 'grid' | 'users' | 'teacher' | 'class' | 'check' | 'chart' | 'book' | 'bell' | 'settings' | 'search' | 'report' | 'menu' | 'close' | 'logout'
type View = 'dashboard' | 'students' | 'teachers' | 'classes' | 'grades'
const BADGE_EMOJIS = ['⭐', '🏆', '🥇', '🌟', '💎', '🌸', '🌷', '🦋', '🎨', '📚', '💖', '🚀'] as const
type BadgeEmoji = (typeof BADGE_EMOJIS)[number]
function safeBadgeEmoji(icon: string): BadgeEmoji { return BADGE_EMOJIS.includes(icon as BadgeEmoji) ? icon as BadgeEmoji : '⭐' }
const navigation: { label: string; icon: IconName }[] = [
  { label: 'داشبورد', icon: 'grid' }, { label: 'دانش‌آموزان', icon: 'users' }, { label: 'معلمان', icon: 'teacher' },
  { label: 'کلاس‌ها', icon: 'class' }, { label: 'نمرات و ارزشیابی', icon: 'chart' },
  { label: 'گزارش‌ها', icon: 'report' },
]

function Icon({ name, className = 'h-5 w-5' }: { name: IconName; className?: string }) {
  const paths: Record<IconName, React.ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
    teacher: <><path d="m3 9 9-5 9 5-9 5-9-5Z"/><path d="M7 11.2V16c3 2.5 7 2.5 10 0v-4.8M21 9v6"/></>,
    class: <><path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-5h6v5"/></>,
    check: <><path d="M8 6h13M8 12h13M8 18h13"/><path d="m3 6 1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2"/></>,
    chart: <><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-5 5"/></>, book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.6-1.4-2.4 1.4-1.1A7 7 0 0 1 7.5 13l-1.8-.3V9.9l1.8-.3a7 7 0 0 1 .8-1.5L6.9 6.7l1.4-2.4 1.7.6a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.6 1.4 2.4-1.4 1.4a7 7 0 0 1 .8 1.5l1.8.3v2.8l-1.8.3a7 7 0 0 1-.7 2Z"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>, report: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h8"/></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16"/></>, close: <><path d="m18 6-12 12M6 6l12 12"/></>,
    logout: <><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></>,
  }
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">{paths[name]}</svg>
}

function Sidebar({ mobile = false, onNavigate, onSelect, view }: { mobile?: boolean; onNavigate?: () => void; onSelect: (view: View) => void; view: View }) {
  const [activeHash, setActiveHash] = useState(() => window.location.hash.slice(1))
  useEffect(() => {
    const updateHash = () => setActiveHash(window.location.hash.slice(1))
    window.addEventListener('hashchange', updateHash)
    return () => window.removeEventListener('hashchange', updateHash)
  }, [])
  function choose(label: string) {
    if (label !== 'گزارش‌ها' && window.location.hash) { window.history.replaceState(null, '', window.location.pathname + window.location.search); window.dispatchEvent(new Event('hashchange')) }
    if (label === 'داشبورد') { onSelect('dashboard'); window.scrollTo({ top: 0, behavior: 'smooth' }) }
    else if (label === 'دانش‌آموزان') onSelect('students')
    else if (label === 'معلمان') onSelect('teachers')
    else if (label === 'کلاس‌ها') onSelect('classes')
    else if (label === 'نمرات و ارزشیابی') onSelect('grades')
    else if (label === 'گزارش‌ها') { onSelect('dashboard'); window.setTimeout(() => { window.location.hash = 'admin-attendance'; document.getElementById('admin-attendance')?.scrollIntoView({ behavior: 'smooth' }) }, 0) }
    else {
      const anchors: Record<string, string> = { 'حضور و غیاب': 'admin-attendance', 'برنامه هفتگی': 'admin-timetable', 'صندوق پیشنهادها و نظرات': 'admin-suggestions', 'اطلاعیه‌ها': 'admin-announcements' }
      if (anchors[label]) document.getElementById(anchors[label])?.scrollIntoView({ behavior: 'smooth' })
    }
    onNavigate?.()
  }
  return <aside className={`${mobile ? 'w-full' : 'hidden lg:fixed lg:inset-y-0 lg:right-0 lg:flex lg:w-[260px]'} dashboard-sidebar z-30 flex-col border-l border-[#EAE3E0] bg-white px-4 py-5`}><div className="mb-7 flex items-center gap-3 px-2"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#315C52] text-[#E7D7B8]"><Icon name="teacher"/></span><div><p className="font-bold">رضوان دخت</p><p className="mt-1 text-[10px] text-[#958B8E]">مدرسه ابتدایی</p></div></div><p className="mb-2 px-3 text-[9px] font-bold text-[#958B8E]">مدیریت مدرسه</p><nav className="space-y-0.5" aria-label="ناوبری مدیریت">{navigation.map((item) => { const active = (item.label === 'داشبورد' && view === 'dashboard' && activeHash !== 'admin-attendance') || (item.label === 'گزارش‌ها' && view === 'dashboard' && activeHash === 'admin-attendance') || (item.label === 'دانش‌آموزان' && view === 'students') || (item.label === 'معلمان' && view === 'teachers') || (item.label === 'کلاس‌ها' && view === 'classes') || (item.label === 'نمرات و ارزشیابی' && view === 'grades'); return <button key={item.label} type="button" onClick={() => choose(item.label)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-right text-[11px] transition ${active ? 'bg-[#315C52] font-semibold text-white' : 'text-[#68756F] hover:bg-[#F5EFED] hover:text-[#315C52]'}`}><Icon name={item.icon} className="h-4 w-4"/><span>{item.label}</span></button>})}</nav><button type="button" className="mt-3 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-right text-[11px] text-[#8D7180] hover:bg-[#F5EAF0]" onClick={onNavigate}><Icon name="logout" className="h-4 w-4"/>خروج از حساب</button><div className="mt-auto rounded-2xl bg-[#F8F4F1] p-3"><p className="text-[10px] font-semibold text-[#8D7180]">سال تحصیلی ۱۴۰۵–۱۴۰۶</p><p className="mt-1 text-[9px] leading-5 text-[#7C8982]">با آرزوی روزهایی روشن و پربار برای دانش‌آموزان</p></div></aside>
}

function StatCard({ title, value, caption, icon, tone }: { title: string; value: string | number; caption: string; icon: IconName; tone: string }) {
  return <article className="rounded-2xl border border-[#EAE3E0] bg-white p-4 shadow-[0_6px_24px_-18px_rgba(24,61,51,.2)] sm:p-5"><div className="flex items-start justify-between"><div><p className="text-[10px] text-[#7C8982]">{title}</p><p className="mt-2 text-2xl font-bold text-[#293B36]">{value}</p></div><span className={`grid h-10 w-10 place-items-center rounded-xl ${tone}`}><Icon name={icon}/></span></div><p className="mt-3 text-[9px] text-[#958B8E]">{caption}</p></article>
}

function AchievementSettings() {
  const [data] = useSchoolMockData()
  const [editingId, setEditingId] = useState('')
  const [title, setTitle] = useState('')
  const [points, setPoints] = useState('')
  const [icon, setIcon] = useState<BadgeEmoji>('⭐')
  const [threshold, setThreshold] = useState(String(data.rewardThreshold))
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const activeBadges = data.badges ?? BADGES.map((badge) => ({ ...badge, active: true }))

  function resetForm() { setEditingId(''); setTitle(''); setPoints(''); setIcon('⭐'); setError('') }
  function saveBadge(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const numericPoints = Number(points)
    if (!title.trim()) { setError('عنوان نشان را وارد کنید.'); return }
    if (!Number.isSafeInteger(numericPoints) || numericPoints <= 0) { setError('امتیاز باید یک عدد صحیح بزرگ‌تر از صفر باشد.'); return }
    if (!BADGE_EMOJIS.includes(icon)) { setError('یکی از نمادهای نمایش‌داده‌شده را انتخاب کنید.'); return }
    if (activeBadges.some((badge) => badge.id !== editingId && badge.name.trim().toLocaleLowerCase() === title.trim().toLocaleLowerCase())) { setError('نشانی با این عنوان وجود دارد. عنوان دیگری انتخاب کنید.'); return }
    updateSchoolMockData((current) => {
      const previousBadge = current.badges.find((badge) => badge.id === editingId)
      const achievements = previousBadge ? current.achievements.map((achievement) => !achievement.badgeId && achievement.title === previousBadge.name && achievement.badge === previousBadge.icon ? { ...achievement, badgeId: previousBadge.id } : achievement) : current.achievements
      return { ...current, achievements, badges: editingId
        ? current.badges.map((badge) => badge.id === editingId ? { ...badge, name: title.trim(), points: numericPoints, icon } : badge)
        : [...current.badges, { id: `badge-${Date.now()}`, name: title.trim(), points: numericPoints, icon, color: 'bg-[#F7F1E5]', active: true }] }
    })
    setNotice('تعریف نشان در داده‌های نمونه ذخیره شد. نشان‌های دریافت‌شده قبلی بدون تغییر باقی ماندند.')
    resetForm()
  }
  function editBadge(badge: AchievementBadge) { setEditingId(badge.id); setTitle(badge.name); setPoints(String(badge.points)); setIcon(safeBadgeEmoji(badge.icon)); setNotice('') }
  function toggleBadge(badge: AchievementBadge) {
    updateSchoolMockData((current) => ({ ...current, badges: current.badges.map((item) => item.id === badge.id ? { ...item, active: item.active === false } : item) }))
  }
  function deleteBadge(badge: AchievementBadge) {
    const hasAwards = data.achievements.some((item) => item.badgeId === badge.id || (!item.badgeId && item.title === badge.name && item.badge === badge.icon))
    if (hasAwards) { setNotice('این نشان سابقه دریافت دارد؛ برای حفظ تاریخچه فقط می‌توانید آن را غیرفعال کنید.'); return }
    if (!window.confirm(`نشان «${badge.name}» حذف شود؟`)) return
    updateSchoolMockData((current) => ({ ...current, badges: current.badges.filter((item) => item.id !== badge.id) }))
  }
  function saveThreshold(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = Number(threshold)
    if (!Number.isSafeInteger(value) || value <= 0) { setError('حد نصاب جایزه باید عدد صحیح بزرگ‌تر از صفر باشد.'); return }
    updateSchoolMockData((current) => ({ ...current, rewardThreshold: value }))
    setError(''); setNotice('حد نصاب جایزه به‌روزرسانی شد؛ امتیازها و نشان‌های قبلی تغییری نکردند.')
  }

  return <section id="admin-achievements" className="scroll-mt-24 space-y-4 rounded-2xl border border-[#EAE3E0] bg-white p-5 shadow-[0_8px_24px_-20px_rgba(41,59,54,.24)] sm:p-6">
    <div><h2 className="text-sm font-bold">مدیریت نشان‌ها و جایزه‌ها</h2><p className="mt-1 text-[10px] leading-5 text-[#958B8E]">تعریف‌های مشترک نشان و حد نصاب برای پیش‌نمایش دبیر و دانش‌آموز استفاده می‌شوند.</p></div>
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(260px,.8fr)]">
      <div className="space-y-3">{activeBadges.map((badge) => { const count = data.achievements.filter((item) => item.badgeId === badge.id || (!item.badgeId && item.title === badge.name && item.badge === badge.icon)).length; return <article key={badge.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EEE6E5] bg-[#FCFAF8] p-3"><div className="flex min-w-0 items-center gap-3"><span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full bg-[#F7F1E5] text-xl">{safeBadgeEmoji(badge.icon)}</span><div><h3 className="text-xs font-bold">{badge.name}</h3><p className="mt-1 text-[9px] text-[#958B8E]">{new Intl.NumberFormat('fa-IR').format(badge.points)} امتیاز · {count} دریافت · {badge.active === false ? 'غیرفعال' : 'فعال'}</p></div></div><div className="flex gap-2"><button type="button" onClick={() => editBadge(badge)} className="rounded-lg border border-[#EAE3E0] px-3 py-2 text-[9px] text-[#315C52]">ویرایش</button><button type="button" onClick={() => toggleBadge(badge)} className="rounded-lg bg-[#F5EAF0] px-3 py-2 text-[9px] text-[#8D7180]">{badge.active === false ? 'فعال‌سازی' : 'غیرفعال‌سازی'}</button>{count === 0 && <button type="button" onClick={() => deleteBadge(badge)} className="rounded-lg border border-[#EAE3E0] px-3 py-2 text-[9px] text-[#8D7180]">حذف</button>}</div></article> })}</div>
      <form onSubmit={saveBadge} className="space-y-3 rounded-xl bg-[#F8F4F1] p-4"><h3 className="text-xs font-bold">{editingId ? 'ویرایش نشان' : 'افزودن نشان'}</h3><label className="block text-[10px] font-semibold">عنوان<input value={title} onChange={(event) => setTitle(event.target.value)} className="mt-1.5 w-full rounded-lg border border-[#EAE3E0] bg-white px-3 py-2.5 text-xs"/></label><label className="block text-[10px] font-semibold">امتیاز<input type="text" inputMode="numeric" value={points} onChange={(event) => setPoints(event.target.value)} className="mt-1.5 w-full rounded-lg border border-[#EAE3E0] bg-white px-3 py-2.5 text-xs"/></label><fieldset className="min-w-0"><legend className="text-[10px] font-semibold">نماد نشان</legend><div aria-label="انتخاب نماد نشان" className="mt-2 grid grid-cols-6 gap-2 sm:grid-cols-4">{BADGE_EMOJIS.map((emoji) => <button key={emoji} type="button" aria-pressed={icon === emoji} aria-label={`انتخاب نماد ${emoji}`} onClick={() => { setIcon(emoji); setError('') }} className={`grid h-11 min-w-0 place-items-center rounded-lg border text-xl transition ${icon === emoji ? 'border-[#315C52] bg-[#EAF1EC] ring-2 ring-[#315C52]/20' : 'border-[#EAE3E0] bg-white hover:border-[#D9B9C5]'}`}>{emoji}</button>)}</div></fieldset><div className="flex items-center gap-3 rounded-lg border border-dashed border-[#D9B9C5] bg-white p-3"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#F7F1E5] text-2xl">{icon}</span><span className="text-[10px] text-[#958B8E]">پیش‌نمایش نشان</span></div>{error && <p role="alert" className="text-[10px] text-[#A44F59]">{error}</p>}<div className="flex gap-2"><button className="rounded-lg bg-[#315C52] px-4 py-2.5 text-[10px] font-semibold text-white">ذخیره نشان</button>{editingId && <button type="button" onClick={resetForm} className="rounded-lg border border-[#EAE3E0] px-3 py-2 text-[10px]">انصراف</button>}</div></form>
    </div>
    <form onSubmit={saveThreshold} className="flex flex-wrap items-end gap-3 rounded-xl border border-[#EEE6E5] p-4"><label className="block text-[10px] font-semibold">حد نصاب امتیاز جایزه<input type="text" inputMode="numeric" value={threshold} onChange={(event) => setThreshold(event.target.value)} className="mt-1.5 block w-40 rounded-lg border border-[#EAE3E0] bg-[#FCFAF8] px-3 py-2.5 text-xs"/></label><p className="max-w-xl flex-1 text-[10px] leading-5 text-[#82767B]">دانش‌آموز با رسیدن مجموع امتیاز نشان‌های ثبت‌شده به این مقدار، واجد شرایط دریافت جایزه است. تغییر حد نصاب، امتیازهای ثبت‌شده را تغییر نمی‌دهد.</p><button className="rounded-lg bg-[#315C52] px-4 py-2.5 text-[10px] font-semibold text-white">ذخیره حد نصاب</button></form>{notice && <p role="status" className="text-[10px] text-[#52786B]">{notice}</p>}
  </section>
}

export default function AdminDashboard() {
  const [data] = useSchoolMockData()
  const [menuOpen, setMenuOpen] = useState(false)
  useDashboardDrawer(menuOpen, setMenuOpen)
  const [searchOpen, setSearchOpen] = useState(false)
  const [view, setView] = useState<View>('dashboard')
  const [announcementTitle, setAnnouncementTitle] = useState('')
  const [announcementDescription, setAnnouncementDescription] = useState('')
  const [announcementAttachment, setAnnouncementAttachment] = useState<FileAttachment | null>(null)
  const [announcementAttachmentError, setAnnouncementAttachmentError] = useState('')
  const [selectedAnnouncementId, setSelectedAnnouncementId] = useState('')
  const [notice, setNotice] = useState('')
  const activeStudents = data.students.filter((student) => student.active)
  const latestAttendance = data.attendance.filter((record) => record.finalized && record.date === todayISO())
  const presentToday = latestAttendance.flatMap((record) => record.entries).filter((entry) => entry.status === 'present').length
  const absentToday = latestAttendance.flatMap((record) => record.entries).filter((entry) => entry.status === 'absent').length
  const selectedAnnouncement = data.news.find((item) => item.id === selectedAnnouncementId)

  function publishAnnouncement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!announcementTitle.trim() || !announcementDescription.trim() || announcementAttachmentError) return
    updateAnnouncement()
  }
  function updateAnnouncement() {
    // Keep school-wide notices in the shared preview data so students see the same post.
    updateSchoolMockData((current) => ({ ...current, news: [{ id: `announcement-${Date.now()}`, type: 'مدرسه‌ای', title: announcementTitle.trim(), description: announcementDescription.trim(), date: new Date().toISOString().slice(0, 10), author: 'مدیریت مدرسه', attachment: announcementAttachment ?? undefined }, ...current.news] }))
    setAnnouncementTitle(''); setAnnouncementDescription(''); setAnnouncementAttachment(null); setAnnouncementAttachmentError(''); setNotice('اطلاعیه در داده‌های نمونه‌ی مشترک منتشر شد.')
  }
  async function chooseAnnouncementAttachment(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    setAnnouncementAttachmentError('')
    if (!file) return
    try { setAnnouncementAttachment(await readAnnouncementAttachment(file)); event.target.value = '' }
    catch (error) { setAnnouncementAttachmentError(error instanceof Error ? error.message : 'خواندن فایل ممکن نشد.'); event.target.value = '' }
  }
  function saveAnnouncement(title: string, description: string, attachment?: FileAttachment | null) {
    if (!selectedAnnouncement) return
    updateSchoolMockData((current) => ({ ...current, news: current.news.map((item) => item.id === selectedAnnouncement.id ? { ...item, title, description, ...(attachment === undefined ? {} : { attachment: attachment ?? undefined }) } : item) }))
    setNotice('تغییرهای اطلاعیه ذخیره شد.')
  }
  function deleteAnnouncement() {
    if (!selectedAnnouncement) return
    updateSchoolMockData((current) => ({ ...current, news: current.news.filter((item) => item.id !== selectedAnnouncement.id) }))
    setSelectedAnnouncementId('')
    setNotice('اطلاعیه حذف شد.')
  }

  const mobileDrawer = menuOpen && <div className="dashboard-drawer fixed inset-0 z-40 bg-[#293B36]/35 lg:hidden" onClick={() => setMenuOpen(false)}><div id="dashboard-navigation" data-dashboard-drawer role="dialog" aria-modal="true" aria-label="ناوبری داشبورد" className="dashboard-drawer-panel h-full w-[min(84vw,310px)] overflow-y-auto" onClick={(event) => event.stopPropagation()}><div className="flex justify-end bg-white p-2"><button type="button" aria-label="بستن منو" onClick={() => setMenuOpen(false)} className="p-2 text-[#8D7180]">✕</button></div><Sidebar mobile onNavigate={() => setMenuOpen(false)} onSelect={setView} view={view}/></div></div>
  return <main dir="rtl" className="dashboard-shell min-h-screen bg-[#F8F4F1] text-[#293B36]"><Sidebar onSelect={setView} view={view}/>{mobileDrawer}<div className="dashboard-content min-h-screen lg:pr-[260px]"><header className="dashboard-header sticky top-0 z-20 border-b border-[#EAE3E0] bg-white/90 backdrop-blur-md"><div className="dashboard-header-row mx-auto flex max-w-[1500px] items-center gap-3 px-4 py-3.5 sm:px-7 lg:px-9"><button type="button" aria-label="باز کردن منو" aria-expanded={menuOpen} aria-controls="dashboard-navigation" onClick={() => setMenuOpen(true)} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#EAE3E0] text-[#52645D] lg:hidden"><Icon name="menu"/></button><div className="min-w-0 flex-1"><h1 className="text-base font-bold sm:text-lg">{view === 'dashboard' ? 'داشبورد مدیریت' : view === 'students' ? 'مدیریت دانش‌آموزان' : view === 'teachers' ? 'مدیریت معلمان' : view === 'classes' ? 'مدیریت کلاس‌ها' : 'نمرات و ارزشیابی'}</h1><p className="mt-1 hidden text-[10px] text-[#958B8E] sm:block">خوش آمدید، مدیر مدرسه</p></div><label className="hidden h-10 w-56 items-center gap-2 rounded-xl border border-[#EAE3E0] bg-[#FCFAF8] px-3 md:flex"><Icon name="search" className="h-4 w-4 text-[#99A69E]"/><input aria-label="جستجو" placeholder="جستجو در سامانه..." className="w-full bg-transparent text-xs outline-none"/></label><button type="button" aria-label="باز کردن جستجو" aria-expanded={searchOpen} onClick={() => setSearchOpen((open) => !open)} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#EAE3E0] text-[#315C52] md:hidden"><Icon name="search" className="h-4 w-4"/></button><button type="button" aria-label="اعلان‌ها" className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#EAE3E0] text-[#52645D]"><Icon name="bell" className="h-4 w-4"/><span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#D9B9C5]"/></button><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#F1ECEF] text-sm font-bold text-[#8D7180]">م</span></div>{searchOpen && <div className="border-t border-[#EAE3E0] px-4 py-3 md:hidden"><input aria-label="جستجو" placeholder="جستجو در سامانه..." className="w-full rounded-xl border border-[#EAE3E0] bg-[#FCFAF8] px-3 py-2.5 text-xs"/></div>}</header>
      {view === 'students' || view === 'teachers' || view === 'classes' || view === 'grades' ? <div className="dashboard-page mx-auto max-w-[1500px] space-y-5 px-4 py-6 sm:px-7 lg:px-9"><button type="button" onClick={() => setView('dashboard')} className="text-[10px] font-semibold text-[#315C52]">← بازگشت به داشبورد</button>{view === 'students' ? <StudentManagement/> : view === 'teachers' ? <TeacherManagement/> : view === 'classes' ? <ClassManagement/> : <AdminGradesEvaluations/>}</div> : <div className="dashboard-page mx-auto max-w-[1500px] space-y-6 px-4 py-6 sm:px-7 sm:py-8 lg:px-9"><div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-xl font-bold sm:text-2xl">نمای کلی مدرسه</h2><p className="mt-2 text-[10px] text-[#958B8E]">آمار بر پایه‌ی mock data مشترک</p></div><span className="rounded-xl border border-[#EAE3E0] bg-white px-3 py-2 text-[10px] text-[#78867E]">گزارش روزانه · آمار امروز</span></div><section aria-label="آمار مدرسه" className="dashboard-stats grid grid-cols-2 gap-3 xl:grid-cols-4"><StatCard title="دانش‌آموزان فعال" value={activeStudents.length} caption="از پرونده‌های نمایشی" icon="users" tone="bg-[#EAF1EC] text-[#315C52]"/><StatCard title="دبیران فعال" value={data.teachers.filter((teacher) => teacher.active).length} caption="کادر آموزشی نمونه" icon="teacher" tone="bg-[#F7F1E5] text-[#8D7449]"/><StatCard title="کلاس‌های فعال" value={data.classes.filter((klass) => klass.active).length} caption="کلاس فعال در فهرست مدرسه" icon="class" tone="bg-[#F1ECEF] text-[#8D7180]"/><StatCard title="غایبان امروز" value={absentToday} caption={`${presentToday} دانش‌آموز حاضر ثبت شده`} icon="check" tone="bg-[#F5EAF0] text-[#8D7180]"/></section><div id="admin-class-summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2">{data.classes.map((klass) => <article key={klass.id} className="rounded-2xl border border-[#EAE3E0] bg-white p-4"><p className="text-xs font-bold">{klass.grade} · {klass.name}</p><p className="mt-1 text-[10px] text-[#958B8E]">{activeStudents.filter((student) => student.classId === klass.id).length} دانش‌آموز فعال · {data.teachers.filter((teacher) => teacher.active && teacher.classIds.includes(klass.id)).length} دبیر تخصیص‌یافته</p></article>)}</div><section className="grid grid-cols-1 gap-5 xl:grid-cols-2"><AdminAttendance/><FeedbackInbox/></section><AdminTimetableManager/><AchievementSettings/><section id="admin-announcements" className="scroll-mt-24 rounded-2xl border border-[#EAE3E0] bg-white p-5 sm:p-6"><div className="mb-4"><h2 className="text-sm font-bold">اطلاعیه‌های مدرسه</h2><p className="mt-1 text-[10px] text-[#958B8E]">برای همه‌ی دانش‌آموزان و خانواده‌ها</p></div><form onSubmit={publishAnnouncement} className="grid grid-cols-1 gap-2 md:grid-cols-2"><input required aria-label="عنوان اطلاعیه" value={announcementTitle} onChange={(event) => setAnnouncementTitle(event.target.value)} placeholder="عنوان اطلاعیه" className="rounded-xl border border-[#EAE3E0] px-3 py-2.5 text-xs"/><textarea required aria-label="متن اطلاعیه" value={announcementDescription} onChange={(event) => setAnnouncementDescription(event.target.value)} placeholder="متن کامل اطلاعیه" rows={3} className="rounded-xl border border-[#EAE3E0] px-3 py-2.5 text-xs leading-6 md:col-span-2"/><div className="md:col-span-2"><FileUploadControl label="افزودن پیوست" accept="application/pdf,image/jpeg,image/png,image/webp,image/gif" onChange={chooseAnnouncementAttachment}/><p className="mt-2 text-[9px] text-[#958B8E]">PDF یا تصویر · حداکثر ۲ مگابایت</p></div>{announcementAttachment && <div className="md:col-span-2"><AnnouncementAttachments attachment={announcementAttachment} compact/><button type="button" onClick={() => setAnnouncementAttachment(null)} className="mt-1 rounded-lg px-3 py-1.5 text-[9px] text-[#8D7180] hover:bg-[#F5EAF0]">حذف پیوست انتخاب‌شده</button></div>}{announcementAttachmentError && <p role="alert" className="text-[10px] text-[#A44F59] md:col-span-2">{announcementAttachmentError}</p>}<button className="w-fit rounded-xl bg-[#315C52] px-4 py-2.5 text-[10px] font-semibold text-white">انتشار اطلاعیه</button></form>{notice && <p role="status" className="mt-3 text-[10px] text-[#52786B]">{notice}</p>}<div className="mt-4 grid grid-cols-1 gap-2 md:grid-cols-2">{data.news.filter((item) => item.type === 'مدرسه‌ای').map((item) => <button type="button" key={item.id} onClick={() => setSelectedAnnouncementId(item.id)} className="w-full cursor-pointer rounded-xl border border-[#EAE3E0] p-3 text-right transition hover:border-[#D9B9C5] hover:bg-[#FCFAF8]"><div className="flex justify-between gap-2"><h3 className="text-xs font-semibold">{item.title}</h3><span className="text-[9px] text-[#8D7449]">{formatPersianDate(item.date)}</span></div><p className="mt-1 text-[10px] text-[#82767B] line-clamp-2">{item.description}</p><span className="mt-2 inline-block text-[9px] font-semibold text-[#315C52]">مشاهده جزئیات</span></button>)}</div></section>{selectedAnnouncement && <AnnouncementDetailDialog announcement={selectedAnnouncement} canManage onClose={() => setSelectedAnnouncementId('')} onSave={saveAnnouncement} onDelete={deleteAnnouncement}/>}<section id="admin-student-profiles"><StudentProfileManager/></section><footer className="py-4 text-center text-[9px] text-[#A09298]">تمامی تغییرها نمونه‌ای هستند و برای این نشست مرورگر نمایش داده می‌شوند.</footer></div>}</div></main>
}










