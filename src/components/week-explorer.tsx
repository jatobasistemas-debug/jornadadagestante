'use client';
import { useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { weeklyPage } from '@/content/guide';
export function WeekExplorer({ initial = 20 }: { initial?: number }) {
  const [week, set] = useState(initial),
    [group, show] = useState(Math.floor((initial - 1) / 10));
  const { prompt, reading, trimester } = weeklyPage(week);
  function shift(n: number) {
    show(n);
    set(n * 10 + 1);
  }
  return (
    <section id="semanas" className="explorer">
      <div className="explore-title">
        <h2>Explore as semanas</h2>
        <span>{trimester}º trimestre</span>
      </div>
      <nav aria-label="Semanas da gestação">
        <button aria-label="Dez semanas anteriores" disabled={!group} onClick={() => shift(group - 1)}>
          <ChevronLeft />
        </button>
        <div>
          {Array.from({ length: 10 }, (_, i) => 1 + i + group * 10).map((n) => (
            <button aria-label={'Semana ' + n} key={n} aria-pressed={n === week} onClick={() => set(n)}>
              {n}
            </button>
          ))}
        </div>
        <button aria-label="Próximas dez semanas" disabled={group === 3} onClick={() => shift(group + 1)}>
          <ChevronRight />
        </button>
      </nav>
      <article aria-live="polite">
        <img src={'/' + reading.image + '.webp'} alt="" />
        <div>
          <p className="kicker">Semana {week} · Para o diário</p>
          <h3>{prompt}</h3>
          <a href={'/guia#' + reading.id}>
            Leitura sugerida: {reading.title} <ArrowRight size={16} />
          </a>
        </div>
      </article>
    </section>
  );
}
