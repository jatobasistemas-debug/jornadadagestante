import {monthlyEnabled,monthlyDB,monthly} from '@/lib/monthly-preview';
import {requireClinic} from '@/lib/access';
import {PatientShell} from '@/components/patient-shell';
import {ManageForm} from '@/components/manage-form';
import {preferences} from './actions';
export default async function Page({params}:{params:Promise<{clinic:string}>}){const {clinic:slug}=await params;const {db,user,clinic}=await requireClinic(slug,['patient']);if(monthlyEnabled(slug)){
 const own=await db.from('pregnancies').select('id').eq('user_id',user.id).eq('clinic_id',clinic.id).eq('status','active').maybeSingle();
 if(own.error)throw Error('Falha ao consultar a inscrição.');
 const local=monthlyDB();const accepted=own.data&&monthly.allowed(local,own.data.id);local.close();
 return <PatientShell clinic={clinic} current="conta"><main id="conteudo" className="journey-page"><h1>Preferências</h1><p>Prévia mensal · captura local, sem envio. Você pode cancelar a qualquer momento.</p>
 {own.data?<ManageForm action={preferences.bind(null,slug)} values={{monthly:accepted}} fields={[{name:'monthly',label:'Quero receber uma mensagem mensal',type:'checkbox'}]}/>:<p>É necessária uma Jornada ativa.</p>}</main></PatientShell>;
}
const [p,h]=await Promise.all([db.from('communication_preferences').select('weekly_email').eq('user_id',user.id).maybeSingle(),db.from('email_deliveries').select('kind,period,status').eq('user_id',user.id).order('period',{ascending:false}).limit(30)]);if(p.error||h.error)throw new Error('Não foi possível carregar suas comunicações.');return <PatientShell clinic={clinic} current="conta"><main id="conteudo" className="journey-page"><h1>Comunicações</h1><p>Um resumo da sua semana, aos domingos pela manhã, no horário de Brasília. Você escolhe se deseja recebê-lo. Não enviamos seus registros privados.</p><ManageForm action={preferences.bind(null,slug)} values={p.data??{weekly_email:false}} fields={[{name:'weekly_email',label:'Quero receber o resumo semanal por e-mail',type:'checkbox'}]}/><h2>Histórico de envios</h2>{h.data.length?h.data.map((x,i)=><p key={i}>{x.period} · {x.kind} · {x.status}</p>):<p>Nenhum envio registrado.</p>}</main></PatientShell>;}
