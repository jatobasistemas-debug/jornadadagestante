import { weeklyPage, handbook } from '@/content/guide';
export function WeekReading({
  week,
  slug,
  heading = false,
}: {
  week: number;
  slug: string;
  heading?: boolean;
}) {
  const { reading, prompt } = weeklyPage(week);
  return (
    <section className="sample week-reading">
      <img src={'/' + reading.image + '.webp'} alt="" loading="lazy" />
      <div className="stack">
        <p className="kicker">
          Semana {week} · {reading.tag}
        </p>
        {heading ? <h1>{reading.title}</h1> : <h2>{reading.title}</h2>}
        <p>{reading.text}</p>
        <a href={handbook} target="_blank" rel="noreferrer">
          Caderneta Brasileira da Gestante · Ministério da Saúde (PDF)
        </a>
        <p className="form-note">
          Leitura educativa. Converse com sua equipe para orientações sobre a sua gestação.
        </p>
        <p className="kicker">Para o seu diário</p>
        <h3>{prompt}</h3>
        <a href={'/' + slug + '/gestante/memorias/nova?tipo=diary'}>Escrever meu relato</a>
      </div>
    </section>
  );
}
