import 'server-only';
import {isConfigured} from '../config';
import {createClient} from '@supabase/supabase-js';
export function serviceAdmin(){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!isConfigured()||!url||!key)throw new Error('Serviço ainda não configurado.');
 return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
}

export const deletionAdmin=serviceAdmin;
