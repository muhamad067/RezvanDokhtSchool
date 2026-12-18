import { useMemo, useState } from 'react'
import { EVALUATION_LEVELS, useSchoolMockData } from '../data/schoolMockData'
import { StudentAvatar } from '../components/StudentProfileManager'
import { formatPersianDate } from '../utils/persianDate'

type RecordType = 'all' | 'numeric' | 'descriptive'

export default function AdminGradesEvaluations() {
  const [data] = useSchoolMockData()
  const [classFilter, setClassFilter] = useState('all')
  const [studentFilter, setStudentFilter] = useState('all')
  const [subjectFilter, setSubjectFilter] = useState('all')
  const [teacherFilter, setTeacherFilter] = useState('all')
  const [recordType, setRecordType] = useState<RecordType>('all')

  const allStudents = data.students
  const subjects = [...new Set(data.evaluations.map((evaluation) => evaluation.subject))].sort((a, b) => a.localeCompare(b, 'fa'))
  const teachers = [...new Set(data.evaluations.map((evaluation) => evaluation.teacher))].sort((a, b) => a.localeCompare(b, 'fa'))
  const visibleEvaluations = useMemo(() => {
    if (recordType === 'numeric') return []
    return data.evaluations.filter((evaluation) => {
      const student = data.students.find((item) => item.id === evaluation.studentId)
      if (!student) return false
      return (classFilter === 'all' || student.classId === classFilter)
        && (studentFilter === 'all' || student.id === studentFilter)
        && (subjectFilter === 'all' || evaluation.subject === subjectFilter)
        && (teacherFilter === 'all' || evaluation.teacher === teacherFilter)
    }).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }, [data.evaluations, data.students, classFilter, studentFilter, subjectFilter, teacherFilter, recordType])

  const selectClass = (value: string) => {
    setClassFilter(value)
    setStudentFilter('all')
  }

  return <section className="space-y-5">
    <header className="rounded-2xl border border-[#EAE3E0] bg-white p-5 sm:p-6">
      <h2 className="text-lg font-bold text-[#293B36]">نمرات و ارزشیابی</h2>
      <p className="mt-1 text-[10px] leading-5 text-[#958B8E]">مشاهده‌ی سوابق مشترک ثبت‌شده توسط دبیران؛ این بخش فقط برای پایش و مشاهده است.</p>
      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <label className="text-[10px] font-semibold">کلاس<select value={classFilter} onChange={(event) => selectClass(event.target.value)} className="mt-1.5 w-full rounded-xl border border-[#EAE3E0] bg-[#FCFAF8] px-3 py-2.5 text-xs"><option value="all">همه‌ی کلاس‌ها</option>{data.classes.map((klass) => <option key={klass.id} value={klass.id}>{klass.grade} · {klass.name}</option>)}</select></label>
        <label className="text-[10px] font-semibold">دانش‌آموز<select value={studentFilter} onChange={(event) => setStudentFilter(event.target.value)} className="mt-1.5 w-full rounded-xl border border-[#EAE3E0] bg-[#FCFAF8] px-3 py-2.5 text-xs"><option value="all">همه‌ی دانش‌آموزان</option>{allStudents.filter((student) => classFilter === 'all' || student.classId === classFilter).map((student) => <option key={student.id} value={student.id}>{student.name}{student.active ? '' : ' · غیرفعال'}</option>)}</select></label>
        <label className="text-[10px] font-semibold">درس<select value={subjectFilter} onChange={(event) => setSubjectFilter(event.target.value)} className="mt-1.5 w-full rounded-xl border border-[#EAE3E0] bg-[#FCFAF8] px-3 py-2.5 text-xs"><option value="all">همه‌ی درس‌ها</option>{subjects.map((subject) => <option key={subject}>{subject}</option>)}</select></label>
        <label className="text-[10px] font-semibold">دبیر<select value={teacherFilter} onChange={(event) => setTeacherFilter(event.target.value)} className="mt-1.5 w-full rounded-xl border border-[#EAE3E0] bg-[#FCFAF8] px-3 py-2.5 text-xs"><option value="all">همه‌ی دبیران</option>{teachers.map((teacher) => <option key={teacher}>{teacher}</option>)}</select></label>
        <label className="text-[10px] font-semibold">نوع سابقه<select value={recordType} onChange={(event) => setRecordType(event.target.value as RecordType)} className="mt-1.5 w-full rounded-xl border border-[#EAE3E0] bg-[#FCFAF8] px-3 py-2.5 text-xs"><option value="all">همه‌ی سوابق</option><option value="numeric">نمره‌ی عددی</option><option value="descriptive">ارزشیابی توصیفی</option></select></label>
      </div>
    </header>

    <div className="flex items-center justify-between gap-3 rounded-xl bg-[#EAF1EC] px-4 py-3 text-[10px] text-[#315C52]"><span>تعداد ارزشیابی‌های توصیفی مطابق فیلترها</span><strong>{new Intl.NumberFormat('fa-IR').format(visibleEvaluations.length)}</strong></div>

    {visibleEvaluations.length > 0 ? <div className="grid gap-3 lg:grid-cols-2">{visibleEvaluations.map((evaluation) => {
      const student = data.students.find((item) => item.id === evaluation.studentId)!
      const klass = data.classes.find((item) => item.id === student.classId)
      const teacher = data.teachers.find((item) => item.name === evaluation.teacher)
      const levelIndex = EVALUATION_LEVELS.indexOf(evaluation.level)
      return <article key={evaluation.id} className="rounded-2xl border border-[#EAE3E0] bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3"><div className="flex min-w-0 items-center gap-3"><StudentAvatar studentId={student.id} className="h-12 w-12"/><div className="min-w-0"><h3 className="truncate text-xs font-bold">{student.name}</h3><p className="mt-1 text-[9px] text-[#958B8E]">{klass ? `${klass.grade} · ${klass.name}` : student.classId}</p></div></div><span className="shrink-0 rounded-full bg-[#F5EAF0] px-3 py-1.5 text-[9px] font-semibold text-[#8D7180]">ارزشیابی توصیفی</span></div>
        <div className="mt-4 grid grid-cols-2 gap-2 text-[10px]"><p className="rounded-lg bg-[#FCFAF8] p-2.5"><span className="text-[#958B8E]">درس</span><b className="mt-1 block">{evaluation.subject}</b></p><p className="rounded-lg bg-[#FCFAF8] p-2.5"><span className="text-[#958B8E]">سطح</span><b className="mt-1 block">{EVALUATION_LEVELS[levelIndex] ?? evaluation.level}</b></p><p className="rounded-lg bg-[#FCFAF8] p-2.5"><span className="text-[#958B8E]">دبیر ثبت‌کننده</span><b className="mt-1 block">{evaluation.teacher}{teacher && !teacher.active ? ' · غیرفعال' : ''}</b></p><p className="rounded-lg bg-[#FCFAF8] p-2.5"><span className="text-[#958B8E]">تاریخ ثبت</span><b className="mt-1 block">{formatPersianDate(evaluation.updatedAt)}</b></p></div>
        <p className="mt-3 whitespace-pre-wrap rounded-xl border border-[#EEE6E5] px-3 py-3 text-[10px] leading-6 text-[#68756F]">{evaluation.comment || 'توضیحی برای این ارزشیابی ثبت نشده است.'}</p>
      </article>
    })}</div> : <div className="rounded-2xl border border-dashed border-[#D9B9C5] bg-white p-8 text-center"><p className="text-sm font-semibold text-[#293B36]">{recordType === 'numeric' ? 'نمره‌ی عددی ثبت‌شده‌ای در داده‌های فعلی وجود ندارد.' : 'ارزشیابی‌ای با فیلترهای انتخاب‌شده پیدا نشد.'}</p><p className="mt-2 text-[10px] leading-5 text-[#958B8E]">فهرست نمره‌های عددی مستقلی در داده‌ی مشترک فعلی تعریف نشده است؛ سوابق موجود به‌صورت ارزشیابی توصیفی نمایش داده می‌شوند.</p></div>}
  </section>
}
