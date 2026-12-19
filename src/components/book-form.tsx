'use client';
import { useActionState } from 'react';
import { saveBook } from '@/app/[clinic]/gestante/recursos/actions';
import { recordLabel } from '@/lib/journey-records';
import { Submit } from './submit';
export function BookForm({
  slug,
  records,
  births = [],
  book,
}: {
  slug: string;
  births?: { pregnancy_id: string; name: string | null; born_at: string }[];
  book?: {
    id: string;
    title: string;
    birth_pregnancy_id: string | null;
    items: { memory_id: string; position: number }[];
  };
  records: {
    id: string;
    category: string;
    storage_path: string | null;
    occurred_on: string;
    body: string | null;
  }[];
}) {
  const [state, action] = useActionState(saveBook.bind(null, slug), {});
  return (
    <form className="form" action={action}>
      <input type="hidden" name="book_id" value={book?.id ?? ''} />
      <label>
        Título
        <input name="title" defaultValue={book?.title ?? 'Livro da minha Jornada'} required maxLength={160} />
      </label>
      <p>Selecione os registros e ajuste a ordem. Os originais continuam privados e não são alterados.</p>
      <label>
        Incluir nascimento (opcional)
        <select name="birth_pregnancy_id" defaultValue={book?.birth_pregnancy_id ?? ''}>
          <option value="">Não incluir</option>
          {births.map((b) => (
            <option key={b.pregnancy_id} value={b.pregnancy_id}>
              {b.name || 'Nascimento'} · {b.born_at.slice(0, 10)}
            </option>
          ))}
        </select>
      </label>
      {records.map((r, i) => (
        <section key={r.id}>
          <label className="check">
            <input
              type="checkbox"
              name="memory_id"
              value={r.id}
              defaultChecked={book?.items.some((item) => item.memory_id === r.id) ?? false}
            />
            {r.storage_path && !r.storage_path.endsWith('.pdf') && (
              <img
                src={'/' + slug + '/gestante/memorias/' + r.id + '/arquivo'}
                width={76}
                height={76}
                style={{ objectFit: 'cover', borderRadius: 10 }}
                loading="lazy"
                alt="Prévia"
              />
            )}
            {recordLabel(r.category)} · {r.occurred_on.split('-').reverse().join('/')} ·{' '}
            {(r.body ?? '').slice(0, 100)}
          </label>
          <label>
            Posição
            <input
              name={`position_${r.id}`}
              type="number"
              min={1}
              max={Math.max(500, records.length)}
              defaultValue={book?.items.find((item) => item.memory_id === r.id)?.position ?? i + 1}
            />
          </label>
        </section>
      ))}
      {state.error && (
        <p role="alert" className="error">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="message">
          {state.success}
        </p>
      )}
      <Submit>Guardar seleção do livro</Submit>
    </form>
  );
}
