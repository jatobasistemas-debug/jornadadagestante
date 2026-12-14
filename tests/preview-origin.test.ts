import test from 'node:test';
import assert from 'node:assert/strict';
import {NextRequest} from 'next/server';
import {authOriginAllowed,isConfigured} from '../src/lib/config';
import {GET as google} from '../src/app/auth/google/route';
import {GET as callback} from '../src/app/auth/callback/route';

test('Preview da Jornada exige origem exata e projeto dedicado antes do OAuth',async t=>{
 const branch='jornadadagestante-git-preview-cmbd-jornada-jatobasistemas-8026.vercel.app';
 const origin='https://'+branch;
 const old=process.env;
 process.env={...old,VERCEL_ENV:'preview',APP_URL:origin,VERCEL_URL:'build.example',
   VERCEL_BRANCH_URL:branch,VERCEL_GIT_COMMIT_REF:'preview/cmbd-jornada',
   GOOGLE_LOGIN_ENABLED:'true',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'mock',
   NEXT_PUBLIC_SUPABASE_URL:'https://'+('a'.repeat(20))+'.supabase.co'};
 delete process.env.BD_TEST_SUPABASE_ORIGIN;
 t.after(()=>{process.env=old});
 t.mock.method(globalThis,'fetch',()=>{throw Error('Sem tráfego em testes de configuração')});
 assert.equal(isConfigured(),false);
 assert.equal((await google(new NextRequest(origin+'/auth/google'))).status,503);
 process.env.BD_TEST_SUPABASE_ORIGIN=process.env.NEXT_PUBLIC_SUPABASE_URL;
 assert.equal(isConfigured(),true);
 assert.equal(authOriginAllowed(origin),true);
 assert.equal(authOriginAllowed(origin+'.example'),false);
 assert.equal((await google(new NextRequest('https://build.example/auth/google'))).status,503);
 assert.equal((await callback(new NextRequest('https://outra.example/auth/callback'))).status,503);
 const cancel=await callback(new NextRequest(origin+'/auth/callback?error=access_denied&next=//outra.example'));
 assert.equal(cancel.headers.get('location'),origin+'/auth/entrar?erro=google&next=%2Facesso');
 process.env.VERCEL_GIT_COMMIT_REF='main';
 assert.equal(isConfigured(),false);
 process.env.APP_URL='https://build.example';
 assert.equal(isConfigured(),true);
 process.env.BD_TEST_SUPABASE_ORIGIN=process.env.NEXT_PUBLIC_SUPABASE_URL='https://jigvqhksjskywvvgmipq.supabase.co';
 assert.equal(isConfigured(),false);
});
