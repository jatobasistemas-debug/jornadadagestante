import { safeJourneyNext } from '@/lib/validation';
import { LoginForm } from '@/components/login-form';
import { Providers } from '@/components/providers';
import { BrandShell } from '@/components/brand-shell';
import { isConfigured } from '@/lib/config';
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string; next?: string }>;
}) {
  const q = await searchParams,
    next = safeJourneyNext(q.next ?? null);
  return (
    <BrandShell>
      <main id="conteudo" className="content narrow stack">
        <p className="kicker">Meu espaço</p>
        <h1>Que bom ter você aqui.</h1>
        {(q.erro === 'social' || q.erro === 'google') && (
          <p role="alert">Não foi possível confirmar o acesso. Tente novamente ou entre com sua senha.</p>
        )}
        {isConfigured() ? (
          <>
            <Providers next={next} />
            <LoginForm next={next} />
          </>
        ) : (
          <p>
            Você pode experimentar a prévia sem informar dados reais.{' '}
            <a href="/demonstracao">Conheça a demonstração.</a>
          </p>
        )}
        {isConfigured() && (
          <p>
            Ainda não tem conta? <a href="/comecar">Comece grátis</a>.
          </p>
        )}
      </main>
    </BrandShell>
  );
}
