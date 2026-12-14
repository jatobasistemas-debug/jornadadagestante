'use server';
import {monthlyEnabled,monthlyDB,monthly} from '@/lib/monthly-preview';
import {requireClinic} from '@/lib/access';
import {revalidatePath} from 'next/cache';
import type {ManageState} from '@/app/gestao/actions';
export async function preferences(slug:string,_:ManageState,form:FormData):Promise<ManageState>{const {db,user,clinic}=await requireClinic(slug,['patient']);if(monthlyEnabled(slug)){
 const own=await db.from('pregnancies').select('id').eq('user_id',user.id).eq('clinic_id',clinic.id).eq('status','active').maybeSingle();
 if(own.error||!own.data)return {error:'Confirme sua inscrição ativa.'};
 const local=monthlyDB();
 try{monthly.consent(local,own.data.id,form.get('monthly')==='on')}finally{local.close()}
 revalidatePath('/'+slug+'/gestante/comunicacoes');return {success:'Preferência mensal registrada apenas na prévia.'};
}
const r=await db.from('communication_preferences').upsert({user_id:user.id,weekly_email:form.get('weekly_email')==='on',version:'2026-09-20'});if(r.error)return {error:'Não foi possível atualizar sua preferência.'};revalidatePath(`/${slug}/gestante/comunicacoes`);return {success:'Preferência registrada. Você pode mudar quando quiser.'};}
