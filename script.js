{
  const I18N=window.I18N=window.I18N||{};
  const NAMES={"pt-BR": {"grafo": "Grafo", "inicio": "Início", "sobre": "Sobre", "trajetoria": "Trajetória", "internacional": "Internacional", "projetos": "Projetos", "formacao": "Formação", "youtube": "YouTube", "contato": "Contato", "palestras": "Palestras", "mapa": "Mapa"}, "pt-PT": {"grafo": "Grafo", "inicio": "Início", "sobre": "Sobre", "trajetoria": "Percurso", "internacional": "Internacional", "projetos": "Projetos", "formacao": "Formação", "youtube": "YouTube", "contato": "Contacto", "palestras": "Palestras", "mapa": "Mapa"}, "es": {"grafo": "Grafo", "inicio": "Inicio", "sobre": "Sobre mí", "trajetoria": "Trayectoria", "internacional": "Internacional", "projetos": "Proyectos", "formacao": "Formación", "youtube": "YouTube", "contato": "Contacto", "palestras": "Charlas", "mapa": "Mapa"}, "en": {"grafo": "Graph", "inicio": "Home", "sobre": "About", "trajetoria": "Career", "internacional": "International", "projetos": "Projects", "formacao": "Education", "youtube": "YouTube", "contato": "Contact", "palestras": "Talks", "mapa": "Map"}};
  const UI={"pt-BR": {"ghTotal": "{n} contribuições nos últimos 12 meses", "ghOne": "contribuição", "ghMany": "contribuições", "ghLoad": "Carregando…", "ghFail": "Não foi possível carregar agora", "lbClose": "Fechar", "lbPrev": "Foto anterior", "lbNext": "Próxima foto", "collapse": "Recolher menu", "open": "Abrir menu", "close": "Fechar menu", "lang": "Idioma", "pager": "Navegação entre páginas"}, "pt-PT": {"ghTotal": "{n} contribuições nos últimos 12 meses", "ghOne": "contribuição", "ghMany": "contribuições", "ghLoad": "A carregar…", "ghFail": "Não foi possível carregar agora", "lbClose": "Fechar", "lbPrev": "Fotografia anterior", "lbNext": "Fotografia seguinte", "collapse": "Recolher menu", "open": "Abrir menu", "close": "Fechar menu", "lang": "Idioma", "pager": "Navegação entre páginas"}, "es": {"ghTotal": "{n} contribuciones en los últimos 12 meses", "ghOne": "contribución", "ghMany": "contribuciones", "ghLoad": "Cargando…", "ghFail": "No se pudo cargar ahora", "lbClose": "Cerrar", "lbPrev": "Foto anterior", "lbNext": "Foto siguiente", "collapse": "Contraer menú", "open": "Abrir menú", "close": "Cerrar menú", "lang": "Idioma", "pager": "Navegación entre páginas"}, "en": {"ghTotal": "{n} contributions in the last year", "ghOne": "contribution", "ghMany": "contributions", "ghLoad": "Loading…", "ghFail": "Couldn't load right now", "lbClose": "Close", "lbPrev": "Previous photo", "lbNext": "Next photo", "collapse": "Collapse menu", "open": "Open menu", "close": "Close menu", "lang": "Language", "pager": "Page navigation"}};
  const PROJ_BR=[["Alberflex · TOTVS Protheus","Customizações em ADVPL","Desenvolvimento de customizações em <strong>ADVPL</strong> que estendem o <strong>Protheus</strong> para atender às regras e aos processos da Alberflex, integradas às rotinas padrão do <strong>ERP</strong>.",["ADVPL","TOTVS Protheus"]],["Alberflex · expedição e estoque","Gerenciador de Etiquetas","Conferência de entrada de estoque, montagem de carga e expedição integradas ao <strong>Protheus</strong>. A baixa é feita pela etiqueta de cada item, travando <strong>entregas erradas</strong> de móveis enviadas para todo o Brasil.",["Node.js","SQL Server","TOTVS Protheus"]],["Alberflex · uso interno da TI","Tool calling sobre o Protheus","Aplicação com <strong>LLM local</strong> que escolhe, para cada pergunta, a visão certa do banco do <strong>Protheus</strong> a partir de um catálogo em JSON, dando à equipe de TI respostas rápidas sem escrever SQL.",["Qwen3","LLM local","Tool calling"]],["Alberflex · base de conhecimento da TI","Assistente de IA com RAG","Assistente que roda <strong>localmente</strong> (Qwen3:4B via <strong>Ollama</strong>) e indexa a documentação técnica da TI e as visões de dados do <strong>ERP</strong>, reunindo o conhecimento técnico em consultas por linguagem natural.",["Qwen3","Ollama","RAG"]],["Alberflex · automação","Chamados automáticos","Rotina que identifica itens de pedido sem cadastro e abre automaticamente um chamado no <strong>helpdesk</strong>, tirando do fluxo manual um gargalo recorrente.",["Oracle","Automação","Helpdesk"]],["Alberflex · estrutura de produtos","BOM Explorer","Aplicação full stack que explode a estrutura de produtos com <strong>CTE recursiva</strong> e exibe a árvore hierárquica de componentes em uma interface navegável.",["React","TypeScript","Node.js","mssql"]],["Alberflex · dados","Integração Oracle ↔ SQL Server","Integração e <strong>migração de dados</strong> entre o <strong>ERP</strong> legado em <strong>Oracle</strong> e o <strong>Protheus</strong> em <strong>SQL Server</strong>, incluindo correções de dados em larga escala.",["Oracle","SQL Server","ETL"]],["Unicamp · pesquisa","When Documents Lie","Pesquisa em grupo no IC/Unicamp sobre envenenamento de conhecimento em sistemas <strong>RAG</strong> jurídicos, com um auditor forense para atribuir respostas comprometidas.",["RAG","Segurança de LLMs","Pesquisa"]]];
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
  const load=l=>new Promise((ok,ko)=>{if(l==='pt-BR'||I18N[l])return ok();const s=document.createElement('script');s.src='i18n/'+l+'.js?v=20261233';s.async=true;s.onload=ok;s.onerror=ko;document.head.appendChild(s);});
  /* logo da instituição no início do contexto do projeto */
  let rvAdd=()=>{};let lbLabel=()=>{};let ghRender=()=>{};let ytFmt=()=>{};let vFmt=()=>{};let kgRender=()=>{};
  /* logos de tecnologias nas listas (destaques, competências e tags dos projetos) */
  const SRV='<svg class="ai" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="7" rx="1.5"/><rect x="3" y="13" width="18" height="7" rx="1.5"/><path d="M7 7.5h.01M7 16.5h.01"/></svg>';
  const TECH={"totvs protheus":"totvs","totvs":"totvs","rm":"totvs","logix":"totvs","advpl":"totvs","oracle":"oracle","sql server":"sqlserver","mssql":"sqlserver","t-sql":"sqlserver","pl/sql":"oracle","node.js":"nodejs","react":"react","typescript":"typescript","java":"java","spring boot":"spring","aws":"aws","qwen3":"qwen",
    "llms & rag":"qwen","llms locais":"qwen","llm local":"qwen","local llm":"qwen","llms locales":"qwen","rag":"qwen","tool calling":"qwen","infraestrutura":SRV,"infrastructure":SRV,"infraestructura":SRV};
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
    langBtn.querySelector('.fl').src='img/flags/'+({'pt-BR':'br','pt-PT':'pt','es':'es','en':'gb'})[l]+'.png';
    langBtn.setAttribute('aria-label',UI[l].lang);
    langBox.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-checked',b.dataset.lang===l));
    burger.setAttribute('aria-label',nav.classList.contains('open')?UI[l].close:UI[l].open);
    nav.querySelector('.collapse span').textContent=UI[l].collapse;
    lbLabel(l);
    ghRender(l);
    ytFmt(l);
    vFmt(l);
    kgRender(l);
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

  /* fotos da viagem: os botões de país mostram só as fotos daquele país */
  const pf=[...document.querySelectorAll('.places button')];
  pf.forEach(b=>b.addEventListener('click',()=>{pf.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));document.querySelectorAll('.gallery .ph').forEach(ph=>{ph.hidden=ph.dataset.c!==b.dataset.c;});}));

  /* fotos: miniaturas que abrem em tela cheia, com anterior/próxima e Esc para fechar */
  const phs=[...document.querySelectorAll('.ph')];
  if(phs.length&&window.HTMLDialogElement){
    const ico=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
    const lb=document.createElement('dialog');lb.className='lb';
    lb.innerHTML=`<figure><img alt="" decoding="async"><figcaption></figcaption></figure><button class="lb-x" type="button">${ico('M6 6l12 12M18 6 6 18')}</button><button class="lb-p" type="button">${ico('m15 6-6 6 6 6')}</button><button class="lb-n" type="button">${ico('m9 6 6 6-6 6')}</button>`;
    document.body.appendChild(lb);
    const img=lb.querySelector('img'),cap=lb.querySelector('figcaption'),two=n=>String(n).padStart(2,'0');let cur=0,set=phs;
    const show=i=>{cur=(i+set.length)%set.length;const b=set[cur],t=b.querySelector('.cap').textContent;img.src=b.dataset.full;img.alt=t;cap.innerHTML=`<b>${two(cur+1)} / ${two(set.length)}</b>${esc(t)}`;};
    phs.forEach(b=>b.addEventListener('click',()=>{set=phs.filter(x=>!x.hidden);show(set.indexOf(b));lb.showModal();root.classList.add('lock');}));
    lb.querySelector('.lb-x').addEventListener('click',()=>lb.close());
    lb.querySelector('.lb-p').addEventListener('click',()=>show(cur-1));
    lb.querySelector('.lb-n').addEventListener('click',()=>show(cur+1));
    lb.addEventListener('click',e=>{if(e.target===lb||e.target.tagName==='FIGURE')lb.close();});
    lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(cur-1);else if(e.key==='ArrowRight')show(cur+1);});
    lb.addEventListener('close',()=>{root.classList.remove('lock');set[cur].focus();});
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
    let ytL='pt-BR',k=1;const grid=document.getElementById('ytStats');
    /* só os totais fazem a contagem animada; os demais números aparecem já no valor final */
    const hlYt=document.querySelector('.hl [data-hl="yt"]');
    const put=()=>[...ytBox.querySelectorAll('[data-n]'),...(hlYt?[hlYt]:[])].forEach(el=>{el.textContent=Math.round(+el.dataset.n*(grid&&grid.contains(el)?k:1)).toLocaleString(ytL);});
    /* datas dos vídeos recentes no formato do idioma, no fuso de Brasília */
    const dates=()=>{let f;try{f=new Intl.DateTimeFormat(ytL,{day:'numeric',month:'short',year:'numeric',timeZone:'America/Sao_Paulo'});}catch(e){return;}
      ytBox.querySelectorAll('.yl time[datetime]').forEach(t=>{const d=new Date(t.getAttribute('datetime'));if(!isNaN(d))t.textContent=f.format(d);});};
    ytFmt=l=>{ytL=l;put();dates();};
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
      set(q('total'),d.total);set(hlYt,d.total);set(q('vc'),d.videos&&d.videos.count);set(q('vv'),d.videos&&d.videos.views);set(q('sc'),d.shorts&&d.shorts.count);set(q('sv'),d.shorts&&d.shorts.views);
      ytBox.querySelectorAll('.ytop a[data-top]').forEach(a=>{const t=d[a.dataset.top]&&d[a.dataset.top].top;if(!t||!t.id)return;
        if(a.dataset.id!==t.id){a.dataset.id=t.id;a.href=(a.dataset.top==='shorts'?'https://www.youtube.com/shorts/':'https://www.youtube.com/watch?v=')+encodeURIComponent(t.id);a.querySelector('.t').textContent=t.title;}
        set(a.querySelector('em[data-n]'),t.views);});
      /* vídeos mais recentes: refaz os cartões só se a lista mudou */
      const box=document.getElementById('ytLatest'),L=Array.isArray(d.latest)?d.latest.filter(v=>v&&/^[\w-]{6,20}$/.test(v.id)):[];
      if(box&&L.length){
        const ids=L.map(v=>v.id).join(),cur=[...box.querySelectorAll('.yl')].map(a=>a.dataset.id).join();
        if(ids!==cur){const lbl=(ytBox.querySelector('[data-i="yt5"]')||{}).innerHTML||'';
          box.innerHTML=L.map(v=>`<a class="yl" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener" data-id="${v.id}"><span class="yl-img"><img src="https://i.ytimg.com/vi/${v.id}/mqdefault.jpg" alt="" width="320" height="180" loading="lazy" decoding="async"></span><span class="yl-t">${esc(v.title||'')}</span><span class="yl-k"><time datetime="${esc(v.published||'')}"></time><span class="sep"> · </span><em data-n="0"></em> <i data-i="yt5">${lbl}</i></span></a>`).join('');}
        box.querySelectorAll('.yl').forEach((a,i)=>set(a.querySelector('em[data-n]'),L[i].views));
      }
      put();dates();
    }).catch(()=>{});
  }

  /* visitas do site: data/visits.json, gerado todo dia pelo GitHub Actions a partir do GoatCounter; sem o arquivo, o bloco fica escondido */
  const vBox=document.getElementById('visits');
  if(vBox&&location.protocol!=='file:'){
    let vd=null,vl='pt-BR';
    const draw=l=>{if(!vd)return;vl=l;const nf=n=>(+n||0).toLocaleString(l),q=k=>vBox.querySelector(`[data-v="${k}"]`);
      q('total').textContent=nf(vd.total);q('last30').textContent=nf(vd.last30);q('countries').textContent=nf(vd.countries&&vd.countries.count);
      let dn=null;try{dn=new Intl.DisplayNames([l],{type:'region'});}catch(e){}
      const bars=(ul,rows)=>{const max=Math.max(1,...rows.map(r=>r.n));
        ul.innerHTML=rows.map(r=>`<li><span class="vn">${esc(r.name)}</span><span class="vc">${nf(r.n)}</span><i style="width:${(r.n/max*100).toFixed(1)}%"></i></li>`).join('');};
      bars(q('c-list'),((vd.countries&&vd.countries.top)||[]).map(c=>{let n=c.id;try{n=(dn&&dn.of(c.id))||c.id;}catch(e){}return{name:n,n:c.count};}));
    };
    vFmt=l=>{vl=l;draw(l);};
    fetch('data/visits.json',{cache:'no-cache'}).then(r=>r.ok?r.json():Promise.reject(r.status)).then(d=>{if(!d||!(+d.total>0))return;vd=d;vBox.hidden=false;draw(vl);}).catch(()=>{});
  }

  /* grafo da carreira: o currículo em texto vira um grafo de conhecimento conforme a rolagem
     etapas: 0 documento · 1 entidades marcadas · 2 nós e ligações */
  const kgSec=document.getElementById('grafo');
  if(kgSec){
    const KG={
      'pt-BR':{doc:`# {me|Gustavo Rocha} · Analista de TI
## Experiência
Na {alb|Alberflex} (2025–2026), participei da implantação do {prot|TOTVS Protheus} com a {totvs|TOTVS Brasil}, para mais de 300 usuários.
Adequei o {logix|TOTVS Logix} à {rt|reforma tributária de 2026}.
Migrei dados do {ora|Oracle} para o {sql|SQL Server}.
Criei o {etq|Gerenciador de Etiquetas} em {react|React e Node.js} e um assistente com {rag|RAG} local usando {qwen|Qwen3}.
## Formação
Pós em Full Stack na {fiap|FIAP} e IA no {isep|ISEP}, no Porto.
Aluno especial na {uni|Unicamp}, pesquisando {rag|RAG} e LLMs.
## Canal
Vídeos sobre TI, carreira e IA no {yt|YouTube}.`,
        e:{worked:'trabalhou_em',impl:'implantou',with:'com',uses:'usa',adapt:'adequado_à',migr:'migrado_para',runs:'roda_em',built:'criou',stack:'feito_em',studied:'estudou_em',research:'pesquisa',special:'aluno_especial',hosts:'apresenta'}},
      'pt-PT':{doc:`# {me|Gustavo Rocha} · Analista de TI
## Experiência
Na {alb|Alberflex} (2025–2026), participei na implementação do {prot|TOTVS Protheus} com a {totvs|TOTVS Brasil}, para mais de 300 utilizadores.
Adaptei o {logix|TOTVS Logix} à {rt|reforma tributária de 2026}.
Migrei dados do {ora|Oracle} para o {sql|SQL Server}.
Criei o {etq|Gestor de Etiquetas} em {react|React e Node.js} e um assistente com {rag|RAG} local a usar o {qwen|Qwen3}.
## Formação
Pós-graduação em Full Stack na {fiap|FIAP} e IA no {isep|ISEP}, no Porto.
Aluno especial na {uni|Unicamp}, a investigar {rag|RAG} e LLMs.
## Canal
Vídeos sobre TI, carreira e IA no {yt|YouTube}.`,
        e:{worked:'trabalhou_em',impl:'implementou',with:'com',uses:'usa',adapt:'adaptado_à',migr:'migrado_para',runs:'corre_em',built:'criou',stack:'feito_em',studied:'estudou_em',research:'investiga',special:'aluno_especial',hosts:'apresenta'}},
      en:{doc:`# {me|Gustavo Rocha} · IT Analyst
## Experience
At {alb|Alberflex} (2025–2026), I helped deploy {prot|TOTVS Protheus} with {totvs|TOTVS Brasil} for more than 300 users.
I adapted {logix|TOTVS Logix} to the {rt|2026 tax reform}.
I migrated data from {ora|Oracle} to {sql|SQL Server}.
I built the {etq|Label Manager} with {react|React and Node.js} and an assistant using local {rag|RAG} with {qwen|Qwen3}.
## Education
Postgrad in Full Stack at {fiap|FIAP} and AI at {isep|ISEP}, in Porto.
Special student at {uni|Unicamp}, researching {rag|RAG} and LLMs.
## Channel
Videos on IT, careers and AI on {yt|YouTube}.`,
        e:{worked:'worked_at',impl:'deployed',with:'with',uses:'uses',adapt:'adapted_to',migr:'migrated_to',runs:'runs_on',built:'built',stack:'built_with',studied:'studied_at',research:'researches',special:'special_student',hosts:'hosts'}},
      es:{doc:`# {me|Gustavo Rocha} · Analista de TI
## Experiencia
En {alb|Alberflex} (2025–2026), participé en la implantación de {prot|TOTVS Protheus} con {totvs|TOTVS Brasil}, para más de 300 usuarios.
Adecué {logix|TOTVS Logix} a la {rt|reforma tributaria de 2026}.
Migré datos de {ora|Oracle} a {sql|SQL Server}.
Creé el {etq|Gestor de Etiquetas} en {react|React y Node.js} y un asistente con {rag|RAG} local usando {qwen|Qwen3}.
## Formación
Posgrado en Full Stack en {fiap|FIAP} e IA en el {isep|ISEP}, en Oporto.
Alumno especial en la {uni|Unicamp}, investigando {rag|RAG} y LLMs.
## Canal
Videos sobre TI, carrera e IA en {yt|YouTube}.`,
        e:{worked:'trabajó_en',impl:'implantó',with:'con',uses:'usa',adapt:'adecuado_a',migr:'migrado_a',runs:'corre_en',built:'creó',stack:'hecho_en',studied:'estudió_en',research:'investiga',special:'alumno_especial',hosts:'presenta'}}
    };
    const EDGES=[['me','alb','worked'],['alb','prot','impl'],['prot','totvs','with'],['alb','logix','uses'],['logix','rt','adapt'],['ora','sql','migr'],['prot','sql','runs'],
      ['me','etq','built'],['etq','react','stack'],['me','rag','built'],['rag','qwen','uses'],['me','fiap','studied'],['me','isep','studied'],['me','uni','special'],['uni','rag','research'],['me','yt','hosts']];
    /* posição de cada nó: largo (desktop) e alto (celular); o rótulo fica à direita do ponto */
    const LAY={
      wide:{w:640,h:480,fs:13,lh:24,tx:34,pos:{me:[230,250],alb:[370,185],prot:[460,108],totvs:[350,34],sql:[520,212],ora:[530,300],logix:[240,112],rt:[96,46],etq:[322,338],react:[392,420],rag:[160,372],qwen:[70,440],uni:[40,322],isep:[34,236],fiap:[70,156],yt:[250,450]}},
      tall:{w:320,h:500,fs:12,lh:21,tx:22,el:10.5,
        /* onde fica o rótulo de cada ligação, de 0 (origem) a 1 (destino), na ordem de EDGES; ajustado para nenhum texto encostar em outro */
        lt:[.5,.46,.5,.5,.5,.5,.49,.47,.5,.42,.5,.74,.5,.59,.53,.46],
        pos:{me:[122,267],alb:[159,174],prot:[196,88],totvs:[212,41],sql:[233,156],ora:[236,270],logix:[70,92],rt:[6,16],etq:[136,340],react:[160,424],rag:[48,412],qwen:[20,466],uni:[13,332],isep:[10,190],fiap:[24,140],yt:[96,488]}}
    };
    const svg=kgSec.querySelector('.kg-svg'),sr=kgSec.querySelector('.kg-sr'),track=kgSec.querySelector('.kg-track'),sticky=kgSec.querySelector('.kg-sticky');
    const steps=[...kgSec.querySelectorAll('.kg-step')],pills=[...kgSec.querySelectorAll('.kg-pills button')];
    const NS='http://www.w3.org/2000/svg',mk=(t,a={},p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;};
    const mq=matchMedia('(max-width: 899px)');
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window);
    let kl=null,step=0,nodes={},ghosts=[];
    if(still){kgSec.classList.add('static');step=2;}

    /* quebra as linhas do documento sem cortar o nome de uma entidade */
    const wrapLine=(line,max)=>{
      const chunks=line.replace(/\{[^}]*\}/g,m=>m.replace(/ /g,'\u0001')).split(' ');
      const len=c=>c.replace(/\{(\w+)\|([^}]*)\}/g,'$2').length;
      const out=[];let cur='';
      for(const c of chunks){const t=cur?cur+' '+c:c;if(cur&&len(t)>max){out.push(cur);cur=c;}else cur=t;}
      if(cur)out.push(cur);
      return out.map(l=>l.replace(/\u0001/g,' '));
    };
    const place=(g,x,y)=>{g.style.transform=`translate(${x}px,${y}px)`;};

    const build=()=>{
      const L=LAY[mq.matches?'tall':'wide'],D=KG[kl]||KG['pt-BR'],P=L.pos;
      svg.setAttribute('viewBox',`0 0 ${L.w} ${L.h}`);svg.innerHTML='';nodes={};ghosts=[];
      const gHl=mk('g',{class:'kg-hl'},svg),gDoc=mk('g',{class:'kg-doc'},svg),gEdges=mk('g',{class:'kg-edges'},svg),gNodes=mk('g',{class:'kg-nodes'},svg);
      /* documento: linhas numeradas, entidades marcadas */
      const cw=L.fs*.6,max=Math.floor((L.w-L.tx-4)/cw),rows=[];
      D.doc.split('\n').forEach((line,i)=>{const head=line.startsWith('#');wrapLine(line,max).forEach((w,j)=>rows.push({t:w,head,n:j?'':String(i+1)}));});
      const y0=Math.max(L.fs+4,(L.h-rows.length*L.lh)/2+L.fs);
      const occ=[];
      rows.forEach((r,i)=>{
        const y=y0+i*L.lh;
        if(r.n)mk('text',{x:L.tx-12,y,'text-anchor':'end','font-size':L.fs-1,class:'kg-ln'},gDoc).textContent=r.n;
        const t=mk('text',{x:L.tx,y,'font-size':L.fs,class:'kg-line'},gDoc);let ci=0;
        r.t.split(/(\{\w+\|[^}]*\})/).forEach(part=>{if(!part)return;const m=part.match(/^\{(\w+)\|([^}]*)\}$/);
          const sp=mk('tspan',{},t);sp.textContent=m?m[2]:part;
          if(m){sp.setAttribute('class','ent');occ.push({id:m[1],label:m[2],t,ci,n:m[2].length,y});}else if(r.head)sp.setAttribute('class','h');
          ci+=(m?m[2]:part).length;});
      });
      /* posição real de cada entidade no texto (mede a fonte carregada; sem ela, usa a largura média) */
      occ.forEach(o=>{let x=L.tx+o.ci*cw,w=o.n*cw;try{x=L.tx+(o.ci?o.t.getSubStringLength(0,o.ci):0);w=o.t.getSubStringLength(o.ci,o.n);}catch(e){}o.x=x;o.w=w;
        mk('rect',{x:x-2,y:o.y-L.fs+1,width:w+4,height:L.fs+5,rx:3},gHl);});
      /* ligações */
      EDGES.forEach(([a,b,k],i)=>{const [x1,y1]=P[a],[x2,y2]=P[b],g=mk('g',{'data-a':a,'data-b':b},gEdges);
        const len=Math.hypot(x2-x1,y2-y1);const ln=mk('line',{x1,y1,x2,y2},g);ln.style.setProperty('--len',len.toFixed(1));g.style.setProperty('--d',(.35+i*.04).toFixed(2)+'s');
        const t=(L.lt&&L.lt[i])||.5,tx=mk('text',{x:x1+(x2-x1)*t,y:y1+(y2-y1)*t+3,'text-anchor':'middle','font-size':L.el||9},g);tx.textContent=D.e[k];});
      /* nós: começam sobre o texto da entidade e viajam até a posição no grafo */
      const seen={};
      occ.forEach(o=>{const first=!seen[o.id];seen[o.id]=1;
        const g=mk('g',{class:first?'kg-node':'kg-ghost','data-id':o.id},gNodes);
        if(first)mk('circle',{r:o.id==='me'?5.5:3.6},g);
        mk('text',{x:9,y:4,'font-size':L.fs},g).textContent=o.label;
        g._doc=[o.x-9,o.y-4];g._graph=P[o.id];
        if(first){nodes[o.id]=g;if(o.id==='me')g.classList.add('me');}else ghosts.push(g);});
      /* para leitores de tela: as relações em texto */
      sr.innerHTML=EDGES.map(([a,b,k])=>`<li>${esc(nodes[a]?nodes[a].textContent:a)} — ${esc(D.e[k].replace(/_/g,' '))} — ${esc(nodes[b]?nodes[b].textContent:b)}</li>`).join('');
      /* passar o mouse num nó acende os vizinhos */
      Object.entries(nodes).forEach(([id,g])=>{
        g.addEventListener('pointerenter',()=>{if(step<2)return;svg.classList.add('hov');g.classList.add('h');
          svg.querySelectorAll('.kg-edges g').forEach(e=>{if(e.dataset.a===id||e.dataset.b===id){e.classList.add('h');const o=e.dataset.a===id?e.dataset.b:e.dataset.a;nodes[o]&&nodes[o].classList.add('h');}});});
        g.addEventListener('pointerleave',()=>{svg.classList.remove('hov');svg.querySelectorAll('.h').forEach(e=>e.classList.remove('h'));});
      });
      apply(true);
    };

    const apply=instant=>{
      if(instant)svg.classList.add('instant');
      svg.dataset.step=step;
      const g2=step>=2;
      Object.values(nodes).forEach(g=>place(g,...(g2?g._graph:g._doc)));
      ghosts.forEach(g=>place(g,...(g2?g._graph:g._doc)));
      steps.forEach((s,i)=>s.classList.toggle('on',i===step));
      pills.forEach((b,i)=>b.setAttribute('aria-pressed',i===step));
      if(instant){svg.getBoundingClientRect();requestAnimationFrame(()=>svg.classList.remove('instant'));}
    };
    const go=s=>{s=Math.max(0,Math.min(2,s));if(s===step)return;step=s;apply(false);};

    /* a rolagem dentro da seção escolhe a etapa */
    const span=()=>Math.max(1,track.offsetHeight-sticky.offsetHeight);
    const onScroll=()=>{if(still)return;const top=track.getBoundingClientRect().top-(parseFloat(getComputedStyle(sticky).top)||0);
      const p=Math.min(.9999,Math.max(0,-top/span()));go(Math.floor(p*3));};
    if(!still)addEventListener('scroll',onScroll,{passive:true});
    pills.forEach((b,i)=>b.addEventListener('click',()=>{
      if(still){go(i);return;}
      const y=track.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(sticky).top)||0)+span()*(i+.5)/3;
      scrollTo({top:y,behavior:'smooth'});}));

    kgRender=l=>{if(l===kl)return;kl=l;build();};
    mq.addEventListener('change',()=>{if(kl)build();});
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(kl)build();});
  }

  /* abertura com o nome: some sozinha em ~2,7 s, ou antes com clique, tecla ou rolagem */
  if(root.classList.contains('intro-on')){
    try{sessionStorage.setItem('intro','1');}catch(e){}
    let done=false;const end=fast=>{if(done)return;done=true;if(fast){root.classList.add('intro-skip');setTimeout(()=>root.classList.remove('intro-on','intro-skip'),480);}else root.classList.remove('intro-on');
      ['pointerdown','keydown','wheel','touchstart'].forEach(t=>removeEventListener(t,skip));};
    const skip=()=>end(true);
    ['pointerdown','keydown','wheel','touchstart'].forEach(t=>addEventListener(t,skip,{passive:true}));
    setTimeout(()=>end(false),2750);
  }

  /* rolagem suave: os blocos surgem ao entrar na tela, e uma linha dourada marca o progresso */
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver' in window){
    const io=new IntersectionObserver(es=>{let i=0;es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;el.style.setProperty('--d',Math.min(i++,5)*80+'ms');el.classList.add('in');io.unobserve(el);const done=ev=>{if(ev.target!==el||ev.propertyName!=='opacity')return;el.removeEventListener('transitionend',done);el.classList.remove('rv','in');el.style.removeProperty('--d');};el.addEventListener('transitionend',done);});},{rootMargin:'0px 0px -8% 0px'});
    rvAdd=els=>els.forEach(el=>{el.classList.remove('in');el.classList.add('rv');io.observe(el);});
    const GROUP='.tl,#cards,.tk,.list,.certs,.facts,.sched,.hl';
    const els=[...document.querySelectorAll('.me,.hero-main>*,.sec-head')];
    document.querySelectorAll('.sec-body').forEach(b=>[...b.children].forEach(c=>{if(c.matches(GROUP))els.push(...c.children);else els.push(c);}));
    rvAdd(els);
    const bar=document.createElement('span');bar.className='progress';bar.setAttribute('aria-hidden','true');nav.appendChild(bar);
    let tick=false;const prog=()=>{tick=false;const h=document.documentElement.scrollHeight-innerHeight;bar.style.transform=`scaleX(${h>0?Math.min(1,scrollY/h):0})`;};
    addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(prog);}},{passive:true});addEventListener('resize',prog);prog();
  }

  /* microinterações: botões que acompanham levemente o cursor e cartões que inclinam com um brilho seguindo o mouse;
     só com mouse (não em toque) e sem a opção de reduzir movimento. Funciona também nos cartões criados depois (vídeos recentes). */
  if(matchMedia('(hover:hover) and (pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const MAG='.btn',TILT='.ys,.yl,.ytop a,.v-big';
    const fx=(el,mag)=>{if(el.dataset.fx)return;el.dataset.fx=1;el.classList.add(mag?'mag':'tilt');
      el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
        if(mag){el.style.transform=`translate(${(x*8).toFixed(2)}px,${(y*6).toFixed(2)}px)`;return;}
        el.style.transform=`perspective(800px) rotateX(${(-y*4).toFixed(2)}deg) rotateY(${(x*5).toFixed(2)}deg) translateY(-2px)`;
        el.style.setProperty('--mx',((x+.5)*100).toFixed(1)+'%');el.style.setProperty('--my',((y+.5)*100).toFixed(1)+'%');});
      el.addEventListener('pointerleave',()=>{el.style.transform='';});};
    document.addEventListener('pointerover',e=>{if(!(e.target instanceof Element))return;const m=e.target.closest(MAG);if(m)fx(m,true);const t=e.target.closest(TILT);if(t)fx(t,false);},{passive:true});
  }

  apply(lang);
  if(document.fonts)document.fonts.ready.then(setNavH);
}
