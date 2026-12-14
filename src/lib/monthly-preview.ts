import 'server-only';
import {DatabaseSync} from 'node:sqlite';
import {appUrl} from './config';
import monthly from './monthly.cjs';
import type {EmailProvider} from './email-provider';
export function monthlyEnabled(slug:string) {
 if(!slug||slug==='pessoal'||slug!==process.env.BRANCA_DIAS_CLINIC_SLUG||process.env.BD_MONTHLY_CAPTURE!=='local'||process.env.VERCEL)return false;
 return /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(appUrl());
}
export function monthlyDB(){
 if(!monthlyEnabled(process.env.BRANCA_DIAS_CLINIC_SLUG??''))throw Error('Captura local desativada');
 const db=new DatabaseSync('.monthly-demo.sqlite');
 monthly.setup(db);
 return db;
}
export function localProvider(db:DatabaseSync):EmailProvider{return monthly.captureProvider(db)}
export {monthly};
