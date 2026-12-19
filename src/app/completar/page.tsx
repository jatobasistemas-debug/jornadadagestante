import { BrandShell } from '@/components/brand-shell';
import { EnrollmentForm } from '@/components/enrollment-form';
import { requireUser } from '@/lib/access';
import { freeEnrollment } from '@/lib/enrollment';
export default async function Complete() {
  await requireUser();
  return (
    <BrandShell signedIn>
      <main id="conteudo" className="content narrow stack">
        <h1>Sobre sua gestação</h1>
        {(await freeEnrollment()) ? (
          <>
            <p>Confirme os dados para abrir seu espaço gratuito. Se você recebeu um código, informe-o aqui.</p>
            <EnrollmentForm complete />
          </>
        ) : (
          <p>
            O cadastro ainda não está aberto. <a href="/demonstracao">Ver demonstração</a>
          </p>
        )}
        <a href="/acesso">Voltar</a>
      </main>
    </BrandShell>
  );
}
