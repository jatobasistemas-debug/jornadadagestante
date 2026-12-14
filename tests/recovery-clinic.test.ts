import {test} from 'node:test';import assert from 'node:assert/strict';import {NextRequest} from 'next/server';import {GET} from '../src/app/auth/recovery/route';
test('Expired recovery retains only a validated clinic destination',async()=>{
 const old=process.env.APP_URL;process.env.APP_URL='https://jornada.test';
 try{const r=await GET(new NextRequest('https://jornada.test/auth/recovery?next=%2Fbranca-dias%2Fgestante'));
 assert.equal(r.headers.get('location'),'https://jornada.test/auth/recuperar?erro=link&next=%2Fbranca-dias%2Fgestante');
 const external=await GET(new NextRequest('https://jornada.test/auth/recovery?next=https://evil.invalid'));
 assert.equal(external.headers.get('location'),'https://jornada.test/auth/recuperar?erro=link');
 }finally{if(old===undefined)delete process.env.APP_URL;else process.env.APP_URL=old}
});
