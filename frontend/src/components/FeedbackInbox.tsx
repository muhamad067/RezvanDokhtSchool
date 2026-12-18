import { useMemo, useState, type FormEvent } from 'react'
import { createMockRecordId, FEEDBACK_STATUS_DESCRIPTIONS, useSchoolMockData, type FeedbackMessage, type FeedbackStatus } from '../data/schoolMockData'
import { StudentAvatar } from './StudentProfileManager'
import { formatPersianDateTime } from '../utils/persianDate'

const states: FeedbackStatus[] = ['جدید', 'در حال بررسی', 'بسته‌شده']

type Conversation = {
  key: string
  studentId?: string
  studentName: string
  classId?: string
  messages: FeedbackMessage[]
}
type ConversationEvent = {
  id: string
  messageId: string
  kind: 'incoming' | 'reply'
  sender: string
  senderRole: 'student' | 'parent' | 'administrator'
  message: string
  date: string
  category?: string
  status?: FeedbackStatus
}

export default function FeedbackInbox() {
  const [data, updateData] = useSchoolMockData()
  const [selectedConversationKey, setSelectedConversationKey] = useState('')
  const [replyTargetId, setReplyTargetId] = useState('')
  const [reply, setReply] = useState('')
  const [replyError, setReplyError] = useState('')
  const [deleteTargetId, setDeleteTargetId] = useState('')

  const conversations = useMemo(() => {
    const groups = new Map<string, Conversation>()
    data.feedbackMessages.forEach((message) => {
      const student = data.students.find((item) => item.id === message.studentId) ?? data.students.find((item) => item.name === message.sender)
      const studentId = student?.id ?? message.studentId
      const key = studentId ? `student:${studentId}` : `sender:${message.sender.trim().toLocaleLowerCase()}`
      const group = groups.get(key) ?? { key, studentId, studentName: student?.name ?? message.sender, classId: student?.classId ?? message.classId, messages: [] }
      if (!group.classId && message.classId) group.classId = message.classId
      group.messages.push(message)
      groups.set(key, group)
    })
    return [...groups.values()].map((group) => ({ ...group, messages: [...group.messages].sort((a, b) => a.date.localeCompare(b.date)) }))
      .sort((a, b) => (b.messages.at(-1)?.date ?? '').localeCompare(a.messages.at(-1)?.date ?? ''))
  }, [data.feedbackMessages, data.students])

  const selected = conversations.find((item) => item.key === selectedConversationKey)
  const sortedMessages = selected?.messages ?? []
  const replyTarget = sortedMessages.find((message) => message.id === replyTargetId) ?? sortedMessages.at(-1)
  const deleteTarget = sortedMessages.find((message) => message.id === deleteTargetId)
  const selectedStudent = selected?.studentId ? data.students.find((item) => item.id === selected.studentId) : undefined
  const selectedClass = selected?.classId ? data.classes.find((item) => item.id === selected.classId) : undefined
  const assignedTeacher = selected?.classId ? data.teachers.find((teacher) => teacher.active && teacher.classIds.includes(selected.classId!)) : undefined

  const events: ConversationEvent[] = sortedMessages.flatMap((message) => [
    { id: `message:${message.id}`, messageId: message.id, kind: 'incoming' as const, sender: message.sender, senderRole: message.senderRole, message: message.message, date: message.date, category: message.category, status: message.status },
    ...message.replies.map((item) => ({ id: `reply:${item.id}`, messageId: message.id, kind: 'reply' as const, sender: item.sender, senderRole: item.senderRole, message: item.message, date: item.date })),
  ]).sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))

  function openConversation(conversation: Conversation) {
    setSelectedConversationKey(conversation.key)
    setReplyTargetId(conversation.messages.at(-1)?.id ?? '')
    setReply('')
    setReplyError('')
    const unreadIds = new Set(conversation.messages.filter((message) => !message.viewedAt).map((message) => message.id))
    if (unreadIds.size) {
      const viewedAt = new Date().toISOString()
      updateData((current) => ({ ...current, feedbackMessages: current.feedbackMessages.map((message) => unreadIds.has(message.id) ? { ...message, viewedAt } : message) }))
    }
  }

  function sendReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selected || !replyTarget) return
    const content = reply.trim()
    if (!content) { setReplyError('متن پاسخ را وارد کنید.'); return }
    setReplyError('')
    updateData((current) => ({ ...current, feedbackMessages: current.feedbackMessages.map((message) => message.id !== replyTarget.id ? message : { ...message, replies: [...message.replies, { id: createMockRecordId('reply'), sender: 'مدیر مدرسه', senderRole: 'administrator', message: content, date: new Date().toISOString() }] }) }))
    setReply('')
  }

  function updateStatus(messageId: string, status: FeedbackStatus) {
    updateData((current) => ({ ...current, feedbackMessages: current.feedbackMessages.map((message) => message.id === messageId ? { ...message, status } : message) }))
  }

  function deleteMessage() {
    if (!deleteTarget || !selected) return
    const deletedId = deleteTarget.id
    const remaining = sortedMessages.filter((message) => message.id !== deletedId)
    updateData((current) => ({
      ...current,
      feedbackMessages: current.feedbackMessages.filter((message) => message.id !== deletedId),
      deletedFeedbackMessageIds: [...new Set([...(current.deletedFeedbackMessageIds ?? []), deletedId])],
    }))
    setDeleteTargetId('')
    if (!remaining.length) setSelectedConversationKey('')
    else if (replyTargetId === deletedId) setReplyTargetId(remaining.at(-1)?.id ?? '')
  }

  return <section id="admin-suggestions" className="scroll-mt-24 rounded-2xl border border-[#EAE3E0] bg-white p-5 shadow-[0_6px_24px_-18px_rgba(24,61,51,.2)] sm:p-6">
    <div className="mb-5"><h2 className="text-base font-bold">صندوق گفت‌وگوها</h2><p className="mt-1.5 text-[10px] text-[#958B8E]">پیام‌های هر دانش‌آموز در یک گفت‌وگوی خصوصی جمع می‌شوند.</p></div>
    {conversations.length ? <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(230px,.75fr)_minmax(0,1.25fr)]">
      <div className="max-h-[620px] space-y-2 overflow-y-auto" aria-label="گفت‌وگوهای دانش‌آموزان">
        {conversations.map((conversation) => {
          const student = conversation.studentId ? data.students.find((item) => item.id === conversation.studentId) : undefined
          const classRecord = conversation.classId ? data.classes.find((item) => item.id === conversation.classId) : undefined
          const teacher = conversation.classId ? data.teachers.find((item) => item.active && item.classIds.includes(conversation.classId!)) : undefined
          const unread = conversation.messages.some((message) => !message.viewedAt)
          return <button key={conversation.key} type="button" onClick={() => openConversation(conversation)} className={`flex w-full items-center gap-3 rounded-xl border p-3 text-right transition ${selected?.key === conversation.key ? 'border-[#D9B9C5] bg-[#FBF6F8]' : 'border-[#EAE3E0] hover:border-[#D9B9C5] hover:bg-[#FCFAF8]'}`}>
            {student ? <StudentAvatar studentId={student.id} className="h-11 w-11"/> : <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#F5EAF0] text-lg font-bold text-[#8D7180]">{conversation.studentName.slice(0, 1)}</span>}
            <span className="min-w-0 flex-1"><b className="block truncate text-[11px]">{conversation.studentName}</b><span className="mt-1 block truncate text-[9px] text-[#958B8E]">{classRecord ? `${classRecord.grade} · ${classRecord.name}` : 'کلاس ثبت نشده'}</span><span className="mt-1 block truncate text-[9px] text-[#8D7180]">{teacher?.name ?? 'دبیر تخصیص‌یافته‌ای ثبت نشده است'}</span></span>
            {unread && <span role="img" aria-label="پیام خوانده‌نشده" title="پیام خوانده‌نشده" className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#3B82F6] ring-2 ring-white"/>}
          </button>
        })}
      </div>
      {selected ? <article className="flex min-h-[480px] max-h-[680px] flex-col overflow-hidden rounded-xl border border-[#EAE3E0] bg-[#FCFAF8]">
        <header className="flex items-center gap-3 border-b border-[#EAE3E0] bg-white p-4">
          {selectedStudent ? <StudentAvatar studentId={selectedStudent.id} className="h-12 w-12"/> : <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#F5EAF0] text-xl text-[#8D7180]">{selected.studentName.slice(0, 1)}</span>}
          <div className="min-w-0 flex-1"><h3 className="truncate text-xs font-bold">{selected.studentName}</h3><p className="mt-1 text-[9px] text-[#958B8E]">{selectedClass ? `${selectedClass.grade} · ${selectedClass.name}` : 'کلاس ثبت نشده'}{assignedTeacher ? ` · ${assignedTeacher.name}` : ''}</p></div>
          <button type="button" aria-label="بستن گفت‌وگو" onClick={() => setSelectedConversationKey('')} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-[#EAE3E0] text-[#8D7180] lg:hidden">×</button>
        </header>
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {events.map((event) => <article key={event.id} className={`max-w-[94%] rounded-xl p-3 ${event.kind === 'reply' ? 'mr-auto bg-[#EAF1EC]' : 'ml-auto border border-[#EAE3E0] bg-white'}`}>
            <div className="flex flex-wrap items-center justify-between gap-2"><div><span className={`text-[9px] font-semibold ${event.kind === 'reply' ? 'text-[#315C52]' : 'text-[#8D7180]'}`}>{event.kind === 'reply' ? 'پاسخ مدیریت' : event.senderRole === 'parent' ? 'پیام والد/والده' : 'پیام دانش‌آموز'}</span><p className="mt-1 text-[9px] text-[#958B8E]">{event.sender} · {formatPersianDateTime(event.date)}{event.category ? ` · ${event.category}` : ''}</p></div>
              {event.kind === 'incoming' && <button type="button" onClick={() => { setReplyTargetId(event.messageId); setReplyError('') }} className={`rounded-lg px-2.5 py-1.5 text-[9px] font-semibold ${replyTargetId === event.messageId ? 'bg-[#315C52] text-white' : 'bg-[#F8F4F1] text-[#52645D]'}`}>پاسخ به این پیام</button>}
            </div>
            <p className="mt-2 whitespace-pre-wrap break-words text-[11px] leading-6 text-[#52645D]">{event.message}</p>
            {event.kind === 'incoming' && <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#EEE6E5] pt-2"><label className="flex items-center gap-2 text-[9px] text-[#68756F]">وضعیت پیگیری<select aria-label={`وضعیت پیگیری پیام ${formatPersianDateTime(event.date)}`} value={event.status} onChange={(change) => updateStatus(event.messageId, change.target.value as FeedbackStatus)} className="rounded-lg border border-[#EAE3E0] bg-white px-2 py-1.5 text-[9px]">{states.map((status) => <option key={status}>{status}</option>)}</select></label><span className="text-[8px] text-[#958B8E]">{FEEDBACK_STATUS_DESCRIPTIONS[event.status!]}</span><button type="button" onClick={() => setDeleteTargetId(event.messageId)} className="rounded-lg px-2 py-1.5 text-[9px] text-[#8D7180] hover:bg-[#F5EAF0]">حذف همین پیام</button></div>}
          </article>)}
        </div>
        <form onSubmit={sendReply} className="border-t border-[#EAE3E0] bg-white p-4">
          {replyTarget && <p className="mb-2 text-[9px] text-[#8D7180]">پاسخ به «{replyTarget.category}» · {formatPersianDateTime(replyTarget.date)}</p>}
          <label className="block text-[10px] font-semibold">پاسخ مدیریت<textarea rows={3} value={reply} onChange={(event) => { setReply(event.target.value); setReplyError('') }} placeholder="پاسخی محترمانه بنویسید..." className="mt-1.5 w-full rounded-xl border border-[#EAE3E0] bg-[#FCFAF8] p-3 text-xs leading-6 outline-none focus:border-[#8D7180]"/></label>
          {replyError && <p role="alert" className="mt-2 text-[10px] text-[#A44F59]">{replyError}</p>}
          <button disabled={!replyTarget} className="mt-2 rounded-xl bg-[#315C52] px-4 py-2.5 text-[10px] font-semibold text-white disabled:opacity-50">ارسال پاسخ</button>
        </form>
      </article> : <div className="grid min-h-48 place-items-center rounded-xl border border-dashed border-[#EAE3E0] bg-[#FCFAF8] p-6 text-center text-xs text-[#958B8E]">برای مشاهده‌ی پیام‌ها، گفت‌وگوی یک دانش‌آموز را انتخاب کنید.</div>}
    </div> : <p className="rounded-xl bg-[#FCFAF8] p-6 text-center text-xs text-[#958B8E]">گفت‌وگویی در صندوق نیست.</p>}
    <p className="mt-3 text-[9px] text-[#A09298]">پیام‌ها، وضعیت پیگیری و پاسخ‌ها در داده‌های نمونه‌ی مشترک ذخیره می‌شوند؛ به سرور ارسال نمی‌شوند.</p>

    {selected && deleteTarget && <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#293B36]/55 p-4" onClick={() => setDeleteTargetId('')}><section role="alertdialog" aria-modal="true" aria-labelledby="feedback-delete-title" onClick={(event) => event.stopPropagation()} className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl"><h3 id="feedback-delete-title" className="text-sm font-bold">حذف همین پیام؟</h3><p className="mt-2 text-xs leading-6 text-[#68756F]">فقط پیام «{deleteTarget.category}» در {formatPersianDateTime(deleteTarget.date)} حذف می‌شود. گفت‌وگوهای دیگر حفظ می‌شوند.{deleteTarget.replies.length > 0 ? ` ${deleteTarget.replies.length} پاسخ مرتبط نیز همراه همین پیام حذف می‌شود.` : ''}</p><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setDeleteTargetId('')} className="rounded-xl border border-[#EAE3E0] px-4 py-2 text-[10px]">انصراف</button><button type="button" onClick={deleteMessage} className="rounded-xl bg-[#8D7180] px-4 py-2 text-[10px] font-semibold text-white">تأیید حذف همین پیام</button></div></section></div>}
  </section>
}
