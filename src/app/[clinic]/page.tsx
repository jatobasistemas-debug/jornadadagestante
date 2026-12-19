import {publicClinic} from '@/lib/access';
import {supabaseServer} from '@/lib/supabase/server';
import {redirect} from 'next/navigation';
import {BrandShell} from '@/components/brand-shell';
import {Providers} from '@/components/providers';
import {LoginForm} from '@/components/login-form';
export default async function ClinicAccess({params}:{params:Promise<{clinic:string}>}){const {clinic:slug}=await params;const clinic=await publicClinic(slug);const db=await supabaseServer();const {data:{user}}=await db.auth.getUser();if(user){const member=await db.from('clinic_memberships').select('role').eq('clinic_id',clinic.id).eq('user_id',user.id).eq('active',true).maybeSingle();if(member.data?.role==='patient')redirect('/'+slug+'/gestante')}return <BrandShell clinic={clinic}><main id="conteudo" className="layout"><section className="intro"><p className="eyebrow">Seu espaço de acolhimento</p><h1>Uma jornada sua.<br/>Um cuidado próximo.</h1><p>Bem-vinda à Jornada da Gestante com {clinic.name}.</p><p className="quote">{clinic.slogan||'Primeiro cuidar. Depois oferecer.'}</p>{clinic.city&&<p className="muted">{clinic.city}</p>}</section><section className="panel"><h2>Que bom ter você aqui.</h2><Providers next={'/'+slug+'/gestante'}/><LoginForm next={'/'+slug+'/gestante'}/><p>Ainda não tem conta? <a href={`/${clinic.slug}/cadastro`}>Comece por aqui</a>.</p></section></main></BrandShell>;}
