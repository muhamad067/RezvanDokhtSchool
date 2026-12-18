import { useState, type FormEvent } from 'react'
import AdminDashboard from './pages/AdminDashboard'
import StudentDashboard from './pages/StudentDashboard'
import TeacherDashboard from './pages/TeacherDashboard'

function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
  }

  return (
    <main dir="rtl" className="relative min-h-screen overflow-hidden bg-[#F8F4F1] text-[#293B36]">
      <div className="pointer-events-none absolute -left-32 -top-36 h-96 w-96 rounded-full bg-[#E7D7B8]/35 blur-3xl" />
      <div className="relative mx-auto flex min-h-screen max-w-[1440px] items-center justify-center px-5 py-8 sm:px-8 lg:px-12">
        <div className="grid w-full max-w-6xl overflow-hidden rounded-[2rem] bg-white shadow-[0_28px_90px_-48px_rgba(24,61,51,0.35)] lg:min-h-[690px] lg:grid-cols-[1fr_1fr]">
          <section aria-label="معرفی مدرسه" className="relative hidden flex-col justify-between overflow-hidden bg-[#315C52] p-10 text-white sm:flex lg:p-14">
            <div className="absolute -left-24 -top-20 h-80 w-80 rounded-full border border-[#E7D7B8]/20" />
            <div className="absolute -left-8 -top-4 h-48 w-48 rounded-full border border-[#E7D7B8]/20" />
            <div className="absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-[#315C52]/60 blur-2xl" />
            <div className="relative flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-2xl border border-[#E7D7B8]/60 bg-white/5 text-[#E7D7B8]">
                <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true"><path d="M3.5 9.25 12 5l8.5 4.25L12 13.5 3.5 9.25Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/><path d="M6.5 11v4.25c3.35 2.5 7.65 2.5 11 0V11M20.5 9.5v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
              </div>
              <div><p className="text-lg font-bold">مدرسه رضوان دخت</p><p className="mt-0.5 text-xs text-white/60">دانش، پرورش، آینده</p></div>
            </div>
            <div className="relative py-12">
              <div className="mb-7 flex items-center gap-3 text-[#E7D7B8]"><span className="h-px w-10 bg-current"/><span className="text-xs tracking-wide">به خانه یادگیری خوش آمدید</span></div>
              <h1 className="text-4xl font-bold leading-[1.55] lg:text-5xl">آموزش، راه روشن آینده</h1>
              <p className="mt-6 max-w-md text-base leading-8 text-white/75">در کنار هم، بستری امن و الهام‌بخش برای رشد، یادگیری و شکوفایی استعدادهای فرزندانمان می‌سازیم.</p>
              <div className="mt-12 flex items-center gap-3 text-sm text-white/70"><span className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-[#E7D7B8]">✦</span><span>هر روز، فرصتی تازه برای آموختن</span></div>
            </div>
            <div className="relative flex items-center justify-between border-t border-white/10 pt-5 text-xs text-white/50"><span>مدرسه رضوان دخت</span><span>سامانه مدیریت مدرسه</span></div>
          </section>

          <section className="flex items-center justify-center px-6 py-9 sm:px-10 lg:px-14 lg:py-14">
            <div className="w-full max-w-md">
              <div className="mb-9 flex items-center gap-3 sm:hidden">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#315C52] text-[#E7D7B8]">
                  <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true"><path d="M3.5 9.25 12 5l8.5 4.25L12 13.5 3.5 9.25Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/><path d="M6.5 11v4.25c3.35 2.5 7.65 2.5 11 0V11M20.5 9.5v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
                </span>
                <div><p className="font-bold">مدرسه رضوان دخت</p><p className="text-xs text-[#7D8983]">آموزش، راه روشن آینده</p></div>
              </div>
              <div className="mb-8">
                <p className="text-sm font-bold text-[#8D7180]">رضوان دخت</p>
                <h2 className="mt-2 text-xl font-semibold text-[#52645D]">سامانه هوشمند مدیریت مدرسه</h2>
                <h3 className="mt-9 text-3xl font-bold tracking-tight text-[#293B36]">به سامانه خوش آمدید</h3>
                <p className="mt-3 text-sm leading-7 text-[#7b8982]">لطفاً برای ورود، اطلاعات خود را وارد کنید</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="username" className="mb-2 block text-sm font-medium text-[#52645D]">کدملی </label>
                  <div className="flex h-14 items-center gap-3 rounded-2xl border border-[#E9E1DE] bg-[#FCFAF8] px-4 transition focus-within:border-[#8D7180] focus-within:ring-4 focus-within:ring-[#315C52]/5">
                    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 shrink-0 text-[#998D91]" aria-hidden="true"><circle cx="12" cy="8" r="3.25" stroke="currentColor" strokeWidth="1.5"/><path d="M5.5 20c.5-3.3 2.75-5 6.5-5s6 1.7 6.5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
                    <input id="username" name="username" autoComplete="username" required value={username} onChange={(event) => { setUsername(event.target.value); setSubmitted(false) }} placeholder="  کدملی خود را وارد کنید" className="h-full min-w-0 flex-1 bg-transparent text-sm text-[#293B36] outline-none placeholder:text-[#A79DA0]" />
                  </div>
                </div>
                <div>
                  <label htmlFor="password" className="mb-2 block text-sm font-medium text-[#52645D]">رمز عبور</label>
                  <div className="flex h-14 items-center gap-3 rounded-2xl border border-[#E9E1DE] bg-[#FCFAF8] px-4 transition focus-within:border-[#8D7180] focus-within:ring-4 focus-within:ring-[#315C52]/5">
                    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 shrink-0 text-[#998D91]" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.5"/><path d="M8 10V7a4 4 0 1 1 8 0v3M12 14v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
                    <input id="password" name="password" autoComplete="current-password" required type={passwordVisible ? 'text' : 'password'} value={password} onChange={(event) => { setPassword(event.target.value); setSubmitted(false) }} placeholder="رمز عبور خود را وارد کنید" className="h-full min-w-0 flex-1 bg-transparent text-sm text-[#293B36] outline-none placeholder:text-[#A79DA0]" />
                    <button type="button" onClick={() => setPasswordVisible((visible) => !visible)} aria-label={passwordVisible ? 'پنهان کردن رمز عبور' : 'نمایش رمز عبور'} className="shrink-0 rounded-lg p-1 text-[#8D7180] transition hover:text-[#315C52] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315C52]">
                      {passwordVisible ? <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true"><path d="M3 3l18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 5.3A10.7 10.7 0 0 1 12 5c5.1 0 8.5 4.8 9 7-.2.8-1.1 2.4-2.7 3.8M6.2 6.3C4.2 7.6 2.4 10 2 12c.5 2.2 3.9 7 10 7 1.2 0 2.3-.2 3.3-.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg> : <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" stroke="currentColor" strokeWidth="1.5"/><circle cx="12" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.5"/></svg>}
                    </button>
                  </div>
                </div>
                <button type="submit" className="group flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[#315C52] px-5 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(23,75,61,0.7)] transition hover:bg-[#293B36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315C52] active:translate-y-px">
                  <span>{submitted ? 'درخواست ورود ثبت شد' : 'ورود به سامانه'}</span><span aria-hidden="true" className="text-[#E7D7B8] transition-transform group-hover:-translate-x-1">←</span>
                </button>
                {submitted && <p role="status" className="text-center text-xs text-[#7D8983]">اطلاعات واردشده برای ورود آماده است.</p>}
              </form>
              <div className="mt-8 flex items-center justify-center gap-5 text-sm text-[#7D8983]"><a href="#help" onClick={(event) => event.preventDefault()} className="transition hover:text-[#315C52]">راهنمای ورود</a><span className="h-1 w-1 rounded-full bg-[#E7D7B8]"/><a href="#support" onClick={(event) => event.preventDefault()} className="transition hover:text-[#315C52]">پشتیبانی</a></div>
              <p className="mt-10 text-center text-[11px] text-[#9B918F]">تمامی حقوق برای مدرسه رضوان دخت محفوظ است</p>
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}

function App() {
  const preview = new URLSearchParams(window.location.search).get('preview')
  if (preview === 'admin') return <AdminDashboard />
  if (preview === 'student') return <StudentDashboard />
  if (preview === 'teacher') return <TeacherDashboard />
  return <LoginPage />
}

export default App




