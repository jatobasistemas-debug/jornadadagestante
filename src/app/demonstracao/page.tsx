import { JournalHeader, JournalFooter } from '@/components/journal-header';
import { freeEnrollment } from '@/lib/enrollment';
import { Preview } from '@/components/preview';
export const metadata = { title: 'Demonstração interativa' };
export default async function Page() {
  const open = await freeEnrollment();
  return (
    <div className="magazine">
      <JournalHeader />
      <main id="conteudo" className="guide">
        <p className="kicker">Demonstração · Perfil fictício</p>
        <h1>Olá, Clara.</h1>
        <p>Experimente a Jornada. As alterações ficam só nesta página e desaparecem ao recarregar.</p>
        <Preview />
        <section className="sponsor">
          <h2>{open ? 'Quer começar?' : 'Continue explorando'}</h2>
          <a className="button" href={open ? '/comecar' : '/guia'}>
            {open ? 'Começar grátis' : 'Guia da gestante'}
          </a>
          <a href="/clinicas">Para clínicas</a>
        </section>
      </main>
      <JournalFooter />
    </div>
  );
}
