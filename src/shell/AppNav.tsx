import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { House, Target, Store, UserRound, Menu, Trophy, Medal, Settings as SettingsIcon } from 'lucide-react'
import '../design/tokens.css'
import '../design/components.css'
import './shell.css'
import { Logo, Mark } from '../design/parts'
import { InstallButton } from '../features/Install'
import { SidebarAuth } from '../features/Auth'
import { LEGAL_LINKS, asLang } from '../features/legalMeta'
import type { Cloud } from '../features/cloud'
import { SHELL, SHORT, shellLang } from './shellText'

// The CORTEX app shell: desktop sidebar (1024 px and up), tablet rail (640 to 1023 px), phone bottom tab bar (under 640 px)
// and the More sheet. Only one of the three is visible at a time (see shell.css). Every item calls the same `go` function
// the old sidebar used, so the page trail, swipe back and the open-game rules are untouched.

const ICON = { Home: House, Games: Target, Compete: Trophy, Ranking: Medal, Store, Profile: UserRound, Settings: SettingsIcon } as const
type Tab = keyof typeof ICON
const SIDEBAR: Tab[] = ['Home', 'Games', 'Compete', 'Ranking', 'Store', 'Profile', 'Settings']
const MAIN: Tab[] = ['Home', 'Games', 'Store', 'Profile']
const MORE: Tab[] = ['Compete', 'Ranking', 'Settings']

export type NavLabels = (tab: string, short?: boolean) => string

export function useNavLabels(lang: string, t: (id: string) => string): NavLabels {
  const s = SHELL[shellLang(lang)]
  const short = SHORT[shellLang(lang)]
  return (tab: string, brief?: boolean) => (brief && short?.[tab]) || (tab === 'Home' ? s.home : t(tab.toLowerCase()))
}

type Props = {
  active: string
  inGame: boolean
  go: (tab: string) => void
  lang: string
  label: NavLabels
  more: boolean
  setMore: (open: boolean) => void
  cloud: Cloud
}

export function AppNav({ active, inGame, go, lang, label, more, setMore, cloud }: Props) {
  const L = shellLang(lang), s = SHELL[L], dir = L === 'AR' ? 'rtl' : 'ltr'
  const legal = LEGAL_LINKS[asLang(lang)]
  const moreActive = (MORE as string[]).includes(active)
  const sheet = useRef<HTMLDivElement | null>(null)

  // The More sheet: Escape closes it, focus moves into it while it is open and goes back to the button that opened it.
  useEffect(() => {
    if (!more) return
    const opener = document.activeElement as HTMLElement | null
    const on = (e: KeyboardEvent) => { if (e.key === 'Escape') setMore(false) }
    window.addEventListener('keydown', on)
    sheet.current?.focus()
    return () => { window.removeEventListener('keydown', on); if (opener && opener.isConnected && opener.offsetParent !== null) opener.focus() }
  }, [more, setMore])

  const live = <span className="cx-badge cx-badge--cyan">{s.daily}</span>
  const item = (id: Tab, size: number, extra?: ReactNode, brief?: boolean) => {
    const Icon = ICON[id]
    return <button key={id} className="cx-nav-item" aria-current={active === id ? 'page' : undefined} onClick={() => go(id)}><Icon size={size} aria-hidden="true" /><span>{label(id, brief)}</span>{extra}</button>
  }

  return (
    <>
      {/* Desktop: sidebar */}
      <aside className="cx cx-sidebar app-side" dir={dir}>
        <button className="cx-brand app-brand" onClick={() => go('Home')} aria-label="CORTEX"><Logo h={26} /></button>
        <nav aria-label={s.main} className="app-side__nav">
          {SIDEBAR.map(id => item(id, 20, id === 'Compete' ? live : undefined))}
        </nav>
        <div className="app-acct">
          <InstallButton lang={lang} />
          <SidebarAuth cloud={cloud} lang={lang} />
          <div className="app-legal"><a href="#privacy">{legal.privacy}</a><span aria-hidden="true">·</span><a href="#terms">{legal.terms}</a></div>
          <div className="app-version"><span className="app-dot" aria-hidden="true" />{s.version}</div>
        </div>
      </aside>

      {/* Tablet: rail */}
      <aside className="cx cx-rail app-rail" dir={dir}>
        <button className="app-rail__mark" onClick={() => go('Home')} aria-label="CORTEX"><Mark w={28} /></button>
        <nav aria-label={s.main} className="app-rail__nav">
          {MAIN.map(id => item(id, 22, undefined, true))}
          <button className="cx-nav-item" aria-current={moreActive ? 'page' : undefined} aria-haspopup="dialog" aria-expanded={more} onClick={() => setMore(true)}><Menu size={22} aria-hidden="true" /><span>{s.more}</span></button>
        </nav>
      </aside>

      {/* Phone: bottom tab bar (hidden while a game is open, so the board keeps the whole screen) */}
      {!inGame && (
        <nav className="cx cx-tabbar cx-glass app-tabbar" dir={dir} aria-label={s.main}>
          {MAIN.map(id => {
            const Icon = ICON[id]
            return <button key={id} className="cx-tab" aria-current={active === id ? 'page' : undefined} onClick={() => go(id)}><span className="cx-tab__icon"><Icon size={22} aria-hidden="true" /></span>{label(id, true)}</button>
          })}
          <button className="cx-tab" aria-current={moreActive ? 'page' : undefined} aria-haspopup="dialog" aria-expanded={more} onClick={() => setMore(true)}><span className="cx-tab__icon"><Menu size={22} aria-hidden="true" /></span>{s.more}</button>
        </nav>
      )}

      {/* More: bottom sheet on phones, centred panel on tablets. Always mounted (hidden when closed) so the install button can hear the browser's install event. */}
      <div className="cx cx-scrim cx-scrim--bottom app-layer" dir={dir} hidden={!more} onClick={() => setMore(false)}>
        <div ref={sheet} className="cx-sheet cx-glass app-sheet" role={more ? 'dialog' : undefined} aria-modal={more ? true : undefined} aria-label={s.more} tabIndex={-1} onClick={e => e.stopPropagation()}>
          <div className="cx-sheet__grab" aria-hidden="true" />
          {MORE.map(id => { const Icon = ICON[id]; return (
            <button key={id} className="cx-sheet__row" aria-current={active === id ? 'page' : undefined} onClick={() => go(id)}><Icon size={20} aria-hidden="true" />{label(id)}{id === 'Compete' && <span className="cx-badge cx-badge--cyan app-sheet__live">{s.daily}</span>}</button>
          ) })}
          <div className="app-sheet__acct app-acct">
            <InstallButton lang={lang} />
            <SidebarAuth cloud={cloud} lang={lang} onOpen={() => setMore(false)} />
            <div className="app-legal" onClick={() => setMore(false)}><a href="#privacy">{legal.privacy}</a><span aria-hidden="true">·</span><a href="#terms">{legal.terms}</a></div>
            <div className="app-version"><span className="app-dot" aria-hidden="true" />{s.version}</div>
          </div>
        </div>
      </div>
    </>
  )
}
