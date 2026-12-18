import { useDashboardDrawer } from '../hooks/useDashboardDrawer'
import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react'
import { BADGES, EVALUATION_LEVELS, useSchoolMockData, type Assignment, type AttendanceStatus, type Evaluation, type EvaluationLevel, type FileAttachment, type SubmissionStatus } from '../data/schoolMockData'
import PersianDatePicker from '../components/PersianDatePicker'
import { StudentAvatar, default as StudentProfileManager } from '../components/StudentProfileManager'
import AssignmentAttachments from '../components/AssignmentAttachments'
import AnnouncementDetailDialog from '../components/AnnouncementDetailDialog'
import FileUploadControl from '../components/FileUploadControl'
import { formatPersianDate, formatPersianDateTime, todayISO } from '../utils/persianDate'
import type { SchoolNews, Student, Submission } from '../data/schoolMockData'

const days = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه']
const statusClasses: Record<SubmissionStatus, string> = {
  'انجام‌نشده': 'bg-[#F3EFED] text-[#7B706F]', 'ارسال‌شده': 'bg-[#F7F1E5] text-[#8D7449]',
  'بررسی‌شده': 'bg-[#EAF1EC] text-[#52786B]', 'نیازمند اصلاح': 'bg-[#F5EAF0] text-[#8D7180]',
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-1.5 block text-[11px] font-semibold text-[#52645D]">{label}</span>{children}</label>
}

function Panel({ id, title, caption, children }: { id: string; title: string; caption?: string; children: React.ReactNode }) {
  return <section id={id} className="scroll-mt-24 rounded-2xl border border-[#EAE3E0] bg-white p-5 shadow-[0_8px_24px_-20px_rgba(41,59,54,.24)] sm:p-6"><div className="mb-5"><h2 className="text-base font-bold text-[#293B36] sm:text-lg">{title}</h2>{caption && <p className="mt-1.5 text-[11px] leading-5 text-[#958B8E]">{caption}</p>}</div>{children}</section>
}

function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`w-full rounded-xl border border-[#EAE3E0] bg-[#FCFAF8] px-3 py-2.5 text-xs text-[#293B36] outline-none transition placeholder:text-[#AA9FA2] focus:border-[#8D7180] ${props.className ?? ''}`}/>
}

function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`w-full rounded-xl border border-[#EAE3E0] bg-[#FCFAF8] px-3 py-2.5 text-xs leading-6 text-[#293B36] outline-none transition placeholder:text-[#AA9FA2] focus:border-[#8D7180] ${props.className ?? ''}`}/>
}

function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`w-full rounded-xl border border-[#EAE3E0] bg-[#FCFAF8] px-3 py-2.5 text-xs text-[#293B36] outline-none focus:border-[#8D7180] ${props.className ?? ''}`}/>
}

function SubmissionReviewDialog({ assignment, student, submission, classLabel, onClose, onSave }: { assignment: Assignment; student: Student; submission: Submission; classLabel: string; onClose: () => void; onSave: (event: FormEvent<HTMLFormElement>, assignmentId: string, studentId: string, status: SubmissionStatus, feedback: string) => void }) {
  const [feedback, setFeedback] = useState(submission.feedback ?? '')
  const [status, setStatus] = useState<SubmissionStatus>(submission.status)
  const attachments = submission.attachments ?? (submission.attachment ? [submission.attachment] : [])

  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#293B36]/55 p-3 sm:p-6" onClick={onClose}>
    <section role="dialog" aria-modal="true" aria-labelledby="submission-review-title" onClick={(event) => event.stopPropagation()} className="max-h-[94vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7">
      <header className="flex items-start justify-between gap-4 border-b border-[#EEE6E5] pb-4"><div><p className="text-[10px] font-semibold text-[#8D7180]">مرور ارسال دانش‌آموز</p><h2 id="submission-review-title" className="mt-1 text-lg font-bold text-[#293B36]">{student.name}</h2><p className="mt-1 text-[10px] text-[#958B8E]">{assignment.title} · {assignment.subject} · {classLabel}</p></div><button type="button" aria-label="بستن جزئیات ارسال" onClick={onClose} className="rounded-xl border border-[#EAE3E0] px-3 py-2 text-xs text-[#8D7180]">بستن</button></header>
      <div className="mt-4 grid gap-4 lg:grid-cols-[1.15fr_.85fr]">
        <div className="space-y-4"><section className="rounded-xl bg-[#FCFAF8] p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-xs font-bold">پاسخ کامل دانش‌آموز</h3><span className={`rounded-full px-2.5 py-1 text-[9px] ${statusClasses[submission.status]}`}>{submission.status}</span></div><p className="mt-2 text-[9px] text-[#958B8E]">زمان ارسال: {submission.submittedAt ? formatPersianDateTime(submission.submittedAt) : 'هنوز ارسالی ثبت نشده است'}</p><p className="mt-4 min-h-24 whitespace-pre-wrap break-words text-xs leading-7 text-[#52645D]">{submission.answer.trim() || 'برای این تکلیف هنوز پاسخ متنی ثبت نشده است.'}</p></section>
          <section><h3 className="mb-2 text-xs font-bold">پیوست‌های دانش‌آموز</h3><AssignmentAttachments attachments={attachments} emptyText="فایلی همراه این ارسال نیست."/></section>
        </div>
        <div className="space-y-4"><section className="rounded-xl border border-[#EAE3E0] bg-white p-4"><h3 className="text-xs font-bold">اطلاعات تکلیف</h3><p className="mt-2 text-[10px] leading-6 text-[#68756F]">{assignment.description}</p><div className="mt-3 flex flex-wrap gap-2 text-[9px] text-[#958B8E]"><span className="rounded-lg bg-[#F8F4F1] px-2 py-1">مهلت: {formatPersianDate(assignment.deadline)}</span><span className="rounded-lg bg-[#F8F4F1] px-2 py-1">دبیر: {assignment.teacher}</span></div>{assignment.attachment && <div className="mt-4"><p className="mb-2 text-[10px] font-semibold">پیوست‌های تکلیف</p><AssignmentAttachments attachments={[assignment.attachment]}/></div>}</section>
          <section className="rounded-xl border border-[#D9B9C5]/70 bg-[#FBF6F8] p-4"><h3 className="text-xs font-bold text-[#765D6A]">بازخورد ثبت‌شده</h3>{submission.feedback?.trim() ? <><p className="mt-2 whitespace-pre-wrap text-[10px] leading-6 text-[#52645D]">{submission.feedback}</p><p className="mt-2 text-[9px] text-[#958B8E]">{submission.feedbackUpdatedAt ? formatPersianDateTime(submission.feedbackUpdatedAt) : 'زمان ثبت بازخورد موجود نیست'}</p></> : <p className="mt-2 text-[10px] text-[#958B8E]">هنوز بازخوردی ثبت نشده است.</p>}</section>
        </div>
      </div>
      <form onSubmit={(event) => onSave(event, assignment.id, student.id, status, feedback)} className="mt-5 grid gap-3 border-t border-[#EEE6E5] pt-5 md:grid-cols-[1fr_auto]">
        <label className="block text-[10px] font-semibold text-[#52645D]">ثبت یا ویرایش بازخورد<textarea value={feedback} onChange={(event) => setFeedback(event.target.value)} rows={3} placeholder="بازخورد روشن و دلگرم‌کننده برای این دانش‌آموز بنویسید..." className="mt-1.5 w-full rounded-xl border border-[#EAE3E0] bg-[#FCFAF8] p-3 text-xs leading-6 outline-none focus:border-[#8D7180]"/></label>
        <div className="flex flex-col justify-end gap-2"><label className="text-[9px] font-semibold text-[#52645D]">وضعیت ارسال<Select value={status} onChange={(event) => setStatus(event.target.value as SubmissionStatus)}>{(['ارسال‌شده', 'بررسی‌شده', 'نیازمند اصلاح'] as SubmissionStatus[]).map((item) => <option key={item}>{item}</option>)}</Select></label><button className="rounded-xl bg-[#315C52] px-5 py-2.5 text-[10px] font-semibold text-white">ذخیره بازخورد</button></div>
      </form>
      <p className="mt-3 text-[9px] text-[#A09298]">بازخورد و وضعیت در همان ارسالِ همین دانش‌آموز ذخیره می‌شوند.</p>
    </section>
  </div>
}

function AssignmentDetailsDialog({ assignment, classLabel, students, onClose, onReview, onEdit, onCloseAssignment }: { assignment: Assignment; classLabel: string; students: Student[]; onClose: () => void; onReview: (studentId: string) => void; onEdit: () => void; onCloseAssignment: () => void }) {
  const attachments = assignment.attachments ?? (assignment.attachment ? [assignment.attachment] : [])
  return <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#293B36]/55 p-3 sm:p-6" onClick={onClose}>
    <section role="dialog" aria-modal="true" aria-labelledby="teacher-assignment-detail-title" onClick={(event) => event.stopPropagation()} className="max-h-[94vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7">
      <header className="flex items-start justify-between gap-4 border-b border-[#EEE6E5] pb-4"><div><p className="text-[10px] font-semibold text-[#8D7180]">جزئیات تکلیف</p><h2 id="teacher-assignment-detail-title" className="mt-1 text-lg font-bold">{assignment.title}</h2><p className="mt-1 text-[10px] text-[#958B8E]">{assignment.subject} · {classLabel}</p></div><button type="button" onClick={onClose} className="rounded-xl border border-[#EAE3E0] px-3 py-2 text-xs text-[#8D7180]">بستن</button></header>
      <div className="mt-4 flex flex-wrap gap-2 text-[10px] text-[#68756F]"><span className="rounded-lg bg-[#F8F4F1] px-3 py-2">انتشار: {formatPersianDate(assignment.publishedAt)}</span><span className="rounded-lg bg-[#F8F4F1] px-3 py-2">مهلت: {formatPersianDate(assignment.deadline)}</span><span className="rounded-lg bg-[#F8F4F1] px-3 py-2">{assignment.active === false ? 'بسته‌شده' : 'فعال'}</span></div>
      <section className="mt-4 rounded-xl bg-[#FCFAF8] p-4"><h3 className="text-xs font-bold">دستور کامل تکلیف</h3><p className="mt-2 whitespace-pre-wrap break-words text-xs leading-7 text-[#68756F]">{assignment.description}</p>{attachments.length > 0 && <div className="mt-4"><p className="mb-2 text-[10px] font-semibold">پیوست‌های تکلیف</p><AssignmentAttachments attachments={attachments}/></div>}</section>
      <div className="mt-4 flex flex-wrap gap-2">{assignment.active !== false && <><button type="button" onClick={onEdit} className="rounded-lg border border-[#EAE3E0] px-3 py-2 text-[10px] text-[#315C52]">ویرایش تکلیف</button><button type="button" onClick={onCloseAssignment} className="rounded-lg bg-[#F5EAF0] px-3 py-2 text-[10px] text-[#8D7180]">بستن تکلیف</button></>}</div>
      <section className="mt-5"><h3 className="mb-3 text-xs font-bold">ارسال‌ها و وضعیت دانش‌آموزان</h3><div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">{students.map((student) => {
        const submission = assignment.submissions.find((item) => item.studentId === student.id) ?? { studentId: student.id, answer: '', status: 'انجام‌نشده' as const }
        const submittedAttachments = submission.attachments ?? (submission.attachment ? [submission.attachment] : [])
        return <button key={student.id} type="button" onClick={() => onReview(student.id)} className="rounded-xl border border-[#EEE6E5] bg-white p-3 text-right transition hover:border-[#D9B9C5] hover:bg-[#FBF6F8]"><span className="flex items-center justify-between gap-2"><span className="text-[10px] font-semibold">{student.name}</span><span className={`rounded-full px-2 py-1 text-[8px] ${statusClasses[submission.status]}`}>{submission.status}</span></span><span className="mt-2 block text-[9px] text-[#958B8E]">{submission.submittedAt ? `زمان ارسال: ${formatPersianDateTime(submission.submittedAt)}` : 'هنوز ارسالی ثبت نشده است'}</span><span className="mt-1 block text-[9px] text-[#8D7180]">{submittedAttachments.length ? `${submittedAttachments.length} پیوست` : 'بدون پیوست'}{submission.feedback ? ' · بازخورد ثبت‌شده' : ''}</span><span className="mt-2 block text-[9px] font-semibold text-[#315C52]">مشاهده پاسخ و ثبت بازخورد ←</span></button>
      })}</div></section>
    </section>
  </div>
}

export default function TeacherDashboard() {
  const [data, updateData] = useSchoolMockData()
  const teacherRecord = data.teachers.find((item) => item.id === 'teacher-nazanin') ?? data.teachers[0]
  const teacherId = teacherRecord?.id ?? 'teacher-nazanin'
  const teacherName = teacherRecord?.name ?? 'دبیر مدرسه'
  const badges = data.badges.filter((badge) => badge.active !== false)
  const assignedClassOptions = data.classes.filter((item) => teacherRecord?.classIds.includes(item.id))
  const [classId, setClassId] = useState(assignedClassOptions[0]?.id ?? '')
  const selectedClass = assignedClassOptions.find((item) => item.id === classId)
  const classStudents = data.students.filter((student) => student.classId === classId && student.active).sort((a, b) => {
    const familyName = (name: string) => name.trim().split(/\s+/).slice(-1)[0] ?? name
    return familyName(a.name).localeCompare(familyName(b.name), 'fa') || a.name.localeCompare(b.name, 'fa')
  })
  // The school subject catalog is the source of truth; teacher subjectIds may be stale.
  const subjects = data.subjects.filter((subject) => subject.active).map((subject) => subject.name)
  const [assignmentTitle, setAssignmentTitle] = useState('')
  const [assignmentDescription, setAssignmentDescription] = useState('')
  const [assignmentDeadline, setAssignmentDeadline] = useState('')
  const [assignmentAttachments, setAssignmentAttachments] = useState<FileAttachment[]>([])
  const [activityAttachment, setActivityAttachment] = useState<FileAttachment | null>(null)
  const [attachmentError, setAttachmentError] = useState('')
  const [selectedStudent, setSelectedStudent] = useState(data.students[0]?.id ?? '')
  const [evaluationSubject, setEvaluationSubject] = useState(subjects[0])
  const [evaluationLevel, setEvaluationLevel] = useState<EvaluationLevel>('خوب')
  const [evaluationComment, setEvaluationComment] = useState('')
  const [activityTitle, setActivityTitle] = useState('')
  const [activityDescription, setActivityDescription] = useState('')
  const [editingAssignmentId, setEditingAssignmentId] = useState('')
  const [editingActivityId, setEditingActivityId] = useState('')
  const [editClassId, setEditClassId] = useState('')
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editSubject, setEditSubject] = useState('')
  const [editDeadline, setEditDeadline] = useState('')
  const [editAttachment, setEditAttachment] = useState<FileAttachment | null | undefined>(undefined)
  const [editAssignmentAttachments, setEditAssignmentAttachments] = useState<FileAttachment[]>([])
  const [removeEditAttachment, setRemoveEditAttachment] = useState(false)
  const [achievementDescription, setAchievementDescription] = useState('')
  const [achievementBadge, setAchievementBadge] = useState(BADGES[0]?.id ?? '')
  const [reviewTarget, setReviewTarget] = useState<{ assignmentId: string; studentId: string } | null>(null)
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<SchoolNews | null>(null)
  const [selectedAssignmentId, setSelectedAssignmentId] = useState('')
  const [selectedEvaluationStudentId, setSelectedEvaluationStudentId] = useState('')
  const [editingEvaluationId, setEditingEvaluationId] = useState('')
  const [editEvaluationLevel, setEditEvaluationLevel] = useState<EvaluationLevel>('خوب')
  const [editEvaluationComment, setEditEvaluationComment] = useState('')
  const [notice, setNotice] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  useDashboardDrawer(menuOpen, setMenuOpen)
  const [activeNav, setActiveNav] = useState(() => window.location.hash.slice(1) || 'teacher-home')
  const [attendanceDate, setAttendanceDate] = useState(todayISO)
  const attendanceRecord = data.attendance.find((record) => record.date === attendanceDate && record.classId === classId)
  const [attendanceEntries, setAttendanceEntries] = useState<Record<string, AttendanceStatus>>({})
  const [attendanceReviewOpen, setAttendanceReviewOpen] = useState(false)

  const assignments = useMemo(() => data.assignments.filter((item) => item.classId === classId && item.teacherId === teacherId && teacherRecord?.classIds.includes(item.classId)), [data.assignments, classId, teacherId, teacherRecord])
  const teacherAssignments = data.assignments.filter((item) => item.teacherId === teacherId && teacherRecord?.classIds.includes(item.classId))
  const pendingReviewCount = teacherAssignments.reduce((count, item) => count + item.submissions.filter((submission) => submission.status === 'ارسال‌شده').length, 0)
  const teacherClasses = assignedClassOptions
  const teacherStudents = data.students.filter((student) => teacherClasses.some((klass) => klass.id === student.classId) && student.active)
  const authorizedEvaluations = data.evaluations.filter((evaluation) => evaluation.teacher === teacherName && teacherStudents.some((student) => student.id === evaluation.studentId))
  const evaluationStudentGroups = [...new Set(authorizedEvaluations.map((evaluation) => evaluation.studentId))]
  const activeAssignments = data.assignments.filter((item) => teacherClasses.some((klass) => klass.id === item.classId) && item.teacherId === teacherId && item.active !== false && item.deadline >= todayISO())
  const recentClassActivities = data.news.filter((item) => item.type === 'مدرسه‌ای' || (item.type === 'ویژه کلاس' && item.classId === classId)).sort((a, b) => b.date.localeCompare(a.date))
  const nextAssignment = activeAssignments.slice().sort((a, b) => a.deadline.localeCompare(b.deadline))[0]
  const attendanceStatus = (studentId: string): AttendanceStatus | undefined => attendanceEntries[studentId] ?? attendanceRecord?.entries.find((entry) => entry.studentId === studentId)?.status
  const missingAttendance = classStudents.filter((student) => !attendanceStatus(student.id))
  const reviewAssignment = reviewTarget ? data.assignments.find((item) => item.id === reviewTarget.assignmentId) : undefined
  const selectedAssignment = selectedAssignmentId ? data.assignments.find((item) => item.id === selectedAssignmentId && item.teacherId === teacherId && teacherRecord?.classIds.includes(item.classId)) : undefined
  const selectedEvaluationStudent = data.students.find((student) => student.id === selectedEvaluationStudentId && teacherStudents.some((item) => item.id === student.id))
  const reviewStudent = reviewTarget ? data.students.find((item) => item.id === reviewTarget.studentId) : undefined
  const reviewSubmission = reviewTarget && reviewAssignment ? reviewAssignment.submissions.find((item) => item.studentId === reviewTarget.studentId) ?? { studentId: reviewTarget.studentId, answer: '', status: 'انجام‌نشده' as const } : undefined

  useEffect(() => {
    const updateActiveNav = () => setActiveNav(window.location.hash.slice(1) || 'teacher-home')
    window.addEventListener('hashchange', updateActiveNav)
    return () => window.removeEventListener('hashchange', updateActiveNav)
  }, [])

  function chooseAttachment(event: ChangeEvent<HTMLInputElement>, save: (file: FileAttachment | null) => void) {
    const file = event.target.files?.[0]
    setAttachmentError('')
    if (!file) { save(null); return }
    if (!['application/pdf', 'image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { setAttachmentError('فقط فایل PDF یا تصویر JPG، PNG و WebP پذیرفته می‌شود.'); event.target.value = ''; return }
    if (file.size > 2 * 1024 * 1024) { setAttachmentError('حجم فایل باید کمتر از ۲ مگابایت باشد.'); event.target.value = ''; return }
    const reader = new FileReader()
    reader.onload = () => save(typeof reader.result === 'string' ? { name: file.name, mimeType: file.type, dataUrl: reader.result } : null)
    reader.onerror = () => setAttachmentError('خواندن فایل انجام نشد؛ دوباره تلاش کنید.')
    setRemoveEditAttachment(false)
    reader.readAsDataURL(file)
  }

  function chooseAssignmentFiles(event: ChangeEvent<HTMLInputElement>, save: (files: FileAttachment[]) => void) {
    const files = Array.from(event.target.files ?? [])
    setAttachmentError('')
    if (!files.length) return
    const supportedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
    if (files.some((file) => !supportedTypes.includes(file.type))) {
      setAttachmentError('فقط فایل PDF یا تصویر JPG، PNG و WebP پذیرفته می‌شود.')
      event.target.value = ''
      return
    }
    if (files.some((file) => file.size > 2 * 1024 * 1024)) {
      setAttachmentError('حجم هر فایل باید کمتر از ۲ مگابایت باشد.')
      event.target.value = ''
      return
    }
    Promise.all(files.map((file) => new Promise<FileAttachment>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => typeof reader.result === 'string' ? resolve({ name: file.name, mimeType: file.type, dataUrl: reader.result }) : reject(new Error('read'))
      reader.onerror = () => reject(new Error('read'))
      reader.readAsDataURL(file)
    }))).then(save).catch(() => setAttachmentError('خواندن فایل انجام نشد؛ دوباره تلاش کنید.'))
    event.target.value = ''
  }

  function publishAssignment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedClass || !teacherRecord?.classIds.includes(classId)) { setNotice('برای ایجاد تکلیف، یک کلاس تخصیص‌یافته انتخاب کنید.'); return }
    if (!assignmentTitle.trim() || !assignmentDescription.trim() || !assignmentDeadline.trim() || !subjects.includes(evaluationSubject)) { setNotice('عنوان، توضیحات، درس و مهلت معتبر را وارد کنید.'); return }
    const assignment: Assignment = {
      id: `assignment-${Date.now()}`, classId, subject: evaluationSubject, title: assignmentTitle.trim(), description: assignmentDescription.trim(),
      teacher: teacherName, teacherId, publishedAt: todayISO(), deadline: assignmentDeadline,
      attachment: assignmentAttachments[0],
      attachments: assignmentAttachments,
      submissions: data.students.filter((student) => student.classId === classId && student.active).map((student) => ({ studentId: student.id, answer: '', status: 'انجام‌نشده' })),
    }
    updateData((current) => ({ ...current, assignments: [assignment, ...current.assignments] }))
    setAssignmentTitle(''); setAssignmentDescription(''); setAssignmentDeadline(''); setAssignmentAttachments([])
    setNotice(`تکلیف در پیش‌نمایش برای ${selectedClass.name} ثبت شد.`)
  }

  function beginEditAssignment(assignment: Assignment) {
    if (assignment.teacherId !== teacherId || !teacherRecord?.classIds.includes(assignment.classId)) return
    setEditingAssignmentId(assignment.id); setEditTitle(assignment.title); setEditDescription(assignment.description); setEditSubject(assignment.subject); setEditDeadline(assignment.deadline); setEditClassId(assignment.classId); setEditAttachment(undefined); setEditAssignmentAttachments(assignment.attachments ?? (assignment.attachment ? [assignment.attachment] : [])); setRemoveEditAttachment(false); setAttachmentError('')
  }

  function saveAssignmentEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const original = data.assignments.find((item) => item.id === editingAssignmentId)
    if (!original || original.teacherId !== teacherId || !teacherRecord?.classIds.includes(original.classId) || !teacherRecord.classIds.includes(editClassId) || (!subjects.includes(editSubject) && editSubject !== original.subject) || !editTitle.trim() || !editDescription.trim() || !editDeadline) { setNotice('اطلاعات تکلیف یا کلاس انتخابی معتبر نیست.'); return }
    if (editClassId !== original.classId && original.submissions.some((submission) => submission.status !== 'انجام‌نشده' || submission.answer.trim() || submission.attachment)) { setNotice('به‌دلیل وجود ارسال دانش‌آموز، تغییر کلاس این تکلیف ممکن نیست.'); return }
    const finalAttachments = removeEditAttachment ? [] : editAssignmentAttachments
    updateData((current) => ({ ...current, assignments: current.assignments.map((item) => item.id !== original.id ? item : { ...item, title: editTitle.trim(), description: editDescription.trim(), subject: editSubject, deadline: editDeadline, classId: editClassId, attachment: finalAttachments[0], attachments: finalAttachments }) }))
    setEditingAssignmentId(''); setNotice('تغییرات تکلیف ذخیره شد؛ ارسال‌های قبلی حفظ شدند.')
  }

  function closeAssignment(assignment: Assignment) {
    if (!window.confirm(`تکلیف «${assignment.title}» بسته شود؟ ارسال‌های ثبت‌شده حفظ می‌شوند و ارسال تازه پذیرفته نخواهد شد.`)) return
    updateData((current) => ({ ...current, assignments: current.assignments.map((item) => item.id === assignment.id && item.teacherId === teacherId ? { ...item, active: false } : item) }))
    setNotice('تکلیف بسته شد و تاریخچه‌ی ارسال‌ها حفظ شده است.')
  }

  function beginEditActivity(activity: (typeof data.news)[number]) {
    if (activity.type !== 'ویژه کلاس' || activity.author !== teacherName || !activity.classId || !teacherRecord?.classIds.includes(activity.classId)) return
    setEditingActivityId(activity.id); setEditTitle(activity.title); setEditDescription(activity.description); setEditClassId(activity.classId); setEditAttachment(undefined); setRemoveEditAttachment(false); setAttachmentError('')
  }

  function saveActivityEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const original = data.news.find((item) => item.id === editingActivityId)
    if (!original || original.type !== 'ویژه کلاس' || original.author !== teacherName || !original.classId || !teacherRecord?.classIds.includes(original.classId) || !teacherRecord.classIds.includes(editClassId) || !editTitle.trim() || !editDescription.trim()) { setNotice('اطلاعات فعالیت یا کلاس انتخابی معتبر نیست.'); return }
    updateData((current) => ({ ...current, news: current.news.map((item) => item.id !== original.id ? item : { ...item, title: editTitle.trim(), description: editDescription.trim(), classId: editClassId, ...(removeEditAttachment ? { attachment: undefined } : editAttachment ? { attachment: editAttachment } : {}) }) }))
    setEditingActivityId(''); setNotice('فعالیت به‌روزرسانی شد.')
  }

  function deleteActivity(activity: (typeof data.news)[number]) {
    if (activity.type !== 'ویژه کلاس' || activity.author !== teacherName || !activity.classId || !teacherRecord?.classIds.includes(activity.classId)) { setNotice('اجازه‌ی حذف این فعالیت را ندارید.'); return }
    if (!window.confirm(`فعالیت «${activity.title}» حذف شود؟`)) return
    updateData((current) => ({ ...current, news: current.news.filter((item) => item.id !== activity.id || item.author !== teacherName || item.type !== 'ویژه کلاس') }))
    setNotice('فعالیت از نمایش کلاس حذف شد.')
  }

  function saveReview(event: FormEvent<HTMLFormElement>, assignmentId: string, studentId: string, nextStatus: SubmissionStatus, feedback: string) {
    event.preventDefault()
    const assignment = data.assignments.find((item) => item.id === assignmentId)
    const student = data.students.find((item) => item.id === studentId)
    if (!assignment || assignment.teacherId !== teacherId || !teacherRecord?.classIds.includes(assignment.classId) || !student || student.classId !== assignment.classId) { setNotice('این ارسال در محدوده‌ی کلاس‌های تخصیص‌یافته‌ی شما نیست.'); return }
    const savedFeedback = feedback.trim()
    updateData((current) => ({ ...current, assignments: current.assignments.map((item) => item.id !== assignmentId || item.teacherId !== teacherId ? item : { ...item, submissions: item.submissions.map((submission) => submission.studentId !== studentId ? submission : { ...submission, status: nextStatus, feedback: savedFeedback || undefined, feedbackUpdatedAt: savedFeedback ? new Date().toISOString() : undefined }) }) }))
    setReviewTarget(null)
    setNotice('بازخورد و وضعیت همین ارسال در داده‌های نمونه ذخیره شد.')
  }

  function saveEvaluation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedClass || !classStudents.some((student) => student.id === selectedStudent) || !subjects.includes(evaluationSubject)) { setNotice('دانش‌آموز و درس باید از کلاس تخصیص‌یافته‌ی شما انتخاب شوند.'); return }
    const evaluation = { id: `evaluation-${Date.now()}`, studentId: selectedStudent, subject: evaluationSubject, level: evaluationLevel, comment: evaluationComment.trim(), teacher: teacherName, updatedAt: todayISO() }
    updateData((current) => ({ ...current, evaluations: [evaluation, ...current.evaluations] }))
    setEvaluationComment(''); setNotice('ارزشیابی توصیفی در پیش‌نمایش ثبت شد.')
  }

  function canManageEvaluation(evaluation: Evaluation) {
    const student = data.students.find((item) => item.id === evaluation.studentId)
    return evaluation.teacher === teacherName && Boolean(student?.active && teacherRecord?.classIds.includes(student.classId))
  }

  function saveEvaluationEdit(event: FormEvent<HTMLFormElement>, evaluationId: string) {
    event.preventDefault()
    const currentEvaluation = data.evaluations.find((item) => item.id === evaluationId)
    if (!currentEvaluation || !canManageEvaluation(currentEvaluation)) { setNotice('اجازه‌ی ویرایش این ارزشیابی را ندارید.'); return }
    updateData((current) => ({ ...current, evaluations: current.evaluations.map((item) => item.id === evaluationId ? { ...item, level: editEvaluationLevel, comment: editEvaluationComment.trim(), updatedAt: todayISO() } : item) }))
    setEditingEvaluationId(''); setNotice('همین ارزشیابی به‌روزرسانی شد.')
  }

  function deleteEvaluation(evaluation: Evaluation) {
    if (!canManageEvaluation(evaluation)) { setNotice('اجازه‌ی حذف این ارزشیابی را ندارید.'); return }
    if (!window.confirm(`ارزشیابی درس «${evaluation.subject}» حذف شود؟`)) return
    updateData((current) => ({ ...current, evaluations: current.evaluations.filter((item) => item.id !== evaluation.id) }))
    setNotice('ارزشیابی انتخاب‌شده حذف شد.')
  }

  function saveActivity(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedClass || !teacherRecord?.classIds.includes(classId) || !activityTitle.trim() || !activityDescription.trim()) { setNotice('برای انتشار فعالیت، عنوان، توضیحات و کلاس تخصیص‌یافته را بررسی کنید.'); return }
    updateData((current) => ({ ...current, news: [{ id: `news-${Date.now()}`, type: 'ویژه کلاس', classId, title: activityTitle.trim(), description: activityDescription.trim(), date: todayISO(), author: teacherName, attachment: activityAttachment ?? undefined }, ...current.news] }))
    setActivityTitle(''); setActivityDescription(''); setActivityAttachment(null); setNotice(`فعالیت برای ${selectedClass.name} در پیش‌نمایش ثبت شد.`)
  }

  function saveAchievement(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const badge = data.badges.find((item) => item.id === achievementBadge && item.active !== false)
    if (!selectedClass || !classStudents.some((student) => student.id === selectedStudent) || !badge) { setNotice('دانش‌آموز کلاس جاری و نشان را انتخاب کنید.'); return }
    if (data.achievements.some((item) => item.studentId === selectedStudent && (item.badgeId === badge.id || (!item.badgeId && item.badge === badge.icon && item.title === badge.name)))) { setNotice('این نشان قبلاً برای این دانش‌آموز ثبت شده است.'); return }
    updateData((current) => {
      const currentBadge = current.badges.find((item) => item.id === badge.id && item.active !== false)
      if (!currentBadge || !current.students.some((student) => student.id === selectedStudent && student.active && student.classId === classId) || !teacherRecord?.classIds.includes(classId)) return current
      if (current.achievements.some((item) => item.studentId === selectedStudent && (item.badgeId === currentBadge.id || (!item.badgeId && item.badge === currentBadge.icon && item.title === currentBadge.name)))) return current
      return { ...current, achievements: [{ id: `achievement-${Date.now()}`, studentId: selectedStudent, title: currentBadge.name, description: achievementDescription.trim(), badge: currentBadge.icon, badgeId: currentBadge.id, badgeImage: currentBadge.image, points: currentBadge.points, date: todayISO() }, ...current.achievements] }
    })
    setAchievementDescription(''); setNotice('نشان در پیش‌نمایش دانش‌آموز ثبت شد.')
  }

  function saveAttendance(finalized: boolean) {
    if (!selectedClass || !teacherRecord?.classIds.includes(classId)) { setNotice('این کلاس در فهرست کلاس‌های تخصیص‌یافته‌ی شما نیست.'); return }
    if (attendanceRecord?.finalized) { setNotice('حضور و غیاب این کلاس برای این روز قبلاً نهایی شده است.'); return }
    if (finalized && !attendanceReviewOpen) { setNotice('ابتدا فهرست حضور و غیاب را بازبینی کنید.'); return }
    if (finalized && missingAttendance.length) { setNotice(`برای ${missingAttendance.length} دانش‌آموز وضعیت انتخاب نشده است.`); setAttendanceReviewOpen(true); return }
    const entries = classStudents.flatMap((student) => {
      const status = attendanceStatus(student.id)
      return status ? [{ studentId: student.id, status }] : []
    })
    updateData((current) => {
      const record = { id: attendanceRecord?.id ?? `attendance-${attendanceDate}-${classId}`, date: attendanceDate, classId, teacherId, finalized, submittedAt: finalized ? new Date().toISOString() : undefined, entries }
      return { ...current, attendance: current.attendance.some((item) => item.date === attendanceDate && item.classId === classId) ? current.attendance.map((item) => item.date === attendanceDate && item.classId === classId ? record : item) : [record, ...current.attendance] }
    })
    setNotice(finalized ? 'حضور و غیاب این کلاس برای امروز نهایی شد و در گزارش مدیریت نمایش داده می‌شود.' : 'پیش‌نویس حضور و غیاب ذخیره شد.')
    if (finalized) setAttendanceReviewOpen(false)
  }

  function assignLesson(periodId: string, subject: string) {
    if (!teacherRecord?.classIds.includes(classId)) return
    if (subject && !subjects.includes(subject)) { setNotice('این درس غیرفعال است و برای تخصیص تازه در دسترس نیست.'); return }
    const period = data.periods.find((item) => item.id === periodId)
    if (!period) return
    updateData((current) => {
      const existing = current.timetable.find((item) => item.classId === classId && item.periodId === period.id)
      if (!subject) return { ...current, timetable: current.timetable.filter((item) => !(item.classId === classId && item.periodId === period.id)) }
      if (existing) return { ...current, timetable: current.timetable.map((item) => item.id === existing.id ? { ...item, subject, day: period.day } : item) }
      return { ...current, timetable: [...current.timetable, { id: `lesson-${Date.now()}`, classId, day: period.day, subject, periodId }] }
    })
    setNotice('درس این زنگ در برنامه‌ی کلاس به‌روز شد.')
  }

  const nav = [
    ['teacher-home', 'داشبورد'], ['teacher-students', 'دانش‌آموزان کلاس‌های من'], ['teacher-attendance', 'حضور و غیاب روزانه'], ['teacher-assignments', 'تکالیف و ارسال‌ها'], ['teacher-evaluations', 'ارزشیابی توصیفی'], ['teacher-timetable', 'برنامه هفتگی'], ['teacher-news', 'فعالیت‌ها و اخبار کلاس'], ['teacher-achievements', 'افتخارات دانش‌آموزان'], ['teacher-avatars', 'مدیریت تصویر پروفایل دانش‌آموزان'],
  ]

  return <main dir="rtl" className="dashboard-shell min-h-screen bg-[#F8F4F1] text-[#293B36]">
    <aside className="dashboard-sidebar fixed inset-y-0 right-0 z-30 hidden w-[270px] flex-col border-l border-[#EAE3E0] bg-white px-5 py-6 lg:flex"><div className="mb-9 flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#315C52] text-xl text-[#E7D7B8]">✦</span><div><p className="font-bold">رضوان دخت</p><p className="mt-1 text-[10px] text-[#958B8E]">کاربری دبیر</p></div></div><nav className="space-y-1">{nav.map(([id, label]) => <a key={id} href={`#${id}`} aria-current={activeNav === id ? 'page' : undefined} className={`block rounded-xl px-3 py-3 text-[12px] transition ${activeNav === id ? 'bg-[#315C52] font-semibold text-white' : 'text-[#68756F] hover:bg-[#F5EFED] hover:text-[#8D7180]'}`}>{label}</a>)}</nav><div className="mt-auto"><a href="#teacher-logout" className="block rounded-xl px-3 py-3 text-xs text-[#8D7180] hover:bg-[#F5EAF0]">↪ خروج از حساب</a><p className="px-3 text-[10px] text-[#A09298]">دسترسی محدود به کلاس‌های تخصیص‌یافته</p></div></aside>
    {menuOpen && <div className="dashboard-drawer fixed inset-0 z-40 bg-[#293B36]/35 lg:hidden" onClick={() => setMenuOpen(false)}><div id="dashboard-navigation" data-dashboard-drawer role="dialog" aria-modal="true" aria-label="ناوبری داشبورد" className="dashboard-drawer-panel h-full w-[min(84vw,310px)] overflow-y-auto bg-white p-5 shadow-2xl" onClick={(event) => event.stopPropagation()}><div className="mb-6 flex items-center justify-between"><span className="font-bold">ناوبری دبیر</span><button type="button" onClick={() => setMenuOpen(false)} aria-label="بستن منو">✕</button></div><nav className="space-y-1">{nav.map(([id, label]) => <a key={id} onClick={() => setMenuOpen(false)} href={`#${id}`} aria-current={activeNav === id ? 'page' : undefined} className={`block rounded-xl px-3 py-3 text-sm ${activeNav === id ? 'bg-[#315C52] font-semibold text-white' : 'text-[#52645D] hover:bg-[#F5EAF0]'}`}>{label}</a>)}<a href="#teacher-logout" onClick={() => setMenuOpen(false)} className="block rounded-xl px-3 py-3 text-sm text-[#8D7180]">خروج از حساب</a></nav></div></div>}
    <div className="dashboard-content min-h-screen lg:pr-[270px]">
      <header className="dashboard-header sticky top-0 z-20 border-b border-[#EAE3E0] bg-white/90 backdrop-blur-md"><div className="dashboard-header-row mx-auto flex max-w-[1500px] items-center gap-3 px-4 py-4 sm:px-7 lg:px-9"><button type="button" aria-label="باز کردن ناوبری" aria-expanded={menuOpen} aria-controls="dashboard-navigation" onClick={() => setMenuOpen(true)} className="grid h-10 w-10 place-items-center rounded-xl border border-[#EAE3E0] text-[#315C52] lg:hidden">☰</button><div className="min-w-0 flex-1"><p className="text-xs text-[#958B8E]">خوش آمدید، دبیر گرامی</p><h1 className="mt-1 text-base font-bold">کاربری دبیر</h1></div>{assignedClassOptions.length > 1 && <select aria-label="کلاس فعال دبیر" value={classId} onChange={(event) => { const nextClassId = event.target.value; setClassId(nextClassId); setSelectedStudent(data.students.find((student) => student.classId === nextClassId && student.active)?.id ?? ""); setAttendanceEntries({}); setAttendanceReviewOpen(false); setNotice("") }} className="max-w-40 rounded-lg border border-[#EAE3E0] bg-white px-2 py-2 text-[10px]">{assignedClassOptions.map((item) => <option key={item.id} value={item.id}>{item.grade} · {item.name}</option>)}</select>}<span className="grid h-10 w-10 place-items-center rounded-full bg-[#F1ECEF] text-sm font-bold text-[#8D7180]">ن</span><div className="hidden sm:block"><p className="text-xs font-semibold">{teacherName}</p><p className="mt-1 text-[10px] text-[#958B8E]">{data.classes.find((item) => item.id === classId)?.grade} · {data.classes.find((item) => item.id === classId)?.name}</p></div></div></header>
      <div className="dashboard-page mx-auto max-w-[1500px] space-y-6 px-4 py-6 sm:px-7 lg:px-9">
        <section id="teacher-home" className="scroll-mt-24 rounded-2xl bg-[#315C52] p-5 text-white sm:p-7"><p className="text-xs text-[#E7D7B8]">{selectedClass ? `${selectedClass.grade} · ${selectedClass.name}` : 'کلاسی تخصیص نیافته است'}</p><h2 className="mt-2 text-2xl font-bold">روز بخیر، {teacherName}</h2><p className="mt-2 text-xs text-white/75">نمای کلی فعالیت‌های آموزشی و کلاس‌های تخصیص‌یافته‌ی شما</p><div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4"><div className="rounded-xl bg-white/10 p-3"><p className="text-[10px] text-white/70">کلاس‌های تخصیص‌یافته</p><p className="mt-1 text-xl font-bold">{new Intl.NumberFormat('fa-IR').format(teacherClasses.length)}</p></div><div className="rounded-xl bg-white/10 p-3"><p className="text-[10px] text-white/70">دانش‌آموزان فعال</p><p className="mt-1 text-xl font-bold">{new Intl.NumberFormat('fa-IR').format(teacherStudents.length)}</p></div><div className="rounded-xl bg-white/10 p-3"><p className="text-[10px] text-white/70">تکالیف فعال</p><p className="mt-1 text-xl font-bold">{new Intl.NumberFormat('fa-IR').format(activeAssignments.length)}</p></div><div className="rounded-xl bg-white/10 p-3"><p className="text-[10px] text-white/70">ارسال در انتظار بررسی</p><p className="mt-1 text-xl font-bold">{new Intl.NumberFormat('fa-IR').format(pendingReviewCount)}</p></div></div><div className="mt-5 flex flex-wrap gap-2"><a href="#teacher-attendance" className="rounded-xl bg-white px-3 py-2 text-[10px] font-semibold text-[#315C52]">ثبت حضور و غیاب</a><a href="#teacher-assignments" className="rounded-xl border border-white/30 px-3 py-2 text-[10px] text-white">ایجاد تکلیف</a><a href="#teacher-evaluations" className="rounded-xl border border-white/30 px-3 py-2 text-[10px] text-white">ثبت ارزشیابی</a></div></section>
        <Panel id="teacher-recent" title="فعالیت‌های اخیر و یادآوری‌ها" caption="خبرهای مدرسه و کلاس جاری، همراه با نزدیک‌ترین مهلت تکلیف."><div className="grid gap-4 lg:grid-cols-2"><div className="space-y-2">{recentClassActivities.map((activity) => <button type="button" key={activity.id} onClick={() => setSelectedAnnouncement(activity)} className="w-full cursor-pointer rounded-xl border border-[#EEE6E5] bg-[#FCFAF8] p-3 text-right transition hover:border-[#D9B9C5]"><div className="flex justify-between gap-2"><h3 className="text-[10px] font-semibold">{activity.title}</h3><span className="shrink-0 text-[9px] text-[#958B8E]">{formatPersianDate(activity.date)}</span></div><p className="mt-1 line-clamp-2 text-[9px] leading-5 text-[#82767B]">{activity.description}</p><p className="mt-1 text-[9px] text-[#8D7180]">{activity.type === 'مدرسه‌ای' ? 'اطلاعیه‌ی مدرسه' : `ویژه‌ی ${selectedClass?.name ?? 'کلاس جاری'}`}</p><span className="mt-1 inline-block text-[9px] font-semibold text-[#315C52]">مشاهده جزئیات</span></button>)}{recentClassActivities.length === 0 && <p className="rounded-xl bg-[#FCFAF8] p-3 text-[10px] text-[#958B8E]">فعالیت تازه‌ای برای این کلاس ثبت نشده است.</p>}</div><div className="rounded-xl bg-[#F8F4F1] p-4"><p className="text-[10px] font-semibold">نزدیک‌ترین مهلت</p>{nextAssignment ? <><h3 className="mt-2 text-sm font-bold">{nextAssignment.title}</h3><p className="mt-1 text-[10px] text-[#68756F]">{nextAssignment.subject} · {formatPersianDate(nextAssignment.deadline)}</p><a href="#teacher-assignments" className="mt-3 inline-block rounded-lg bg-white px-3 py-2 text-[9px] font-semibold text-[#315C52]">رفتن به تکلیف</a></> : <p className="mt-2 text-[10px] text-[#958B8E]">مهلت تکلیف فعالی ثبت نشده است.</p>}</div></div></Panel>
<Panel id="teacher-attendance" title="ثبت حضور و غیاب روزانه" caption="برای هر دانش‌آموز دقیقاً یک وضعیت انتخاب کنید. ثبت نهایی فقط یک بار برای هر کلاس و روز انجام می‌شود.">
          {!selectedClass ? <p className="rounded-xl bg-[#F8F4F1] p-4 text-xs text-[#8D7180]">کلاسی به این دبیر تخصیص نیافته است.</p> : <>
            <div className="mb-4 flex flex-wrap items-end gap-3"><Field label="تاریخ ثبت"><PersianDatePicker value={attendanceDate} onChange={(value) => { setAttendanceDate(value); setAttendanceEntries({}); setAttendanceReviewOpen(false); setNotice('') }}/></Field><span className="rounded-lg bg-[#F8F4F1] px-3 py-2 text-[10px]">{selectedClass.grade} · {selectedClass.name}</span>{attendanceRecord?.finalized && <span className="rounded-lg bg-[#EAF1EC] px-3 py-2 text-[10px] text-[#52786B]">این روز قبلاً نهایی شده است</span>}</div>
            <div className="table-scroll overflow-x-auto rounded-xl border border-[#EAE3E0]" role="region" aria-label="جدول حضور و غیاب" tabIndex={0}><table className="w-full min-w-[520px] text-right text-xs"><thead className="bg-[#FCFAF8] text-[10px] text-[#68756F]"><tr><th className="w-14 px-3 py-3">ردیف</th><th className="min-w-40 px-3 py-3">نام و نام خانوادگی</th><th className="px-3 py-3 text-right">وضعیت حضور و غیاب</th></tr></thead><tbody>{classStudents.map((student, index) => { const status = attendanceStatus(student.id); return <tr id={`attendance-row-${student.id}`} key={student.id} tabIndex={-1} className="border-t border-[#EEE6E5] focus:outline focus:outline-2 focus:outline-[#D9B9C5]"><td className="px-3 py-3 text-[#958B8E]">{new Intl.NumberFormat('fa-IR').format(index + 1)}</td><td className="whitespace-nowrap px-3 py-3 font-semibold">{student.name}</td><td className="px-3 py-2"><div role="radiogroup" aria-label={`وضعیت حضور و غیاب ${student.name}`} className="flex flex-wrap items-center justify-center gap-1.5">{([ ['present', 'حاضر'], ['absent', 'غایب'], ['excused', 'غیبت موجه'] ] as const).map(([value, label]) => <label key={value} className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10px] transition ${status === value ? 'bg-[#315C52] font-semibold text-white' : 'bg-[#F8F4F1] text-[#68756F] hover:bg-[#F1ECEF]'} ${attendanceRecord?.finalized ? 'cursor-not-allowed opacity-60' : ''}`}><input className="sr-only" type="radio" name={`attendance-${student.id}`} aria-label={`${label} · ${student.name}`} value={value} checked={status === value} disabled={attendanceRecord?.finalized} onChange={() => { setAttendanceEntries((current) => ({ ...current, [student.id]: value })); setNotice('') }}/><span aria-hidden="true" className={`h-3 w-3 rounded-full border ${status === value ? 'border-white bg-white shadow-[inset_0_0_0_3px_#315C52]' : 'border-current'}`}/>{label}</label>)}</div></td></tr>})}{classStudents.length === 0 && <tr><td colSpan={3} className="p-6 text-center text-[#958B8E]">برای این کلاس دانش‌آموز فعالی ثبت نشده است.</td></tr>}</tbody></table></div>
            {attendanceReviewOpen && <div className="mt-4 rounded-xl border border-[#D9B9C5] bg-[#FCFAF8] p-4"><h3 className="text-xs font-bold">بازبینی نهایی حضور و غیاب</h3><div className="mt-3 max-h-56 space-y-2 overflow-y-auto">{classStudents.map((student) => <p key={student.id} className="flex justify-between gap-3 rounded-lg bg-white px-3 py-2 text-[10px]"><span>{student.name}</span><b className={attendanceStatus(student.id) ? 'text-[#315C52]' : 'text-[#8D7180]'}>{attendanceStatus(student.id) ? ({ present: 'حاضر', absent: 'غایب', excused: 'غیبت موجه' } as const)[attendanceStatus(student.id)!] : 'انتخاب نشده'}</b></p>)}</div>{missingAttendance.length > 0 && <div role="alert" className="mt-3 rounded-xl border border-[#D9B9C5] bg-[#FBF6F8] p-3"><p className="text-[10px] font-semibold text-[#8D7180]">برای ثبت نهایی، وضعیت این {new Intl.NumberFormat('fa-IR').format(missingAttendance.length)} دانش‌آموز انتخاب نشده است:</p><div className="mt-2 flex flex-wrap gap-2">{missingAttendance.map((student) => <button key={student.id} type="button" onClick={() => { const row = document.getElementById(`attendance-row-${student.id}`); row?.scrollIntoView({ behavior: 'smooth', block: 'center' }); row?.querySelector<HTMLInputElement>('input[type="radio"]')?.focus() }} className="rounded-full bg-white px-3 py-1.5 text-[10px] font-semibold text-[#8D7180] underline decoration-dotted underline-offset-2">{student.name} · رفتن به ردیف</button>)}</div></div>}<button type="button" disabled={Boolean(attendanceRecord?.finalized) || missingAttendance.length > 0 || !classStudents.length} onClick={() => saveAttendance(true)} className="mt-3 rounded-xl bg-[#315C52] px-4 py-2.5 text-[10px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">تأیید و ثبت نهایی</button></div>}
            {missingAttendance.length > 0 && <p className="mt-3 text-[10px] text-[#8D7180]">برای ثبت نهایی، وضعیت {new Intl.NumberFormat('fa-IR').format(missingAttendance.length)} دانش‌آموز را انتخاب کنید.</p>}
            <div className="mt-4 flex flex-wrap gap-2"><button type="button" disabled={Boolean(attendanceRecord?.finalized) || !classStudents.length} onClick={() => saveAttendance(false)} className="rounded-xl border border-[#EAE3E0] px-4 py-2.5 text-[10px] font-semibold text-[#52645D] disabled:opacity-50">ذخیره پیش‌نویس</button><button type="button" disabled={Boolean(attendanceRecord?.finalized) || !classStudents.length} onClick={() => setAttendanceReviewOpen((open) => !open)} className="rounded-xl bg-[#315C52] px-4 py-2.5 text-[10px] font-semibold text-white disabled:opacity-50">{attendanceReviewOpen ? 'بستن بازبینی' : 'بازبینی و ثبت نهایی'}</button></div>
          </>}
        </Panel>
        {attachmentError && <p role="alert" className="rounded-lg bg-[#F5EAF0] px-3 py-2 text-[10px] text-[#8D7180]">{attachmentError}</p>}{notice && <div role="status" className="rounded-xl border border-[#D9B9C5] bg-[#F5EAF0] px-4 py-3 text-xs text-[#765D6A]">{notice} <button type="button" onClick={() => setNotice('')} className="mr-2 font-bold">بستن</button></div>}
        <Panel id="teacher-students" title="دانش‌آموزان کلاس‌های من" caption="فقط پرونده‌های دانش‌آموزان فعالِ کلاس انتخاب‌شده نمایش داده می‌شود. اطلاعات در سایر بخش‌های مدرسه نیز از همین پرونده مشترک خوانده می‌شود.">{!selectedClass ? <p className="rounded-xl bg-[#F8F4F1] p-4 text-xs text-[#8D7180]">کلاسی به این دبیر تخصیص نیافته است.</p> : <div className="max-h-[560px] overflow-y-auto rounded-xl border border-[#EAE3E0]"><div className="divide-y divide-[#EEE6E5]">{classStudents.map((student) => { const studentEvaluations = data.evaluations.filter((item) => item.studentId === student.id); return <article key={student.id} className="flex flex-wrap items-center gap-3 p-3"><StudentAvatar studentId={student.id} className="h-11 w-11"/><div className="min-w-40 flex-1"><p className="text-xs font-semibold">{student.name}</p><p className="mt-1 text-[10px] text-[#958B8E]">کد {student.studentCode} · {selectedClass.grade} · {selectedClass.name}</p></div><div className="flex flex-wrap gap-1.5">{studentEvaluations.slice(0, 3).map((evaluation) => <span key={evaluation.id} className="rounded-full bg-[#F8F4F1] px-2 py-1 text-[9px]">{evaluation.subject}: {evaluation.level}</span>)}{studentEvaluations.length === 0 && <span className="text-[9px] text-[#A09298]">هنوز ارزشیابی ثبت نشده</span>}</div><a href="#teacher-evaluations" onClick={() => setSelectedStudent(student.id)} className="rounded-lg border border-[#EAE3E0] px-3 py-2 text-[9px] text-[#315C52]">پرونده آموزشی</a></article>})}{classStudents.length === 0 && <p className="p-8 text-center text-xs text-[#958B8E]">دانش‌آموز فعالی برای این کلاس ثبت نشده است.</p>}</div></div>}</Panel>
        <Panel id="teacher-assignments" title="تکالیف و ارسال‌های دانش‌آموزان" caption="برای مرور اطلاعات کامل، کارت تکلیف را انتخاب کنید."><form onSubmit={publishAssignment} className="mb-6 grid grid-cols-1 gap-3 rounded-xl bg-[#F8F4F1] p-4 md:grid-cols-2"><Field label="عنوان تکلیف"><TextInput required value={assignmentTitle} onChange={(event) => setAssignmentTitle(event.target.value)} placeholder="مثلاً تمرین فصل پنجم"/></Field><Field label="درس"><Select value={evaluationSubject} onChange={(event) => setEvaluationSubject(event.target.value)}>{subjects.map((subject) => <option key={subject}>{subject}</option>)}</Select></Field><Field label="مهلت انجام"><PersianDatePicker value={assignmentDeadline} onChange={setAssignmentDeadline}/></Field><Field label="توضیحات و دستور کامل"><TextArea required rows={3} value={assignmentDescription} onChange={(event) => setAssignmentDescription(event.target.value)} placeholder="دانش‌آموزان چه کاری انجام دهند؟"/></Field><Field label="پیوست‌ها · PDF یا تصویر، حداکثر ۲ مگابایت برای هر فایل"><FileUploadControl label="افزودن پیوست" accept="application/pdf,image/jpeg,image/png,image/webp" multiple onChange={(event) => chooseAssignmentFiles(event, (files) => setAssignmentAttachments((current) => [...current, ...files]))}/>{assignmentAttachments.map((file, index) => <span key={`${file.name}-${index}`} className="mt-1 mr-2 inline-flex items-center gap-1 text-[9px]">{file.name}<button type="button" aria-label={`حذف ${file.name}`} onClick={() => setAssignmentAttachments((current) => current.filter((_, fileIndex) => fileIndex !== index))} className="text-[#8D7180]">×</button></span>)}</Field><div className="md:col-span-2"><button className="rounded-xl bg-[#315C52] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#293B36]">انتشار برای کلاس انتخاب‌شده</button><span className="mr-3 text-[10px] text-[#958B8E]">فقط دانش‌آموزان کلاس تخصیص‌یافته</span></div></form>
          <div className="grid gap-3 sm:grid-cols-2">{assignments.map((assignment) => <button key={assignment.id} type="button" onClick={() => setSelectedAssignmentId(assignment.id)} className="flex min-h-24 w-full items-center justify-between gap-4 rounded-xl border border-[#EAE3E0] bg-white p-4 text-right transition hover:border-[#D9B9C5] hover:bg-[#FCFAF8] focus:outline-none focus:ring-2 focus:ring-[#D9B9C5]"><span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold">{assignment.title}</span><span className="mt-2 block text-[10px] text-[#8D7180]">{assignment.subject}</span><span className="mt-2 block text-[9px] text-[#958B8E]">انتشار: {formatPersianDate(assignment.publishedAt)} · مهلت: {formatPersianDate(assignment.deadline)}</span></span><span className="shrink-0 rounded-full bg-[#EAF1EC] px-3 py-2 text-[9px] text-[#52786B]">{data.classes.find((item) => item.id === assignment.classId)?.name ?? 'کلاس'}</span></button>)}</div>
        </Panel>
        <Panel id="teacher-evaluations" title="ارزشیابی توصیفی" caption="برای مشاهده و مدیریت ارزشیابی‌های هر دانش‌آموز، نمایه‌ی او را انتخاب کنید."><form onSubmit={saveEvaluation} className="grid grid-cols-1 gap-3 md:grid-cols-2"><Field label="دانش‌آموز"><Select value={selectedStudent} onChange={(event) => setSelectedStudent(event.target.value)}>{classStudents.map((student) => <option value={student.id} key={student.id}>{student.name}</option>)}</Select></Field><Field label="درس"><Select value={evaluationSubject} onChange={(event) => setEvaluationSubject(event.target.value)}>{subjects.map((subject) => <option key={subject}>{subject}</option>)}</Select></Field><Field label="سطح ارزشیابی"><Select value={evaluationLevel} onChange={(event) => setEvaluationLevel(event.target.value as EvaluationLevel)}>{EVALUATION_LEVELS.map((level) => <option key={level}>{level}</option>)}</Select></Field><Field label="توضیح دلگرم‌کننده"><TextInput value={evaluationComment} onChange={(event) => setEvaluationComment(event.target.value)} placeholder="یک نکته‌ی روشن و کمک‌کننده"/></Field><div className="md:col-span-2"><button className="rounded-xl bg-[#315C52] px-4 py-2.5 text-xs font-semibold text-white">ثبت ارزشیابی</button></div></form><div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{evaluationStudentGroups.map((studentId) => { const student = data.students.find((item) => item.id === studentId); if (!student) return null; return <button key={studentId} type="button" onClick={() => setSelectedEvaluationStudentId(studentId)} className="flex items-center gap-3 rounded-xl border border-[#EEE6E5] bg-white p-3 text-right transition hover:border-[#D9B9C5] hover:bg-[#FCFAF8]"><StudentAvatar studentId={student.id} className="h-12 w-12"/><span className="text-xs font-semibold">{student.name}</span></button>})}{evaluationStudentGroups.length === 0 && <p className="col-span-full rounded-xl bg-[#FCFAF8] p-4 text-[10px] text-[#958B8E]">هنوز ارزشیابی توصیفی ثبت نشده است.</p>}</div></Panel>
        <Panel id="teacher-timetable" title="برنامه هفتگی" caption="زنگ‌ها و ساختار روزها را مدیریت مدرسه تعیین می‌کند؛ شما فقط درس هر زنگ موجود را انتخاب می‌کنید.">{!selectedClass ? <p className="rounded-xl bg-[#F8F4F1] p-4 text-xs text-[#8D7180]">کلاسی به این دبیر تخصیص نیافته است.</p> : <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">{days.map((day) => { const periods = data.periods.filter((period) => period.day === day).sort((a, b) => a.number - b.number); return <article key={day} className="rounded-xl bg-[#FCFAF8] p-3"><p className="mb-2 text-xs font-bold">{day}</p><div className="space-y-2">{periods.map((period) => { const lesson = data.timetable.find((item) => item.classId === classId && item.periodId === period.id); const archivedSubject = lesson?.subject && !subjects.includes(lesson.subject) ? lesson.subject : ''; return <div key={period.id} className="flex items-center gap-2 rounded-lg bg-white px-3 py-2 text-[10px]"><span className="w-14 shrink-0 text-[#958B8E]">زنگ {period.number}</span><Select aria-label={`${day} زنگ ${period.number} درس`} value={lesson?.subject ?? ''} onChange={(event) => assignLesson(period.id, event.target.value)}><option value="">بدون درس · نیازمند تخصیص</option>{archivedSubject && <option value={archivedSubject} disabled>{archivedSubject} · غیرفعال (ثبت قبلی)</option>}{subjects.map((subject) => <option key={subject}>{subject}</option>)}</Select></div>})}{periods.length === 0 && <p className="text-[9px] text-[#958B8E]">مدیریت برای این روز زنگی تعریف نکرده است.</p>}</div></article>})}</div>}</Panel>
        <Panel id="teacher-news" title="فعالیت‌ها و اخبار کلاس" caption={`این فعالیت فقط برای دانش‌آموزان و خانواده‌های ${selectedClass?.name ?? 'کلاس جاری'} نمایش داده می‌شود.`}><form onSubmit={saveActivity} className="grid grid-cols-1 gap-3 md:grid-cols-2"><Field label="عنوان فعالیت"><TextInput required value={activityTitle} onChange={(event) => setActivityTitle(event.target.value)} placeholder="عنوان خبر کلاس"/></Field><Field label="توضیح کوتاه"><TextArea required rows={2} value={activityDescription} onChange={(event) => setActivityDescription(event.target.value)} placeholder="جزئیات فعالیت یا رویداد"/></Field><Field label="پیوست اختیاری · PDF یا تصویر"><FileUploadControl label="افزودن پیوست" accept="application/pdf,image/jpeg,image/png,image/webp" onChange={(event) => chooseAttachment(event, setActivityAttachment)}/>{activityAttachment && <span className="mt-1 block text-[9px]">{activityAttachment.name}</span>}</Field><button className="w-fit self-end rounded-xl bg-[#315C52] px-4 py-2.5 text-xs font-semibold text-white">انتشار برای کلاس من</button></form><div className="mt-4 space-y-2">{data.news.filter((item) => item.type === 'ویژه کلاس' && item.classId === classId).map((item) => <article key={item.id} className="rounded-xl border border-[#EEE6E5] p-3"><div className="flex flex-wrap justify-between gap-2"><p className="text-xs font-semibold">{item.title}</p><span className="text-[9px] text-[#958B8E]">{formatPersianDate(item.date)} · ویژه کلاس</span></div><p className="mt-1 text-[10px] text-[#82767B]">{item.description}</p>{item.attachment && <a className="mt-2 inline-block text-[9px] font-semibold text-[#315C52]" href={item.attachment.dataUrl} download={item.attachment.name}>دانلود پیوست {item.attachment.name}</a>}</article>)}</div></Panel>
        <Panel id="teacher-achievements" title="افتخارات دانش‌آموزان" caption="نشان‌های تعریف‌شده‌ی مدرسه را به دانش‌آموزان کلاس جاری اختصاص دهید؛ هر نشان برای هر دانش‌آموز فقط یک بار ثبت می‌شود."><form onSubmit={saveAchievement} className="grid grid-cols-1 gap-3 md:grid-cols-2"><Field label="دانش‌آموز"><Select value={selectedStudent} onChange={(event) => setSelectedStudent(event.target.value)}>{classStudents.map((student) => <option value={student.id} key={student.id}>{student.name}</option>)}</Select></Field><Field label="نشان در دسترس"><Select value={achievementBadge} onChange={(event) => setAchievementBadge(event.target.value)}>{badges.map((badge) => <option key={badge.id} value={badge.id}>{badge.icon} {badge.name} · {new Intl.NumberFormat('fa-IR').format(badge.points)} امتیاز</option>)}</Select></Field><Field label="توضیح افتخار"><TextInput value={achievementDescription} onChange={(event) => setAchievementDescription(event.target.value)} placeholder="دلیل دریافت این نشان"/></Field><button disabled={!classStudents.length} className="w-fit self-end rounded-xl bg-[#315C52] px-4 py-2.5 text-xs font-semibold text-white disabled:opacity-50">ثبت نشان</button></form><div className="mt-4 flex flex-wrap gap-2">{data.achievements.filter((item) => classStudents.some((student) => student.id === item.studentId)).map((item) => <span key={item.id} className="rounded-xl bg-[#F8F4F1] px-3 py-2 text-[10px]">{item.badge} {data.students.find((student) => student.id === item.studentId)?.name} · {item.title}{item.points ? ` · ${new Intl.NumberFormat('fa-IR').format(item.points)} امتیاز` : ''}</span>)}</div></Panel>
        <Panel id="teacher-assignment-management" title="مدیریت تکالیف منتشرشده" caption="تکلیف‌های غیرفعال نیز برای مرور ارسال‌ها در این فهرست باقی می‌مانند.">
          <div className="space-y-3">{teacherAssignments.map((assignment) => <article key={assignment.id} className="rounded-xl border border-[#EAE3E0] bg-[#FCFAF8] p-3"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold">{assignment.title}</p><p className="mt-1 text-[10px] text-[#958B8E]">{data.classes.find((item) => item.id === assignment.classId)?.name} · {assignment.subject} · {assignment.active === false ? 'بسته‌شده' : 'فعال'}</p></div><div className="flex gap-2">{assignment.active !== false && <button type="button" onClick={() => beginEditAssignment(assignment)} className="rounded-lg border border-[#EAE3E0] bg-white px-3 py-2 text-[10px] text-[#315C52]">ویرایش</button>}{assignment.active !== false && <button type="button" onClick={() => closeAssignment(assignment)} className="rounded-lg bg-[#F5EAF0] px-3 py-2 text-[10px] text-[#8D7180]">بستن تکلیف</button>}</div></div>{editingAssignmentId === assignment.id && <form onSubmit={saveAssignmentEdit} className="mt-3 grid gap-2 border-t border-[#EAE3E0] pt-3 sm:grid-cols-2"><Field label="عنوان"><TextInput required value={editTitle} onChange={(event) => setEditTitle(event.target.value)}/></Field><Field label="کلاس"><Select value={editClassId} onChange={(event) => setEditClassId(event.target.value)}>{assignedClassOptions.map((item) => <option key={item.id} value={item.id}>{item.grade} · {item.name}</option>)}</Select></Field><Field label="درس"><Select value={editSubject} onChange={(event) => setEditSubject(event.target.value)}>{subjects.map((item) => <option key={item}>{item}</option>)}</Select></Field><Field label="مهلت"><PersianDatePicker value={editDeadline} onChange={setEditDeadline}/></Field><Field label="توضیحات"><TextArea required rows={3} value={editDescription} onChange={(event) => setEditDescription(event.target.value)}/></Field><Field label="پیوست‌های تکلیف · PDF یا تصویر"><FileUploadControl label="افزودن پیوست" accept="application/pdf,image/jpeg,image/png,image/webp" multiple onChange={(event) => chooseAssignmentFiles(event, (files) => setEditAssignmentAttachments((current) => [...current, ...files]))}/><div className="mt-2 flex flex-wrap gap-2">{editAssignmentAttachments.map((file, index) => <span key={`${file.name}-${index}`} className="inline-flex items-center gap-2 rounded-lg bg-white px-2 py-1 text-[9px]">{file.name}<button type="button" onClick={() => setEditAssignmentAttachments((current) => current.filter((_, fileIndex) => fileIndex !== index))} aria-label={`حذف ${file.name}`} className="text-[#8D7180]">×</button></span>)}</div></Field><div className="sm:col-span-2 flex gap-2"><button className="rounded-lg bg-[#315C52] px-3 py-2 text-[10px] text-white">ذخیره تغییرات</button><button type="button" onClick={() => setEditingAssignmentId('')} className="rounded-lg border px-3 py-2 text-[10px]">انصراف</button></div></form>}</article>)}</div>
        </Panel>
        <Panel id="teacher-activity-management" title="مدیریت فعالیت‌های کلاس" caption="فقط فعالیت‌هایی که با حساب همین دبیر منتشر شده‌اند قابل ویرایش یا حذف هستند.">
          <div className="space-y-3">{data.news.filter((item) => item.type === 'ویژه کلاس' && item.author === teacherName && !!item.classId && teacherRecord?.classIds.includes(item.classId)).map((activity) => <article key={activity.id} className="rounded-xl border border-[#EAE3E0] p-3"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold">{activity.title}</p><p className="mt-1 text-[10px] text-[#958B8E]">{data.classes.find((item) => item.id === activity.classId)?.name} · {formatPersianDate(activity.date)}</p></div><div className="flex gap-2"><button type="button" onClick={() => beginEditActivity(activity)} className="rounded-lg border border-[#EAE3E0] bg-white px-3 py-2 text-[10px] text-[#315C52]">ویرایش</button><button type="button" onClick={() => deleteActivity(activity)} className="rounded-lg bg-[#F5EAF0] px-3 py-2 text-[10px] text-[#8D7180]">حذف</button></div></div><p className="mt-2 text-[10px] leading-5 text-[#82767B]">{activity.description}</p>{activity.attachment && <a className="mt-2 inline-block text-[9px] text-[#315C52]" href={activity.attachment.dataUrl} download={activity.attachment.name}>{activity.attachment.name}</a>}{editingActivityId === activity.id && <form onSubmit={saveActivityEdit} className="mt-3 grid gap-2 border-t border-[#EAE3E0] pt-3 sm:grid-cols-2"><Field label="عنوان"><TextInput required value={editTitle} onChange={(event) => setEditTitle(event.target.value)}/></Field><Field label="کلاس"><Select value={editClassId} onChange={(event) => setEditClassId(event.target.value)}>{assignedClassOptions.map((item) => <option key={item.id} value={item.id}>{item.grade} · {item.name}</option>)}</Select></Field><Field label="توضیحات"><TextArea required rows={3} value={editDescription} onChange={(event) => setEditDescription(event.target.value)}/></Field><Field label="جایگزینی پیوست"><FileUploadControl label="جایگزینی پیوست" accept="application/pdf,image/jpeg,image/png,image/webp" onChange={(event) => chooseAttachment(event, setEditAttachment)}/>{editAttachment && <span className="text-[9px]">{editAttachment.name}</span>}{activity.attachment && <label className="mt-2 flex items-center gap-2 text-[9px]"><input type="checkbox" checked={removeEditAttachment} onChange={(event) => setRemoveEditAttachment(event.target.checked)}/>حذف پیوست فعلی</label>}</Field><div className="sm:col-span-2 flex gap-2"><button className="rounded-lg bg-[#315C52] px-3 py-2 text-[10px] text-white">ذخیره تغییرات</button><button type="button" onClick={() => setEditingActivityId('')} className="rounded-lg border px-3 py-2 text-[10px]">انصراف</button></div></form>}</article>)}{data.news.filter((item) => item.type === 'ویژه کلاس' && item.author === teacherName && !!item.classId && teacherRecord?.classIds.includes(item.classId)).length === 0 && <p className="text-xs text-[#958B8E]">فعالیتی برای مدیریت وجود ندارد.</p>}</div>
        </Panel>
        <section id="teacher-avatars" className="scroll-mt-24"><StudentProfileManager key={classId} allowedStudentIds={classStudents.map((student) => student.id)}/></section>
        <footer id="teacher-logout" className="pb-5 text-center text-[10px] text-[#A09298]">پیش‌نمایش دبیر · همه تغییرها نمونه‌ای و محدود به نشست جاری این برگه هستند.</footer>
      </div>
    </div>
    {selectedAssignment && <AssignmentDetailsDialog assignment={selectedAssignment} classLabel={data.classes.find((item) => item.id === selectedAssignment.classId)?.name ?? 'کلاس'} students={data.students.filter((student) => student.classId === selectedAssignment.classId && (student.active || selectedAssignment.submissions.some((item) => item.studentId === student.id)))} onClose={() => setSelectedAssignmentId('')} onReview={(studentId) => setReviewTarget({ assignmentId: selectedAssignment.id, studentId })} onEdit={() => { beginEditAssignment(selectedAssignment); setSelectedAssignmentId(''); requestAnimationFrame(() => document.getElementById('teacher-assignment-management')?.scrollIntoView({ behavior: 'smooth' })) }} onCloseAssignment={() => closeAssignment(selectedAssignment)}/>}
    {selectedEvaluationStudent && <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#293B36]/55 p-3 sm:p-6" onClick={() => { setSelectedEvaluationStudentId(''); setEditingEvaluationId('') }}><section role="dialog" aria-modal="true" aria-labelledby="teacher-evaluation-detail-title" onClick={(event) => event.stopPropagation()} className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7"><header className="flex items-center justify-between gap-4 border-b border-[#EEE6E5] pb-4"><div className="flex items-center gap-3"><StudentAvatar studentId={selectedEvaluationStudent.id} className="h-12 w-12"/><div><p className="text-[10px] text-[#8D7180]">پرونده ارزشیابی دانش‌آموز</p><h2 id="teacher-evaluation-detail-title" className="mt-1 text-base font-bold">{selectedEvaluationStudent.name}</h2></div></div><button type="button" onClick={() => { setSelectedEvaluationStudentId(''); setEditingEvaluationId('') }} className="rounded-xl border border-[#EAE3E0] px-3 py-2 text-xs text-[#8D7180]">بستن</button></header><div className="mt-4 space-y-3">{authorizedEvaluations.filter((item) => item.studentId === selectedEvaluationStudent.id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map((item) => <article key={item.id} className="rounded-xl border border-[#EAE3E0] bg-[#FCFAF8] p-4"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="text-sm font-bold">{item.subject}</h3><span className="mt-2 inline-flex rounded-full bg-[#F5EAF0] px-2.5 py-1 text-[9px] text-[#8D7180]">{item.level}</span><p className="mt-2 whitespace-pre-wrap text-xs leading-6 text-[#68756F]">{item.comment || 'متن توضیحی ثبت نشده است.'}</p><p className="mt-2 text-[9px] text-[#958B8E]">تاریخ: {formatPersianDate(item.updatedAt)} · دبیر: {item.teacher}</p></div><div className="flex gap-2"><button type="button" onClick={() => { if (!canManageEvaluation(item)) { setNotice('اجازه‌ی ویرایش این ارزشیابی را ندارید.'); return } setEditingEvaluationId(item.id); setEditEvaluationLevel(item.level); setEditEvaluationComment(item.comment) }} className="rounded-lg border border-[#EAE3E0] bg-white px-3 py-2 text-[9px] text-[#315C52]">ویرایش</button><button type="button" onClick={() => deleteEvaluation(item)} className="rounded-lg bg-[#F5EAF0] px-3 py-2 text-[9px] text-[#8D7180]">حذف</button></div></div>{editingEvaluationId === item.id && <form onSubmit={(event) => saveEvaluationEdit(event, item.id)} className="mt-4 grid gap-3 border-t border-[#EAE3E0] pt-4 sm:grid-cols-2"><Field label="سطح ارزشیابی"><Select value={editEvaluationLevel} onChange={(event) => setEditEvaluationLevel(event.target.value as EvaluationLevel)}>{EVALUATION_LEVELS.map((level) => <option key={level}>{level}</option>)}</Select></Field><Field label="متن ارزشیابی"><TextArea rows={2} value={editEvaluationComment} onChange={(event) => setEditEvaluationComment(event.target.value)}/></Field><div className="sm:col-span-2 flex gap-2"><button className="rounded-lg bg-[#315C52] px-3 py-2 text-[10px] text-white">ذخیره تغییرات</button><button type="button" onClick={() => setEditingEvaluationId('')} className="rounded-lg border px-3 py-2 text-[10px]">انصراف</button></div></form>}</article>)}{authorizedEvaluations.every((item) => item.studentId !== selectedEvaluationStudent.id) && <p className="rounded-xl bg-[#FCFAF8] p-4 text-xs text-[#958B8E]">ارزشیابی قابل مدیریتی برای این دانش‌آموز باقی نمانده است.</p>}</div></section></div>}
    {reviewAssignment && reviewStudent && reviewSubmission && reviewAssignment.teacherId === teacherId && teacherRecord?.classIds.includes(reviewAssignment.classId) && reviewStudent.classId === reviewAssignment.classId && <SubmissionReviewDialog key={`${reviewAssignment.id}:${reviewStudent.id}`} assignment={reviewAssignment} student={reviewStudent} submission={reviewSubmission} classLabel={data.classes.find((item) => item.id === reviewAssignment.classId)?.name ?? 'کلاس'} onClose={() => setReviewTarget(null)} onSave={saveReview}/>}
    {selectedAnnouncement && <AnnouncementDetailDialog announcement={selectedAnnouncement} onClose={() => setSelectedAnnouncement(null)}/>}
  </main>
}
























