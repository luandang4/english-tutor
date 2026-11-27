import type { ReactNode } from 'react'

export const SITE_NAME = 'English Tutor'

/** Header and footer of the landing page (plain links: it is static HTML). */
export function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="aurora" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <header className="pub-header">
        <a href="/" className="pub-brand">
          <img src="/favicon.svg" alt="" width={28} height={28} />
          <b>{SITE_NAME}</b>
        </a>
        <nav className="pub-nav" aria-label="Chính">
          <a href="/login">Đăng nhập</a>
          <a href="/register" className="btn primary sm">
            Học miễn phí
          </a>
        </nav>
      </header>
      <main className="pub-main">{children}</main>
      <footer className="pub-footer">
        <div className="pub-footer-cols">
          <div>
            <b>{SITE_NAME}</b>
            <p className="small muted">Gia sư tiếng Anh AI cho người Việt: luyện nói, phát âm, ngữ pháp, từ vựng.</p>
          </div>
        </div>
      </footer>
    </>
  )
}

