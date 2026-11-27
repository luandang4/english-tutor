import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom'

import { useDueCount, useMe } from '../../api/hooks'
import type { Feature } from '../../api/types'
import { contactText, useAccess } from '../../lib/access'
import { useTheme } from '../../lib/theme'
import { useDocumentTitle } from '../../lib/useDocumentTitle'
import '../../features/auth/auth.css'
import { Loading } from '../ui'
import { Icon, type IconName } from '../ui/Icon'

const NAV: { to: string; label: string; short: string; icon: IconName; end?: boolean; feature?: Feature }[] = [
  { to: '/', label: 'Tổng quan', short: 'Tổng quan', icon: 'home', end: true },
  { to: '/conversation', label: 'Hội thoại', short: 'Nói', icon: 'mic', feature: 'conversation' },
  { to: '/vocabulary', label: 'Từ vựng', short: 'Từ vựng', icon: 'book', feature: 'vocabulary' },
  { to: '/grammar', label: 'Ngữ pháp', short: 'Ngữ pháp', icon: 'grammar', feature: 'grammar' },
  { to: '/writing', label: 'Viết', short: 'Viết', icon: 'pen', feature: 'writing' },
  { to: '/review', label: 'Ôn tập từ', short: 'Ôn tập', icon: 'cards' },
]

function NavItems({ compact }: { compact?: boolean }) {
  const { data: deck } = useDueCount()
  const { can, isAdmin } = useAccess()
  return (
    <>
      {NAV.map((item) => {
        const locked = !!item.feature && !can(item.feature)
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={`nav-link ${locked ? 'locked' : ''}`}
            title={locked ? 'Chưa được mở cho tài khoản của bạn' : undefined}
          >
            <Icon name={item.icon} />
            <span>{compact ? item.short : item.label}</span>
            {locked && <Icon name="lock" size={14} className="nav-lock" />}
            {item.to === '/review' && !!deck?.due && <span className="nav-badge">{deck.due}</span>}
          </NavLink>
        )
      })}
      {isAdmin && !compact && (
        <NavLink to="/admin" className="nav-link">
          <Icon name="shield" />
          <span>Quản trị</span>
        </NavLink>
      )}
    </>
  )
}

/** Sidebar switch between light and dark (the account page also offers "follow the OS"). */
function ThemeToggle() {
  const [, mode, setTheme] = useTheme()
  const next = mode === 'dark' ? 'light' : 'dark'
  return (
    <button type="button" className="nav-link theme-toggle" onClick={() => setTheme(next)}>
      <Icon name={mode === 'dark' ? 'sun' : 'moon'} />
      <span>{mode === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}</span>
    </button>
  )
}

export function AppShell() {
  useDocumentTitle()
  const { data: me, isPending } = useMe()
  const location = useLocation()
  if (isPending) return <Loading />
  if (!me) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />
  return (
    <>
      <div className="aurora" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="shell">
        <aside className="sidebar">
          <div className="brand">
            <span className="logo" aria-hidden="true" />
            <div>
              <b>English Tutor</b>
              <small>Học tiếng Anh cùng AI</small>
            </div>
          </div>
          <nav className="stack" style={{ gap: 4 }} aria-label="Điều hướng chính">
            <NavItems />
          </nav>
          <ThemeToggle />
          <Link to="/account" className="user-chip" title="Tài khoản">
            <span className="avatar">{me.display_name.charAt(0).toUpperCase()}</span>
            <span className="who">
              <b>{me.display_name}</b>
              <small>{me.email}</small>
            </span>
          </Link>
        </aside>
        <main className="main">
          {me.pending && (
            <div className="pending-banner">
              <Icon name="lock" size={16} /> Tài khoản đang chờ admin duyệt và chọn gói. Các tính năng học sẽ mở sau
              khi được duyệt. {contactText(me.upgrade_contact)}
            </div>
          )}
          {me.access_status === 'expired' && (
            <Link to="/account" className="pending-banner">
              <Icon name="lock" size={16} /> Gói {me.plan?.name ?? ''} đã hết hạn: các tính năng AI tạm khoá, bạn vẫn ôn
              từ vựng và xem lại bài cũ được. {contactText(me.upgrade_contact)}
            </Link>
          )}
          <Outlet />
        </main>
        <nav className="tabbar" aria-label="Điều hướng chính">
          <NavItems compact />
        </nav>
      </div>
    </>
  )
}
