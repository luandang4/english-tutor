import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

const SITE = 'English Tutor'

// First path segment -> page name (the app is noindex; titles are for tabs, history and bookmarks).
const SECTION_TITLE: Record<string, string> = {
  '': 'Tổng quan',
  login: 'Đăng nhập',
  register: 'Đăng ký',
  conversation: 'Hội thoại với Emma',
  vocabulary: 'Từ vựng',
  grammar: 'Ngữ pháp',
  writing: 'Luyện viết',
  review: 'Ôn tập từ',
  account: 'Tài khoản',
  admin: 'Quản trị',
}

/** Keeps the browser tab title in sync with the current section. */
export function useDocumentTitle() {
  const { pathname } = useLocation()
  useEffect(() => {
    const section = SECTION_TITLE[pathname.split('/')[1] ?? '']
    document.title = section ? `${section} – ${SITE}` : SITE
  }, [pathname])
}
