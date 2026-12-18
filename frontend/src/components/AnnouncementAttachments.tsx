import { useState } from 'react'
import type { FileAttachment } from '../data/schoolMockData'

export default function AnnouncementAttachments({ attachment, compact = false }: { attachment: FileAttachment; compact?: boolean }) {
  const [imageOpen, setImageOpen] = useState(false)
  const isImage = attachment.mimeType.toLowerCase().startsWith('image/') || /\.(jpe?g|png|webp|gif)$/i.test(attachment.name)
  const isPdf = attachment.mimeType.toLowerCase() === 'application/pdf' || attachment.name.toLowerCase().endsWith('.pdf')
  const hasData = Boolean(attachment.dataUrl)

  return <article className="min-w-0 overflow-hidden rounded-xl border border-[#EAE3E0] bg-white">
    <div className={`flex items-center gap-3 ${compact ? 'p-2' : 'bg-[#FCFAF8] p-3'}`}>
      {isImage && hasData ? <button type="button" aria-label={`پیش‌نمایش بزرگ ${attachment.name}`} onClick={() => setImageOpen(true)} className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-lg bg-[#F8F4F1] focus:outline-none focus:ring-2 focus:ring-[#315C52]"><img src={attachment.dataUrl} alt={`پیش‌نمایش ${attachment.name}`} className="h-full w-full object-cover"/></button> : <span aria-hidden="true" className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-[#F7F1E5] text-[9px] font-bold text-[#8D7449]">{isPdf ? 'PDF' : 'فایل'}</span>}
      <div className="min-w-0 flex-1"><p className="[overflow-wrap:anywhere] text-[10px] font-semibold text-[#52645D]" dir="auto" title={attachment.name}>{attachment.name}</p><p className="mt-1 text-[9px] text-[#958B8E]">{isImage ? 'تصویر · برای بزرگ‌نمایی انتخاب کنید' : isPdf ? 'سند PDF' : 'پیوست اطلاعیه'}</p></div>
      {hasData && <a href={attachment.dataUrl} download={attachment.name} className="shrink-0 rounded-lg bg-[#EAF1EC] px-3 py-2 text-[9px] font-semibold text-[#315C52]">دانلود</a>}
    </div>
    {!compact && isPdf && hasData && <iframe src={attachment.dataUrl} title={`پیش‌نمایش ${attachment.name}`} className="h-[min(55vh,460px)] w-full border-t border-[#EAE3E0] bg-[#F8F4F1]"/>}
    {!hasData && <p className="border-t border-[#EAE3E0] px-3 py-2 text-[9px] text-[#958B8E]">فایل در داده‌های فعلی قابل دریافت نیست.</p>}
    {imageOpen && <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[#293B36]/80 p-3 sm:p-8" onClick={() => setImageOpen(false)}><div role="dialog" aria-modal="true" aria-label={`پیش‌نمایش ${attachment.name}`} onClick={(event) => event.stopPropagation()} className="relative max-h-full max-w-5xl rounded-2xl bg-white p-2 shadow-2xl"><button type="button" aria-label="بستن پیش‌نمایش" onClick={() => setImageOpen(false)} className="absolute -top-3 -left-3 grid h-9 w-9 place-items-center rounded-full bg-white text-lg text-[#293B36] shadow">×</button><img src={attachment.dataUrl} alt={attachment.name} className="max-h-[85vh] max-w-full rounded-xl object-contain"/></div></div>}
  </article>
}
