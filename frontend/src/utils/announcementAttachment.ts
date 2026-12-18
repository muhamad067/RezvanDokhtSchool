import type { FileAttachment } from '../data/schoolMockData'

const MAX_FILE_BYTES = 2 * 1024 * 1024
const MIME_TYPES = new Set(['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'image/gif'])

export async function readAnnouncementAttachment(file: File): Promise<FileAttachment> {
  const extension = file.name.split('.').at(-1)?.toLowerCase()
  const extensionMime: Record<string, string> = { pdf: 'application/pdf', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif' }
  const mimeType = file.type || extensionMime[extension ?? ''] || ''
  if (!MIME_TYPES.has(mimeType)) throw new Error('فقط فایل PDF یا تصویر JPG، PNG، WebP و GIF پذیرفته می‌شود.')
  if (file.size > MAX_FILE_BYTES) throw new Error('حجم پیوست باید حداکثر ۲ مگابایت باشد.')
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('خواندن فایل ممکن نشد.'))
    reader.onerror = () => reject(new Error('خواندن فایل ممکن نشد.'))
    reader.readAsDataURL(file)
  })
  return { name: file.name, mimeType, dataUrl }
}
