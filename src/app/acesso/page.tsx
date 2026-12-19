import { requireUser } from '@/lib/access';
import { redirect } from 'next/navigation';
import { BrandShell } from '@/components/brand-shell';
export default async function Access() {
  const { db, user } = await requireUser();
  const { data: admin, error: adminError } = await db
    .from('superadmins')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle();
  if (adminError) throw new Error('Falha ao verificar acesso.');
  if (admin) redirect('/jatoba');
  const { data: members, error } = await db
    .from('clinic_memberships')
    .select('clinic_id,role')
    .eq('user_id', user.id)
    .eq('active', true);
  if (error) throw new Error('Falha ao verificar vínculos.');
  // Resolve each tenant through an authenticated RPC so patients cannot read billing fields.
  const { data: links, error: linksError } = await db.rpc('my_clinic_links');
  if (linksError) throw new Error('Falha ao carregar seus acessos.');
  const personal = await db
    .from('pregnancies')
    .select('id,status')
    .eq('user_id', user.id)
    .is('clinic_id', null);
  if (personal.error) throw new Error('Falha ao carregar sua Jornada.');
  if (personal.data.some((p) => p.status === 'active') || (personal.data.length && !links?.length))
    redirect('/pessoal/gestante');
  if (!personal.data.length && links?.length === 1)
    redirect(`/${links[0].slug}/${links[0].role === 'patient' ? 'gestante' : 'clinica'}`);
  return (
    <BrandShell signedIn>
      <main id="conteudo" className="content narrow">
        <h1>Seu espaço</h1>
        <section className="panel stack">
          {personal.data.length > 0 && (
            <a className="button" href="/pessoal/gestante">
              Meu espaço pessoal
            </a>
          )}
          {members?.length ? (
            links?.map((c: { slug: string; name: string; role: string }) => (
              <a
                className="button secondary"
                key={c.slug}
                href={`/${c.slug}/${c.role === 'patient' ? 'gestante' : 'clinica'}`}
              >
                {c.name}
              </a>
            ))
          ) : (
            <a className="button" href="/completar">
              Cadastrar minha gestação
            </a>
          )}
          <p>
            <a href="/acompanhante">Acessar como acompanhante</a>
          </p>
          <p>
            <a href="/assinatura">Ativar código de parceiro</a>
          </p>
        </section>
      </main>
    </BrandShell>
  );
}
