import { JournalHeader, JournalFooter } from '@/components/journal-header';
import { ArrowRight, BookHeart, LockKeyhole, QrCode } from 'lucide-react';
export const metadata = {
  title: 'Jornada para clínicas de ultrassonografia',
  robots: { index: true, follow: true },
};
export default function Page() {
  const phone = process.env.COMMERCIAL_WHATSAPP,
    email = process.env.COMMERCIAL_EMAIL;
  const text = encodeURIComponent(
    'Olá! Quero conhecer a Jornada da Gestante para minha clínica e conversar sobre um piloto.',
  );
  const contact =
    phone && /^55\d{10,11}$/.test(phone)
      ? 'https://wa.me/' + phone + '?text=' + text
      : email && /^[^\s?&@]+@[^\s?&@]+\.[^\s?&@]+$/.test(email)
        ? 'mailto:' + email + '?subject=Jornada%20da%20Gestante&body=' + text
        : null;
  return (
    <div className="magazine">
      <JournalHeader />
      <main id="conteudo">
        <section className="cover business">
          <div className="cover-copy">
            <p className="kicker">Para clínicas de ultrassonografia</p>
            <h1>
              Sua clínica,
              <br />
              <em>por perto.</em>
            </h1>
            <p>
              Ofereça às gestantes um espaço com a identidade da clínica para acompanhar as semanas, organizar
              retornos e guardar memórias. A clínica patrocina o acesso. A gestante participa gratuitamente.
            </p>
            <a className="button" href="/demonstracao">
              Ver a experiência da gestante <ArrowRight size={18} />
            </a>
            {contact && (
              <a className="code-link" href={contact}>
                Conversar sobre um piloto
              </a>
            )}
          </div>
          <div className="portrait">
            <img src="/familia.webp" alt="Família durante a gestação" />
          </div>
        </section>
        <section className="topics">
          <h2>Como funciona a parceria</h2>
          <div className="features">
            <div>
              <QrCode />
              <h3>Convite na recepção</h3>
              <p>
                Compartilhe um link, código ou QR da clínica. Acompanhe os resgates e defina a validade e o
                limite de acessos.
              </p>
            </div>
            <div>
              <BookHeart />
              <h3>Entre os exames</h3>
              <p>
                A gestante vê serviços e canais de agendamento da clínica. Ela escolhe quais datas lembrar e
                quais fotos e relatos incluir no álbum.
              </p>
            </div>
            <div>
              <LockKeyhole />
              <h3>Privacidade na prática</h3>
              <p>
                O vínculo dá à clínica acesso operacional. Não abre o diário, o álbum nem os arquivos privados.
                O conteúdo educativo é separado das ofertas da clínica.
              </p>
            </div>
          </div>
        </section>
        <section className="sponsor">
          <div>
            <p className="kicker">Apresente à sua equipe</p>
            <h2>Do primeiro registro ao álbum da gestação.</h2>
          </div>
          <a className="button" href="/demonstracao/livro">
            Baixar álbum de exemplo
          </a>
          {contact && <a href={contact}>Falar com a Jatobá</a>}
        </section>
        <a href="/auth/entrar">Acesso da equipe · Entrar no painel</a>
      </main>
      <JournalFooter />
    </div>
  );
}
