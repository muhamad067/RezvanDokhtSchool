import { useState } from 'react'
import type { FileAttachment } from '../data/schoolMockData'

type Props = {
  attachments: FileAttachment[]
  onRemove?: (index: number) => void
  emptyText?: string
}

function AttachmentCard({ attachment, onRemove }: { attachment: FileAttachment; onRemove?: () => void }) {
  const [unavailable, setUnavailable] = useState(false)
  const normalizedType = attachment.mimeType.toLowerCase()
  const normalizedName = attachment.name.toLowerCase()
  const isImage = normalizedType.startsWith('image/') || /\.(jpe?g|png|webp)$/.test(normalizedName)
  const isPdf = normalizedType === 'application/pdf' || normalizedName.endsWith('.pdf')
  const hasData = Boolean(attachment.dataUrl)

  return <article className="min-w-0 overflow-hidden rounded-xl border border-[#EAE3E0] bg-white">
    <div className="flex items-center justify-between gap-2 bg-[#FCFAF8] px-3 py-2">
      <p className="min-w-0 [overflow-wrap:anywhere] text-[10px] font-semibold text-[#52645D]" title={attachment.name} dir="auto">{attachment.name}</p>
      <div className="flex shrink-0 items-center gap-2">
        {hasData ? <a href={attachment.dataUrl} download={attachment.name} className="rounded-lg bg-[#EAF1EC] px-2.5 py-1.5 text-[9px] font-semibold text-[#315C52]">دانلود</a> : <span className="text-[9px] text-[#A09298]">فایل در دسترس نیست</span>}
        {onRemove && <button type="button" onClick={onRemove} aria-label={`حذف ${attachment.name}`} className="rounded-lg px-2 py-1 text-[9px] text-[#8D7180] hover:bg-[#F5EAF0]">حذف</button>}
      </div>
    </div>
    {hasData && isImage && !unavailable && <ImagePreview attachment={attachment} onError={() => setUnavailable(true)}/>}
    {hasData && isPdf && <iframe src={attachment.dataUrl} title={`پیش‌نمایش ${attachment.name}`} className="h-[420px] w-full bg-[#F8F4F1]"/>}
    {(!hasData || (isImage && unavailable) || (!isImage && !isPdf)) && <p className="px-3 py-4 text-[9px] leading-5 text-[#958B8E]">{!hasData ? 'این فایل در داده‌های فعلی قابل دریافت نیست.' : isImage ? 'پیش‌نمایش تصویر در دسترس نیست؛ در صورت امکان فایل را دانلود کنید.' : 'پیش‌نمایش این نوع فایل پشتیبانی نمی‌شود؛ فایل را دانلود کنید.'}</p>}
    {hasData && isPdf && <p className="px-3 py-2 text-[9px] text-[#958B8E]">اگر پیش‌نمایش PDF در مرورگر نمایش داده نشد، از دکمه‌ی دانلود استفاده کنید.</p>}
  </article>
}

function ImagePreview({ attachment, onError }: { attachment: FileAttachment; onError: () => void }) {
  const [open, setOpen] = useState(false)
  return <>
    <button type="button" onClick={() => setOpen(true)} aria-label={`بزرگ‌نمایی ${attachment.name}`} className="block w-full cursor-zoom-in bg-[#F8F4F1] p-2 text-right">
      <img src={attachment.dataUrl} alt={`تصویر ${attachment.name}، برای نمایش بزرگ‌تر انتخاب کنید`} onError={onError} className="h-28 w-full rounded-lg object-cover sm:h-36"/>
      <span className="mt-1 block text-[9px] text-[#8D7180]">برای نمایش بزرگ‌تر انتخاب کنید</span>
    </button>
    {open && <div role="dialog" aria-modal="true" aria-label={`پیش‌نمایش ${attachment.name}`} onClick={() => setOpen(false)} className="fixed inset-0 z-[70] flex items-center justify-center bg-[#293B36]/85 p-4">
      <div className="relative max-h-[92vh] max-w-[94vw]" onClick={(event) => event.stopPropagation()}>
        <button type="button" onClick={() => setOpen(false)} aria-label="بستن پیش‌نمایش تصویر" className="absolute -top-11 left-0 rounded-lg bg-white px-3 py-2 text-xs text-[#293B36]">بستن</button>
        <img src={attachment.dataUrl} alt={`پیش‌نمایش بزرگ ${attachment.name}`} className="max-h-[86vh] max-w-[94vw] rounded-xl object-contain"/>
      </div>
    </div>}
  </>
}

export default function AssignmentAttachments({ attachments, onRemove, emptyText }: Props) {
  if (!attachments.length) return emptyText ? <p className="text-[10px] text-[#958B8E]">{emptyText}</p> : null
  return <div className="space-y-3">{attachments.map((attachment, index) => <AttachmentCard key={`${attachment.name}-${index}`} attachment={attachment} onRemove={onRemove ? () => onRemove(index) : undefined}/>)}</div>
}
