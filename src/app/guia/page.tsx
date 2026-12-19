import { JournalHeader, JournalFooter } from '@/components/journal-header';
import { freeEnrollment } from '@/lib/enrollment';
import { readings, handbook } from '@/content/guide';
import { WeekExplorer } from '@/components/week-explorer';
export const metadata = { title: 'Guia da gestante', robots: { index: true, follow: true } };
export default async function Guide() {
  const open = await freeEnrollment();
  return (
    <div className="magazine">
      <JournalHeader />
      <main id="conteudo" className="guide">
        <p className="kicker">Biblioteca aberta</p>
        <h1>Guia da gestante</h1>
        <p>
          Da primeira gestação à chegada de mais um bebê, cada família tem suas perguntas. Estas leituras ajudam
          a organizar conversas, sem substituir o pré-natal.
        </p>
        <nav className="product-links">
          {readings.map((r) => (
            <a href={'#' + r.id} key={r.id}>
              {r.tag}
            </a>
          ))}
        </nav>
        {readings.map((r) => (
          <article key={r.id} id={r.id}>
            <img src={'/' + r.image + '.webp'} alt="" loading="lazy" />
            <div>
              <span className="kicker">{r.tag}</span>
              <h2>{r.title}</h2>
              <p>{r.text}</p>
              <blockquote>{r.question}</blockquote>
              {['sentimentos', 'consultas', 'primeira'].includes(r.id) && (
                <a href={handbook} rel="noreferrer" target="_blank">
                  Fonte: Caderneta Brasileira da Gestante, Ministério da Saúde (PDF)
                </a>
              )}
            </div>
          </article>
        ))}
        <WeekExplorer />
        <a className="button" href={open ? '/comecar' : '/demonstracao'}>
          {open ? 'Começar minha Jornada' : 'Ver a demonstração'}
        </a>
      </main>
      <JournalFooter />
    </div>
  );
}
