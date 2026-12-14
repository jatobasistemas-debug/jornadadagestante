'use strict';
// Worker de homologação. Não há fallback de transporte para Resend ou Brevo.
const {createHash}=require('node:crypto');
const hash=x=>createHash('sha256').update(x).digest('hex');
function periodAt(date) {
 const fmt=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Recife',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'});
 const parts=Object.fromEntries(fmt.formatToParts(date).map(p=>[p.type,p.value]));
 return {period:parts.year+'-'+parts.month,window:parts.hour==='09'};
}
function monthlyTemplate(origin) {
 const base=new URL(origin).origin;
 return {subject:'Uma mensagem para você',text:'Seu espaço continua disponível quando quiser voltar.\n\nAbrir minha Jornada · '+base+'/acesso\n\nPreferências e descadastro · '+base+'/preferencias'};
}
function setup(db){
 db.exec(`CREATE TABLE IF NOT EXISTS monthly_preferences(enrollment TEXT PRIMARY KEY, accepted INTEGER NOT NULL, changed TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS monthly_queue(enrollment TEXT, period TEXT, state TEXT, attempts INTEGER DEFAULT 0,PRIMARY KEY(enrollment,period));
 CREATE TABLE IF NOT EXISTS monthly_capture(receipt TEXT PRIMARY KEY, subject TEXT, body TEXT);`);
}
function allowed(db,id){return db.prepare('SELECT accepted FROM monthly_preferences WHERE enrollment=?').get(id)?.accepted===1}
function cancel(db,id){
 db.prepare("UPDATE monthly_queue SET state='cancelled' WHERE enrollment=? AND state IN ('queued','failed')").run(id);
}
function consent(db,id,yes){
 db.prepare('INSERT OR REPLACE INTO monthly_preferences VALUES(?,?,?)').run(id,+yes,new Date().toISOString());
 if(!yes)cancel(db,id);
}
function schedule(db,id,now=new Date()){
 const {period,window}=periodAt(now);
 if(window&&allowed(db,id))db.prepare("INSERT OR IGNORE INTO monthly_queue(enrollment,period,state) VALUES(?,?,'queued')").run(id,period);
}
function captureProvider(db){
 return {async send({key,subject,text}){
   db.prepare('INSERT OR IGNORE INTO monthly_capture VALUES(?,?,?)').run(key,subject,text);
   return {id:key};
 }};
}
async function processPending(db,lookup,origin,now=new Date(),provider=captureProvider(db)){
 const {period,window}=periodAt(now);
 db.prepare("UPDATE monthly_queue SET state='cancelled' WHERE period<? AND state IN ('queued','failed')").run(period);
 if(!window)return;
 for(const job of db.prepare("SELECT * FROM monthly_queue WHERE period=? AND state IN ('queued','failed') AND attempts<3").all(period)){
   const id=job.enrollment;
   const mark=state=>db.prepare("UPDATE monthly_queue SET state=?,attempts=attempts+1 WHERE enrollment=? AND period=? AND state IN ('queued','failed')").run(state,id,period);
   try{
    const active=await lookup(id);
    if(!active||!allowed(db,id)){cancel(db,id);continue}
    const key=hash('monthly:'+id+':'+period);
    await provider.send({key,to:'captura@local.example',...monthlyTemplate(origin)});
    mark('captured');
   }catch{mark('failed')}
 }
}
module.exports={setup,allowed,consent,cancel,schedule,processPending,monthlyTemplate,periodAt,captureProvider};
