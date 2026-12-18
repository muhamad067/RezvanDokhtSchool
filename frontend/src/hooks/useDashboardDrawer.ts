import { useEffect } from 'react'

/** Shared keyboard and scroll behavior for the dashboard navigation drawer. */
export function useDashboardDrawer(open: boolean, setOpen: (open: boolean) => void) {
  useEffect(() => {
    if (!open) return

    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    const desktop = window.matchMedia('(min-width: 1024px)')
    const panel = document.querySelector<HTMLElement>('[data-dashboard-drawer]')
    document.body.style.overflow = 'hidden'
    panel?.querySelector<HTMLElement>('button')?.focus()

    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        setOpen(false)
      }
      if (event.key !== 'Tab' || !panel) return
      const controls = Array.from(panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )).filter((element) => element.getClientRects().length > 0)
      const first = controls[0]
      const last = controls[controls.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }

    function handleDesktop(event: MediaQueryListEvent) {
      if (event.matches) setOpen(false)
    }

    document.addEventListener('keydown', handleKey)
    desktop.addEventListener('change', handleDesktop)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKey)
      desktop.removeEventListener('change', handleDesktop)
      previousFocus?.focus({ preventScroll: true })
    }
  }, [open, setOpen])
}
