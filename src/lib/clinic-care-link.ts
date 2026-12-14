/** Clinic-specific handoff carries only service/origin, never private pregnancy content. */
export function clinicCareLink(slug:string,env:Record<string,string|undefined>=process.env){
 if(!env.BRANCA_DIAS_CLINIC_SLUG||slug!==env.BRANCA_DIAS_CLINIC_SLUG||!env.BRANCA_DIAS_PORTAL_ORIGIN)return null;
 try{const u=new URL(env.BRANCA_DIAS_PORTAL_ORIGIN);if(u.username||u.password||!(u.protocol==='https:'||(env.NODE_ENV!=='production'&&u.protocol==='http:'&&['localhost','127.0.0.1'].includes(u.hostname))))return null;
 return u.origin+'/#recepcao-5d';
 }catch{return null}
}
