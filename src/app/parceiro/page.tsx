import { isConfigured } from '@/lib/config';
import { BrandShell } from '@/components/brand-shell';
import { EnrollmentForm } from '@/components/enrollment-form';
import { supabaseServer } from '@/lib/supabase/server';
export default async function Partner({ searchParams }: { searchParams: Promise<{ codigo?: string }> }) {
  const code = (await searchParams).codigo?.trim().toUpperCase();
  const db = code && isConfigured() ? await supabaseServer() : null;
  const result =
    db && code && /^[A-Z0-9]{8,32}$/.test(code) ? await db.rpc('resolve_partner', { p_code: code }) : null;

  return (
    <BrandShell>
      <main id="conteudo" className="content narrow">
        <h1>Acesso por parceiro</h1>
        {result?.data ? (
          <>
            <h2>Com {result.data.name}</h2>
            <p>Seu acesso será patrocinado por esta clínica. Seus registros pessoais continuam privados.</p>
            {process.env.REGISTRATION_ENABLED === 'true' ? (
              <EnrollmentForm code={code} />
            ) : (
              <p>O cadastro está fechado no momento.</p>
            )}
            <p>
              Já tem conta? <a href="/assinatura">Entre para ativar este código</a>.
            </p>
          </>
        ) : (
          <>
            <p>
              {isConfigured()
                ? 'Digite o código enviado pela sua clínica. Você também pode abrir o link ou o QR Code que recebeu.'
                : 'Na versão de demonstração, conheça a Jornada sem informar um código real.'}
            </p>
            {code && (
              <p role="alert">
                {!db || result?.error
                  ? 'Não foi possível conferir o código agora. Tente novamente mais tarde.'
                  : 'Código indisponível, expirado ou sem vagas.'}
              </p>
            )}
            {isConfigured() && (
              <form className="form">
                <label>
                  Código
                  <input name="codigo" autoCapitalize="characters" required minLength={8} maxLength={32} />
                </label>
                <button>Conferir acesso</button>
              </form>
            )}
          </>
        )}
        <p>
          <a href="/demonstracao">Conhecer a Jornada sem código</a>
        </p>
      </main>
    </BrandShell>
  );
}
