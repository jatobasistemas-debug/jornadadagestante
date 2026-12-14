 'use client';
import {useActionState} from 'react';
import {login} from '@/app/auth/actions';
import {Submit} from './submit';
export function LoginForm({next='/acesso',google=false}:{next?:string;google?:boolean}){const [state,action]=useActionState(login,{});return <form action={action} className="form"><input type="hidden" name="next" value={next}/><label>E-mail<input name="email" type="email" required autoComplete="email" maxLength={254}/></label><label>Senha<input name="password" type="password" required autoComplete="current-password" maxLength={128}/></label>{state.error&&<p className="error" role="alert">{state.error}</p>}<Submit>Entrar</Submit>{google&&<a href={'/auth/google?next='+encodeURIComponent(next)}>Continuar com Google</a>}<a href={'/auth/recuperar?next='+encodeURIComponent(next)}>Esqueci minha senha</a></form>;}
