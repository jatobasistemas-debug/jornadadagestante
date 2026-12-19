// Os horários informados na agenda usam o fuso de Brasília (UTC−03).
export function appointmentTime(local: string) {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(local)) return null;
  const date = new Date(local + ':00-03:00');
  if (!Number.isFinite(+date) || new Date(+date - 10800000).toISOString().slice(0, 16) !== local) return null;
  return date;
}
export function calendarFile(when: Date, id: string, now = new Date()) {
  const utc = (d: Date) => d.toISOString().replaceAll(/[-:]/g, '').slice(0, 15) + 'Z';
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Jatoba//Agenda//PT-BR',
    'BEGIN:VEVENT',
    'UID:' + id.replace(/[^a-zA-Z0-9-]/g, '') + '@agenda.local',
    'DTSTAMP:' + utc(now),
    'DTSTART:' + utc(when),
    'DTEND:' + utc(new Date(+when + 3600000)),
    'CLASS:PRIVATE',
    'SUMMARY:Compromisso pessoal',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'DESCRIPTION:Compromisso pessoal',
    'TRIGGER:-P1D',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
