{
  const I18N=window.I18N=window.I18N||{};
  const NAMES={"pt-BR": {"inicio": "Início", "sobre": "Sobre", "trajetoria": "Trajetória", "internacional": "Internacional", "projetos": "Projetos", "formacao": "Formação", "youtube": "YouTube", "contato": "Contato", "palestras": "Palestras", "mapa": "Mapa"}, "pt-PT": {"inicio": "Início", "sobre": "Sobre", "trajetoria": "Percurso", "internacional": "Internacional", "projetos": "Projetos", "formacao": "Formação", "youtube": "YouTube", "contato": "Contacto", "palestras": "Palestras", "mapa": "Mapa"}, "es": {"inicio": "Inicio", "sobre": "Sobre mí", "trajetoria": "Trayectoria", "internacional": "Internacional", "projetos": "Proyectos", "formacao": "Formación", "youtube": "YouTube", "contato": "Contacto", "palestras": "Charlas", "mapa": "Mapa"}, "en": {"inicio": "Home", "sobre": "About", "trajetoria": "Career", "internacional": "International", "projetos": "Projects", "formacao": "Education", "youtube": "YouTube", "contato": "Contact", "palestras": "Talks", "mapa": "Map"}};
  const UI={"pt-BR": {"open": "Abrir menu", "close": "Fechar menu", "lang": "Idioma", "pager": "Navegação entre páginas"}, "pt-PT": {"open": "Abrir menu", "close": "Fechar menu", "lang": "Idioma", "pager": "Navegação entre páginas"}, "es": {"open": "Abrir menú", "close": "Cerrar menú", "lang": "Idioma", "pager": "Navegación entre páginas"}, "en": {"open": "Open menu", "close": "Close menu", "lang": "Language", "pager": "Page navigation"}};
  const PROJ_BR=[["Alberflex · TOTVS Protheus","Customizações em ADVPL","Desenvolvimento de customizações em <strong>ADVPL</strong> que estendem o <strong>Protheus</strong> para atender às regras e aos processos da Alberflex, integradas às rotinas padrão do <strong>ERP</strong>.",["ADVPL","TOTVS Protheus"]],["Alberflex · expedição e estoque","Gerenciador de Etiquetas","Conferência de entrada de estoque, montagem de carga e expedição integradas ao <strong>Protheus</strong>. A baixa é feita pela etiqueta de cada item, travando <strong>entregas erradas</strong> de móveis enviadas para todo o Brasil.",["Node.js","SQL Server","TOTVS Protheus"]],["Alberflex · uso interno da TI","Tool calling sobre o Protheus","Aplicação com <strong>LLM local</strong> que escolhe, para cada pergunta, a visão certa do banco do <strong>Protheus</strong> a partir de um catálogo em JSON, dando à equipe de TI respostas rápidas sem escrever SQL.",["Qwen3","LLM local","Tool calling"]],["Alberflex · automação","Chamados automáticos","Rotina que identifica itens de pedido sem cadastro e abre automaticamente um chamado no <strong>helpdesk</strong>, tirando do fluxo manual um gargalo recorrente.",["Oracle","Automação","Helpdesk"]],["Projeto pessoal","BOM Explorer","Aplicação full stack que explode a estrutura de produtos com <strong>CTE recursiva</strong> e exibe a árvore hierárquica de componentes em uma interface navegável.",["React","TypeScript","Node.js","mssql"]],["Alberflex · dados","Integração Oracle ↔ SQL Server","Integração e <strong>migração de dados</strong> entre o <strong>ERP</strong> legado em <strong>Oracle</strong> e o <strong>Protheus</strong> em <strong>SQL Server</strong>, incluindo correções de dados em larga escala.",["Oracle","SQL Server","ETL"]],["Unicamp · pesquisa","When Documents Lie","Pesquisa em grupo no IC/Unicamp sobre envenenamento de conhecimento em sistemas <strong>RAG</strong> jurídicos, com um auditor forense para atribuir respostas comprometidas.",["RAG","Segurança de LLMs","Pesquisa"]]];
  const HOME_TITLE=document.title;
  const LANGS=['pt-BR','pt-PT','es','en'];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const base={};document.querySelectorAll('[data-i]').forEach(el=>{base[el.dataset.i]=el.innerHTML;});
  let lang='pt-BR';
  try{const sv=localStorage.getItem('lang');if(LANGS.includes(sv))lang=sv;else{const n=(navigator.language||'').toLowerCase();if(n==='pt-pt')lang='pt-PT';else if(n.startsWith('es'))lang='es';else if(n.startsWith('en'))lang='en';}}catch(e){}
  const pages=[...document.querySelectorAll('[data-page]')];
  const pagers=pages.map(p=>{const d=document.createElement('nav');d.className='pager';p.appendChild(d);return d;});
  pages.forEach(p=>{const f=document.createElement('div');f.className='fit';while(p.firstChild)f.appendChild(p.firstChild);p.appendChild(f);});
  const nav=document.querySelector('.nav');
  const links=[...document.querySelectorAll('.links a')];
  const burger=nav.querySelector('.burger');
  const langBox=nav.querySelector('.lang'),langBtn=langBox.querySelector('.lang-btn');
  const fit=()=>{
    document.documentElement.style.setProperty('--navh',nav.offsetHeight+'px');
    const cur=pages.find(p=>p.classList.contains('on'));if(!cur)return;
    const f=cur.firstElementChild,cs=getComputedStyle(cur);
    const avail=cur.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
    let z=1;f.style.zoom=1;
    for(let i=0;i<4;i++){const h=f.getBoundingClientRect().height;if(h<=avail+1)break;z=Math.max(.6,z*avail/h*.99);f.style.zoom=z;}
  };
  const setTitle=()=>{const cur=pages.find(p=>p.classList.contains('on'))||pages[0];document.title=cur.id==='inicio'?HOME_TITLE:'Gustavo Rocha | '+NAMES[lang][cur.id];};
  const load=l=>new Promise((ok,ko)=>{if(l==='pt-BR'||I18N[l])return ok();const s=document.createElement('script');s.src='i18n/'+l+'.js';s.async=true;s.onload=ok;s.onerror=ko;document.head.appendChild(s);});
  let cardsLang='pt-BR';
  const apply=l=>load(l).then(()=>render(l),()=>{if(l!=='pt-BR')render('pt-BR');});
  const render=l=>{
    lang=l;try{localStorage.setItem('lang',l)}catch(e){}
    document.documentElement.lang=l;
    const dict=(I18N[l]&&I18N[l].T)||{};
    document.querySelectorAll('[data-i]').forEach(el=>{const k=el.dataset.i;el.innerHTML=(l!=='pt-BR'&&dict[k]!==undefined)?dict[k]:base[k];});
    const yr=document.getElementById('yr');if(yr)yr.textContent=new Date().getFullYear();
    if(cardsLang!==l){cardsLang=l;document.getElementById('cards').innerHTML=(l==='pt-BR'?PROJ_BR:I18N[l].P).map(([c,t,d,g])=>`<article class="card"><span class="ctx">${esc(c)}</span><h3>${esc(t)}</h3><p>${d}</p><div class="tags">${g.map(x=>`<span>${esc(x)}</span>`).join('')}</div></article>`).join('');}
    const N=NAMES[l];
    links.forEach(a=>{a.textContent=N[a.getAttribute('href').slice(1)];});
    pages.forEach((p,i)=>{const pv=pages[i-1],nx=pages[i+1],d=pagers[i];d.setAttribute('aria-label',UI[l].pager);d.innerHTML=(pv?`<a href="#${pv.id}">← ${N[pv.id]}</a>`:'')+(nx?`<a class="next" href="#${nx.id}">${N[nx.id]} →</a>`:'');});
    langBtn.querySelector('b').textContent=l.toUpperCase();
    langBtn.querySelector('use').setAttribute('href','#f-'+({'pt-BR':'br','pt-PT':'pt','es':'es','en':'gb'})[l]);
    langBtn.setAttribute('aria-label',UI[l].lang);
    langBox.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-checked',b.dataset.lang===l));
    burger.setAttribute('aria-label',nav.classList.contains('open')?UI[l].close:UI[l].open);
    setTitle();fit();
  };
  const ro=new ResizeObserver(()=>{fit();if(window.__mapDraw)window.__mapDraw();});ro.observe(document.body);
  const show=()=>{
    const id=(location.hash||'#inicio').slice(1);
    const cur=pages.find(p=>p.id===id)||pages[0];
    pages.forEach(p=>p.classList.toggle('on',p===cur));
    setTitle();
    links.forEach(a=>{const on=a.getAttribute('href')==='#'+cur.id;a.classList.toggle('on',on);a.toggleAttribute('aria-current',on);});
    fit();
  };
  const setMenu=o=>{nav.classList.toggle('open',o);burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?UI[lang].close:UI[lang].open);if(o)setLang(false);};
  const setLang=o=>{langBox.classList.toggle('open',o);langBtn.setAttribute('aria-expanded',o);};
  burger.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
  langBtn.addEventListener('click',e=>{e.stopPropagation();setLang(!langBox.classList.contains('open'));if(langBox.classList.contains('open'))setMenu(false);});
  langBox.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>{apply(b.dataset.lang);setLang(false);langBtn.focus();}));
  document.addEventListener('click',e=>{if(!langBox.contains(e.target))setLang(false);});
  links.forEach(a=>a.addEventListener('click',()=>setMenu(false)));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){setMenu(false);setLang(false);}});
  window.addEventListener('hashchange',show);
  document.addEventListener('keydown',e=>{
    if(e.target.closest('input,textarea,.lang'))return;
    const i=pages.findIndex(p=>p.classList.contains('on'));
    const t=e.key==='ArrowRight'?pages[i+1]:e.key==='ArrowLeft'?pages[i-1]:null;
    if(t)location.hash=t.id;
  });
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rails=[...document.querySelectorAll('.rail,.paras,.intl .cols,.edu .cols')];
  rails.forEach(r=>{
    let hold=0;
    const pause=ms=>{hold=Date.now()+ms;};
    r.addEventListener('pointerenter',()=>pause(1e9));
    r.addEventListener('pointerleave',()=>pause(2500));
    r.addEventListener('pointerdown',()=>pause(9000));
    r.addEventListener('touchstart',()=>pause(9000),{passive:true});
    r.addEventListener('wheel',()=>pause(9000),{passive:true});
    r.addEventListener('focusin',()=>pause(1e9));
    r.addEventListener('focusout',()=>pause(2500));
    r._tick=()=>{
      if(reduce||Date.now()<hold||document.hidden)return;
      if(!r.offsetParent||r.scrollWidth<=r.clientWidth+8||r.querySelector('iframe'))return;
      const kids=[...r.children];if(kids.length<2)return;
      const o=kids[0].offsetLeft;
      if(r.scrollLeft+r.clientWidth>=r.scrollWidth-8){r.scrollTo({left:0,behavior:'smooth'});return;}
      const nx=kids.find(k=>k.offsetLeft-o>r.scrollLeft+8);
      if(nx)r.scrollTo({left:nx.offsetLeft-o,behavior:'smooth'});
    };
  });
  /* mapa */
  const svgM=document.getElementById('world');
  if(svgM){
    const box=svgM.parentElement,tip=box.querySelector('.tip');
    const FULL={x:0,y:0,w:1000,h:640};
    const BB={"BR": [[220.1, 381.4], [427.1, 598.6]], "PT": [[560.8, 163.4], [578.1, 198.6]], "ES": [[562.1, 151.6], [633.7, 205]], "MA": [[521.1, 205.6], [605.3, 293.3]]};
    const views={EU:{x:470,y:120,w:230,h:147.2},BR:{x:170,y:360,w:340,h:217.6},home:FULL};
    let vb={...FULL},anim=0;
    const pins=[...svgM.querySelectorAll('.pin')].map(g=>{const m=g.getAttribute('transform').match(/translate\(([-\d.]+) ([-\d.]+)\)/);return {g,x:+m[1],y:+m[2]};});
    const clampV=v=>{const w=Math.min(1000,Math.max(90,v.w)),h=w*.64;return {w,h,x:Math.min(1000-w,Math.max(0,v.x)),y:Math.min(640-h,Math.max(0,v.y))};};
    const draw=()=>{svgM.setAttribute('viewBox',`${vb.x} ${vb.y} ${vb.w} ${vb.h}`);const k=vb.w/(svgM.clientWidth||1000)*1.2;pins.forEach(p=>p.g.setAttribute('transform',`translate(${p.x} ${p.y}) scale(${k})`));};
    const go=(t,ms=700)=>{t=clampV(t);cancelAnimationFrame(anim);if(reduce){vb=t;draw();return;}const a={...vb},t0=performance.now();const step=n=>{const e=Math.min(1,(n-t0)/ms),q=e<.5?2*e*e:1-Math.pow(-2*e+2,2)/2;vb={x:a.x+(t.x-a.x)*q,y:a.y+(t.y-a.y)*q,w:a.w+(t.w-a.w)*q,h:a.h+(t.h-a.h)*q};draw();if(e<1)anim=requestAnimationFrame(step);};anim=requestAnimationFrame(step);};
    const zoomAt=(f,cx,cy)=>{const w=vb.w*f,h=w*.64;go({x:cx-(cx-vb.x)*f,y:cy-(cy-vb.y)*f,w,h},250);};
    const focusB=(b,pad)=>{let w=Math.max(b[1][0]-b[0][0],(b[1][1]-b[0][1])/.64)+pad*2;const cx=(b[0][0]+b[1][0])/2,cy=(b[0][1]+b[1][1])/2;w=Math.max(w,140);go({x:cx-w/2,y:cy-w*.32,w,h:w*.64});};
    const focus=c=>{const b=BB[c];if(!b)return;const pad=c==='BR'?40:30;let w=Math.max(b[1][0]-b[0][0],(b[1][1]-b[0][1])/.64)+pad*2;const cx=(b[0][0]+b[1][0])/2,cy=(b[0][1]+b[1][1])/2;w=Math.max(w,140);go({x:cx-w/2,y:cy-w*.32,w,h:w*.64});};
    box.querySelectorAll('[data-z]').forEach(bt=>bt.addEventListener('click',()=>{const z=bt.dataset.z;if(z==='in')zoomAt(1/1.5,vb.x+vb.w/2,vb.y+vb.h/2);else if(z==='out')zoomAt(1.5,vb.x+vb.w/2,vb.y+vb.h/2);else if(z==='EU'){const u=['PT','ES','MA'].map(c=>BB[c]);focusB([[Math.min(...u.map(b=>b[0][0])),Math.min(...u.map(b=>b[0][1]))],[Math.max(...u.map(b=>b[1][0])),Math.max(...u.map(b=>b[1][1]))]],30);}else if(z==='BR')focus('BR');else go(FULL);}));
    const toSvg=(cx,cy)=>{const r=svgM.getBoundingClientRect();return {x:vb.x+(cx-r.left)/r.width*vb.w,y:vb.y+(cy-r.top)/r.height*vb.h};};
    svgM.addEventListener('wheel',e=>{e.preventDefault();const p=toSvg(e.clientX,e.clientY);zoomAt(e.deltaY>0?1.25:.8,p.x,p.y);},{passive:false});
    let drag=null;
    svgM.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,v:{...vb},moved:false};svgM.setPointerCapture(e.pointerId);});
    svgM.addEventListener('pointermove',e=>{if(!drag)return;const r=svgM.getBoundingClientRect(),dx=(e.clientX-drag.x)/r.width*vb.w,dy=(e.clientY-drag.y)/r.height*vb.h;if(Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y)>4){drag.moved=true;svgM.classList.add('drag');hideTip();}if(drag.moved){cancelAnimationFrame(anim);vb=clampV({x:drag.v.x-dx,y:drag.v.y-dy,w:drag.v.w,h:drag.v.h});draw();}});
    const endDrag=()=>{setTimeout(()=>{drag=null;},0);svgM.classList.remove('drag');};
    svgM.addEventListener('pointerup',endDrag);svgM.addEventListener('pointercancel',endDrag);
    const cards=[...document.querySelectorAll('.md')];const tabs=[...document.querySelectorAll('.mtab')];let rotHold=0;
    const sel=c=>{cards.forEach(k=>k.classList.toggle('on',k.dataset.c===c));tabs.forEach(t=>t.setAttribute('aria-selected',t.dataset.c===c));fit();};
    const hi=c=>{svgM.querySelectorAll('.v').forEach(p=>p.classList.toggle('hi',p.dataset.c===c));};
    const showTip=(c,cx,cy)=>{const card=cards.find(k=>k.dataset.c===c);if(!card)return;const items=[...card.querySelectorAll('li b')].map(x=>`<li>${esc(x.textContent)}</li>`).join('');tip.innerHTML=`<b>${card.querySelector('svg').outerHTML}${esc(card.querySelector('h3').textContent)}</b><ul>${items}</ul>`;const r=box.getBoundingClientRect();let x=cx-r.left+14,y=cy-r.top+14;tip.classList.add('on');const tw=tip.offsetWidth,th=tip.offsetHeight;if(x+tw>r.width-8)x=cx-r.left-tw-14;if(y+th>r.height-8)y=cy-r.top-th-14;tip.style.left=Math.max(8,x)+'px';tip.style.top=Math.max(8,y)+'px';hi(c);};
    const hideTip=()=>{tip.classList.remove('on');hi(null);};
    svgM.addEventListener('pointermove',e=>{if(drag&&drag.moved)return;const t=e.target.closest('.v,.pin');if(t&&e.pointerType==='mouse')showTip(t.dataset.c,e.clientX,e.clientY);else if(e.pointerType==='mouse')hideTip();});
    svgM.addEventListener('pointerleave',()=>{if(!drag)hideTip();});
    svgM.addEventListener('click',e=>{if(drag&&drag.moved)return;const t=e.target.closest('.v,.pin');if(t){rotHold=Date.now()+20000;sel(t.dataset.c);showTip(t.dataset.c,e.clientX,e.clientY);if(t.classList.contains('pin'))focus(t.dataset.c);}else hideTip();});
    tabs.forEach(t=>t.addEventListener('click',()=>{rotHold=Date.now()+20000;sel(t.dataset.c);focus(t.dataset.c);hi(t.dataset.c);}));
    const panel=document.querySelector('.mpanel');panel.addEventListener('pointerenter',()=>{rotHold=Date.now()+1e9;});panel.addEventListener('pointerleave',()=>{rotHold=Date.now()+4000;});
    setInterval(()=>{if(reduce||Date.now()<rotHold||document.hidden||!svgM.closest('.page').classList.contains('on'))return;const i=cards.findIndex(k=>k.classList.contains('on'));const n=cards[(i+1)%cards.length].dataset.c;sel(n);hi(n);},6000);
    window.__mapDraw=draw;draw();
  }
  const autoplay=setInterval(()=>rails.forEach(r=>r._tick()),4500);
  apply(lang);
  show();
  if(document.fonts)document.fonts.ready.then(fit);
}
