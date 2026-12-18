import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { createMockRecordId, useSchoolMockData } from '../data/schoolMockData'

const weekdays = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه']
const fieldClass = 'min-w-0 rounded-lg border border-[#EAE3E0] bg-[#FCFAF8] px-3 py-2 text-[10px]'

type TimetableDraft = Record<string, string>

export default function AdminTimetableManager({ classId }: { classId?: string }) {
  const [data, updateData] = useSchoolMockData()
  const [newSubject, setNewSubject] = useState('')
  const [editingSubjectId, setEditingSubjectId] = useState('')
  const [editingSubjectName, setEditingSubjectName] = useState('')
  const [selectedClassId, setSelectedClassId] = useState(classId ?? '')
  const [draftClassId, setDraftClassId] = useState(classId ?? '')
  const [draft, setDraft] = useState<TimetableDraft>({})
  const [notice, setNotice] = useState('')
  const activeClassId = classId ?? selectedClassId
  const periods = useMemo(() => [...data.periods].sort((a, b) => weekdays.indexOf(a.day) - weekdays.indexOf(b.day) || a.number - b.number), [data.periods])
  const savedAssignments = useMemo(() => data.timetable.filter((item) => item.classId === activeClassId), [data.timetable, activeClassId])
  const savedDraft = useMemo(() => Object.fromEntries(periods.map((period) => [period.id, savedAssignments.find((item) => item.periodId === period.id)?.subject ?? ''])), [periods, savedAssignments])
  const visibleDraft = draftClassId === activeClassId ? draft : savedDraft
  const isDirty = activeClassId !== '' && periods.some((period) => (visibleDraft[period.id] ?? '') !== (savedDraft[period.id] ?? ''))

  useEffect(() => {
    if (!isDirty) return
    const warnBeforeClose = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = '' }
    window.addEventListener('beforeunload', warnBeforeClose)
    return () => window.removeEventListener('beforeunload', warnBeforeClose)
  }, [isDirty])

  function changeClass(nextClassId: string) {
    if (nextClassId === activeClassId) return
    if (isDirty && !window.confirm('تغییرهای ذخیره‌نشده باقی مانده‌اند. با کنارگذاشتن آن‌ها و تغییر کلاس موافقید؟')) return
    const nextDraft = Object.fromEntries(data.periods.map((period) => [period.id, data.timetable.find((item) => item.classId === nextClassId && item.periodId === period.id)?.subject ?? '']))
    setDraft(nextDraft)
    setDraftClassId(nextClassId)
    setSelectedClassId(nextClassId)
    setNotice('')
  }

  function addSubject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = newSubject.trim()
    if (!name) return
    if (data.subjects.some((subject) => subject.name.trim().toLocaleLowerCase() === name.toLocaleLowerCase())) {
      setNotice('این نام درس از قبل در فهرست وجود دارد.')
      return
    }
    updateData((current) => ({ ...current, subjects: [...current.subjects, { id: createMockRecordId('subject'), name, active: true }] }))
    setNewSubject('')
    setNotice('درس به فهرست موضوع‌های مدرسه اضافه شد.')
  }

  function saveSubject(subjectId: string) {
    const name = editingSubjectName.trim()
    if (!name) { setNotice('نام درس نمی‌تواند خالی باشد.'); return }
    if (data.subjects.some((subject) => subject.id !== subjectId && subject.name.trim().toLocaleLowerCase() === name.toLocaleLowerCase())) {
      setNotice('درس دیگری با این نام وجود دارد.')
      return
    }
    const oldName = data.subjects.find((subject) => subject.id === subjectId)?.name
    updateData((current) => ({ ...current, subjects: current.subjects.map((subject) => subject.id === subjectId ? { ...subject, name } : subject), timetable: current.timetable.map((item) => item.subject === oldName ? { ...item, subject: name } : item) }))
    setEditingSubjectId('')
    setNotice('نام درس و برنامه‌های مرتبط به‌روز شد.')
  }

  function removeSubject(subjectId: string) {
    const subject = data.subjects.find((item) => item.id === subjectId)
    if (!subject) return
    if (data.timetable.some((item) => item.subject === subject.name)) {
      setNotice(`درس «${subject.name}» در برنامه‌ی ذخیره‌شده‌ی یک کلاس استفاده شده و حذف نشد.`)
      return
    }
    if (!window.confirm(`درس «${subject.name}» حذف شود؟`)) return
    updateData((current) => ({ ...current, subjects: current.subjects.filter((item) => item.id !== subjectId) }))
    setNotice('درس از فهرست حذف شد.')
  }

  function changePeriodCount(day: string, delta: -1 | 1) {
    const dayPeriods = periods.filter((period) => period.day === day).sort((a, b) => a.number - b.number)
    if (delta < 0 && dayPeriods.length === 0) return
    const lastPeriod = dayPeriods[dayPeriods.length - 1]
    if (delta < 0 && lastPeriod && data.timetable.some((item) => item.periodId === lastPeriod.id)) {
      setNotice(`زنگ ${lastPeriod.number} ${day} در برنامه‌ی یک کلاس استفاده شده است؛ پیش از کاهش، آن تخصیص را پاک کنید.`)
      return
    }
    updateData((current) => {
      if (delta > 0) {
        const nextNumber = current.periods.filter((period) => period.day === day).reduce((max, period) => Math.max(max, period.number), 0) + 1
        return { ...current, periods: [...current.periods, { id: createMockRecordId('period'), day, number: nextNumber }] }
      }
      const currentDayPeriods = current.periods.filter((period) => period.day === day).sort((a, b) => a.number - b.number)
      const removed = currentDayPeriods[currentDayPeriods.length - 1]
      if (!removed || current.timetable.some((item) => item.periodId === removed.id)) return current
      return { ...current, periods: current.periods.filter((period) => period.id !== removed.id) }
    })
    setNotice(`تعداد زنگ‌های ${day} به‌روز شد.`)
  }

  function editDraft(periodId: string, subject: string) {
    setDraft((current) => ({ ...(draftClassId === activeClassId ? current : savedDraft), [periodId]: subject }))
    setDraftClassId(activeClassId)
    setNotice('')
  }

  function saveTimetable() {
    if (!activeClassId) { setNotice('ابتدا یک کلاس انتخاب کنید.'); return }
    const availableSubjects = new Set(data.subjects.filter((subject) => subject.active).map((subject) => subject.name))
    if (periods.some((period) => draft[period.id] && !availableSubjects.has(draft[period.id]))) {
      setNotice('یکی از درس‌های انتخاب‌شده دیگر در فهرست درس‌های فعال نیست. برنامه را بررسی کنید.')
      return
    }
    const assignments = periods.flatMap((period) => {
      const subject = visibleDraft[period.id] ?? ''
      if (!subject) return []
      const existing = savedAssignments.find((item) => item.periodId === period.id)
      return [{ id: existing?.id ?? createMockRecordId('timetable'), classId: activeClassId, day: period.day, subject, periodId: period.id }]
    })
    updateData((current) => ({ ...current, timetable: [...current.timetable.filter((item) => item.classId !== activeClassId), ...assignments] }))
    setNotice('برنامه‌ی هفتگی کلاس با موفقیت ثبت شد.')
  }

  function discardChanges() {
    setDraft(savedDraft)
    setDraftClassId(activeClassId)
    setNotice('تغییرهای ذخیره‌نشده کنار گذاشته شدند.')
  }

  return <section id="admin-timetable" className="scroll-mt-24 rounded-2xl border border-[#EAE3E0] bg-white p-5 shadow-[0_6px_24px_-18px_rgba(24,61,51,.2)] sm:p-6">
    <div className="mb-5"><h2 className="text-base font-bold">{classId ? 'برنامه هفتگی کلاس' : 'مدیریت برنامه هفتگی مدرسه'}</h2><p className="mt-1.5 text-[10px] leading-5 text-[#958B8E]">ساختار روزها و تعداد زنگ‌ها را مدیریت کنید؛ زمان شروع و پایان در این برنامه ثبت نمی‌شود.</p></div>
    {notice && <p role="status" className="mb-4 rounded-lg bg-[#EAF1EC] px-3 py-2 text-[10px] text-[#52786B]">{notice}</p>}
    {!classId && <div className="grid gap-5 xl:grid-cols-2">
      <article className="rounded-xl bg-[#FCFAF8] p-4"><h3 className="text-xs font-bold">موضوع‌های درسی</h3><form onSubmit={addSubject} className="mt-3 flex gap-2"><input required value={newSubject} onChange={(event) => setNewSubject(event.target.value)} aria-label="نام درس تازه" placeholder="نام درس تازه" className={`${fieldClass} flex-1 bg-white`}/><button className="rounded-lg bg-[#315C52] px-3 py-2 text-[10px] text-white">افزودن</button></form><div className="mt-3 max-h-56 space-y-2 overflow-auto">{data.subjects.map((subject) => <div key={subject.id} className="flex items-center gap-2 rounded-lg border border-[#EAE3E0] bg-white p-2"><span className="flex-1 text-[10px]">{editingSubjectId === subject.id ? <input autoFocus value={editingSubjectName} onChange={(event) => setEditingSubjectName(event.target.value)} className="rounded border p-1"/> : subject.name}</span>{editingSubjectId === subject.id ? <><button type="button" onClick={() => saveSubject(subject.id)} className="text-[9px] text-[#315C52]">ذخیره</button><button type="button" onClick={() => setEditingSubjectId('')} className="text-[9px] text-[#8D7180]">انصراف</button></> : <button type="button" onClick={() => { setEditingSubjectId(subject.id); setEditingSubjectName(subject.name) }} className="text-[9px]">ویرایش</button>}<button type="button" onClick={() => removeSubject(subject.id)} className="text-[9px] text-[#8D7180]">حذف</button></div>)}</div></article>
      <article className="rounded-xl bg-[#FCFAF8] p-4"><h3 className="text-xs font-bold">تعداد زنگ‌های هر روز</h3><p className="mt-1 text-[9px] text-[#958B8E]">با کاهش تعداد، زنگِ آخر تنها در صورت نداشتن تخصیص از کلاس‌ها حذف می‌شود.</p><div className="mt-3 space-y-2">{weekdays.map((day) => { const count = data.periods.filter((period) => period.day === day).length; return <div key={day} className="flex items-center gap-3 rounded-lg border border-[#EAE3E0] bg-white px-3 py-2"><span className="flex-1 text-[10px] font-semibold">{day}</span><button type="button" aria-label={`کاهش زنگ‌های ${day}`} onClick={() => changePeriodCount(day, -1)} disabled={count === 0} className="grid h-7 w-7 place-items-center rounded-lg border border-[#EAE3E0] text-sm text-[#8D7180] disabled:opacity-40">−</button><span className="w-16 text-center text-[10px] text-[#52645D]">{count} زنگ</span><button type="button" aria-label={`افزایش زنگ‌های ${day}`} onClick={() => changePeriodCount(day, 1)} className="grid h-7 w-7 place-items-center rounded-lg bg-[#EAF1EC] text-sm font-bold text-[#315C52]">+</button></div> })}</div></article>
    </div>}
    <article className={`${classId ? '' : 'mt-5'} rounded-xl border border-[#EAE3E0] p-4`}>
      <div className="mb-4"><h3 className="text-xs font-bold">ویرایش برنامه‌ی کلاس</h3><p className="mt-1 text-[9px] text-[#958B8E]">برنامه‌ی ذخیره‌شده‌ی هر کلاس جداگانه بارگذاری می‌شود؛ تعداد زنگ‌ها از تنظیمات روزانه خوانده می‌شود.</p></div>
      {!classId && <label className="block max-w-sm text-[10px] font-semibold">انتخاب کلاس<select aria-label="انتخاب کلاس برنامه" value={selectedClassId} onChange={(event) => changeClass(event.target.value)} className={`${fieldClass} mt-2 w-full` }><option value="">یک کلاس انتخاب کنید</option>{data.classes.map((klass) => <option key={klass.id} value={klass.id}>{klass.grade} · {klass.name}</option>)}</select></label>}
      {activeClassId ? <>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">{weekdays.map((day) => { const dayPeriods = periods.filter((period) => period.day === day); return <div key={day} className="rounded-lg bg-[#FCFAF8] p-3"><h4 className="mb-2 flex items-center justify-between text-[10px] font-bold"><span>{day}</span><span className="rounded-full bg-[#F7F1E5] px-2 py-1 text-[9px] font-normal text-[#8D7449]">{dayPeriods.length} زنگ</span></h4>{dayPeriods.length ? dayPeriods.map((period) => <div key={period.id} className="mb-2 flex items-center gap-2 rounded-lg bg-white p-2"><span className="w-14 shrink-0 text-[9px] text-[#958B8E]">زنگ {period.number}</span><select aria-label={`${day} زنگ ${period.number} درس`} value={visibleDraft[period.id] ?? ''} onChange={(event) => editDraft(period.id, event.target.value)} className="min-w-0 flex-1 rounded border border-[#EEE6E5] px-2 py-1.5 text-[9px]"><option value="">بدون درس</option>{data.subjects.filter((subject) => subject.active).map((subject) => <option key={subject.id} value={subject.name}>{subject.name}</option>)}</select></div>) : <p className="rounded-lg bg-white px-3 py-4 text-center text-[9px] text-[#958B8E]">برای این روز زنگی تعریف نشده است.</p>}</div> })}</div>
        <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-[#F1EAE8] pt-4"><button type="button" disabled={!isDirty} onClick={discardChanges} className="rounded-lg border border-[#EAE3E0] px-4 py-2.5 text-[10px] text-[#8D7180] disabled:opacity-40">لغو تغییرها</button><button type="button" onClick={saveTimetable} className="rounded-lg bg-[#315C52] px-4 py-2.5 text-[10px] font-semibold text-white">ثبت برنامه هفتگی</button></div>
      </> : <p className="mt-4 rounded-xl border border-dashed border-[#D9B9C5] bg-[#FCFAF8] p-6 text-center text-[10px] text-[#8D7180]">برای مشاهده و ویرایش برنامه، یک کلاس انتخاب کنید.</p>}
    </article>
  </section>
}
