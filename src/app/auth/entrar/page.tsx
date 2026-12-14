import {isConfigured} from '@/lib/config';
import {BrandShell} from '@/components/brand-shell';
import {LoginForm} from '@/components/login-form';
import {safeJourneyNext} from '@/lib/validation';
export default async function Page({searchParams}:{searchParams:Promise<{next?:string;erro?:string}>}){const next=safeJourneyNext((await searchParams).next??null);return <BrandShell><main id="conteudo" className="content narrow"><h1>Volte à sua Jornada.</h1><section className="panel">{(await searchParams).erro==='google'&&<p role="alert">A entrada pelo Google foi cancelada ou expirou. Tente de novo ou use a conta de e-mail já cadastrada.</p>}<LoginForm next={next} google={isConfigured()&&process.env.GOOGLE_LOGIN_ENABLED==='true'}/></section></main></BrandShell>;}
