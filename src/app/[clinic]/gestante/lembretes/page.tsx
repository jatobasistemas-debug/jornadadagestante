import { PatientShell } from '@/components/patient-shell';
import { AppointmentForm, MobileForm } from '@/components/reminder-forms';
import { AddCalendar } from '@/components/add-calendar';
import { journalContext } from '@/lib/journey-records-server';
import { mobileChannels } from '@/lib/mobile';
export const metadata = { title: 'Agenda e lembretes' };
export default async function Page({ params }: { params: Promise<{ clinic: string }> }) {
  const { clinic: slug } = await params;
  const { clinic, pregnancy, user, db } = await journalContext(slug);
  const [records, mobile, flag, active] = pregnancy
    ? await Promise.all([
        db
          .from('journey_reminders')
          .select('id,title,starts_at')
          .eq('user_id', user.id)
          .eq('pregnancy_id', pregnancy.id)
          .order('starts_at'),
        db
          .from('mobile_preferences')
          .select('phone,channel,weekly,appointments')
          .eq('user_id', user.id)
          .eq('pregnancy_id', pregnancy.id)
          .maybeSingle(),
        db.rpc('feature_enabled', { p_key: 'whatsapp', p_clinic: clinic.id }),
        db.from('pregnancies').select('id').eq('id', pregnancy.id).eq('status', 'active').maybeSingle(),
      ])
    : [null, null, null, null];
  const ready = records?.data && !records.error && !mobile?.error && active?.data;
  return (
    <PatientShell clinic={clinic} current="gestante">
      <main id="conteudo" className="journey-page stack">
        <p className="kicker">Agenda particular</p>
        <h1>Meus lembretes</h1>
        <p>
          Registre as datas de consultas e exames combinadas com a sua equipe. Adicionar um lembrete não agenda
          um atendimento na clínica.
        </p>
        {ready ? (
          <>
            <section className="panel stack">
              <h2>Novo compromisso</h2>
              <AppointmentForm slug={slug} />
            </section>
            <h2>Minha agenda</h2>
            {!records.data?.length && <p>Você ainda não guardou nenhuma data.</p>}
            {records.data?.map((r) => (
              <section className="panel stack" key={r.id}>
                <h3>{r.title}</h3>
                <p>
                  {new Date(r.starts_at).toLocaleString('pt-BR', {
                    timeZone: 'America/Sao_Paulo',
                    dateStyle: 'long',
                    timeStyle: 'short',
                  })}{' '}
                  · Brasília
                </p>
                {Date.parse(r.starts_at) > Date.now() && <AddCalendar startsAt={r.starts_at} id={r.id} />}
                <details>
                  <summary>Editar ou excluir</summary>
                  <AppointmentForm slug={slug} record={r} />
                </details>
              </section>
            ))}
            <MobileForm
              slug={slug}
              modes={mobileChannels(flag?.data === true)}
              current={mobile?.data ? { ...mobile.data, phone: mobile.data.phone.slice(-4) } : null}
            />
          </>
        ) : (
          <section className="panel stack">
            <h2>Salvar no aparelho</h2>
            <p>A agenda da conta não está disponível agora. Você pode criar um lembrete local.</p>
            <AddCalendar />
          </section>
        )}
        <p className="form-note">
          Para usar o calendário, abra o arquivo .ics e confira o aviso de um dia antes. Alterações na Jornada
          não atualizam a cópia do aparelho.
        </p>
        <a href={'/' + slug + '/gestante'}>Voltar ao início</a>
      </main>
    </PatientShell>
  );
}
