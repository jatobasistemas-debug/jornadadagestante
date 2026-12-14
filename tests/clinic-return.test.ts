import {test} from 'node:test';import assert from 'node:assert/strict';import {safeNext,safeJourneyNext} from '../src/lib/validation';
test('Clinic context survives login and recovery without external redirects',()=>{
 const next='/branca-dias/gestante/memorias';assert.equal(safeNext(next),next);
 const recovery='/auth/nova-senha?next='+encodeURIComponent(next);assert.equal(safeNext(recovery),recovery);
 for(const bad of ['//example.com','https://example.com','/\\example.com','/branca-dias/../jatoba','/branca-dias/gestante?next=https://example.com','/branca-dias/gestante\n'])assert.equal(safeNext(bad),'/acesso');
 assert.equal(safeJourneyNext('/auth/nova-senha'),'/acesso');
});
