import { useState, type ChangeEvent, type FormEvent } from 'react'
import type { FileAttachment, SchoolNews } from '../data/schoolMockData'
import { formatPersianDate } from '../utils/persianDate'
import AnnouncementAttachments from './AnnouncementAttachments'
import { readAnnouncementAttachment } from '../utils/announcementAttachment'
import FileUploadControl from './FileUploadControl'

type Props = {
  announcement: SchoolNews
  canManage?: boolean
  onClose: () => void
  onSave?: (title: string, description: string, attachment?: FileAttachment | null) => void
  onDelete?: () => void
}

export default function AnnouncementDetailDialog({ announcement, canManage = false, onClose, onSave, onDelete }: Props) {
  const [editing, setEditing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [title, setTitle] = useState(announcement.title)
  const [description, setDescription] = useState(announcement.description)
  const [editedAttachment, setEditedAttachment] = useState<FileAttachment | null>(announcement.attachment ?? null)
  const [attachmentChanged, setAttachmentChanged] = useState(false)
  const [attachmentError, setAttachmentError] = useState('')

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!title.trim() || !description.trim()) return
    onSave?.(title.trim(), description.trim(), attachmentChanged ? editedAttachment : undefined)
    setEditing(false)
  }

  async function chooseAttachment(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    setAttachmentError('')
    if (!file) return
    try { setEditedAttachment(await readAnnouncementAttachment(file)); setAttachmentChanged(true); event.target.value = '' }
    catch (error) { setAttachmentError(error instanceof Error ? error.message : 'خواندن فایل ممکن نشد.'); event.target.value = '' }
  }

  return <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#293B36]/55 p-3 sm:p-6" onClick={onClose}>
    <section role="dialog" aria-modal="true" aria-labelledby="announcement-detail-title" onClick={(event) => event.stopPropagation()} className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#EAE3E0] bg-white p-5 shadow-2xl sm:p-7">
      <header className="flex items-start justify-between gap-4 border-b border-[#EEE6E5] pb-4">
        <div><p className="text-[10px] font-semibold text-[#8D7180]">{announcement.type === 'مدرسه‌ای' ? 'اطلاعیه‌ی مدرسه' : 'فعالیت کلاس'}</p><h2 id="announcement-detail-title" className="mt-2 text-lg font-bold leading-8 text-[#293B36]">{editing ? 'ویرایش اطلاعیه' : announcement.title}</h2></div>
        <button type="button" aria-label="بستن جزئیات" onClick={onClose} className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[#EAE3E0] text-[#8D7180]">×</button>
      </header>
      {editing ? <form onSubmit={save} className="mt-5 space-y-4">
        <label className="block text-xs font-semibold">عنوان<input required maxLength={180} value={title} onChange={(event) => setTitle(event.target.value)} className="mt-2 w-full rounded-xl border border-[#EAE3E0] bg-[#FCFAF8] px-3 py-2.5 text-sm outline-none focus:border-[#8D7180]"/></label>
        <label className="block text-xs font-semibold">متن اطلاعیه<textarea required rows={8} value={description} onChange={(event) => setDescription(event.target.value)} className="mt-2 w-full rounded-xl border border-[#EAE3E0] bg-[#FCFAF8] px-3 py-3 text-sm leading-7 outline-none focus:border-[#8D7180]"/></label>
        <div className="rounded-xl border border-[#EAE3E0] bg-[#FCFAF8] p-3"><div><FileUploadControl label="جایگزینی پیوست" accept="application/pdf,image/jpeg,image/png,image/webp,image/gif" onChange={chooseAttachment}/><p className="mt-2 text-[9px] text-[#958B8E]">تصویر یا PDF</p></div>{editedAttachment && <div className="mt-3 space-y-2"><AnnouncementAttachments attachment={editedAttachment} compact/><button type="button" onClick={() => { setEditedAttachment(null); setAttachmentChanged(true); setAttachmentError('') }} className="rounded-lg px-3 py-1.5 text-[9px] text-[#8D7180] hover:bg-[#F5EAF0]">حذف پیوست فعلی</button></div>}{attachmentError && <p role="alert" className="mt-2 text-[10px] text-[#A44F59]">{attachmentError}</p>}</div>
        <div className="flex flex-wrap gap-2"><button className="rounded-xl bg-[#315C52] px-4 py-2.5 text-xs font-semibold text-white">ذخیره تغییرات</button><button type="button" onClick={() => { setTitle(announcement.title); setDescription(announcement.description); setEditedAttachment(announcement.attachment ?? null); setAttachmentChanged(false); setAttachmentError(''); setEditing(false) }} className="rounded-xl border border-[#EAE3E0] px-4 py-2.5 text-xs">انصراف</button></div>
      </form> : <>
        <p className="mt-4 text-[10px] text-[#8D7449]">تاریخ انتشار: {formatPersianDate(announcement.date)}{announcement.author ? ` · ${announcement.author}` : ''}</p>
        <p className="mt-5 whitespace-pre-wrap break-words text-sm leading-8 text-[#52645D]">{announcement.description}</p>
        {announcement.attachment && <div className="mt-5"><p className="mb-2 text-[10px] font-semibold text-[#52645D]">پیوست اطلاعیه</p><AnnouncementAttachments attachment={announcement.attachment}/></div>}
        {canManage && <div className="mt-6 flex flex-wrap gap-2 border-t border-[#EEE6E5] pt-4"><button type="button" onClick={() => setEditing(true)} className="rounded-xl bg-[#315C52] px-4 py-2.5 text-xs font-semibold text-white">ویرایش اطلاعیه</button><button type="button" onClick={() => setConfirmDelete(true)} className="rounded-xl bg-[#F5EAF0] px-4 py-2.5 text-xs font-semibold text-[#8D7180]">حذف اطلاعیه</button></div>}
        {confirmDelete && <div className="mt-4 rounded-xl border border-[#D9B9C5] bg-[#FBF6F8] p-4" role="alertdialog" aria-labelledby="announcement-delete-title"><h3 id="announcement-delete-title" className="text-sm font-bold">حذف این اطلاعیه؟</h3><p className="mt-2 text-xs leading-6 text-[#68756F]">این کار اطلاعیه را از فهرست مشترک مدرسه حذف می‌کند. برای ادامه تأیید کنید.</p><div className="mt-4 flex gap-2"><button type="button" onClick={() => setConfirmDelete(false)} className="rounded-lg border border-[#EAE3E0] px-3 py-2 text-xs">انصراف</button><button type="button" onClick={onDelete} className="rounded-lg bg-[#8D7180] px-3 py-2 text-xs font-semibold text-white">تأیید حذف</button></div></div>}
      </>}
    </section>
  </div>
}



