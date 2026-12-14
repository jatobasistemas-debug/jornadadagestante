import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import m from '../src/lib/monthly.cjs';
const now=new Date('2026-12-14T12:15:00Z'),origin='http://127.0.0.1:3000';
test('Recife, uma captura mensal por inscrição, recuperação sem duplicar',async()=>{
 const db=new DatabaseSync(':memory:');m.setup(db);m.consent(db,'a',true);
 m.schedule(db,'a',new Date('2026-12-14T11:59:00Z'));assert.equal(db.prepare('select * from monthly_queue').get(),undefined);
 for(let i=0;i<3;i++)m.schedule(db,'a',now);
 await m.processPending(db,async()=>true,origin,now,{async send(){throw Error('indisponível')}});
 assert.equal(db.prepare('select state from monthly_queue').get()?.state,'failed');
 await m.processPending(db,async()=>true,origin,now);m.schedule(db,'a',now);await m.processPending(db,async()=>true,origin,now);
 const captured=db.prepare('select subject,body from monthly_capture').all();assert.equal(captured.length,1);
 assert.doesNotMatch(JSON.stringify(captured),/semana|dpp|dum|foto|exame|bebê|diagnóstico/i);
 assert.match(String(captured[0].body),/Abrir minha Jornada.*\n\nPreferências e descadastro/);
 db.close();
});
test('revogação, pausa, encerramento e nascimento bloqueiam o item pendente',async()=>{
 const db=new DatabaseSync(':memory:');m.setup(db);
 for(const state of ['revoked','paused','completed','birth']){
   m.consent(db,state,true);m.schedule(db,state,now);
   if(state==='revoked')m.consent(db,state,false);
   await m.processPending(db,async()=>false,origin,now);
 }
 assert.equal(db.prepare("select * from monthly_queue where state='cancelled'").all().length,4);
 assert.equal(db.prepare('select * from monthly_capture').all().length,0);
 db.close();
});
