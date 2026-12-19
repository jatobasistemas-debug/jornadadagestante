import { ArrowRight, Ticket, Heart, Sparkles, ChevronRight } from 'lucide-react';
import { isConfigured } from '@/lib/config';
import { freeEnrollment } from '@/lib/enrollment';
import { JournalHeader, JournalFooter } from '@/components/journal-header';
import { WeekExplorer } from '@/components/week-explorer';
import { readings } from '@/content/guide';
export const metadata = {
  robots: { index: true, follow: true },
  title: { absolute: 'Jornada da Gestante | Sua gravidez semana a semana' },
};
export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ conta?: string; acesso?: string }>;
}) {
  const q = await searchParams,
    open = await freeEnrollment();
  return (
    <div className="magazine">
      <JournalHeader />
      <main id="conteudo">
        {q.conta === 'excluida' && (
          <p role="status" className="message">
            Sua conta foi excluída.
          </p>
        )}
        {q.acesso === 'necessario' && (
          <p role="status" className="message">
            Acesse sua conta para abrir esse espaço. <a href="/auth/entrar">Entrar</a>
          </p>
        )}
        <section className="cover">
          <div className="cover-copy">
            <p className="kicker">
              <Heart size={17} /> Jornada da Gestante
            </p>
            <h1>
              Sua gestação,
              <br />
              <em>semana a semana.</em>
            </h1>
            <p>
              Acompanhe cada fase, organize seus exames e guarde as fotos e histórias que um dia você vai querer
              contar.
            </p>
            <a className="button" href={open ? '/comecar' : '/demonstracao'}>
              {open ? 'Começar grátis' : 'Experimentar grátis'} <ArrowRight size={19} />
            </a>
            <a className="code-link" href={isConfigured() ? '/parceiro' : '/clinicas'}>
              <Ticket size={19} />{' '}
              {isConfigured() ? 'Tenho um código da clínica' : 'Conhecer a parceria para clínicas'}
            </a>
          </div>
          <div className="portrait">
            <img
              src="/jornada.webp"
              alt="Gestante sorrindo com as mãos na barriga, junto à janela"
              fetchPriority="high"
              width="1330"
              height="887"
            />
            <a href={open ? '/demonstracao' : '/guia'} className="floating">
              <span>
                <Sparkles size={23} />
              </span>
              <div>
                <small>{open ? 'Conheça a Jornada' : 'Leituras gratuitas'}</small>
                <strong>{open ? 'Ver demonstração' : 'Guia da gestante'}</strong>
              </div>
              <ChevronRight size={18} />
            </a>
          </div>
        </section>
        <WeekExplorer />
        <section className="topics">
          <div className="row">
            <h2>Leituras para você</h2>
            <a href="/guia">
              Ver o guia <ArrowRight size={17} />
            </a>
          </div>
          <div className="features">
            {readings.slice(0, 3).map((r) => (
              <a key={r.id} href={'/guia#' + r.id}>
                <img src={'/' + r.image + '.webp'} alt="" loading="lazy" />
                <p className="kicker">{r.tag}</p>
                <h3>{r.title}</h3>
              </a>
            ))}
          </div>
        </section>
        <section className="sponsor">
          <div>
            <p className="kicker">Para clínicas de ultrassonografia</p>
            <h2>Acompanhe suas pacientes entre as consultas.</h2>
          </div>
          <a className="button secondary" href="/clinicas">
            Conhecer a parceria <ArrowRight size={17} />
          </a>
        </section>
        <p className="form-note">
          A Jornada oferece informação educativa e organização pessoal. Não interpreta exames e não substitui
          seu pré-natal.
        </p>
      </main>
      <JournalFooter />
    </div>
  );
}
