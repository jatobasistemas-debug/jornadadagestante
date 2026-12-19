function previewIsolated() {
 if(process.env.VERCEL_ENV!=='preview')return true;
 const ref=process.env.BD_TEST_SUPABASE_ORIGIN;
 if(!ref||!/^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(ref)||ref!==process.env.NEXT_PUBLIC_SUPABASE_URL)return false;
 // O projeto do sistema Branca Dias não hospeda a Jornada.
 if(ref==='https://jigvqhksjskywvvgmipq.supabase.co'||ref==='https://hawwwionisjmmaxflrqj.supabase.co')return false;
 const {APP_URL,VERCEL_URL,VERCEL_BRANCH_URL,VERCEL_GIT_COMMIT_REF}=process.env;
 const pinned=VERCEL_URL && APP_URL==='https://'+VERCEL_URL;
 const branch=VERCEL_GIT_COMMIT_REF==='preview/cmbd-jornada' && VERCEL_BRANCH_URL &&
   APP_URL==='https://'+VERCEL_BRANCH_URL && VERCEL_BRANCH_URL==='jornadadagestante-git-preview-cmbd-jornada-jatobasistemas-8026.vercel.app';
 return Boolean(pinned||branch);
}
export function authOriginAllowed(origin:string){
 return process.env.VERCEL_ENV!=='preview'||(previewIsolated()&&origin===process.env.APP_URL);
}
export function isConfigured() { return Boolean(previewIsolated() && process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY); }
export function publicConfig() {
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL, key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 if(!previewIsolated() || !url || !key) throw new Error('Supabase não configurado.');
 return {url,key};
}
export function appUrl() { const url=process.env.APP_URL; if(!url) throw new Error('APP_URL não configurada.'); const parsed=new URL(url); if(!['https:','http:'].includes(parsed.protocol)) throw new Error('APP_URL inválida.'); return parsed.origin; }
