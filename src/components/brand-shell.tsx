import { themeModesStyle } from '@/lib/theme-modes';
import { Appearance } from './appearance';
import type { Clinic } from '@/lib/access';
import { signOut } from '@/app/auth/actions';
export function BrandShell({clinic,children,signedIn=false}:{clinic?:Clinic;children:React.ReactNode;signedIn?:boolean}){
 return <div className={clinic?.id?"shell theme-scope":"shell"} style={clinic?.id?themeModesStyle(clinic.tokens):undefined}><header><div><a className="brand" href={clinic?.id?`/${clinic.slug}`:signedIn?'/acesso':'/'}>Jornada da Gestante</a><p className="co-brand">{clinic?.id?`com ${clinic.name}`:'Jatobá Sistemas'}</p></div><div className="row">{clinic?.logo_url&&<img className="clinic-logo" src={clinic.logo_url} alt={clinic.name} referrerPolicy="no-referrer"/>}<Appearance allowPalettes={!clinic?.id}/>{signedIn&&<form action={signOut}><button className="secondary">Sair</button></form>}</div></header>{children}<footer>Jornada da Gestante <span aria-hidden="true">·</span> Jatobá Sistemas · <a href="/privacidade">Privacidade</a> · <a href="/termos">Termos</a></footer></div>;
}
