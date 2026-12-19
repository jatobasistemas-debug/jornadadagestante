'use client';
import {useState,useRef,useEffect,useId} from 'react';
import {developmentWeeks,developmentWeek} from '@/content/development-map';
import mount from './trimestres';

export function BabyDevelopmentMap({currentWeek,referenceWeek,slug,companion=false}: {
 currentWeek:number|null; referenceWeek?:number; slug?:string; companion?:boolean;
}){
 const titleId=useId();
 const actualWeek=currentWeek && Number.isInteger(currentWeek) && currentWeek>0?currentWeek:null;
 const initial=developmentWeek(referenceWeek??actualWeek??20)?.week??20;
 const [selected,setSelected]=useState(initial);
 const ref=useRef<HTMLDivElement & {selectWeek?:(n:number)=>void}>(null);
 useEffect(()=>{
   const element=ref.current!;
   const select=(event:Event)=>setSelected((event as CustomEvent<number>).detail);
   element.addEventListener('weekchange',select);
   const cleanup=mount(element);
   return ()=>{element.removeEventListener('weekchange',select);cleanup()};
 },[initial]);
 return <section className="development-map" aria-labelledby={titleId}>
   <h2 id={titleId}>Mapa do desenvolvimento</h2>
   <p>{actualWeek?'Sua gestação está na semana '+actualWeek+'.':'Sua semana atual ainda não está disponível.'}</p>
   <div className="cm-scene" ref={ref} data-week={initial} data-current={actualWeek??undefined}/>
   <noscript>Ilustração educativa · Referência · Semana 20. Revisão profissional pendente.<img alt="Bebê de perfil" src="/trimestre-2.svg" width="200"/></noscript>
   <p className="development-legend">Semana {selected} em destaque. O contorno marca a semana atual. Explorar não muda as datas registradas.</p>
    <ol className="development-scale" aria-label="Semanas de gestação, de 1 a 40">
      {developmentWeeks.map(entry => <li key={entry.week} aria-current={actualWeek === entry.week ? 'step' : undefined}
        data-reference={entry.week === selected ? 'true' : undefined}
        aria-label={`Semana ${entry.week}${actualWeek === entry.week ? ', sua semana atual' : ''}${entry.week === selected ? ', semana selecionada' : ''}`}>
        {(slug||companion)?<a href={companion?`/acompanhante/semana/${entry.week}`:`/${slug}/gestante/semana/${entry.week}`} aria-label={`Ler semana ${entry.week}`}>{entry.week}</a>:<button type="button" onClick={()=>ref.current?.selectWeek?.(entry.week)}>{entry.week}</button>}
      </li>)}
    </ol>
  </section>;
}
