// Componente compartilhado com a Jornada. Não persiste nem transmite a seleção.

  const chapters = [
    [1,13,'Os primeiros contornos','Neste trimestre começa a formação do bebê. A ilustração representa uma etapa desse processo.'],
    [14,27,'Movimentos mais perceptíveis','Ao longo deste trimestre, a gestante pode começar a perceber os movimentos do bebê.'],
    [28,40,'Preparação para o nascimento','Nas últimas semanas, o corpo da gestante e o do bebê passam por mudanças de preparação para o parto.']
  ];
  function mount(el) {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const current = Number(el.dataset.current) || null;
    let selected = 0, paused = false;
    el.innerHTML = `<div class="cm-stage"><div class="cm-orbit">
      <svg viewBox="0 0 320 320" aria-hidden="true"><circle cx="160" cy="160" r="154" fill="none" stroke="#bcd7ed" stroke-dasharray="1 7"/><circle class="cm-arc" cx="160" cy="160" r="154" pathLength="40" fill="none" stroke="#06589d" stroke-width="5" stroke-linecap="round" transform="rotate(-90 160 160)"/></svg>
      <div class="cm-art"></div></div><div class="cm-caption">Ilustração educativa · <span></span></div></div>
      <div class="cm-reading"><div class="cm-tabs" role="group" aria-label="Trimestre">${chapters.map(([from,to],i)=>'<button type="button" data-trim="'+(i+1)+'">'+(i+1)+'º tri.<small>'+from+' a '+to+'</small></button>').join('')}</div>
      <div aria-live="polite" aria-atomic="true"><h3></h3><p class="cm-story"></p></div>
      <div class="cm-week"><button type="button" aria-label="Semana anterior">−</button><strong></strong><button type="button" aria-label="Semana seguinte">+</button></div>
      <input aria-label="Explorar semana" type="range" min="1" max="40" step="1">
      <div class="cm-controls"><button type="button" class="cm-pause">Pausar</button><label><input type="checkbox"> Vista estática</label></div>
      <p class="cm-note">Referência sem escala. Não é ultrassom nem retrato desta gestação. A Jornada não substitui o pré-natal. Revisão profissional pendente.</p>
      <a href="https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/saude-da-mulher/publicacoes/caderneta-brasileira-da-gestante.pdf/view" rel="noreferrer" target="_blank">Caderneta Brasileira da Gestante · MS, jun. 2026 ↗</a></div>`;
    const q = s=>el.querySelector(s), tabs=el.querySelectorAll('[data-trim]');
    const slider=q('[type=range]'), pause=q('.cm-pause'), still=q('[type=checkbox]');
    function setWeek(n) {
      const w = Number.isInteger(n) && n>=1 && n<=40 ? n : 20;
      const t = chapters.findIndex(([a,b])=>w>=a&&w<=b);
      const change=el.dataset.trim!==String(t+1);
      el.dataset.trim=String(t+1);
      selected=w;
      tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===t)));
      if(change) {
        const img = document.createElement('img');
        img.src='/trimestre-'+(t+1)+'.svg';
        img.alt=['Embrião em curva, com cabeça proeminente','Bebê de perfil, pernas dobradas e mão junto ao rosto','Bebê encolhido, com a cabeça voltada para baixo'][t];
        img.width=img.height=320;
        q('.cm-art').replaceChildren(img);
        q('h3').textContent=chapters[t][2];
        q('.cm-story').textContent=chapters[t][3];
        q('.cm-caption span').textContent=t===1?'Semana 20':(t+1)+'º trimestre';
      }
      slider.value=String(w);
      slider.setAttribute('aria-valuetext','Semana '+w+' de 40');
      q('.cm-week strong').textContent='Semana '+w+' de 40';
      q('.cm-week button').disabled=w===1;
      q('.cm-week button:last-child').disabled=w===40;
      q('.cm-arc').style.strokeDasharray=w+' 40';
      el.dispatchEvent(new CustomEvent('weekchange',{detail:w}));
    }
    function sync(){
      const off=still.checked||motion.matches;
      el.classList.toggle('cm-static',off);
      el.classList.toggle('cm-paused',paused);
      pause.disabled=off;
      pause.textContent=off?'Sem movimento':paused?'Retomar':'Pausar';
      pause.setAttribute('aria-pressed',String(paused||off));
      still.disabled=motion.matches;
    }
    pause.onclick=()=>{paused=!paused;sync()};
    still.onchange=sync;
    const reduced=()=>{still.checked=motion.matches;sync()};
    motion.addEventListener?.('change',reduced);
    reduced();
    slider.oninput=()=>setWeek(slider.valueAsNumber);
    q('.cm-week button').onclick=()=>setWeek(selected-1);
    q('.cm-week button:last-child').onclick=()=>setWeek(selected+1);
    tabs.forEach((b,i)=>b.onclick=()=>setWeek([10,20,34][i]));
    el.selectWeek=setWeek;
    setWeek(Number(el.dataset.week)||current||20);
    return ()=>{motion.removeEventListener?.('change',reduced);el.replaceChildren();delete el.selectWeek};
  }
export default mount;
