import { FAQ } from '../faq'
import { Layout } from '../Layout'

const FEATURES = [
  {
    icon: '🎙️',
    title: 'Luyện nói với Emma',
    text: 'Trò chuyện bằng giọng nói với gia sư AI như với một người bạn nước ngoài. Emma nói đúng trình độ của bạn, sửa lỗi ngay trong câu chuyện và gợi ý cách trả lời hay hơn.',
  },
  {
    icon: '🗣️',
    title: 'Chấm phát âm từng từ',
    text: 'Đo phát âm trên chính giọng bạn (Azure Speech): điểm từng từ, từ nào cần luyện lại, nghe mẫu và nói lại ngay.',
  },
  {
    icon: '✍️',
    title: 'Dịch câu Việt → Anh',
    text: 'AI ra câu tiếng Việt theo bài vừa học, bạn viết bằng tiếng Anh. Mỗi câu được chấm ngay: chỉ ra lỗi, giải thích bằng tiếng Việt và cách nói tự nhiên hơn.',
  },
  {
    icon: '📚',
    title: 'Từ vựng và ngữ pháp theo chủ đề',
    text: 'Bài học do AI soạn theo chủ đề bạn chọn (phỏng vấn, công việc, du lịch…), có ví dụ, bài tập và lỗi người Việt hay gặp.',
  },
  {
    icon: '🃏',
    title: 'Ôn tập ngắt quãng (FSRS)',
    text: 'Thẻ từ vựng tự lên lịch ôn đúng lúc sắp quên, nên nhớ lâu mà không phải học vẹt.',
  },
  {
    icon: '📝',
    title: 'Viết luận có chấm điểm',
    text: 'Đề viết theo trình độ, chấm theo 4 tiêu chí như kỳ thi, sửa từng lỗi và gợi ý bản viết tốt hơn.',
  },
]

const STEPS = [
  { title: 'Chọn trình độ', text: 'Từ A1 (mới bắt đầu) đến C1. Mọi bài học và cách Emma nói đều theo đúng trình độ đó.' },
  { title: 'Học một chủ đề', text: 'Từ vựng hoặc ngữ pháp, giải thích bằng tiếng Việt, ví dụ có phát âm.' },
  { title: 'Dùng ngay', text: 'Dịch câu, nói chuyện với Emma, làm bài tập: AI sửa lỗi và giải thích ngay lập tức.' },
  { title: 'Ôn đúng lúc', text: 'Từ đã học vào bộ thẻ ôn tập, app nhắc ôn khi bạn sắp quên.' },
]


/** Home page for visitors (signed-in users get the app instead). */
export function Landing() {
  return (
    <Layout>
      <section className="pub-hero">
        <p className="pub-eyebrow">Gia sư tiếng Anh AI cho người Việt</p>
        <h1>
          Luyện nói tiếng Anh với AI, <span className="gradient-text">sửa lỗi ngay khi bạn nói</span>
        </h1>
        <p className="pub-lead">
          Nói chuyện bằng giọng nói với Emma, chấm phát âm từng từ, dịch câu Việt → Anh có AI sửa và giải thích. Mọi
          thứ theo đúng trình độ của bạn, từ mất gốc (A1) đến nâng cao (C1).
        </p>
        <div className="row" style={{ gap: 12 }}>
          <a href="/register" className="btn primary pub-big">
            Bắt đầu học miễn phí
          </a>
        </div>
      </section>

      <section className="pub-demo" aria-label="Ví dụ">
        <div className="card stack">
          <span className="small muted">Hội thoại với Emma</span>
          <p className="pub-bubble tutor">What did you do last weekend? You can say: “I went to…”</p>
          <p className="pub-bubble user">I go to Da Lat with my family.</p>
          <p className="pub-bubble tutor">
            Oh, Da Lat is lovely! Small note: <b>I went</b> to Da Lat — past tense. What was your favourite part?
          </p>
        </div>
        <div className="card stack">
          <span className="small muted">Dịch câu: “Tôi đã làm lập trình viên được 3 năm.”</span>
          <p>
            I <mark className="pub-wrong">am</mark> a developer for 3 years.
          </p>
          <p className="small">
            <s className="tone-low">am</s> → <b className="tone-good">have been</b> · hiện tại hoàn thành với “for +
            khoảng thời gian”
          </p>
          <p className="small muted">Người bản xứ hay nói: “I’ve been a developer for three years.”</p>
        </div>
      </section>

      <section className="stack" style={{ gap: 16 }}>
        <h2 className="pub-h2">Học gì với English Tutor?</h2>
        <div className="grid auto">
          {FEATURES.map((f) => (
            <article key={f.title} className="card stack" style={{ gap: 8 }}>
              <span className="pub-icon" aria-hidden="true">
                {f.icon}
              </span>
              <h3>{f.title}</h3>
              <p className="small muted">{f.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="stack" style={{ gap: 16 }}>
        <h2 className="pub-h2">Học như thế nào?</h2>
        <ol className="pub-steps">
          {STEPS.map((s) => (
            <li key={s.title} className="card">
              <h3>{s.title}</h3>
              <p className="small muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="stack" style={{ gap: 12 }}>
        <h2 className="pub-h2">Câu hỏi thường gặp</h2>
        {FAQ.map((f) => (
          <details key={f.q} className="card pub-faq">
            <summary>{f.q}</summary>
            <p className="muted">{f.a}</p>
          </details>
        ))}
      </section>

      <section className="card pub-cta">
        <div className="stack" style={{ gap: 6 }}>
          <h2>Bắt đầu nói tiếng Anh tự tin hơn hôm nay</h2>
          <p className="muted">Đăng ký miễn phí, chọn trình độ và nói chuyện với Emma ngay.</p>
        </div>
        <a href="/register" className="btn primary pub-big">
          Tạo tài khoản
        </a>
      </section>
    </Layout>
  )
}
