{
  const I18N=window.I18N=window.I18N||{};
  const NAMES={"pt-BR": {"inicio": "Início", "sobre": "Sobre", "trajetoria": "Trajetória", "internacional": "Internacional", "projetos": "Projetos", "formacao": "Formação", "youtube": "YouTube", "contato": "Contato", "palestras": "Palestras", "mapa": "Mapa"}, "pt-PT": {"inicio": "Início", "sobre": "Sobre", "trajetoria": "Percurso", "internacional": "Internacional", "projetos": "Projetos", "formacao": "Formação", "youtube": "YouTube", "contato": "Contacto", "palestras": "Palestras", "mapa": "Mapa"}, "es": {"inicio": "Inicio", "sobre": "Sobre mí", "trajetoria": "Trayectoria", "internacional": "Internacional", "projetos": "Proyectos", "formacao": "Formación", "youtube": "YouTube", "contato": "Contacto", "palestras": "Charlas", "mapa": "Mapa"}, "en": {"inicio": "Home", "sobre": "About", "trajetoria": "Career", "internacional": "International", "projetos": "Projects", "formacao": "Education", "youtube": "YouTube", "contato": "Contact", "palestras": "Talks", "mapa": "Map"}};
  const UI={"pt-BR": {"ghTotal": "{n} contribuições nos últimos 12 meses", "ghOne": "contribuição", "ghMany": "contribuições", "ghLoad": "Carregando…", "ghFail": "Não foi possível carregar agora", "lbClose": "Fechar", "lbPrev": "Foto anterior", "lbNext": "Próxima foto", "collapse": "Recolher menu", "open": "Abrir menu", "close": "Fechar menu", "lang": "Idioma", "pager": "Navegação entre páginas"}, "pt-PT": {"ghTotal": "{n} contribuições nos últimos 12 meses", "ghOne": "contribuição", "ghMany": "contribuições", "ghLoad": "A carregar…", "ghFail": "Não foi possível carregar agora", "lbClose": "Fechar", "lbPrev": "Fotografia anterior", "lbNext": "Fotografia seguinte", "collapse": "Recolher menu", "open": "Abrir menu", "close": "Fechar menu", "lang": "Idioma", "pager": "Navegação entre páginas"}, "es": {"ghTotal": "{n} contribuciones en los últimos 12 meses", "ghOne": "contribución", "ghMany": "contribuciones", "ghLoad": "Cargando…", "ghFail": "No se pudo cargar ahora", "lbClose": "Cerrar", "lbPrev": "Foto anterior", "lbNext": "Foto siguiente", "collapse": "Contraer menú", "open": "Abrir menú", "close": "Cerrar menú", "lang": "Idioma", "pager": "Navegación entre páginas"}, "en": {"ghTotal": "{n} contributions in the last year", "ghOne": "contribution", "ghMany": "contributions", "ghLoad": "Loading…", "ghFail": "Couldn't load right now", "lbClose": "Close", "lbPrev": "Previous photo", "lbNext": "Next photo", "collapse": "Collapse menu", "open": "Open menu", "close": "Close menu", "lang": "Language", "pager": "Page navigation"}};
  const PROJ_BR=[["Alberflex · TOTVS Protheus","Customizações em ADVPL","Desenvolvimento de customizações em <strong>ADVPL</strong> que estendem o <strong>Protheus</strong> para atender às regras e aos processos da Alberflex, integradas às rotinas padrão do <strong>ERP</strong>.",["ADVPL","TOTVS Protheus"]],["Alberflex · expedição e estoque","Gerenciador de Etiquetas","Conferência de entrada de estoque, montagem de carga e expedição integradas ao <strong>Protheus</strong>. A baixa é feita pela etiqueta de cada item, travando <strong>entregas erradas</strong> de móveis enviadas para todo o Brasil.",["Node.js","SQL Server","TOTVS Protheus"]],["Alberflex · uso interno da TI","Tool calling sobre o Protheus","Aplicação com <strong>LLM local</strong> que escolhe, para cada pergunta, a visão certa do banco do <strong>Protheus</strong> a partir de um catálogo em JSON, dando à equipe de TI respostas rápidas sem escrever SQL.",["Qwen3","LLM local","Tool calling"]],["Alberflex · automação","Chamados automáticos","Rotina que identifica itens de pedido sem cadastro e abre automaticamente um chamado no <strong>helpdesk</strong>, tirando do fluxo manual um gargalo recorrente.",["Oracle","Automação","Helpdesk"]],["Alberflex · estrutura de produtos","BOM Explorer","Aplicação full stack que explode a estrutura de produtos com <strong>CTE recursiva</strong> e exibe a árvore hierárquica de componentes em uma interface navegável.",["React","TypeScript","Node.js","mssql"]],["Alberflex · dados","Integração Oracle ↔ SQL Server","Integração e <strong>migração de dados</strong> entre o <strong>ERP</strong> legado em <strong>Oracle</strong> e o <strong>Protheus</strong> em <strong>SQL Server</strong>, incluindo correções de dados em larga escala.",["Oracle","SQL Server","ETL"]],["Unicamp · pesquisa","When Documents Lie","Pesquisa em grupo no IC/Unicamp sobre envenenamento de conhecimento em sistemas <strong>RAG</strong> jurídicos, com um auditor forense para atribuir respostas comprometidas.",["RAG","Segurança de LLMs","Pesquisa"]]];
  const LANGS=['pt-BR','pt-PT','es','en'];
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const base={};document.querySelectorAll('[data-i]').forEach(el=>{base[el.dataset.i]=el.innerHTML;});
  let lang='pt-BR';
  try{const sv=localStorage.getItem('lang');if(LANGS.includes(sv))lang=sv;else{const n=(navigator.language||'').toLowerCase();if(n==='pt-pt')lang='pt-PT';else if(n.startsWith('es'))lang='es';else if(n.startsWith('en'))lang='en';}}catch(e){}
  const root=document.documentElement;
  const nav=document.querySelector('.nav');
  const links=[...document.querySelectorAll('.links a')];
  const burger=nav.querySelector('.burger');
  const langBox=nav.querySelector('.lang'),langBtn=langBox.querySelector('.lang-btn');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const setNavH=()=>root.style.setProperty('--navh',nav.offsetHeight+'px');

  /* idiomas */
  const load=l=>new Promise((ok,ko)=>{if(l==='pt-BR'||I18N[l])return ok();const s=document.createElement('script');s.src='i18n/'+l+'.js?v=20261220';s.async=true;s.onload=ok;s.onerror=ko;document.head.appendChild(s);});
  /* logo da instituição no início do contexto do projeto */
  let rvAdd=()=>{};let lbLabel=()=>{};let ghRender=()=>{};let ytFmt=()=>{};
  /* logos de tecnologias nas listas (destaques, competências e tags dos projetos) */
  const SRV='<svg class="ai" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="7" rx="1.5"/><rect x="3" y="13" width="18" height="7" rx="1.5"/><path d="M7 7.5h.01M7 16.5h.01"/></svg>';
  const TECH={"totvs protheus":"totvs","totvs":"totvs","rm":"totvs","logix":"totvs","advpl":"totvs","oracle":"oracle","sql server":"sqlserver","mssql":"sqlserver","t-sql":"sqlserver","pl/sql":"oracle","node.js":"nodejs","react":"react","typescript":"typescript","java":"java","spring boot":"spring","aws":"aws","qwen3":"qwen",
    "llms & rag":"qwen","llms locais":"qwen","llm local":"qwen","local llm":"qwen","llms locales":"qwen","rag":"qwen","infraestrutura":SRV,"infrastructure":SRV,"infraestructura":SRV};
  const techIcon=k=>{const v=TECH[k];if(!v)return "";return v.startsWith('<')?v:`<img src="img/tech/${v}.svg" alt="" width="16" height="16" loading="lazy" decoding="async">`;};
  const techify=()=>document.querySelectorAll('.stack li,.skills span,.tags span').forEach(el=>{if(el.querySelector('.ti'))return;const ic=[...new Set(el.textContent.split(' · ').map(t=>techIcon(t.trim().toLowerCase())).filter(Boolean))].join('');if(ic)el.insertAdjacentHTML('afterbegin',`<span class="ti">${ic}</span>`);});
  const ORG={Alberflex:["img/logos/alberflex.png",22,32],Unicamp:["img/logos/unicamp.png",94,96]};
  const orgLogo=c=>{const k=Object.keys(ORG).find(k=>c.startsWith(k));if(!k)return "";const [f,w,h]=ORG[k];return `<img src="${f}" alt="" width="${w}" height="${h}" loading="lazy" decoding="async">`;};
  const projHTML=([c,t,d,g])=>`<article class="card"><span class="ctx">${orgLogo(c)}${esc(c)}</span><h3>${esc(t)}</h3><p>${d}</p><div class="tags">${g.map(x=>`<span>${esc(x)}</span>`).join('')}</div></article>`;
  let cardsLang=null;
  const render=l=>{
    lang=l;try{localStorage.setItem('lang',l)}catch(e){}
    root.lang=l;
    const dict=(I18N[l]&&I18N[l].T)||{};
    document.querySelectorAll('[data-i]').forEach(el=>{const k=el.dataset.i;el.innerHTML=(l!=='pt-BR'&&dict[k]!==undefined)?dict[k]:base[k];});
    const yr=document.getElementById('yr');if(yr)yr.textContent=new Date().getFullYear();
    if(cardsLang!==l){cardsLang=l;document.getElementById('cards').innerHTML=(l==='pt-BR'?PROJ_BR:I18N[l].P).map(projHTML).join('');rvAdd(document.querySelectorAll('#cards>.card'));}
    const N=NAMES[l];
    links.forEach(a=>{a.querySelector('span').textContent=N[a.getAttribute('href').slice(1)];});
    langBtn.querySelector('b').textContent=l.toUpperCase();
    langBtn.querySelector('use').setAttribute('href','#f-'+({'pt-BR':'br','pt-PT':'pt','es':'es','en':'gb'})[l]);
    langBtn.setAttribute('aria-label',UI[l].lang);
    langBox.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-checked',b.dataset.lang===l));
    burger.setAttribute('aria-label',nav.classList.contains('open')?UI[l].close:UI[l].open);
    nav.querySelector('.collapse span').textContent=UI[l].collapse;
    lbLabel(l);
    ghRender(l);
    ytFmt(l);
    techify();
    setNavH();
  };
  const apply=l=>load(l).then(()=>render(l),()=>{if(l!=='pt-BR')render('pt-BR');});

  /* menus */
  const setLang=o=>{langBox.classList.toggle('open',o);langBtn.setAttribute('aria-expanded',o);};
  const setMenu=o=>{nav.classList.toggle('open',o);root.classList.toggle('lock',o);burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?UI[lang].close:UI[lang].open);if(o)setLang(false);};
  burger.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
  langBtn.addEventListener('click',e=>{e.stopPropagation();setLang(!langBox.classList.contains('open'));if(langBox.classList.contains('open'))setMenu(false);});
  langBox.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>{apply(b.dataset.lang);setLang(false);langBtn.focus();}));
  document.addEventListener('click',e=>{if(!langBox.contains(e.target))setLang(false);});
  links.forEach(a=>a.addEventListener('click',()=>setMenu(false)));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){setMenu(false);setLang(false);}});
  nav.querySelector('.scrim').addEventListener('click',()=>setMenu(false));
  nav.querySelector('.collapse').addEventListener('click',()=>{setMenu(false);burger.focus();});
  nav.querySelector('.dhead a').addEventListener('click',()=>setMenu(false));
  addEventListener('resize',setNavH);

  /* destaca no menu a seção que está na tela */
  const secs=links.map(a=>document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
  const mark=id=>links.forEach(a=>{const on=a.getAttribute('href')==='#'+id;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)mark(e.target.id);}),{rootMargin:'-35% 0px -60% 0px'});
    secs.forEach(s=>io.observe(s));
  }
  addEventListener('scroll',()=>{if(innerHeight+scrollY>=root.scrollHeight-2)mark(secs[secs.length-1].id);},{passive:true});

  /* mapa */
  const svgM=document.getElementById('world');
  if(svgM){
    const box=svgM.parentElement,tip=box.querySelector('.tip');
    const FULL={x:0,y:0,w:1000,h:640};
    const BB={"BR": [[220.1, 381.4], [427.1, 598.6]], "PT": [[560.8, 163.4], [578.1, 198.6]], "ES": [[562.1, 151.6], [633.7, 205]], "MA": [[521.1, 205.6], [605.3, 293.3]]};
    let vb={...FULL},anim=0;
    const pins=[...svgM.querySelectorAll('.pin')].map(g=>{const m=g.getAttribute('transform').match(/translate\(([-\d.]+) ([-\d.]+)\)/);return {g,x:+m[1],y:+m[2]};});
    const clampV=v=>{const w=Math.min(1000,Math.max(90,v.w)),h=w*.64;return {w,h,x:Math.min(1000-w,Math.max(0,v.x)),y:Math.min(640-h,Math.max(0,v.y))};};
    const draw=()=>{svgM.setAttribute('viewBox',`${vb.x} ${vb.y} ${vb.w} ${vb.h}`);const k=vb.w/(svgM.clientWidth||1000)*1.2;pins.forEach(p=>p.g.setAttribute('transform',`translate(${p.x} ${p.y}) scale(${k})`));};
    const go=(t,ms=700)=>{t=clampV(t);cancelAnimationFrame(anim);if(reduce){vb=t;draw();return;}const a={...vb},t0=performance.now();const step=n=>{const e=Math.min(1,(n-t0)/ms),q=e<.5?2*e*e:1-Math.pow(-2*e+2,2)/2;vb={x:a.x+(t.x-a.x)*q,y:a.y+(t.y-a.y)*q,w:a.w+(t.w-a.w)*q,h:a.h+(t.h-a.h)*q};draw();if(e<1)anim=requestAnimationFrame(step);};anim=requestAnimationFrame(step);};
    const zoomAt=(f,cx,cy)=>{const w=vb.w*f,h=w*.64;go({x:cx-(cx-vb.x)*f,y:cy-(cy-vb.y)*f,w,h},250);};
    const fitBox=(b,pad)=>{let w=Math.max(b[1][0]-b[0][0],(b[1][1]-b[0][1])/.64)+pad*2;const cx=(b[0][0]+b[1][0])/2,cy=(b[0][1]+b[1][1])/2;w=Math.max(w,140);go({x:cx-w/2,y:cy-w*.32,w,h:w*.64});};
    const focus=c=>{if(BB[c])fitBox(BB[c],c==='BR'?40:30);};
    box.querySelectorAll('[data-z]').forEach(bt=>bt.addEventListener('click',()=>{const z=bt.dataset.z;if(z==='in')zoomAt(1/1.5,vb.x+vb.w/2,vb.y+vb.h/2);else if(z==='out')zoomAt(1.5,vb.x+vb.w/2,vb.y+vb.h/2);else if(z==='EU'){const u=['PT','ES','MA'].map(c=>BB[c]);fitBox([[Math.min(...u.map(b=>b[0][0])),Math.min(...u.map(b=>b[0][1]))],[Math.max(...u.map(b=>b[1][0])),Math.max(...u.map(b=>b[1][1]))]],30);}else if(z==='BR')focus('BR');else go(FULL);}));
    const toSvg=(cx,cy)=>{const r=svgM.getBoundingClientRect();return {x:vb.x+(cx-r.left)/r.width*vb.w,y:vb.y+(cy-r.top)/r.height*vb.h};};
    /* zoom pela roda do mouse só com Ctrl/⌘ (ou pinça no trackpad), para não prender a rolagem da página */
    svgM.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();const p=toSvg(e.clientX,e.clientY);zoomAt(e.deltaY>0?1.25:.8,p.x,p.y);},{passive:false});
    let drag=null;
    svgM.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,v:{...vb},moved:false};svgM.setPointerCapture(e.pointerId);});
    svgM.addEventListener('pointermove',e=>{if(!drag)return;const r=svgM.getBoundingClientRect(),dx=(e.clientX-drag.x)/r.width*vb.w,dy=(e.clientY-drag.y)/r.height*vb.h;if(Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y)>4){drag.moved=true;svgM.classList.add('drag');hideTip();}if(drag.moved){cancelAnimationFrame(anim);vb=clampV({x:drag.v.x-dx,y:drag.v.y-dy,w:drag.v.w,h:drag.v.h});draw();}});
    const endDrag=()=>{setTimeout(()=>{drag=null;},0);svgM.classList.remove('drag');};
    svgM.addEventListener('pointerup',endDrag);svgM.addEventListener('pointercancel',endDrag);
    const cards=[...document.querySelectorAll('.md')],tabs=[...document.querySelectorAll('.mtab')];
    const sel=c=>{cards.forEach(k=>k.classList.toggle('on',k.dataset.c===c));tabs.forEach(t=>t.setAttribute('aria-selected',t.dataset.c===c));};
    const hi=c=>{svgM.querySelectorAll('.v').forEach(p=>p.classList.toggle('hi',p.dataset.c===c));};
    const showTip=(c,cx,cy)=>{const card=cards.find(k=>k.dataset.c===c);if(!card)return;const items=[...card.querySelectorAll('li b')].map(x=>`<li>${esc(x.textContent)}</li>`).join('');tip.innerHTML=`<b>${card.querySelector('svg').outerHTML}${esc(card.querySelector('h3').textContent)}</b><ul>${items}</ul>`;const r=box.getBoundingClientRect();let x=cx-r.left+14,y=cy-r.top+14;tip.classList.add('on');const tw=tip.offsetWidth,th=tip.offsetHeight;if(x+tw>r.width-8)x=cx-r.left-tw-14;if(y+th>r.height-8)y=cy-r.top-th-14;tip.style.left=Math.max(8,x)+'px';tip.style.top=Math.max(8,y)+'px';hi(c);};
    const hideTip=()=>{tip.classList.remove('on');hi(null);};
    svgM.addEventListener('pointermove',e=>{if(drag&&drag.moved)return;const t=e.target.closest('.v,.pin');if(t&&e.pointerType==='mouse')showTip(t.dataset.c,e.clientX,e.clientY);else if(e.pointerType==='mouse')hideTip();});
    svgM.addEventListener('pointerleave',()=>{if(!drag)hideTip();});
    svgM.addEventListener('click',e=>{if(drag&&drag.moved)return;const t=e.target.closest('.v,.pin');if(t){sel(t.dataset.c);showTip(t.dataset.c,e.clientX,e.clientY);if(t.classList.contains('pin'))focus(t.dataset.c);}else hideTip();});
    tabs.forEach(t=>t.addEventListener('click',()=>{sel(t.dataset.c);focus(t.dataset.c);hi(t.dataset.c);}));
    new ResizeObserver(draw).observe(svgM);
    draw();
  }

  /* fotos: miniaturas que abrem em tela cheia, com anterior/próxima e Esc para fechar */
  const phs=[...document.querySelectorAll('.ph')];
  if(phs.length&&window.HTMLDialogElement){
    const ico=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
    const lb=document.createElement('dialog');lb.className='lb';
    lb.innerHTML=`<figure><img alt="" decoding="async"><figcaption></figcaption></figure><button class="lb-x" type="button">${ico('M6 6l12 12M18 6 6 18')}</button><button class="lb-p" type="button">${ico('m15 6-6 6 6 6')}</button><button class="lb-n" type="button">${ico('m9 6 6 6-6 6')}</button>`;
    document.body.appendChild(lb);
    const img=lb.querySelector('img'),cap=lb.querySelector('figcaption');let cur=0;
    const show=i=>{cur=(i+phs.length)%phs.length;const b=phs[cur],t=b.querySelector('.cap').textContent;img.src=b.dataset.full;img.alt=t;cap.innerHTML=`<b>0${cur+1} / 0${phs.length}</b>${esc(t)}`;};
    phs.forEach((b,i)=>b.addEventListener('click',()=>{show(i);lb.showModal();root.classList.add('lock');}));
    lb.querySelector('.lb-x').addEventListener('click',()=>lb.close());
    lb.querySelector('.lb-p').addEventListener('click',()=>show(cur-1));
    lb.querySelector('.lb-n').addEventListener('click',()=>show(cur+1));
    lb.addEventListener('click',e=>{if(e.target===lb||e.target.tagName==='FIGURE')lb.close();});
    lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(cur-1);else if(e.key==='ArrowRight')show(cur+1);});
    lb.addEventListener('close',()=>{root.classList.remove('lock');phs[cur].focus();});
    lbLabel=l=>{lb.querySelector('.lb-x').setAttribute('aria-label',UI[l].lbClose);lb.querySelector('.lb-p').setAttribute('aria-label',UI[l].lbPrev);lb.querySelector('.lb-n').setAttribute('aria-label',UI[l].lbNext);};
  }

  /* atividade no GitHub: contribuições públicas desenhadas com as cores do site; guarda por 6 h para não buscar a cada visita */
  const ghBox=document.getElementById('ghcal');
  if(ghBox){
    const user=ghBox.dataset.user,KEY='gh-cal-'+user,svg=ghBox.querySelector('svg'),tot=ghBox.querySelector('.gh-total'),sc=ghBox.querySelector('.gh-scroll');
    let data=null,state='load',ghL='pt-BR';
    try{const c=JSON.parse(localStorage.getItem(KEY)||'null');if(c&&c.d){data=c.d;if(Date.now()-c.t<6*36e5)state='ok';}}catch(e){}
    const skel=()=>{const out=[],t=new Date();t.setHours(12,0,0,0);const s=new Date(t);s.setDate(s.getDate()-364-s.getDay());for(const d=new Date(s);d<=t;d.setDate(d.getDate()+1))out.push({date:d.toISOString().slice(0,10),count:0,level:0});return out;};
    const draw=l=>{
      ghL=l;const u=UI[l],days=data?data.contributions:skel(),fmt=new Intl.DateTimeFormat(l,{day:'numeric',month:'short',year:'numeric'}),mon=new Intl.DateTimeFormat(l,{month:'short'}),wd=new Intl.DateTimeFormat(l,{weekday:'short'});
      const S=13,X=30,Y=16,d0=new Date(days[0].date+'T12:00').getDay();
      let cells='',labels='',lastM=-1;
      days.forEach((d,i)=>{const k=i+d0,c=Math.floor(k/7),r=k%7,dt=new Date(d.date+'T12:00');
        if(r===0||i===0){const m=dt.getMonth();if(m!==lastM&&dt.getDate()<=7&&c>0){labels+=`<text x="${X+c*S}" y="10">${esc(mon.format(dt).replace('.',''))}</text>`;}if(dt.getDate()<=7)lastM=m;}
        const n=d.count;cells+=`<rect class="gl${Math.min(4,d.level|0)}" x="${X+c*S}" y="${Y+r*S}" width="10" height="10" rx="2"><title>${n} ${n===1?u.ghOne:u.ghMany} · ${esc(fmt.format(dt))}</title></rect>`;});
      [1,3,5].forEach(r=>{labels+=`<text x="0" y="${Y+r*S+8.5}">${esc(wd.format(new Date(2024,0,r,12)).replace('.',''))}</text>`;});
      const cols=Math.ceil((days.length+d0)/7);
      svg.setAttribute('viewBox',`0 0 ${X+cols*S+12} ${Y+7*S}`);svg.innerHTML=labels+cells;
      tot.textContent=state==='fail'&&!data?u.ghFail:data?u.ghTotal.replace('{n}',(data.total.lastYear||0).toLocaleString(l)):u.ghLoad;
      sc.scrollLeft=sc.scrollWidth;
    };
    ghRender=draw;
    if(state!=='ok')fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(user)}?y=last`).then(r=>r.ok?r.json():Promise.reject(r.status)).then(d=>{if(!d||!Array.isArray(d.contributions)||!d.contributions.length)throw 0;data=d;state='ok';try{localStorage.setItem(KEY,JSON.stringify({t:Date.now(),d}));}catch(e){}draw(ghL);}).catch(()=>{state='fail';draw(ghL);});
  }

  /* números do canal no YouTube: valores fixos na página, formatados no idioma e com contagem ao aparecer na tela */
  const ytBox=document.getElementById('youtube');
  if(ytBox){
    const nums=[...ytBox.querySelectorAll('[data-n]')];let ytL='pt-BR',k=1;
    const put=()=>nums.forEach(el=>{el.textContent=Math.round(+el.dataset.n*k).toLocaleString(ytL);});
    ytFmt=l=>{ytL=l;put();};
    const grid=document.getElementById('ytStats');
    if(grid&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver' in window){
      k=0;put();
      const o=new IntersectionObserver(es=>{if(!es.some(e=>e.isIntersecting))return;o.disconnect();const t0=performance.now();
        const step=t=>{const p=Math.min(1,(t-t0)/1400);k=1-Math.pow(1-p,3);put();if(p<1)requestAnimationFrame(step);};requestAnimationFrame(step);},{threshold:.5});
      o.observe(grid);
    }
    /* números atualizados todo dia pelo GitHub Actions em data/stats.json; sem o arquivo, ficam os da página */
    if(location.protocol!=='file:')fetch('data/stats.json',{cache:'no-cache'}).then(r=>r.ok?r.json():Promise.reject(r.status)).then(d=>{
      const set=(el,v)=>{if(el&&Number.isFinite(+v))el.dataset.n=+v;};
      const q=k=>ytBox.querySelector(`[data-yt="${k}"]`);
      set(q('total'),d.total);set(q('vc'),d.videos&&d.videos.count);set(q('vv'),d.videos&&d.videos.views);set(q('sc'),d.shorts&&d.shorts.count);set(q('sv'),d.shorts&&d.shorts.views);
      ytBox.querySelectorAll('.ytop a[data-top]').forEach(a=>{const t=d[a.dataset.top]&&d[a.dataset.top].top;if(!t||!t.id)return;
        if(a.dataset.id!==t.id){a.dataset.id=t.id;a.href=(a.dataset.top==='shorts'?'https://www.youtube.com/shorts/':'https://www.youtube.com/watch?v=')+encodeURIComponent(t.id);a.querySelector('.t').textContent=t.title;}
        set(a.querySelector('em[data-n]'),t.views);});
      put();
    }).catch(()=>{});
  }

  /* rolagem suave: os blocos surgem ao entrar na tela, e uma linha dourada marca o progresso */
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver' in window){
    const io=new IntersectionObserver(es=>{let i=0;es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;el.style.setProperty('--d',Math.min(i++,5)*80+'ms');el.classList.add('in');io.unobserve(el);const done=ev=>{if(ev.target!==el||ev.propertyName!=='opacity')return;el.removeEventListener('transitionend',done);el.classList.remove('rv','in');el.style.removeProperty('--d');};el.addEventListener('transitionend',done);});},{rootMargin:'0px 0px -8% 0px'});
    rvAdd=els=>els.forEach(el=>{el.classList.remove('in');el.classList.add('rv');io.observe(el);});
    const GROUP='.tl,#cards,.tk,.list,.certs,.facts,.sched';
    const els=[...document.querySelectorAll('.me,.hero-main>*,.sec-head')];
    document.querySelectorAll('.sec-body').forEach(b=>[...b.children].forEach(c=>{if(c.matches(GROUP))els.push(...c.children);else els.push(c);}));
    rvAdd(els);
    const bar=document.createElement('span');bar.className='progress';bar.setAttribute('aria-hidden','true');nav.appendChild(bar);
    let tick=false;const prog=()=>{tick=false;const h=document.documentElement.scrollHeight-innerHeight;bar.style.transform=`scaleX(${h>0?Math.min(1,scrollY/h):0})`;};
    addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(prog);}},{passive:true});addEventListener('resize',prog);prog();
  }

  apply(lang);
  if(document.fonts)document.fonts.ready.then(setNavH);
}
