import { useRef, type ChangeEvent } from 'react'

type FileUploadControlProps = {
  label: string
  accept: string
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  multiple?: boolean
  selectedNames?: string[]
  disabled?: boolean
  className?: string
}

/** A keyboard-accessible, consistently styled wrapper for existing file inputs. */
export default function FileUploadControl({
  label,
  accept,
  onChange,
  multiple = false,
  selectedNames = [],
  disabled = false,
  className = '',
}: FileUploadControlProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  return <div className={className}>
    <input
      ref={inputRef}
      type="file"
      accept={accept}
      multiple={multiple}
      disabled={disabled}
      onChange={onChange}
      aria-label={label}
      aria-hidden="true"
      tabIndex={-1}
      className="sr-only"
    />
    <button
      type="button"
      disabled={disabled}
      onClick={() => inputRef.current?.click()}
      className={`inline-flex max-w-full items-center gap-2 rounded-xl border border-[#D9B9C5] bg-white px-3.5 py-2.5 text-[10px] font-semibold text-[#315C52] shadow-sm transition hover:border-[#8D7180] hover:bg-[#FCFAF8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8D7180]/40 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 shrink-0">
        <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5" />
        <path d="M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
      </svg>
      <span className="truncate">{label}</span>
    </button>
    {selectedNames.length > 0 && <ul aria-live="polite" className="mt-2 flex min-w-0 flex-wrap gap-1.5">
      {selectedNames.map((name, index) => <li key={`${name}-${index}`} className="max-w-full [overflow-wrap:anywhere] rounded-lg bg-[#F8F4F1] px-2.5 py-1.5 text-[9px] text-[#68756F]" title={name} dir="auto">{name}</li>)}
    </ul>}
  </div>
}
