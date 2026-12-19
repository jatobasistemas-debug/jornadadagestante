import assert from 'node:assert/strict';
import { test } from 'node:test';
import { appointmentTime, calendarFile } from '../src/lib/calendar';
import { weeklyPage } from '../src/content/guide';
test('calendar rolls into next UTC day, masks details, rejects normalized dates', () => {
  assert.equal(appointmentTime('2027-02-29T10:00'), null);
  const file = calendarFile(appointmentTime('2026-12-31T22:30')!, 'opaque');
  assert.match(file, /DTSTART:20270101T013000Z/);
  assert.match(file, /TRIGGER:-P1D/);
  assert.match(file, /CLASS:PRIVATE/);
  assert.doesNotMatch(file, /ultrassom|gestante|exame|consulta/i);
});
test('40 individual prompts with a complete public reading', () => {
  const weeks = Array.from({ length: 40 }, (_, i) => weeklyPage(i + 1));
  assert.equal(new Set(weeks.map((w) => w.prompt)).size, 40);
  for (const w of weeks) assert.ok(w.prompt && w.reading.title && w.reading.text);
  assert.throws(() => weeklyPage(0));
  assert.throws(() => weeklyPage(41));
});
