import 'server-only';
import { isConfigured } from './config';
import { supabaseServer } from './supabase/server';
export async function freeEnrollment() {
  if (!isConfigured() || !process.env.APP_URL || process.env.REGISTRATION_ENABLED !== 'true') return false;
  const db = await supabaseServer();
  const { data, error } = await db.rpc('free_registration_open');
  return !error && !!data;
}
