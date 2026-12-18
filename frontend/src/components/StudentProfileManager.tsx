import { useEffect, useState, type ChangeEvent } from 'react'
import { STUDENTS, useSchoolMockData } from '../data/schoolMockData'
import FileUploadControl from './FileUploadControl'

const MAX_IMAGE_BYTES = 500 * 1024
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export function StudentAvatar({ studentId, className = 'h-12 w-12' }: { studentId: string; className?: string }) {
  const [data] = useSchoolMockData()
  const student = data.students.find((item) => item.id === studentId) ?? STUDENTS[0]
  const image = data.profileImages[studentId]
  if (image) return <img src={image} alt={`تصویر ${student.name}`} className={`${className} rounded-full object-cover`}/>
  return <span aria-label={`نمایه ${student.name}`} className={`${className} grid shrink-0 place-items-center rounded-full bg-[#F5EAF0] text-xl text-[#8D7180]`}>{data.studentAvatars[studentId] ?? student.avatar}</span>
}

export default function StudentProfileManager({ studentId: initialStudentId, allowedStudentIds }: { studentId?: string; allowedStudentIds?: string[] }) {
  const [data, updateData] = useSchoolMockData()
  const [studentId, setStudentId] = useState(initialStudentId ?? data.students.find((item) => !allowedStudentIds || allowedStudentIds.includes(item.id))?.id ?? '')
  const [search, setSearch] = useState('')
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [imageData, setImageData] = useState<string | null>(null)
  const [selectedImageName, setSelectedImageName] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const permittedStudents = data.students.filter((item) => !allowedStudentIds || allowedStudentIds.includes(item.id))
  const matchingStudents = permittedStudents.filter((item) => `${item.name} ${item.studentCode}`.toLocaleLowerCase().includes(search.toLocaleLowerCase()))


  useEffect(() => {
    if (!previewUrl) return
    return () => URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    setError(''); setNotice(''); setImageData(null); setPreviewUrl(null); setSelectedImageName('')
    if (!file) return
    if (!IMAGE_TYPES.includes(file.type)) { setError('فرمت فایل باید JPG، PNG یا WebP باشد.'); event.target.value = ''; return }
    if (file.size > MAX_IMAGE_BYTES) { setError('حجم تصویر باید کمتر از ۵۰۰ کیلوبایت باشد.'); event.target.value = ''; return }
    setSelectedImageName(file.name)
    const objectUrl = URL.createObjectURL(file)
    setPreviewUrl(objectUrl)
    const reader = new FileReader()
    reader.onload = () => setImageData(typeof reader.result === 'string' ? reader.result : null)
    reader.onerror = () => { setError('خواندن تصویر انجام نشد؛ دوباره تلاش کنید.'); setPreviewUrl(null) }
    reader.readAsDataURL(file)
  }

  function applyImage() {
    if (!imageData || !studentId) return
    updateData((current) => ({ ...current, profileImages: { ...current.profileImages, [studentId]: imageData } }))
    setNotice('تصویر در نمایه‌ی نمایشی همین نشست جایگزین شد.')
    setImageData(null); setPreviewUrl(null)
  }

  function removeImage() {
    if (!studentId) return
    updateData((current) => { const profileImages = { ...current.profileImages }; delete profileImages[studentId]; return { ...current, profileImages } })
    setPreviewUrl(null); setImageData(null); setSelectedImageName(''); setNotice('تصویر انتخاب‌شده حذف شد؛ آواتار پیش‌فرض نمایش داده می‌شود.')
  }

  return <section className="rounded-2xl border border-[#EAE3E0] bg-white p-5 shadow-[0_8px_24px_-20px_rgba(41,59,54,.24)] sm:p-6"><div className="mb-5"><h2 className="text-base font-bold text-[#293B36]">مدیریت تصویر پروفایل دانش‌آموزان</h2><p className="mt-1.5 text-[10px] leading-5 text-[#958B8E]">تصویر فقط در این پیش‌نمایش و نشست مرورگر قابل مشاهده است؛ بارگذاری سروری انجام نمی‌شود.</p></div><div className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-start"><label className="block text-[10px] font-semibold text-[#52645D]">جستجو و انتخاب دانش‌آموز<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="نام یا شناسه دانش‌آموز" className="mt-1.5 w-full rounded-xl border border-[#EAE3E0] bg-[#FCFAF8] px-3 py-2.5 text-xs"/><select aria-label="فهرست دانش‌آموزان" value={studentId} onChange={(event) => { setStudentId(event.target.value); setPreviewUrl(null); setImageData(null); setSelectedImageName(''); setNotice(''); setError('') }} className="mt-2 w-full rounded-xl border border-[#EAE3E0] bg-[#FCFAF8] px-3 py-2.5 text-xs">{matchingStudents.map((item) => <option key={item.id} value={item.id}>{item.name} · {data.classes.find((klass) => klass.id === item.classId)?.name ?? item.classId}</option>)}</select></label><div className="flex items-center gap-4"><div className="grid h-24 w-24 place-items-center overflow-hidden rounded-full bg-[#F5EAF0] text-4xl">{previewUrl ? <img src={previewUrl} alt="پیش‌نمایش تصویر انتخاب‌شده" className="h-full w-full object-cover"/> : <StudentAvatar studentId={studentId} className="h-24 w-24"/>}</div><div className="space-y-2"><FileUploadControl label="افزودن تصویر" accept="image/jpeg,image/png,image/webp" onChange={chooseFile} selectedNames={previewUrl && selectedImageName ? [selectedImageName] : []}/>{previewUrl && <button type="button" onClick={applyImage} disabled={!imageData} className="block w-full rounded-xl bg-[#315C52] px-3 py-2.5 text-[10px] font-semibold text-white disabled:opacity-50">اعمال تصویر</button>}{data.profileImages[studentId] && <button type="button" onClick={removeImage} className="block w-full rounded-xl bg-[#F5EAF0] px-3 py-2 text-[10px] text-[#8D7180]">حذف تصویر</button>}</div></div></div>{error && <p role="alert" className="mt-3 text-[10px] text-[#A44F59]">{error}</p>}{notice && <p role="status" className="mt-3 text-[10px] text-[#52786B]">{notice}</p>}<p className="mt-3 text-[9px] text-[#A09298]">فرمت‌های مجاز JPG، PNG و WebP · حداکثر حجم ۵۰۰ کیلوبایت</p></section>
}





