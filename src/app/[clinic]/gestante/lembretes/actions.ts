'use server';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { journalContext } from '@/lib/journey-records-server';
import { appointmentTime } from '@/lib/calendar';
import { serviceAdmin } from '@/lib/supabase/admin';
import { mobileChannels, sendVerification, confirmVerification } from '@/lib/mobile';
export type Result = { error?: string; success?: string; verify?: boolean };
function refresh(slug: string) {
  revalidatePath('/' + slug + '/gestante', 'layout');
}
export async function appointment(slug: string, id: string | null, _: Result, form: FormData): Promise<Result> {
  const { db, pregnancy, user } = await journalContext(slug);
  if (!pregnancy || (id && !z.uuid().safeParse(id).success)) return { error: 'Agenda indisponível.' };
  const existing = () => db.from('journey_reminders');
  if (id && form.get('remove') === 'yes') {
    const del = await existing()
      .delete()
      .eq('user_id', user.id)
      .eq('id', id)
      .eq('pregnancy_id', pregnancy.id)
      .select('id')
      .single();
    if (del.error) return { error: 'Não foi possível excluir o compromisso.' };
    refresh(slug);
    return { success: 'Compromisso removido.' };
  }
  const title = String(form.get('title') ?? '').trim(),
    time = appointmentTime(String(form.get('time') ?? ''));
  if (!title || title.length > 90 || !time || +time <= Date.now())
    return { error: 'Informe o título e uma data futura.' };
  const fields = { title, starts_at: time.toISOString() };
  const result = await (
    id
      ? existing().update(fields).eq('user_id', user.id).eq('id', id).eq('pregnancy_id', pregnancy.id)
      : existing().insert({ ...fields, pregnancy_id: pregnancy.id })
  )
    .select('id')
    .single();
  if (result.error)
    return { error: 'Não foi possível salvar. Confira se o horário está livre e a gestação está ativa.' };
  refresh(slug);
  return { success: 'Compromisso salvo na sua agenda.' };
}
export async function configureMobile(slug: string, _: Result, form: FormData): Promise<Result> {
  const { db, pregnancy, user, clinic } = await journalContext(slug);
  if (!pregnancy) return { error: 'Nenhuma gestação disponível.' };
  const pid = pregnancy.id,
    uid = user.id;
  if (form.get('stop') === 'yes') {
    const result = await db.from('mobile_preferences').delete().eq('user_id', uid).eq('pregnancy_id', pid);
    if (result.error) return { error: 'Tente novamente para desativar.' };
    refresh(slug);
    return { success: 'Mensagens desativadas.' };
  }
  const [active, flag] = await Promise.all([
    db.from('pregnancies').select('id').eq('id', pid).eq('user_id', uid).eq('status', 'active').maybeSingle(),
    db.rpc('feature_enabled', { p_key: 'whatsapp', p_clinic: clinic.id }),
  ]);
  const modes = mobileChannels(flag.data === true);
  if (!modes.length || !active.data || !user.email_confirmed_at)
    return { error: 'Confirme sua conta e a disponibilidade do serviço.' };
  const server = serviceAdmin(),
    challenges = () => server.from('mobile_challenges');
  if (form.has('otp')) {
    const failure = {
      error: 'Código inválido ou expirado. Confira o SMS ou solicite outro código.',
      verify: true,
    };
    const code = String(form.get('otp') ?? '').trim();
    if (!/^\d{4,10}$/.test(code)) return failure;
    const challenge = await server.rpc('mobile_attempt', { p_user: uid, p_pregnancy: pid }).maybeSingle();
    const item = challenge.data as {
      phone: string;
      verification_sid: string;
      channel: string;
      weekly: boolean;
      appointments: boolean;
    } | null;
    if (!item?.verification_sid || !modes.includes(item.channel)) return failure;
    try {
      if (!(await confirmVerification(item.verification_sid, code, item.phone))) return failure;
    } catch {
      return failure;
    }
    const consumed = await challenges()
      .delete()
      .eq('user_id', uid)
      .eq('pregnancy_id', pid)
      .eq('verification_sid', item.verification_sid)
      .select('user_id')
      .single();
    if (!consumed.data) return failure;
    const result = await server
      .from('mobile_preferences')
      .upsert({
        user_id: uid,
        pregnancy_id: pid,
        channel: item.channel,
        phone: item.phone,
        weekly: item.weekly,
        appointments: item.appointments,
        verified_at: new Date().toISOString(),
      });
    if (result.error) return { error: 'Não foi possível ativar. Tente novamente.' };
    refresh(slug);
    return { success: 'Número confirmado. Você pode cancelar quando quiser.' };
  }
  const phone = '+55' + String(form.get('phone') ?? '').replace(/\D/g, ''),
    channel = String(form.get('channel')),
    weekly = form.has('weekly'),
    appointments = form.has('appointments');
  if (
    !modes.includes(channel) ||
    !/^\+55[1-9]\d9\d{8}$/.test(phone) ||
    !form.has('consent') ||
    !(weekly || appointments)
  )
    return { error: 'Confira seu celular, o canal e as autorizações.' };
  await challenges()
    .delete()
    .lt('created_at', new Date(Date.now() - 600000).toISOString());
  const started = await challenges().insert({
    user_id: uid,
    pregnancy_id: pid,
    phone,
    channel,
    weekly,
    appointments,
  });
  if (started.error) return { error: 'Aguarde até 10 minutos antes de pedir outro código.', verify: true };
  try {
    const sid = await sendVerification(phone);
    const saved = await challenges()
      .update({ verification_sid: sid })
      .eq('user_id', uid)
      .eq('pregnancy_id', pid)
      .eq('phone', phone)
      .select('user_id')
      .single();
    if (saved.error) throw new Error();
    return { success: 'Enviamos um código por SMS. Confirme em até 10 minutos.', verify: true };
  } catch {
    return { error: 'Não foi possível enviar o código. Tente de novo em 10 minutos.' };
  }
}
