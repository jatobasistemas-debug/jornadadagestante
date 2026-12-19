import { Appearance } from './appearance';
import { Menu } from 'lucide-react';
export function JournalHeader() {
  const nav = (
    <>
      <a href="/#semanas">Semana a semana</a>
      <a href="/guia">Guia da gestante</a>
      <a href="/clinicas">Para clínicas</a>
    </>
  );
  return (
    <header className="mast">
      <a href="/" className="brand">
        Jornada <em>da</em> Gestante
      </a>
      <nav aria-label="Principal">{nav}</nav>
      <div>
        <Appearance />
        <a href="/auth/entrar" className="enter">
          Entrar
        </a>
        <details className="mobile-nav">
          <summary aria-label="Abrir menu">
            <Menu size={22} />
          </summary>
          <nav aria-label="Navegação móvel">
            {nav}
            <a href="/parceiro">Código da clínica</a>
          </nav>
        </details>
      </div>
    </header>
  );
}
export function JournalFooter() {
  return (
    <footer className="journal-foot">
      <span>Jornada da Gestante · Jatobá Sistemas</span>
      <a href="/termos">Termos</a>
      <a href="/privacidade">Privacidade</a>
      <a href="/clinicas">Para clínicas</a>
    </footer>
  );
}
