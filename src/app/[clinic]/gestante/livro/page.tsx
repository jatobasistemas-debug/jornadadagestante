import { requireFeature } from '@/lib/features';
import { PatientShell } from '@/components/patient-shell';
import { BookForm } from '@/components/book-form';
import { ManageForm } from '@/components/manage-form';
import { removeBook } from '../recursos/actions';
export default async function Page({ params }: { params: Promise<{ clinic: string }> }) {
  const { clinic: slug } = await params;
  const { db, user, clinic } = await requireFeature(slug, 'book');
  const available: {
    id: string;
    category: string;
    clinic_id: string | null;
    storage_path: string | null;
    body: string | null;
    occurred_on: string;
  }[] = [];
  for (let offset = 0; ; offset += 500) {
    const batch = await db
      .from('private_memories')
      .select('id,category,body,occurred_on,clinic_id,storage_path')
      .eq('user_id', user.id)
      .order('occurred_on')
      .order('id')
      .range(offset, offset + 499);
    if (batch.error) throw new Error('Não foi possível carregar as memórias.');
    available.push(
      ...batch.data.map((m) => ({
        ...m,
        storage_path: m.clinic_id === clinic.id ? m.storage_path : null,
        body: m.body?.slice(0, 100) ?? null,
      })),
    );
    if (batch.data.length < 500) break;
  }
  const memories = { data: available, error: null };
  const [books, births] = await Promise.all([
    db
      .from('journey_books')
      .select('id,title,birth_pregnancy_id,items:journey_book_items(memory_id,position)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false }),
    db.from('birth_records').select('pregnancy_id,name,born_at').eq('user_id', user.id),
  ]);
  if (memories.error || books.error || births.error) throw new Error('Não foi possível carregar seu livro.');
  return (
    <PatientShell clinic={clinic} current="gestante/memorias">
      <main id="conteudo" className="journey-page">
        <h1>Meu álbum da gestação</h1>
        <p>Monte um livro privado com até 100 registros por seleção. Se preferir, faça um por trimestre.</p>
        <a href="/demonstracao/livro">Ver PDF de exemplo</a>
        {books.data.map((b) => (
          <section key={b.id}>
            <h2>{b.title}</h2>
            <a className="button" href={`/${slug}/gestante/livro/${b.id}/pdf`}>
              Baixar PDF privado
            </a>
            <details>
              <summary>Editar título, seleção e ordem</summary>
              <BookForm slug={slug} records={memories.data} births={births.data} book={b} />
            </details>
            <ManageForm
              action={removeBook.bind(null, slug, b.id)}
              fields={[{ name: 'confirm', label: 'Excluir somente a seleção deste livro', type: 'checkbox' }]}
              label="Excluir seleção"
            />
          </section>
        ))}
        {memories.data.length || births.data.length ? (
          <BookForm slug={slug} records={memories.data} births={births.data} />
        ) : (
          <p>As memórias que você guardar poderão fazer parte do seu livro.</p>
        )}
      </main>
    </PatientShell>
  );
}
