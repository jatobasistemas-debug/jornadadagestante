import { BrandShell } from '@/components/brand-shell';
import { EnrollmentForm } from '@/components/enrollment-form';
import { Providers } from '@/components/providers';
import { freeEnrollment } from '@/lib/enrollment';
export default async function Start({ searchParams }: { searchParams: Promise<{ indicacao?: string }> }) {
  const referral = (await searchParams).indicacao ?? '';
  const ready = await freeEnrollment();
  return (
    <BrandShell>
      <main id="conteudo" className="content narrow stack">
        <p className="kicker">Acesso gratuito</p>
        <h1>Começar minha Jornada</h1>
        {ready ? (
          <>
            <p>Seu espaço pessoal, sem cartão e sem mensalidade. Você pode vincular uma clínica mais tarde.</p>
            <Providers />
            <EnrollmentForm referral={/^[a-f0-9]{24}$/.test(referral) ? referral : ''} />
          </>
        ) : (
          <section className="panel stack">
            <h2>Conheça a Jornada por dentro</h2>
            <p>
              O cadastro gratuito ainda não está aberto. Enquanto isso, explore as 40 semanas, experimente o
              diário e veja um álbum de exemplo sem informar seus dados.
            </p>
            <a className="button" href="/demonstracao">
              Experimentar a Jornada
            </a>
            <a href="/guia">Ler o guia da gestante</a>
          </section>
        )}
        <a href="/parceiro">Tenho um código da clínica</a>
        <a href="/auth/entrar">Já tenho uma conta</a>
      </main>
    </BrandShell>
  );
}
