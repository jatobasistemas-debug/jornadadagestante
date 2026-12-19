import { clinicCareLink } from '@/lib/clinic-care-link';
import { WeekReading } from '@/components/week-reading';
import Link from 'next/link';
import { PatientShell } from '@/components/patient-shell';
import { GestationProgress } from '@/components/gestation-progress';
import { ContextualServices } from '@/components/contextual-services';
import { patientJourney } from '@/lib/patient-journey';
import { contextualServices } from '@/lib/contextual-services';
import { homeWeeks } from '@/content/home-weeks';
import { postpartumAge } from '@/lib/postpartum';
import { BabyDevelopmentMap } from '@/components/baby-development-map';
import { LatestMemory } from '@/components/latest-memory';
import { ProductLinks } from '@/components/product-links';
export default async function Patient({ params }: { params: Promise<{ clinic: string }> }) {
  const { clinic: slug } = await params;
  const { clinic, active, age, name, birth, services } = await patientJourney(slug);
  const copy = age ? homeWeeks[age.week] : undefined;
  const careLink = clinicCareLink(slug);
  const related = contextualServices(services, copy?.services);
  const readingWeek = Math.max(1, Math.min(40, age?.week ?? 1)),
    postpartum = birth ? postpartumAge(birth.born_at) : null;
  return (
    <PatientShell clinic={clinic} current="gestante">
      <main id="conteudo" className="patient-home">
        <section className="home-welcome">
          <p className="eyebrow">Sua jornada, no seu tempo</p>
          <h1>Olá, {name}.</h1>
          <p className="home-lead">
            {age && age.week > 0 ? `Vocês chegaram à semana ${age.week}.` : 'Um espaço para o seu momento.'}
          </p>
          <p className="muted">Um dia de cada vez. Há espaço para tudo o que você sente.</p>
        </section>
        {postpartum ? (
          <section className="home-care">
            <h2>
              {postpartum.days} dias desde a chegada{birth?.name ? ` de ${birth.name}` : ''}
            </h2>
            <p>Uma nova fase da mesma história. Continue no seu tempo.</p>
            <Link href={`/${slug}/gestante/pos-parto`}>Acompanhar esta fase</Link>
          </section>
        ) : (
          <GestationProgress age={age} dueDate={active?.due_date} hasActive={Boolean(active)} />
        )}
        {age && (
          <p className="week-home-link">
            <Link href={`/${slug}/gestante/semana/${readingWeek}`}>
              {age.week === readingWeek
                ? 'Ler sobre a sua semana'
                : `Leitura disponível: semana ${readingWeek}`}{' '}
              <span aria-hidden="true">↗</span>
            </Link>
          </p>
        )}

        <ProductLinks slug={slug} />
        {age && <WeekReading slug={slug} week={readingWeek} />}
        {age && age.week >= 1 && (
          <BabyDevelopmentMap currentWeek={age.week} referenceWeek={readingWeek} slug={slug} />
        )}
        {careLink && (
          <a className="button secondary" href={careLink} rel="noreferrer">
            Falar com a recepção sobre ultrassom 5D
          </a>
        )}
        <LatestMemory slug={slug} />
        {!active && (
          <p>
            <a href="/completar">Cadastrar outra gestação</a>
          </p>
        )}
        {clinic.id && related.length > 0 && (
          <section className="home-care">
            <div>
              <p className="eyebrow">Serviços da clínica</p>
              <h2>{clinic.name}</h2>
            </div>
            <ContextualServices services={related} emptyMessage="" />
          </section>
        )}
      </main>
    </PatientShell>
  );
}
