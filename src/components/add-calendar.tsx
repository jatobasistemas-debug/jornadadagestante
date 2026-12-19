'use client';
import { useState } from 'react';
import { CalendarPlus } from 'lucide-react';
import { appointmentTime, calendarFile } from '@/lib/calendar';
export function AddCalendar({ startsAt, id }: { startsAt?: string; id?: string }) {
  const [time, set] = useState(''),
    [error, message] = useState('');
  function save() {
    const date = startsAt ? new Date(startsAt) : appointmentTime(time);
    if (!date || +date <= Date.now()) return message('Escolha uma data e hora futuras.');
    message('');
    const url = URL.createObjectURL(
      new Blob([calendarFile(date, id ?? crypto.randomUUID())], { type: 'text/calendar;charset=utf-8' }),
    );
    const link = document.createElement('a');
    link.download = 'compromisso.ics';
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  return (
    <div className="stack">
      {!startsAt && (
        <label>
          Data e hora de Brasília
          <input type="datetime-local" value={time} onChange={(e) => set(e.target.value)} />
        </label>
      )}
      <button type="button" className="secondary" onClick={save}>
        <CalendarPlus size={18} /> Salvar no calendário
      </button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
