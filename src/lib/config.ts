function previewIsolated(){return process.env.VERCEL_ENV!=='preview'||Boolean(process.env.BD_TEST_SUPABASE_ORIGIN && process.env.BD_TEST_SUPABASE_ORIGIN===process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.APP_URL==='https://'+process.env.VERCEL_URL);}
export function isConfigured() { return Boolean(previewIsolated() && process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY); }
export function publicConfig() {
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL, key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 if(!previewIsolated() || !url || !key) throw new Error('Supabase não configurado.');
 return {url,key};
}
export function appUrl() { const url=process.env.APP_URL; if(!url) throw new Error('APP_URL não configurada.'); const parsed=new URL(url); if(!['https:','http:'].includes(parsed.protocol)) throw new Error('APP_URL inválida.'); return parsed.origin; }
