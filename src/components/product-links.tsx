import { requireClinic } from '@/lib/access';
import { Images, CalendarDays, NotebookPen, BookHeart, Camera, MessagesSquare } from 'lucide-react';
export async function ProductLinks({ slug }: { slug: string }) {
  const { db, clinic, user } = await requireClinic(slug, ['patient']);
  const modules = [
    ['companion', 'acompanhante', 'Acompanhante'],
    ['postpartum', 'nascimento', 'Nascimento'],
    ['postpartum', 'pos-parto', 'Pós-parto'],
    ['radar', 'radar', 'Radar Jornada'],
    ['referrals', 'indicacao', 'Indicar a Jornada'],
  ] as const;
  const [flags, community, active, book] = await Promise.all([
    Promise.all(modules.map(([key]) => db.rpc('feature_enabled', { p_key: key, p_clinic: clinic.id }))),
    db.rpc('community_access'),
    db
      .from('pregnancies')
      .select('id')
      .eq('user_id', user.id)
      .eq('status', 'active')
      .filter('clinic_id', clinic.id === null ? 'is' : 'eq', clinic.id ?? 'null')
      .limit(1)
      .maybeSingle(),
    db.rpc('feature_enabled', { p_key: 'book', p_clinic: clinic.id }),
  ]);
  const url = '/' + slug + '/gestante/';
  const upcoming = active.data
    ? await db
        .from('journey_reminders')
        .select('title,starts_at')
        .eq('pregnancy_id', active.data.id)
        .eq('user_id', user.id)
        .gt('starts_at', new Date().toISOString())
        .order('starts_at')
        .limit(1)
        .maybeSingle()
    : null;
  return (
    <>
      <nav className="tools" aria-label="Meu espaço">
        <a href={url + 'memorias/nova?tipo=photo'}>
          <Camera />
          Guardar foto
        </a>
        <a href={url + 'memorias/nova?tipo=diary'}>
          <NotebookPen />
          Meu diário
        </a>
        <a href={url + 'lembretes'}>
          <CalendarDays />
          Lembretes
        </a>
        {book.data ? (
          <a href={url + 'livro'}>
            <BookHeart />
            Montar álbum
          </a>
        ) : (
          <a href={url + 'memorias'}>
            <Images />
            Minhas memórias
          </a>
        )}
        {community.data && active.data && (
          <a href="/comunidade">
            <MessagesSquare />
            Comunidade
          </a>
        )}
      </nav>
      {upcoming?.data && (
        <section className="panel stack">
          <p className="kicker">Próximo compromisso</p>
          <h3>{upcoming.data.title}</h3>
          <p>
            {new Date(upcoming.data.starts_at).toLocaleString('pt-BR', {
              timeZone: 'America/Sao_Paulo',
              dateStyle: 'long',
              timeStyle: 'short',
            })}{' '}
            · Brasília
          </p>
          <a href={url + 'lembretes'}>Ver agenda</a>
        </section>
      )}
      <nav className="product-links" aria-label="Mais da sua Jornada">
        <a href={url + 'busca'}>Buscar</a>
        <a href="/assinatura">Meu acesso</a>
        <a href={url + 'comunicacoes'}>Comunicações</a>
        {modules.map(
          ([, path, label], i) =>
            flags[i].data && (
              <a key={path} href={url + path}>
                {label}
              </a>
            ),
        )}
      </nav>
    </>
  );
}
