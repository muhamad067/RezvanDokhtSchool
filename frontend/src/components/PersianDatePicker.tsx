import { useMemo } from 'react'
import { jalaliMonthNames, jalaliParts, parsePersianDate, toPersianDigits } from '../utils/persianDate'

type Props = { value: string; onChange: (value: string) => void; label?: string; className?: string; required?: boolean }

export default function PersianDatePicker({ value, onChange, label, className = '', required = false }: Props) {
  const [year, month, day] = jalaliParts(value)
  const years = useMemo(() => Array.from({ length: 11 }, (_, index) => year - 5 + index), [year])
  const days = month === 12 ? 29 : month <= 6 ? 31 : 30
  function update(nextYear: number, nextMonth: number, nextDay: number) {
    let candidate = parsePersianDate(`${nextYear}/${String(nextMonth).padStart(2, '0')}/${String(nextDay).padStart(2, '0')}`)
    if (!candidate && nextMonth === 12 && nextDay === 29) candidate = parsePersianDate(`${nextYear}/12/29`)
    if (candidate) onChange(candidate)
  }
  return <fieldset dir="rtl" className={`min-w-0 ${className}`}>
    {label && <legend className="mb-1.5 text-[10px] text-[#82767B]">{label}</legend>}
    <div className="grid grid-cols-[.8fr_1.2fr_.8fr] gap-1.5">
      <select aria-label="روز شمسی" required={required} value={value ? day : ''} onChange={(event) => event.target.value && update(year, month, Number(event.target.value))} className="min-w-0 rounded-lg border border-[#EAE3E0] bg-[#FCFAF8] px-2 py-2 text-[10px]">
        {!value && <option value="" disabled>روز</option>}
        {Array.from({ length: days }, (_, index) => index + 1).map((item) => <option key={item} value={item}>{toPersianDigits(String(item))}</option>)}
      </select>
      <select aria-label="ماه شمسی" required={required} value={value ? month : ''} onChange={(event) => event.target.value && update(year, Number(event.target.value), Math.min(day, Number(event.target.value) <= 6 ? 31 : Number(event.target.value) === 12 ? 29 : 30))} className="min-w-0 rounded-lg border border-[#EAE3E0] bg-[#FCFAF8] px-2 py-2 text-[10px]">
        {!value && <option value="" disabled>ماه</option>}
        {jalaliMonthNames.map((name, index) => <option key={name} value={index + 1}>{name}</option>)}
      </select>
      <select aria-label="سال شمسی" required={required} value={value ? year : ''} onChange={(event) => event.target.value && update(Number(event.target.value), month, day)} className="min-w-0 rounded-lg border border-[#EAE3E0] bg-[#FCFAF8] px-2 py-2 text-[10px]">
        {!value && <option value="" disabled>سال</option>}
        {years.map((item) => <option key={item} value={item}>{toPersianDigits(String(item))}</option>)}
      </select>
    </div>
    {!required && value && <button type="button" onClick={() => onChange('')} className="mt-1 text-[9px] text-[#8D7180]">پاک کردن تاریخ</button>}
  </fieldset>
}
