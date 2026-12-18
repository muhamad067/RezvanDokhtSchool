import { useMemo, useState, type FormEvent } from 'react'
import { useSchoolMockData, type SchoolClass } from '../data/schoolMockData'
import AdminTimetableManager from '../components/AdminTimetableManager'
import { normalizePersianSearch } from '../utils/persianDate'

type Tab = 'students' | 'teachers' | 'timetable' | 'information'
const tabs: { id: Tab; label: string }[] = [{ id: 'students', label: 'دانش‌آموزان' }, { id: 'teachers', label: 'معلمان' }, { id: 'timetable', label: 'برنامه هفتگی' }, { id: 'information', label: 'اطلاعات کلاس' }]
const inputClass = 'rounded-xl border border-[#EAE3E0] bg-[#FCFAF8] px-3 py-2.5 text-xs outline-none focus:border-[#8D7180]'
const gradeOptions = ['اول', 'دوم', 'سوم', 'چهارم', 'پنجم', 'ششم']
const normalizedGrade = (grade: string) => grade.replace(/^پایه\s*/, '').trim()
const displayGrade = (grade: string) => `پایه ${normalizedGrade(grade)}`

export default function ClassManagement() {
  const [data, updateData] = useSchoolMockData()
  const [selectedId, setSelectedId] = useState('')
  const [tab, setTab] = useState<Tab>('students')
  const [search, setSearch] = useState('')
  const [gradeFilter, setGradeFilter] = useState('همه پایه‌ها')
  const [studentSearch, setStudentSearch] = useState('')
  const [studentToAssign, setStudentToAssign] = useState('')
  const [teacherToAssign, setTeacherToAssign] = useState('')
  const [editing, setEditing] = useState<SchoolClass | null>(null)
  const [confirm, setConfirm] = useState<{ title: string; description: string; run: () => void } | null>(null)
  const [error, setError] = useState('')
  const klass = data.classes.find((item) => item.id === selectedId)
  const grades = gradeOptions
  const classes = useMemo(() => data.classes.filter((item) => (gradeFilter === 'همه پایه‌ها' || normalizedGrade(item.grade) === gradeFilter) && normalizePersianSearch(`${item.name} ${item.grade}`).includes(normalizePersianSearch(search))), [data.classes, gradeFilter, search])
  const assignedStudents = data.students.filter((item) => item.classId === selectedId)
  const assignedTeachers = data.teachers.filter((item) => item.classIds.includes(selectedId))

  function saveClass(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editing) return
    const name = editing.name.trim()
    if (!name || !editing.grade.trim()) { setError('نام کلاس و پایه را وارد کنید.'); return }
    if (data.classes.some((item) => item.id !== editing.id && item.academicYear === editing.academicYear && normalizePersianSearch(item.name) === normalizePersianSearch(name))) { setError('کلاسی با این نام در همین سال تحصیلی وجود دارد.'); return }
    const existing = data.classes.find((item) => item.id === editing.id)
    const savedClass = { ...editing, name, grade: normalizedGrade(editing.grade) }
    const save = () => updateData((current) => ({ ...current, classes: editing.id ? current.classes.map((item) => item.id === editing.id ? savedClass : item) : [...current.classes, { ...savedClass, id: `class-${Date.now()}` }] }))
    if (existing && existing.active !== editing.active) {
      setConfirm({ title: editing.active ? 'فعال‌سازی کلاس' : 'غیرفعال‌سازی کلاس', description: editing.active ? 'کلاس دوباره فعال می‌شود.' : 'کلاس غیرفعال می‌شود و سابقه‌ها باقی می‌مانند.', run: save })
      setEditing(null)
      return
    }
    save()
    if (!editing.id) setSelectedId('')
    setEditing(null); setError('')
  }

  function assignStudent() {
    if (!studentToAssign || assignedStudents.some((item) => item.id === studentToAssign)) return
    const student = data.students.find((item) => item.id === studentToAssign)
    if (!student) return
    const update = () => updateData((current) => ({ ...current, students: current.students.map((item) => item.id === student.id ? { ...item, classId: selectedId } : item) }))
    if (student.classId) {
      const source = data.classes.find((item) => item.id === student.classId)
      const sameGrade = source && normalizedGrade(source.grade) === normalizedGrade(klass?.grade ?? '')
      const sourceLabel = source ? `${source.name} (${displayGrade(source.grade)})` : 'کلاس فعلی ثبت نشده'
      const targetLabel = klass ? `${klass.name} (${displayGrade(klass.grade)})` : 'کلاس مقصد'
      setConfirm({ title: sameGrade ? 'تأیید انتقال درون‌پایه' : 'هشدار انتقال بین‌پایه‌ای', description: sameGrade ? `${student.name} از ${sourceLabel} به ${targetLabel} منتقل می‌شود. سوابق آموزشی او حفظ می‌شود.` : `دانش‌آموز: ${student.name}\nمبدأ: ${sourceLabel}\nمقصد: ${targetLabel}\nاین انتقال بین دو پایه متفاوت است. برای ادامه تأیید کنید.`, run: update })
    }
    else update()
    setStudentToAssign('')
  }

  function toggleTeacher(teacherId: string, add: boolean) {
    const teacher = data.teachers.find((item) => item.id === teacherId)
    if (!teacher) return
    const apply = () => updateData((current) => ({ ...current, teachers: current.teachers.map((item) => item.id !== teacherId ? item : { ...item, classIds: add ? [...new Set([...item.classIds, selectedId])] : item.classIds.filter((id) => id !== selectedId) }) }))
    if (!add) setConfirm({ title: 'حذف تخصیص دبیر', description: `تخصیص ${teacher.name} به این کلاس برداشته شود؟ پرونده دبیر حفظ می‌شود.`, run: apply })
    else apply()
  }

  function toggleTeacherSubject(teacherId: string, subjectId: string, enabled: boolean) {
    updateData((current) => ({ ...current, teachers: current.teachers.map((teacher) => teacher.id !== teacherId ? teacher : { ...teacher, subjectIds: enabled ? [...new Set([...teacher.subjectIds, subjectId])] : teacher.subjectIds.filter((id) => id !== subjectId) }) }))
  }
  function removeStudent(studentId: string) {
    const student = data.students.find((item) => item.id === studentId)
    if (!student) return
    setConfirm({ title: 'برداشتن از کلاس', description: `${student.name} از این کلاس خارج می‌شود. سوابق حضور، تکلیف و ارزشیابی حفظ خواهند شد.`, run: () => updateData((current) => ({ ...current, students: current.students.map((item) => item.id === studentId ? { ...item, classId: '' } : item) })) })
  }

  if (klass) return <section className="space-y-5">
    <button type="button" onClick={() => { setSelectedId(''); setTab('students') }} className="text-[10px] font-semibold text-[#315C52]">بازگشت به فهرست کلاس‌ها ←</button>
    <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAE3E0] bg-white p-5"><div><p className="text-[10px] text-[#8D7180]">{displayGrade(klass.grade)} · {klass.academicYear ?? 'سال تحصیلی ثبت نشده'}</p><h2 className="mt-1 text-xl font-bold">{klass.name}</h2><p className="mt-1 text-[10px] text-[#958B8E]">{assignedStudents.length} دانش‌آموز · {assignedTeachers.length} دبیر تخصیص‌یافته</p></div><button type="button" onClick={() => { setEditing(klass); setError('') }} className="rounded-xl bg-[#315C52] px-4 py-2.5 text-[10px] font-semibold text-white">ویرایش اطلاعات</button></header>
    <nav className="flex gap-2 overflow-x-auto rounded-2xl border border-[#EAE3E0] bg-white p-2" aria-label="بخش‌های کلاس">{tabs.map((item) => <button key={item.id} type="button" onClick={() => setTab(item.id)} className={`shrink-0 rounded-xl px-4 py-2.5 text-[10px] ${tab === item.id ? 'bg-[#315C52] font-semibold text-white' : 'text-[#68756F] hover:bg-[#F8F4F1]'}`}>{item.label}</button>)}</nav>
    {tab === 'students' && <article className="rounded-2xl border border-[#EAE3E0] bg-white p-5"><div className="flex flex-wrap items-end justify-between gap-3"><div><h3 className="font-bold">دانش‌آموزان کلاس</h3><p className="mt-1 text-[10px] text-[#958B8E]">تخصیص دانش‌آموز موجود، پرونده‌ی تازه‌ای ایجاد نمی‌کند.</p></div><span className="rounded-lg bg-[#EAF1EC] px-3 py-2 text-[10px]">{assignedStudents.length} نفر</span></div><div className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto_auto]"><input value={studentSearch} onChange={(event) => setStudentSearch(event.target.value)} placeholder="جست‌وجوی دانش‌آموزان این کلاس" className={inputClass}/><select aria-label="دانش‌آموز موجود" value={studentToAssign} onChange={(event) => setStudentToAssign(event.target.value)} className={inputClass}><option value="">انتخاب دانش‌آموز برای تخصیص</option>{data.students.filter((item) => item.classId !== selectedId).map((item) => <option key={item.id} value={item.id}>{item.name}{item.classId ? ` · ${data.classes.find((entry) => entry.id === item.classId)?.name ?? 'کلاس دیگر'}` : ' · بدون کلاس'}</option>)}</select><button type="button" onClick={assignStudent} disabled={!studentToAssign} className="rounded-xl bg-[#315C52] px-4 py-2 text-[10px] text-white disabled:opacity-50">تخصیص</button></div><div className="mt-4 divide-y divide-[#F1EAE8]">{assignedStudents.filter((item) => item.name.includes(studentSearch.trim())).map((student) => <div key={student.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><p className="text-xs font-semibold">{student.name}</p><p className="mt-1 text-[9px] text-[#958B8E]">کد دانش‌آموزی {student.studentCode} · {student.active ? 'فعال' : 'غیرفعال'}</p></div><button type="button" onClick={() => removeStudent(student.id)} className="rounded-lg border border-[#EADCE2] px-3 py-2 text-[9px] text-[#8D7180]">برداشتن از کلاس</button></div>)}{assignedStudents.length === 0 && <p className="py-8 text-center text-xs text-[#958B8E]">هنوز دانش‌آموزی به این کلاس تخصیص نیافته است.</p>}</div></article>}
    {tab === 'teachers' && <article className="rounded-2xl border border-[#EAE3E0] bg-white p-5"><div className="flex flex-wrap items-end justify-between gap-3"><div><h3 className="font-bold">دبیران کلاس</h3><p className="mt-1 text-[10px] text-[#958B8E]">درس‌های مجاز هر دبیر از همان پرونده مشترک مدیریت دبیران خوانده می‌شود.</p></div><div className="flex gap-2"><select aria-label="انتخاب دبیر" value={teacherToAssign} onChange={(event) => setTeacherToAssign(event.target.value)} className={inputClass}><option value="">انتخاب دبیر موجود</option>{data.teachers.filter((item) => !item.classIds.includes(selectedId)).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select><button type="button" onClick={() => { if (teacherToAssign) toggleTeacher(teacherToAssign, true); setTeacherToAssign('') }} disabled={!teacherToAssign} className="rounded-xl bg-[#315C52] px-4 py-2 text-[10px] text-white disabled:opacity-50">تخصیص</button></div></div><div className="mt-4 divide-y divide-[#F1EAE8]">{assignedTeachers.map((teacher) => <div key={teacher.id} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><p className="text-xs font-semibold">{teacher.name}</p><p className="mt-1 text-[9px] text-[#958B8E]">درس‌ها: {teacher.subjectIds.map((id) => data.subjects.find((subject) => subject.id === id)?.name).filter(Boolean).join('، ') || 'ثبت نشده'}</p><div className="mt-2 flex flex-wrap gap-2">{data.subjects.filter((subject) => subject.active).map((subject) => <label key={subject.id} className="flex items-center gap-1 rounded-full bg-[#FCFAF8] px-2 py-1 text-[9px]"><input type="checkbox" checked={teacher.subjectIds.includes(subject.id)} onChange={(event) => toggleTeacherSubject(teacher.id, subject.id, event.target.checked)}/>{subject.name}</label>)}</div></div><button type="button" onClick={() => toggleTeacher(teacher.id, false)} className="rounded-lg border border-[#EADCE2] px-3 py-2 text-[9px] text-[#8D7180]">حذف تخصیص</button></div>)}{assignedTeachers.length === 0 && <p className="py-8 text-center text-xs text-[#958B8E]">دبیری به این کلاس تخصیص نیافته است.</p>}</div></article>}
    {tab === 'timetable' && <AdminTimetableManager classId={selectedId}/>}
    {tab === 'information' && <article className="grid gap-3 rounded-2xl border border-[#EAE3E0] bg-white p-5 sm:grid-cols-2"><Info label="نام کلاس" value={klass.name}/><Info label="پایه" value={displayGrade(klass.grade)}/><Info label="سال تحصیلی" value={klass.academicYear ?? 'ثبت نشده'}/><Info label="وضعیت" value={klass.active ? 'فعال' : 'غیرفعال'}/><button type="button" onClick={() => { setEditing(klass); setError('') }} className="w-fit rounded-xl bg-[#315C52] px-4 py-2.5 text-[10px] text-white">ویرایش اطلاعات کلاس</button></article>}
    {editing && <ClassEditor value={editing} error={error} onChange={setEditing} onCancel={() => setEditing(null)} onSubmit={saveClass}/>}
    {confirm && <ConfirmDialog title={confirm.title} description={confirm.description} onCancel={() => setConfirm(null)} onConfirm={() => { confirm.run(); setConfirm(null) }}/>}
  </section>

  return <section className="space-y-5">
    <header className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-xl font-bold">مدیریت کلاس‌ها</h2><p className="mt-1 text-[10px] text-[#958B8E]">نمایش کلاس‌ها و تخصیص‌های ثبت‌شده در داده‌های مشترک مدرسه</p></div><button type="button" onClick={() => { setEditing({ id: '', name: '', grade: '', active: true, academicYear: '۱۴۰۵–۱۴۰۶' }); setError('') }} className="rounded-xl bg-[#315C52] px-4 py-2.5 text-[10px] font-semibold text-white">افزودن کلاس</button></header>
    <div className="grid gap-2 sm:grid-cols-[1fr_220px]"><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="جست‌وجو بر اساس نام کلاس" className={inputClass}/><select aria-label="فیلتر پایه" value={gradeFilter} onChange={(event) => setGradeFilter(event.target.value)} className={inputClass}><option>همه پایه‌ها</option>{grades.map((grade) => <option key={grade}>{grade}</option>)}</select></div>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{classes.map((item) => <article key={item.id} className="rounded-2xl border border-[#EAE3E0] bg-white p-4 shadow-[0_6px_24px_-18px_rgba(24,61,51,.2)]"><div className="flex items-start justify-between gap-3"><div><p className="text-[10px] text-[#8D7180]">{displayGrade(item.grade)}</p><h3 className="mt-1 font-bold">{item.name}</h3></div><span className={`rounded-full px-2.5 py-1 text-[9px] ${item.active ? 'bg-[#EAF1EC] text-[#315C52]' : 'bg-[#F5EAF0] text-[#8D7180]'}`}>{item.active ? 'فعال' : 'غیرفعال'}</span></div><p className="mt-3 text-[10px] text-[#958B8E]">{item.academicYear ?? 'سال تحصیلی ثبت نشده'}</p><p className="mt-2 text-[10px]">{data.students.filter((student) => student.classId === item.id).length} دانش‌آموز · {data.teachers.filter((teacher) => teacher.classIds.includes(item.id)).length} دبیر</p><div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={() => setSelectedId(item.id)} className="rounded-lg bg-[#315C52] px-3 py-2 text-[9px] text-white">جزئیات کلاس</button><button type="button" onClick={() => { setEditing(item); setError('') }} className="rounded-lg border border-[#EAE3E0] px-3 py-2 text-[9px]">ویرایش</button><button type="button" onClick={() => setConfirm({ title: item.active ? 'غیرفعال‌سازی کلاس' : 'فعال‌سازی کلاس', description: item.active ? 'کلاس غیرفعال می‌شود و سابقه‌ها باقی می‌مانند.' : 'کلاس دوباره فعال می‌شود.', run: () => updateData((current) => ({ ...current, classes: current.classes.map((entry) => entry.id === item.id ? { ...entry, active: !entry.active } : entry) })) })} className="rounded-lg border border-[#EAE3E0] px-3 py-2 text-[9px] text-[#8D7180]">{item.active ? 'غیرفعال‌سازی' : 'فعال‌سازی'}</button></div></article>)}{classes.length === 0 && <p className="col-span-full rounded-2xl border border-dashed border-[#D9B9C5] bg-white p-10 text-center text-xs text-[#958B8E]">کلاسی با این فیلترها پیدا نشد.</p>}</div>
    {editing && <ClassEditor value={editing} error={error} onChange={setEditing} onCancel={() => setEditing(null)} onSubmit={saveClass}/>}
    {confirm && <ConfirmDialog title={confirm.title} description={confirm.description} onCancel={() => setConfirm(null)} onConfirm={() => { confirm.run(); setConfirm(null) }}/>}
  </section>
}

function ClassEditor({ value, error, onChange, onCancel, onSubmit }: { value: SchoolClass; error: string; onChange: (value: SchoolClass) => void; onCancel: () => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return <div className="fixed inset-0 z-50 grid place-items-center bg-[#293B36]/40 p-4"><form onSubmit={onSubmit} className="w-full max-w-lg space-y-3 rounded-2xl bg-white p-5 shadow-xl"><div className="flex items-center justify-between"><h3 className="font-bold">{value.id ? 'ویرایش کلاس' : 'کلاس جدید'}</h3><button type="button" onClick={onCancel} aria-label="بستن" className="text-[#8D7180]">✕</button></div><label className="block text-[10px]">نام کلاس<input required value={value.name} onChange={(event) => onChange({ ...value, name: event.target.value })} className={`mt-1 block w-full ${inputClass}`}/></label><label className="block text-[10px]">پایه<select required value={normalizedGrade(value.grade)} onChange={(event) => onChange({ ...value, grade: event.target.value })} className={`mt-1 block w-full ${inputClass}`}><option value="">انتخاب پایه</option>{gradeOptions.map((grade) => <option key={grade} value={grade}>{grade}</option>)}</select></label><label className="block text-[10px]">سال تحصیلی<input value={value.academicYear ?? ''} onChange={(event) => onChange({ ...value, academicYear: event.target.value })} className={`mt-1 block w-full ${inputClass}`}/></label><label className="flex items-center gap-2 text-[10px]"><input type="checkbox" checked={value.active} onChange={(event) => onChange({ ...value, active: event.target.checked })}/>کلاس فعال باشد</label>{error && <p role="alert" className="text-[10px] text-[#8D7180]">{error}</p>}<div className="flex justify-end gap-2"><button type="button" onClick={onCancel} className="rounded-xl border px-4 py-2 text-[10px]">انصراف</button><button className="rounded-xl bg-[#315C52] px-4 py-2 text-[10px] text-white">ذخیره</button></div></form></div>
}
function ConfirmDialog({ title, description, onCancel, onConfirm }: { title: string; description: string; onCancel: () => void; onConfirm: () => void }) { return <div className="fixed inset-0 z-[60] grid place-items-center bg-[#293B36]/40 p-4"><section role="dialog" aria-modal="true" className="w-full max-w-sm rounded-2xl bg-white p-5"><h3 className="font-bold">{title}</h3><p className="mt-2 whitespace-pre-line text-xs leading-6 text-[#68756F]">{description}</p><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={onCancel} className="rounded-xl border px-4 py-2 text-[10px]">انصراف</button><button type="button" onClick={onConfirm} className="rounded-xl bg-[#8D7180] px-4 py-2 text-[10px] text-white">تأیید</button></div></section></div> }
function Info({ label, value }: { label: string; value: string }) { return <div className="rounded-xl bg-[#FCFAF8] p-4"><p className="text-[9px] text-[#958B8E]">{label}</p><p className="mt-1 text-xs font-semibold">{value}</p></div> }


