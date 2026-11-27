/**
 * Build-time renderer of the public landing page. `scripts/prerender.mjs` calls `renderPages()` after the SSR
 * build and writes each page as static HTML (+ sitemap.xml and robots.txt) into dist/site/.
 * Only marketing content lives here: lessons and their content stay behind sign-in.
 */
import { renderToStaticMarkup } from 'react-dom/server'

import { FAQ } from './faq'
import { SITE_NAME } from './Layout'
import { Landing } from './pages/Landing'

export interface PublicPage {
  path: string // URL path, ends with "/"
  title: string
  description: string
  html: string
  jsonLd: object[]
  priority: number // sitemap
}

export function renderPages(site: string): PublicPage[] {
  return [
    {
      path: '/',
      title: `${SITE_NAME} – Gia sư tiếng Anh AI: luyện nói, phát âm, ngữ pháp`,
      description:
        'Luyện nói tiếng Anh với gia sư AI Emma, chấm phát âm từng từ, dịch câu Việt → Anh có AI sửa lỗi và giải thích. Học theo đúng trình độ, từ mất gốc đến nâng cao. Đăng ký miễn phí.',
      html: renderToStaticMarkup(<Landing />),
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: SITE_NAME,
          url: `${site}/`,
          applicationCategory: 'EducationalApplication',
          operatingSystem: 'Web, iOS, Android',
          inLanguage: 'vi',
          description: 'Gia sư tiếng Anh AI cho người Việt: luyện nói, chấm phát âm, ngữ pháp, từ vựng, dịch câu.',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'VND' },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: FAQ.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        },
      ],
      priority: 1,
    },
  ]
}
