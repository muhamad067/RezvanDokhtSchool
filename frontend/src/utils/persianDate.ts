
const JALALI_MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند']
const JALALI_DAYS = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 29]

export const jalaliMonthNames = JALALI_MONTHS

function jalaliToGregorian(year: number, month: number, day: number): [number, number, number] {
  const jy = year - 979
  let dayNumber = 365 * jy + Math.floor(jy / 33) * 8 + Math.floor(((jy % 33) + 3) / 4)
  for (let index = 0; index < month - 1; index += 1) dayNumber += JALALI_DAYS[index]
  dayNumber += day - 1
  let gDay = dayNumber + 79
  let gy = 1600 + 400 * Math.floor(gDay / 146097)
  gDay %= 146097
  let leap = true
  if (gDay >= 36525) {
    gDay -= 1
    gy += 100 * Math.floor(gDay / 36524)
    gDay %= 36524
    if (gDay >= 365) gDay += 1
    else leap = false
  }
  gy += 4 * Math.floor(gDay / 1461)
  gDay %= 1461
  if (gDay >= 366) { leap = false; gDay -= 1; gy += Math.floor(gDay / 365); gDay %= 365 }
  const monthDays = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  let gm = 0
  while (gm < 11 && gDay >= monthDays[gm]) { gDay -= monthDays[gm]; gm += 1 }
  return [gy, gm + 1, gDay + 1]
}

function gregorianToJalali(year: number, month: number, day: number): [number, number, number] {
  let gy = year - 1600
  const gm = month - 1
  const gd = day - 1
  let gDay = 365 * gy + Math.floor((gy + 3) / 4) - Math.floor((gy + 99) / 100) + Math.floor((gy + 399) / 400)
  const gregorianDays = [31, ((year % 4 === 0 && year % 100 !== 0) || year % 400 === 0) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  for (let index = 0; index < gm; index += 1) gDay += gregorianDays[index]
  gDay += gd
  let jDay = gDay - 79
  const cycles = Math.floor(jDay / 12053)
  jDay %= 12053
  let jy = 979 + 33 * cycles + 4 * Math.floor(jDay / 1461)
  jDay %= 1461
  if (jDay >= 366) { jy += Math.floor((jDay - 1) / 365); jDay = (jDay - 1) % 365 }
  let jm = 0
  while (jm < 11 && jDay >= JALALI_DAYS[jm]) { jDay -= JALALI_DAYS[jm]; jm += 1 }
  return [jy, jm + 1, jDay + 1]
}

export function toLatinDigits(value: string): string {
  return value.replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))).replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
}

export function toPersianDigits(value: string): string { return value.replace(/\d/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]) }

export function normalizePersianSearch(value: string): string {
  return value.trim().replace(/\s+/g, ' ').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[‌​]/g, '')
}

export function todayISO(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export function formatPersianDate(value?: string | null): string {
  if (!value) return '—'
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match) return value
  const [, year, month, day] = match
  const [jy, jm, jd] = gregorianToJalali(Number(year), Number(month), Number(day))
  return `${toPersianDigits(String(jy))} ${JALALI_MONTHS[jm - 1]} ${toPersianDigits(String(jd))}`
}

export function formatPersianDateTime(value?: string | null): string {
  if (!value) return '—'
  const match = value.match(/^(\d{4}-\d{2}-\d{2})(?:T|\s+)?(\d{1,2}:\d{2})(?::\d{2})?$/)
  if (!match) return formatPersianDate(value)
  return `${formatPersianDate(match[1])}${match[2] ? `، ${toPersianDigits(match[2])}` : ''}`
}

export function parsePersianDate(value: string): string | null {
  const normalized = toLatinDigits(value.trim()).replace(/[.-]/g, '/')
  const match = normalized.match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/)
  if (!match) return null
  const [, yearText, monthText, dayText] = match
  const year = Number(yearText), month = Number(monthText), day = Number(dayText)
  const maxDay = month === 12 ? 30 : JALALI_DAYS[month - 1]
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > maxDay) return null
  const [gy, gm, gd] = jalaliToGregorian(year, month, day)
  const [checkYear, checkMonth, checkDay] = gregorianToJalali(gy, gm, gd)
  if (checkYear !== year || checkMonth !== month || checkDay !== day) return null
  return `${gy}-${String(gm).padStart(2, '0')}-${String(gd).padStart(2, '0')}`
}

export function jalaliParts(value?: string): [number, number, number] {
  if (!value) {
    const now = new Date()
    return gregorianToJalali(now.getFullYear(), now.getMonth() + 1, now.getDate())
  }
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/)
  return match ? gregorianToJalali(Number(match[1]), Number(match[2]), Number(match[3])) : jalaliParts()
}
