import 'server-only';
import { serviceAdmin } from './supabase/admin';
const env = process.env;
export function mobileChannels(whatsapp = true) {
  if (
    env.VERCEL_ENV === 'preview' ||
    env.BD_MONTHLY_CAPTURE === 'local' ||
    env.MOBILE_NOTIFICATIONS_ENABLED !== 'true' ||
    !env.TWILIO_ACCOUNT_SID ||
    !env.TWILIO_AUTH_TOKEN ||
    !env.TWILIO_VERIFY_SERVICE_SID ||
    !env.SUPABASE_SERVICE_ROLE_KEY ||
    !env.CRON_SECRET
  )
    return [];
  const modes: string[] = [];
  if (env.TWILIO_SMS_FROM) modes.push('sms');
  if (whatsapp && env.TWILIO_WHATSAPP_FROM && env.TWILIO_WEEK_CONTENT_SID && env.TWILIO_APPOINTMENT_CONTENT_SID)
    modes.push('whatsapp');
  return modes;
}
async function post(url: string, params: Record<string, string>) {
  const auth = Buffer.from(env.TWILIO_ACCOUNT_SID + ':' + env.TWILIO_AUTH_TOKEN).toString('base64');
  const response = await fetch(url, {
    method: 'POST',
    body: new URLSearchParams(params),
    headers: { Authorization: 'Basic ' + auth },
    cache: 'no-store',
    signal: AbortSignal.timeout(5500),
    redirect: 'error',
  });
  if (!response.ok) throw new Error('PROVIDER_FAILURE');
  return await response.json();
}
const verifyBase = 'https://verify.twilio.com/v2/Services/' + env.TWILIO_VERIFY_SERVICE_SID;
export async function sendVerification(phone: string) {
  const data = await post(verifyBase + '/Verifications', { To: phone, Channel: 'sms' });
  if (data.status !== 'pending' || !data.sid) throw new Error('NO_CHALLENGE');
  return data.sid as string;
}
export async function confirmVerification(sid: string, code: string, phone: string) {
  const data = await post(verifyBase + '/VerificationCheck', { VerificationSid: sid, Code: code });
  return data.status === 'approved' && data.to === phone && data.sid === sid;
}
async function send(to: string, channel: string, week: number | null) {
  const fields: Record<string, string> = {};
  if (channel === 'whatsapp') {
    fields.To = 'whatsapp:' + to;
    fields.From = 'whatsapp:' + env.TWILIO_WHATSAPP_FROM;
    fields.ContentSid = (week ? env.TWILIO_WEEK_CONTENT_SID : env.TWILIO_APPOINTMENT_CONTENT_SID)!;
    if (week) fields.ContentVariables = JSON.stringify({ '1': String(week) });
  } else {
    fields.To = to;
    fields.From = env.TWILIO_SMS_FROM!;
    fields.Body =
      (week
        ? 'Jornada da Gestante: semana ' + week + '. Veja a leitura e o diario no aplicativo.'
        : 'Voce marcou um compromisso para amanha. Confira sua agenda.') +
      ' Para cancelar, abra Lembretes no app.';
  }
  const result = await post(
    'https://api.twilio.com/2010-04-01/Accounts/' + env.TWILIO_ACCOUNT_SID + '/Messages.json',
    fields,
  );
  if (!result.sid || ['failed', 'undelivered'].includes(result.status)) throw new Error('NOT_ACCEPTED');
}
export async function deliverMobile() {
  const db = serviceAdmin(),
    channels = mobileChannels();
  const summary = { accepted: 0, failed: 0, cancelled: 0, remaining: false };
  if (!channels.length) return summary;
  await db
    .from('mobile_challenges')
    .delete()
    .lt('created_at', new Date(Date.now() - 600000).toISOString());
  const until = Date.now() + 30000;
  do {
    const { data, error } = await db.rpc('claim_mobile', { p_channels: channels });
    if (error) throw new Error('CLAIM_FAILED');
    const jobs = [...data];
    // No automatic replay after an ambiguous provider timeout.
    async function work() {
      while (jobs.length) {
        const job = jobs.shift();
        let status: 'failed' | 'accepted' | 'cancelled' = 'failed';
        try {
          const live = await db
            .from('mobile_due')
            .select('phone,week,verified_at')
            .eq('pregnancy_id', job.pregnancy_id)
            .eq('user_id', job.user_id)
            .eq('channel', job.channel)
            .eq('target', job.target)
            .eq('kind', job.kind)
            .maybeSingle();
          if (live.error) throw new Error('CHECK_FAILED');
          if (!live.data || Date.parse(live.data.verified_at) > Date.parse(job.created_at))
            status = 'cancelled';
          else {
            await send(live.data.phone, job.channel, job.kind === 'week' ? live.data.week : null);
            status = 'accepted';
          }
        } catch {
          status = 'failed';
        }
        const receipt = await db.from('mobile_deliveries').update({ status }).eq('id', job.id);
        if (receipt.error) throw new Error('RECEIPT_FAILED');
        summary[status]++;
      }
    }
    await Promise.all(Array.from({ length: 10 }, work));
    summary.remaining = data.length === 25;
  } while (summary.remaining && Date.now() < until);
  return summary;
}
