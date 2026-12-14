import {NextResponse,type NextRequest} from 'next/server';

import {appUrl,authOriginAllowed,isConfigured} from '@/lib/config';
import {safeJourneyNext} from '@/lib/validation';
export async function GET(request:NextRequest){
 const next=safeJourneyNext(request.nextUrl.searchParams.get('next'));
 if(process.env.GOOGLE_LOGIN_ENABLED!=='true'||!isConfigured()||!authOriginAllowed(request.nextUrl.origin)||!process.env.APP_URL)return Response.json({error:'Login Google aguarda ativação no Supabase.'},{status:503});
 const {supabaseServer}=await import('@/lib/supabase/server');const db=await supabaseServer();const {data,error}=await db.auth.signInWithOAuth({provider:'google',options:{redirectTo:appUrl()+'/auth/callback?next='+encodeURIComponent(next),skipBrowserRedirect:true}});
 if(error||!data.url)return NextResponse.redirect(new URL('/auth/entrar?next='+encodeURIComponent(next)+'&erro=google',appUrl()));
 return NextResponse.redirect(data.url);
}
