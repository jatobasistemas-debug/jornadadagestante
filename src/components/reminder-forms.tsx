'use client';
import { useActionState } from 'react';
import { appointment, configureMobile, type Result } from '@/app/[clinic]/gestante/lembretes/actions';
import { Submit } from './submit';
function Feedback({ state }: { state: Result }) {
  return (
    <>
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
    </>
  );
}
export function AppointmentForm({
  slug,
  record,
}: {
  slug: string;
  record?: { id: string; title: string; starts_at: string };
}) {
  const [state, action, pending] = useActionState(appointment.bind(null, slug, record?.id ?? null), {});
  return (
    <form className="form" action={action}>
      <label>
        Nome do compromisso
        <input
          name="title"
          required
          maxLength={90}
          placeholder="Ex.: retorno na clínica"
          defaultValue={record?.title}
        />
      </label>
      <label>
        Data e hora de Brasília
        <input
          type="datetime-local"
          name="time"
          required
          defaultValue={
            record ? new Date(Date.parse(record.starts_at) - 10800000).toISOString().slice(0, 16) : undefined
          }
        />
      </label>
      <Feedback state={state} />
      <Submit>{record ? 'Salvar alterações' : 'Adicionar à agenda'}</Submit>
      {record && (
        <button className="secondary" name="remove" value="yes" disabled={pending} formNoValidate>
          Excluir compromisso
        </button>
      )}
    </form>
  );
}
type Preference = { channel: string; phone: string; weekly: boolean; appointments: boolean };
export function MobileForm({
  slug,
  modes,
  current,
}: {
  slug: string;
  modes: string[];
  current: Preference | null;
}) {
  const [state, action] = useActionState(configureMobile.bind(null, slug), {});
  return (
    <section className="panel stack">
      <h2>Avisos no celular</h2>
      <Feedback state={state} />
      {current ? (
        <form action={action} className="form">
          <p>
            {current.channel === 'whatsapp' ? 'WhatsApp' : 'SMS'} · final {current.phone.slice(-4)} ·{' '}
            {[current.weekly ? 'Semana da gestação' : '', current.appointments ? 'Compromissos' : '']
              .filter(Boolean)
              .join(' e ')}
          </p>
          <input type="hidden" name="stop" value="yes" />
          <Submit>Desativar mensagens</Submit>
        </form>
      ) : modes.length ? (
        <>
          <form className="form" action={action}>
            <label>
              Celular com DDD
              <input
                type="tel"
                name="phone"
                placeholder="(00) 90000-0000"
                required
                maxLength={16}
                autoComplete="tel-national"
              />
            </label>
            <label>
              Onde quero receber os avisos
              <select name="channel">
                {modes.map((m) => (
                  <option key={m} value={m}>
                    {m === 'sms' ? 'SMS' : 'WhatsApp'}
                  </option>
                ))}
              </select>
            </label>
            <label className="check">
              <input type="checkbox" name="weekly" /> Quero receber o número da semana da gestação, uma vez por
              semana.
            </label>
            <label className="check">
              <input type="checkbox" name="appointments" /> Quero um aviso na manhã anterior aos compromissos da
              agenda.
            </label>
            <label className="check">
              <input type="checkbox" name="consent" required /> Autorizo a verificação por SMS e o uso do meu
              número para os avisos escolhidos, via Twilio. As mensagens podem aparecer na tela bloqueada. Posso
              cancelar aqui quando quiser.
            </label>
            <Submit>Receber código por SMS</Submit>
          </form>
          <details open={state.verify}>
            <summary>Já recebi o código</summary>
            <form className="form" action={action}>
              <label>
                Código recebido
                <input
                  autoComplete="one-time-code"
                  name="otp"
                  inputMode="numeric"
                  minLength={4}
                  maxLength={10}
                  required
                />
              </label>
              <Submit>Confirmar e ativar</Submit>
            </form>
          </details>
        </>
      ) : (
        <p>Mensagens ainda não disponíveis. Use o calendário do aparelho para receber o alerta.</p>
      )}
    </section>
  );
}
