{
  const I18N=window.I18N=window.I18N||{};
  const NAMES={"pt-BR": {"fundador": "Fundador", "grafo": "Grafo", "inicio": "Início", "sobre": "Sobre", "trajetoria": "Trajetória", "internacional": "Internacional", "projetos": "Projetos", "formacao": "Formação", "youtube": "YouTube", "contato": "Contato", "palestras": "Palestras"}, "pt-PT": {"fundador": "Fundador", "grafo": "Grafo", "inicio": "Início", "sobre": "Sobre", "trajetoria": "Percurso", "internacional": "Internacional", "projetos": "Projetos", "formacao": "Formação", "youtube": "YouTube", "contato": "Contacto", "palestras": "Palestras"}, "es": {"fundador": "Fundador", "grafo": "Grafo", "inicio": "Inicio", "sobre": "Sobre mí", "trajetoria": "Trayectoria", "internacional": "Internacional", "projetos": "Proyectos", "formacao": "Formación", "youtube": "YouTube", "contato": "Contacto", "palestras": "Charlas"}, "en": {"fundador": "Founder", "grafo": "Graph", "inicio": "Home", "sobre": "About", "trajetoria": "Career", "internacional": "International", "projetos": "Projects", "formacao": "Education", "youtube": "YouTube", "contato": "Contact", "palestras": "Talks"}};
  const UI={"pt-BR": {"ghTotal": "{n} contribuições nos últimos 12 meses", "ghOne": "contribuição", "ghMany": "contribuições", "ghLoad": "Carregando…", "ghFail": "Não foi possível carregar agora", "lbClose": "Fechar", "lbPrev": "Foto anterior", "lbNext": "Próxima foto", "introSkip": "Clique ou pressione qualquer tecla para entrar", "introTap": "Toque para entrar", "collapse": "Recolher menu", "open": "Abrir menu", "close": "Fechar menu", "lang": "Idioma", "pager": "Navegação entre páginas", "mIn": "Aproximar", "mOut": "Afastar", "mEU": "Ver Europa e Marrocos", "mBR": "Ver Brasil", "mHome": "Ver o mapa inteiro"}, "pt-PT": {"ghTotal": "{n} contribuições nos últimos 12 meses", "ghOne": "contribuição", "ghMany": "contribuições", "ghLoad": "A carregar…", "ghFail": "Não foi possível carregar agora", "lbClose": "Fechar", "lbPrev": "Fotografia anterior", "lbNext": "Fotografia seguinte", "introSkip": "Clique ou prima qualquer tecla para entrar", "introTap": "Toque para entrar", "collapse": "Recolher menu", "open": "Abrir menu", "close": "Fechar menu", "lang": "Idioma", "pager": "Navegação entre páginas", "mIn": "Aproximar", "mOut": "Afastar", "mEU": "Ver Europa e Marrocos", "mBR": "Ver Brasil", "mHome": "Ver o mapa inteiro"}, "es": {"ghTotal": "{n} contribuciones en los últimos 12 meses", "ghOne": "contribución", "ghMany": "contribuciones", "ghLoad": "Cargando…", "ghFail": "No se pudo cargar ahora", "lbClose": "Cerrar", "lbPrev": "Foto anterior", "lbNext": "Foto siguiente", "introSkip": "Haz clic o pulsa cualquier tecla para entrar", "introTap": "Toca para entrar", "collapse": "Contraer menú", "open": "Abrir menú", "close": "Cerrar menú", "lang": "Idioma", "pager": "Navegación entre páginas", "mIn": "Acercar", "mOut": "Alejar", "mEU": "Ver Europa y Marruecos", "mBR": "Ver Brasil", "mHome": "Ver el mapa completo"}, "en": {"ghTotal": "{n} contributions in the last year", "ghOne": "contribution", "ghMany": "contributions", "ghLoad": "Loading…", "ghFail": "Couldn't load right now", "lbClose": "Close", "lbPrev": "Previous photo", "lbNext": "Next photo", "introSkip": "Click or press any key to enter", "introTap": "Tap to enter", "collapse": "Collapse menu", "open": "Open menu", "close": "Close menu", "lang": "Language", "pager": "Page navigation", "mIn": "Zoom in", "mOut": "Zoom out", "mEU": "Show Europe and Morocco", "mBR": "Show Brazil", "mHome": "Show the whole map"}};
  /* títulos dos grupos do menu (não são links) */
  const GROUPS={"pt-BR":{"intro":"Apresentação","career":"Carreira","study":"Pesquisa e estudos","community":"Comunidade","wrap":"Resumo e contato","social":"Redes"},"pt-PT":{"intro":"Apresentação","career":"Carreira","study":"Investigação e estudos","community":"Comunidade","wrap":"Resumo e contacto","social":"Redes"},"es":{"intro":"Presentación","career":"Carrera","study":"Investigación y estudios","community":"Comunidad","wrap":"Resumen y contacto","social":"Redes"},"en":{"intro":"Introduction","career":"Career","study":"Research and education","community":"Community","wrap":"Summary and contact","social":"Profiles"}};
  const LANGS=['pt-BR','pt-PT','es','en'];
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const base={};document.querySelectorAll('[data-i]').forEach(el=>{base[el.dataset.i]=el.innerHTML;});
  /* abre sempre em português; só muda se a pessoa escolher outro idioma no menu (a chave antiga 'lang' guardava também o idioma detectado, por isso é ignorada) */
  let lang='pt-BR';
  try{const sv=localStorage.getItem('idioma');if(LANGS.includes(sv))lang=sv;}catch(e){}
  const root=document.documentElement;
  const nav=document.querySelector('.nav');
  const links=[...document.querySelectorAll('.links .grp:not(.social)>a')];
  const burger=nav.querySelector('.burger');
  const langBox=nav.querySelector('.lang'),langBtn=langBox.querySelector('.lang-btn');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const setNavH=()=>root.style.setProperty('--navh',nav.offsetHeight+'px');

  /* idiomas */
  const load=l=>new Promise((ok,ko)=>{if(l==='pt-BR'||I18N[l])return ok();const s=document.createElement('script');s.src='i18n/'+l+'.js?v=20261220';s.async=true;s.onload=ok;s.onerror=ko;document.head.appendChild(s);});
  /* logo da instituição no início do contexto do projeto */
  let lbLabel=()=>{};const gLabel=l=>{const p=document.querySelector('.gnav .gp'),n=document.querySelector('.gnav .gn');if(p){p.setAttribute('aria-label',UI[l].lbPrev);n.setAttribute('aria-label',UI[l].lbNext);}};let ghRender=()=>{};let ytFmt=()=>{};let kgRender=()=>{};let introSync=()=>{};let kgUi=()=>{};let pjRender=()=>{};
  /* logos de tecnologias nas listas (destaques, competências e tags dos projetos) */
  const SRV='<svg class="ai" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="7" rx="1.5"/><rect x="3" y="13" width="18" height="7" rx="1.5"/><path d="M7 7.5h.01M7 16.5h.01"/></svg>';
  const SV=d=>'<svg class="ai" viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';
  const ETL=SV('<ellipse cx="9" cy="5.5" rx="6" ry="2.5"/><path d="M3 5.5v11c0 1.4 2.7 2.5 6 2.5M15 5.5V10M3 11c0 1.4 2.7 2.5 6 2.5M14 17h7m-3-3 3 3-3 3"/>'),
    SEC=SV('<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6z"/><path d="m9 12 2 2 4-4"/>'),
    LAB=SV('<path d="M9 3h6M10 3v6.5L4.6 18.4A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.4-2.6L14 9.5V3M7.5 15h9"/>'),
    AUT=SV('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
    HLP=SV('<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/><path d="M20 20c0 1-1.5 2-4 2h-2"/>'),
    MIC=SV('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>'),
    JOB=SV('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8.5 7V5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2M3 13h18"/>'),
    CPU=SV('<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9.5 9.5h5v5h-5zM9 2.5V6M15 2.5V6M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5"/>'),
    ATOM=SV('<circle cx="12" cy="12" r="1.3"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(-60 12 12)"/>');
  const TECH={"totvs protheus":"totvs","totvs":"totvs","rm":"totvs","logix":"totvs","advpl":"totvs","sap":"sap","sap business one":"sap","kotlin":"kotlin","jetpack compose":"jetpackcompose","android":"android","supabase":"supabase","postgresql":"postgresql","hono":"hono","oracle":"oracle","sql server":"sqlserver","mssql":"sqlserver","t-sql":"sqlserver","pl/sql":"oracle","node.js":"nodejs","react":"react","typescript":"typescript","java":"java","spring boot":"spring","aws":"aws","qwen3":"qwen",
    "llms & rag":"qwen","llms locais":"qwen","llm local":"qwen","local llm":"qwen","llms locales":"qwen","rag":"qwen","tool calling":"qwen","infraestrutura":SRV,"infrastructure":SRV,"infraestructura":SRV,"ollama":"ollama","etl":ETL,"segurança de llms":SEC,"seguridad de llms":SEC,"llm security":SEC,"pesquisa":LAB,"investigação":LAB,"investigación":LAB,"research":LAB,"automação":AUT,"automatización":AUT,"automation":AUT,"helpdesk":HLP,"palestra":MIC,"charla":MIC,"talk":MIC,"carreira":JOB,"carrera":JOB,"career":JOB,"ia":CPU,"ai":CPU,"ciência e tecnologia":ATOM,"ciencia y tecnología":ATOM,"science and technology":ATOM};
  const techIcon=k=>{const v=TECH[k];if(!v)return "";return v.startsWith('<')?v:`<img src="img/tech/${v}.svg" alt="" width="16" height="16" loading="lazy" decoding="async">`;};
  const techify=()=>document.querySelectorAll('.stack li,.skills span,.tags span').forEach(el=>{if(el.querySelector('.ti'))return;const ic=[...new Set(el.textContent.split(' · ').map(t=>techIcon(t.trim().toLowerCase())).filter(Boolean))].join('');if(ic)el.insertAdjacentHTML('afterbegin',`<span class="ti">${ic}</span>`);});
  /* carta de apresentação: um PDF por idioma, gerado por tools/carta */
  const CARTA_V='c11feed598';const CARTA={'pt-BR':'carta-de-apresentacao-gustavo-rocha.pdf','pt-PT':'carta-de-apresentacao-gustavo-rocha-pt.pdf','es':'carta-de-presentacion-gustavo-rocha.pdf','en':'cover-letter-gustavo-rocha.pdf'};
  const render=l=>{
    lang=l;
    root.lang=l;
    const dict=(I18N[l]&&I18N[l].T)||{};
    document.querySelectorAll('[data-i]').forEach(el=>{const k=el.dataset.i;el.innerHTML=(l!=='pt-BR'&&dict[k]!==undefined)?dict[k]:base[k];});
    document.querySelectorAll('a[data-carta]').forEach(a=>{a.href='carta/'+CARTA[l]+'?v='+CARTA_V;a.hreflang=l;});
    const yr=document.getElementById('yr');if(yr)yr.textContent=new Date().getFullYear();
    const N=NAMES[l];
    links.forEach(a=>{a.querySelector('span').textContent=N[a.getAttribute('href').slice(1)];});
    nav.querySelectorAll('.gl[data-g]').forEach(p=>{p.textContent=GROUPS[l][p.dataset.g];});
    langBtn.querySelector('b').textContent=l.toUpperCase();
    langBtn.querySelector('.fl').src='img/flags/'+({'pt-BR':'br','pt-PT':'pt','es':'es','en':'gb'})[l]+'.png';
    langBtn.setAttribute('aria-label',UI[l].lang);
    document.querySelectorAll('.mctl [data-l]').forEach(b=>b.setAttribute('aria-label',UI[l][b.dataset.l]));
    langBox.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-checked',b.dataset.lang===l));
    burger.setAttribute('aria-label',nav.classList.contains('open')?UI[l].close:UI[l].open);
    nav.querySelector('.collapse span').textContent=UI[l].collapse;
    lbLabel(l);gLabel(l);introSync(l);kgUi(l);
    ghRender(l);
    ytFmt(l);
    kgRender(l);
    pjRender(l);
    techify();
    setNavH();
  };
  const apply=l=>load(l).then(()=>render(l),()=>{if(l!=='pt-BR')render('pt-BR');});

  /* menus */
  const setLang=o=>{langBox.classList.toggle('open',o);langBtn.setAttribute('aria-expanded',o);};
  const setMenu=o=>{nav.classList.toggle('open',o);root.classList.toggle('lock',o);burger.setAttribute('aria-expanded',o);burger.setAttribute('aria-label',o?UI[lang].close:UI[lang].open);if(o)setLang(false);};
  burger.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
  langBtn.addEventListener('click',e=>{e.stopPropagation();setLang(!langBox.classList.contains('open'));if(langBox.classList.contains('open'))setMenu(false);});
  langBox.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>{try{localStorage.setItem('idioma',b.dataset.lang)}catch(e){}apply(b.dataset.lang);setLang(false);langBtn.focus();}));
  document.addEventListener('click',e=>{if(!langBox.contains(e.target))setLang(false);});
  links.forEach(a=>a.addEventListener('click',()=>setMenu(false)));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(nav.classList.contains('open'))setMenu(false);setLang(false);}});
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
    const showTip=(c,cx,cy)=>{const card=cards.find(k=>k.dataset.c===c);if(!card)return;const items=[...card.querySelectorAll('li b')].map(x=>`<li>${esc(x.textContent)}</li>`).join('');tip.innerHTML=`<b>${(card.querySelector('.fl')||{outerHTML:''}).outerHTML}${esc(card.querySelector('h3').textContent)}</b><ul>${items}</ul>`;const r=box.getBoundingClientRect();let x=cx-r.left+14,y=cy-r.top+14;tip.classList.add('on');const tw=tip.offsetWidth,th=tip.offsetHeight;if(x+tw>r.width-8)x=cx-r.left-tw-14;if(y+th>r.height-8)y=cy-r.top-th-14;tip.style.left=Math.max(8,x)+'px';tip.style.top=Math.max(8,y)+'px';hi(c);};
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
  /* as fotos ficam numa linha só: desliza no toque ou anda uma foto por vez pelas setas */
  const gal=document.querySelector('.gallery'),gp=document.querySelector('.gnav .gp'),gn=document.querySelector('.gnav .gn');
  const gUpd=()=>{if(!gal||!gp)return;const max=gal.scrollWidth-gal.clientWidth;gp.disabled=gal.scrollLeft<=2;gn.disabled=gal.scrollLeft>=max-2;gp.parentElement.hidden=max<=2;};
  if(gal&&gp){
    const step=()=>{const it=[...gal.querySelectorAll('.ph:not([hidden])')];return it.length>1?it[1].offsetLeft-it[0].offsetLeft:gal.clientWidth;};
    const go=d=>gal.scrollBy({left:d*step(),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
    gp.addEventListener('click',()=>go(-1));gn.addEventListener('click',()=>go(1));
    gal.addEventListener('scroll',gUpd,{passive:true});addEventListener('resize',gUpd);gUpd();
  }
  pf.forEach(b=>b.addEventListener('click',()=>{pf.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));document.querySelectorAll('.gallery .ph').forEach(ph=>{ph.hidden=ph.dataset.c!==b.dataset.c;});if(gal)gal.scrollLeft=0;gUpd();}));

  /* fotos: miniaturas que abrem em tela cheia, com anterior/próxima e Esc para fechar */
  const phs=[...document.querySelectorAll('.ph')];
  if(phs.length&&window.HTMLDialogElement){
    const ico=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
    const lb=document.createElement('dialog');lb.className='lb';
    lb.innerHTML=`<figure><img alt="" decoding="async"><figcaption></figcaption></figure><button class="lb-x" type="button">${ico('M6 6l12 12M18 6 6 18')}</button><button class="lb-p" type="button">${ico('m15 6-6 6 6 6')}</button><button class="lb-n" type="button">${ico('m9 6 6 6-6 6')}</button>`;
    document.body.appendChild(lb);
    const img=lb.querySelector('img'),cap=lb.querySelector('figcaption'),two=n=>String(n).padStart(2,'0');let cur=0,set=phs;
    const show=i=>{cur=(i+set.length)%set.length;const b=set[cur],t=b.querySelector('.cap').textContent;img.src=b.dataset.full;img.alt=t;cap.innerHTML=`<b>${two(cur+1)} / ${two(set.length)}</b>${esc(t)}`;};
    phs.forEach(b=>b.addEventListener('click',()=>{set=phs.filter(x=>!x.hidden&&x.parentElement===b.parentElement);show(set.indexOf(b));lb.showModal();root.classList.add('lock');}));
    lb.querySelector('.lb-x').addEventListener('click',()=>lb.close());
    lb.querySelector('.lb-p').addEventListener('click',()=>show(cur-1));
    lb.querySelector('.lb-n').addEventListener('click',()=>show(cur+1));
    lb.addEventListener('click',e=>{if(e.target===lb||e.target.tagName==='FIGURE')lb.close();});
    lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')show(cur-1);else if(e.key==='ArrowRight')show(cur+1);});
    lb.addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))root.classList.remove('lock');set[cur].focus();});
    lbLabel=l=>{lb.querySelector('.lb-x').setAttribute('aria-label',UI[l].lbClose);lb.querySelector('.lb-p').setAttribute('aria-label',UI[l].lbPrev);lb.querySelector('.lb-n').setAttribute('aria-label',UI[l].lbNext);};
  }

  /* fundador: o vídeo do story (10 MB) só é baixado quando a pessoa pede para assistir */
  const fdFig=document.querySelector('.fd-story');
  if(fdFig){const v=fdFig.querySelector('video'),play=fdFig.querySelector('.fd-play'),bts=[...fdFig.querySelectorAll('.fd-st')],nomes=[...fdFig.querySelectorAll('.fd-st-nome')];
    const tocar=(b,foco)=>{bts.forEach((x,i)=>{x.setAttribute('aria-pressed',String(x===b));nomes[i].classList.toggle('on',x===b);});v.poster=b.dataset.poster;v.src=b.dataset.v;v.controls=true;play.hidden=true;if(foco)v.focus();v.play().catch(()=>{});};
    play.addEventListener('click',e=>{e.preventDefault();tocar(bts.find(x=>x.getAttribute('aria-pressed')==='true')||bts[0],true);});
    bts.forEach(b=>b.addEventListener('click',()=>tocar(b,false)));}

  /* fundador: janela com os detalhes e os posts de divulgação; a captura da landing só carrega ao abrir */
  const fdDet=document.getElementById('fd-det'),fdVer=document.querySelector('.fd-ver');
  if(fdDet&&fdVer&&window.HTMLDialogElement){
    fdVer.addEventListener('click',()=>{const im=fdDet.querySelector('img[data-src]');if(im){im.src=im.dataset.src;im.removeAttribute('data-src');}fdDet.showModal();root.classList.add('lock');});
    fdDet.querySelector('.fd-x').addEventListener('click',()=>fdDet.close());
    fdDet.addEventListener('click',e=>{if(e.target===fdDet)fdDet.close();});
    fdDet.addEventListener('close',()=>{root.classList.remove('lock');fdVer.focus();});
  }else if(fdVer)fdVer.hidden=true;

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
        const n=d.count;cells+=`<rect class="gl${Math.min(4,d.level|0)}" x="${X+c*S}" y="${Y+r*S}" width="10" height="10" rx="2"><title>${n} ${n===1?u.ghOne:u.ghMany}, ${esc(fmt.format(dt))}</title></rect>`;});
      [1,3,5].forEach(r=>{labels+=`<text x="0" y="${Y+r*S+8.5}">${esc(wd.format(new Date(2024,0,r,12)).replace('.',''))}</text>`;});
      const cols=Math.ceil((days.length+d0)/7);
      svg.setAttribute('viewBox',`0 0 ${X+cols*S+12} ${Y+7*S}`);svg.innerHTML=labels+cells;
      tot.textContent=state==='fail'&&!data?u.ghFail:data?u.ghTotal.replace('{n}',(data.total.lastYear||0).toLocaleString(l)):u.ghLoad;
      sc.scrollLeft=sc.scrollWidth;
    };
    ghRender=draw;
    if(state!=='ok')fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(user)}?y=last`).then(r=>r.ok?r.json():Promise.reject(r.status)).then(d=>{if(!d||!Array.isArray(d.contributions)||!d.contributions.length)throw 0;data=d;state='ok';try{localStorage.setItem(KEY,JSON.stringify({t:Date.now(),d}));}catch(e){}draw(ghL);}).catch(()=>{state='fail';draw(ghL);});
  }

  /* números do canal no YouTube: valores fixos na página, formatados no idioma */
  const ytBox=document.getElementById('youtube');
  if(ytBox){
    let ytL='pt-BR';
    const put=()=>ytBox.querySelectorAll('[data-n]').forEach(el=>{el.textContent=Math.round(+el.dataset.n).toLocaleString(ytL);});
    /* datas dos vídeos recentes no formato do idioma, no fuso de Brasília */
    const dates=()=>{let f;try{f=new Intl.DateTimeFormat(ytL,{day:'numeric',month:'short',year:'numeric',timeZone:'America/Sao_Paulo'});}catch(e){return;}
      ytBox.querySelectorAll('.yl time[datetime]').forEach(t=>{const d=new Date(t.getAttribute('datetime'));if(!isNaN(d))t.textContent=f.format(d);});};
    ytFmt=l=>{ytL=l;put();dates();};
    /* números atualizados todo dia pelo GitHub Actions em data/stats.json; sem o arquivo, ficam os da página */
    if(location.protocol!=='file:')fetch('data/stats.json',{cache:'no-cache'}).then(r=>r.ok?r.json():Promise.reject(r.status)).then(d=>{
      const set=(el,v)=>{if(el&&Number.isFinite(+v))el.dataset.n=+v;};
      const q=k=>ytBox.querySelector(`[data-yt="${k}"]`);
      set(q('total'),d.total);set(q('vc'),d.videos&&d.videos.count);set(q('vv'),d.videos&&d.videos.views);set(q('sc'),d.shorts&&d.shorts.count);set(q('sv'),d.shorts&&d.shorts.views);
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

  /* grafo da carreira: o currículo em texto vira um grafo de conhecimento conforme a rolagem
     etapas: 0 documento · 1 entidades marcadas · 2 nós e ligações */
  const kgSec=document.getElementById('grafo');
  if(kgSec){
    const KG={
      'pt-BR':{doc:`# {me|Gustavo Rocha} · Analista de TI
## Experiência
Em janeiro de 2027, começo como Analista SAP Júnior na {upper|Upper Group}, parceira Gold da SAP.
Na {alb|Alberflex} (2024–2026), participei da implantação do {prot|TOTVS Protheus} com a {totvs|TOTVS Brasil}, para mais de 300 usuários.
Adequei o {logix|TOTVS Logix} à {rt|reforma tributária de 2026}.
Migrei dados do {ora|Oracle} para o {sql|SQL Server}.
Criei o {etq|Gerenciador de Etiquetas} em {react|React e Node.js} e um {ia|Assistente de IA} com {rag|RAG} local usando {qwen|Qwen3}.
## Projeto próprio
Fundei o {sk|Sidekiddo}, app Android em {kt|Kotlin}, com landing e API em {react|React e Node.js} e dados no {supa|Supabase}.
## Formação
Pós em Full Stack na {fiap|FIAP} e IA no {isep|ISEP}, no Porto.
Aluno especial na {uni|Unicamp}, pesquisando {rag|RAG} e LLMs.
## Canal
Vídeos sobre TI, carreira e IA no {yt|YouTube}.`,
        e:{founded:'fundou',joins:'começa_em',worked:'trabalhou_em',impl:'implantou',with:'com',uses:'usa',adapt:'adequado_à',migr:'migrado_para',runs:'roda_em',built:'criou',stack:'feito_em',studied:'estudou_em',research:'pesquisa',special:'aluno_especial',hosts:'apresenta'}},
      'pt-PT':{doc:`# {me|Gustavo Rocha} · Analista de TI
## Experiência
Em janeiro de 2027, começo como Analista SAP Júnior na {upper|Upper Group}, parceira Gold da SAP.
Na {alb|Alberflex} (2024–2026), participei na implementação do {prot|TOTVS Protheus} com a {totvs|TOTVS Brasil}, para mais de 300 utilizadores.
Adaptei o {logix|TOTVS Logix} à {rt|reforma tributária de 2026}.
Migrei dados do {ora|Oracle} para o {sql|SQL Server}.
Criei o {etq|Gestor de Etiquetas} em {react|React e Node.js} e um {ia|Assistente de IA} com {rag|RAG} local a usar o {qwen|Qwen3}.
## Projeto próprio
Fundei o {sk|Sidekiddo}, app Android em {kt|Kotlin}, com landing e API em {react|React e Node.js} e dados no {supa|Supabase}.
## Formação
Pós-graduação em Full Stack na {fiap|FIAP} e IA no {isep|ISEP}, no Porto.
Aluno especial na {uni|Unicamp}, a investigar {rag|RAG} e LLMs.
## Canal
Vídeos sobre TI, carreira e IA no {yt|YouTube}.`,
        e:{founded:'fundou',joins:'começa_em',worked:'trabalhou_em',impl:'implementou',with:'com',uses:'usa',adapt:'adaptado_à',migr:'migrado_para',runs:'corre_em',built:'criou',stack:'feito_em',studied:'estudou_em',research:'investiga',special:'aluno_especial',hosts:'apresenta'}},
      en:{doc:`# {me|Gustavo Rocha} · IT Analyst
## Experience
In January 2027, I start as a Junior SAP Analyst at {upper|Upper Group}, an SAP Gold Partner.
At {alb|Alberflex} (2024–2026), I helped deploy {prot|TOTVS Protheus} with {totvs|TOTVS Brasil} for more than 300 users.
I adapted {logix|TOTVS Logix} to the {rt|2026 tax reform}.
I migrated data from {ora|Oracle} to {sql|SQL Server}.
I built the {etq|Label Manager} with {react|React and Node.js} and an {ia|AI assistant} using local {rag|RAG} with {qwen|Qwen3}.
## Own product
I founded {sk|Sidekiddo}, an Android app in {kt|Kotlin}, with the landing page and API in {react|React and Node.js} and data on {supa|Supabase}.
## Education
Postgrad in Full Stack at {fiap|FIAP} and AI at {isep|ISEP}, in Porto.
Special student at {uni|Unicamp}, researching {rag|RAG} and LLMs.
## Channel
Videos on IT, careers and AI on {yt|YouTube}.`,
        e:{founded:'founded',joins:'starts_at',worked:'worked_at',impl:'deployed',with:'with',uses:'uses',adapt:'adapted_to',migr:'migrated_to',runs:'runs_on',built:'built',stack:'built_with',studied:'studied_at',research:'researches',special:'special_student',hosts:'hosts'}},
      es:{doc:`# {me|Gustavo Rocha} · Analista de TI
## Experiencia
En enero de 2027, empiezo como Analista SAP Junior en {upper|Upper Group}, partner Gold de SAP.
En {alb|Alberflex} (2024–2026), participé en la implantación de {prot|TOTVS Protheus} con {totvs|TOTVS Brasil}, para más de 300 usuarios.
Adecué {logix|TOTVS Logix} a la {rt|reforma tributaria de 2026}.
Migré datos de {ora|Oracle} a {sql|SQL Server}.
Creé el {etq|Gestor de Etiquetas} en {react|React y Node.js} y un {ia|Asistente de IA} con {rag|RAG} local usando {qwen|Qwen3}.
## Producto propio
Fundé {sk|Sidekiddo}, app Android en {kt|Kotlin}, con landing y API en {react|React y Node.js} y datos en {supa|Supabase}.
## Formación
Posgrado en Full Stack en {fiap|FIAP} e IA en el {isep|ISEP}, en Oporto.
Alumno especial en la {uni|Unicamp}, investigando {rag|RAG} y LLMs.
## Canal
Videos sobre TI, carrera e IA en {yt|YouTube}.`,
        e:{founded:'fundó',joins:'empieza_en',worked:'trabajó_en',impl:'implantó',with:'con',uses:'usa',adapt:'adecuado_a',migr:'migrado_a',runs:'corre_en',built:'creó',stack:'hecho_en',studied:'estudió_en',research:'investiga',special:'alumno_especial',hosts:'presenta'}}
    };
    const EDGES=[['me','alb','worked'],['alb','prot','impl'],['prot','totvs','with'],['alb','logix','uses'],['logix','rt','adapt'],['ora','sql','migr'],['prot','sql','runs'],
      ['me','etq','built'],['etq','react','stack'],['me','ia','built'],['ia','rag','uses'],['ia','qwen','uses'],['me','fiap','studied'],['me','isep','studied'],['me','uni','special'],['uni','rag','research'],['me','yt','hosts'],['me','upper','joins'],
      ['me','sk','founded'],['sk','kt','stack'],['sk','react','stack'],['sk','supa','uses']];
    /* posição de cada nó: largo (desktop) e alto (celular); o rótulo fica à direita do ponto */
    const LAY={
      wide:{w:640,h:500,fs:13,lh:24,tx:34,lt:[.66,.31,.56,.33,.25,.31,.69,.49,.53,.31,.59,.52,.56,.78,.66,.6,.78,.65,.65,.56,.77,.6],pos:{me:[236,251],upper:[397,327],alb:[287,189],prot:[416,77],totvs:[377,15],logix:[240,114],rt:[105,23],ora:[530,300],sql:[520,213],etq:[419,388],react:[363,488],ia:[95,398],rag:[87,354],qwen:[65,444],sk:[273,350],kt:[266,439],supa:[332,395],fiap:[121,95],isep:[61,108],uni:[63,176],yt:[241,460]}},
      tall:{w:340,h:580,fs:12,lh:21,tx:22,el:10.5,
        /* onde fica o rótulo de cada ligação, de 0 (origem) a 1 (destino), na ordem de EDGES; ajustado para nenhum texto encostar em outro */
        lt:[.78,.54,.5,.53,.28,.68,.74,.71,.78,.59,.53,.42,.46,.58,.71,.69,.65,.64,.54,.5,.49,.5],
        pos:{me:[117,262],upper:[241,311],alb:[142,170],prot:[196,87],totvs:[212,41],logix:[70,92],rt:[19,11],ora:[240,271],sql:[233,159],etq:[155,353],react:[205,445],ia:[66,441],rag:[41,399],qwen:[31,490],sk:[110,492],kt:[128,552],supa:[24,545],fiap:[47,138],isep:[11,189],uni:[23,336],yt:[199,333]}}
    };
    const svg=kgSec.querySelector('.kg-svg'),sr=kgSec.querySelector('.kg-sr'),track=kgSec.querySelector('.kg-track'),sticky=kgSec.querySelector('.kg-sticky');
    const steps=[...kgSec.querySelectorAll('.kg-step')],pills=[...kgSec.querySelectorAll('.kg-pills button')];
    const stage=kgSec.querySelector('.kg-stage'),ctl=kgSec.querySelector('.kg-ctl'),kgText=kgSec.querySelector('.kg-text'),kgHint=kgSec.querySelector('.kg-hint');
    let LW=640,LH=480,EREF=[];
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
      liveReset();svg.setAttribute('viewBox',`0 0 ${L.w} ${L.h}`);svg.innerHTML='';nodes={};ghosts=[];LW=L.w;LH=L.h;EREF=[];
      const gHl=mk('g',{class:'kg-hl'},svg),gDoc=mk('g',{class:'kg-doc'},svg),gView=mk('g',{class:'kg-view'},svg),gEdges=mk('g',{class:'kg-edges'},gView),gNodes=mk('g',{class:'kg-nodes'},gView);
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
        const len=Math.hypot(x2-x1,y2-y1);const ln=mk('line',{x1,y1,x2,y2},g);ln.style.setProperty('--len',Math.ceil(len)+2);g.style.setProperty('--d',(.35+i*.04).toFixed(2)+'s');
        const t=(L.lt&&L.lt[i])||.5,tx=mk('text',{x:x1+(x2-x1)*t,y:y1+(y2-y1)*t+3,'text-anchor':'middle','font-size':L.el||9},g);tx.textContent=D.e[k];EREF.push({a,b,ln,tx,t,h:[x1,y1,x2,y2]});});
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
      /* o traço que desenha cada ligação tem de cobrir a linha inteira na tela: com non-scaling-stroke o
         tracejado é medido em pixels, e o grafo pode estar maior que o viewBox */
      const sc=Math.max(1,(svg.getScreenCTM()||{a:1}).a||1);
      EREF.forEach(e=>{const [x1,y1,x2,y2]=e.h;e.ln.style.setProperty('--len',Math.ceil(Math.hypot(x2-x1,y2-y1)*sc)+2);});
      svg.dataset.step=step;
      const g2=step>=2;
      Object.values(nodes).forEach(g=>place(g,...(g2?g._graph:g._doc)));
      ghosts.forEach(g=>place(g,...(g2?g._graph:g._doc)));
      steps.forEach((s,i)=>s.classList.toggle('on',i===step));
      pills.forEach((b,i)=>b.setAttribute('aria-pressed',i===step));
      stage.classList.toggle('on',step>=2);kgText.classList.toggle('on',step>=2);
      if(step>=2)liveSoon(instant);
      if(instant){svg.getBoundingClientRect();requestAnimationFrame(()=>svg.classList.remove('instant'));}
    };
    const go=s=>{s=Math.max(0,Math.min(2,s));if(s===step)return;if(s<2)liveExit();step=s;apply(false);};

    /* grafo vivo, como no Obsidian: os nós são presos por molas às ligações e à posição original;
       arrastar um nó puxa os vizinhos e, ao soltar, tudo se acomoda. O fundo move, gira e dá zoom. */
    const V={k:1,tx:0,ty:0,th:0};let S={},E=[],pairs=[],live=false,raf=0,liveT=0,tw=0,drag=null;const ptrs=new Map();
    const rot=(x,y,a)=>{const c=Math.cos(a),s=Math.sin(a),cx=LW/2,cy=LH/2,dx=x-cx,dy=y-cy;return [cx+dx*c-dy*s,cy+dx*s+dy*c];};
    const draw=()=>{
      const gv=svg.querySelector('.kg-view');if(!gv)return;
      gv.style.transform=`translate(${V.tx}px,${V.ty}px) scale(${V.k})`;
      if(!live)return;
      const R={};for(const id in S){R[id]=rot(S[id].x,S[id].y,V.th);place(nodes[id],...R[id]);}
      E.forEach(e=>{const [x1,y1]=R[e.a],[x2,y2]=R[e.b];e.ln.setAttribute('x1',x1);e.ln.setAttribute('y1',y1);e.ln.setAttribute('x2',x2);e.ln.setAttribute('y2',y2);
        e.tx.setAttribute('x',x1+(x2-x1)*e.t);e.tx.setAttribute('y',y1+(y2-y1)*e.t+3);});
    };
    const tick=()=>{
      let en=0;
      E.forEach(({a,b,l0})=>{const A=S[a],B=S[b];let dx=B.x-A.x,dy=B.y-A.y;const d=Math.hypot(dx,dy)||.01,f=(d-l0)*.05/d;dx*=f;dy*=f;
        if(!A.fix){A.vx+=dx;A.vy+=dy;}if(!B.fix){B.vx-=dx;B.vy-=dy;}});
      pairs.forEach(([A,B,r])=>{let dx=B.x-A.x,dy=B.y-A.y;const d=Math.hypot(dx,dy)||.01;if(d>=r)return;const f=(r-d)*.05/d;dx*=f;dy*=f;
        if(!A.fix){A.vx-=dx;A.vy-=dy;}if(!B.fix){B.vx+=dx;B.vy+=dy;}});
      for(const id in S){const n=S[id];if(n.fix){n.vx=n.vy=0;continue;}
        n.vx=(n.vx+(n.hx-n.x)*.01)*.84;n.vy=(n.vy+(n.hy-n.y)*.01)*.84;n.x+=n.vx;n.y+=n.vy;en+=n.vx*n.vx+n.vy*n.vy;}
      draw();
      raf=(en>.001||(drag&&drag.type==='node'))?requestAnimationFrame(tick):0;
    };
    const kick=()=>{if(live&&!raf)raf=requestAnimationFrame(tick);};
    const liveReset=()=>{cancelAnimationFrame(raf);cancelAnimationFrame(tw);clearTimeout(liveT);raf=0;live=false;drag=null;ptrs.clear();
      Object.assign(V,{k:1,tx:0,ty:0,th:0});svg.classList.remove('live');stage.classList.remove('live','grab');};
    const enterLive=()=>{
      if(live||step<2||!Object.keys(nodes).length)return;clearTimeout(liveT);live=true;
      S={};for(const id in nodes){const [x,y]=nodes[id]._graph;S[id]={x,y,hx:x,hy:y,vx:0,vy:0,fix:false};}
      E=EREF.map(e=>({...e,l0:Math.hypot(e.h[2]-e.h[0],e.h[3]-e.h[1])}));
      const ids=Object.keys(S);pairs=[];
      for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const A=S[ids[i]],B=S[ids[j]];pairs.push([A,B,Math.min(56,Math.hypot(B.hx-A.hx,B.hy-A.hy))]);}
      svg.classList.add('live');stage.classList.add('live');draw();
    };
    const liveSoon=now=>{clearTimeout(liveT);if(now)enterLive();else liveT=setTimeout(enterLive,1700);};
    const liveExit=()=>{
      if(stage.classList.contains('full'))setFull(false);
      const was=live;liveReset();
      if(was){EREF.forEach(e=>{const [x1,y1,x2,y2]=e.h;e.ln.setAttribute('x1',x1);e.ln.setAttribute('y1',y1);e.ln.setAttribute('x2',x2);e.ln.setAttribute('y2',y2);
        e.tx.setAttribute('x',x1+(x2-x1)*e.t);e.tx.setAttribute('y',y1+(y2-y1)*e.t+3);});}
      draw();
    };
    /* conversões: tela -> viewBox -> coordenadas do grafo (sem zoom, sem giro) */
    const toVB=(cx,cy)=>{const m=svg.getScreenCTM();if(!m)return [cx,cy];const p=new DOMPoint(cx,cy).matrixTransform(m.inverse());return [p.x,p.y];};
    const toGraph=(cx,cy)=>{const [vx,vy]=toVB(cx,cy);return rot((vx-V.tx)/V.k,(vy-V.ty)/V.k,-V.th);};
    const zoomed=(f,vx,vy,from=V)=>{const k=Math.min(3,Math.max(.45,from.k*f)),r=k/from.k;return {k,tx:vx-(vx-from.tx)*r,ty:vy-(vy-from.ty)*r};};
    const tweenTo=(T,home)=>{
      cancelAnimationFrame(tw);const F={...V},t0=performance.now(),N=home?Object.values(S).map(n=>[n,n.x,n.y]):[];
      const st=now=>{const p=Math.min(1,(now-t0)/420),q=1-Math.pow(1-p,3);
        for(const k in T)V[k]=F[k]+(T[k]-F[k])*q;
        N.forEach(([n,x,y])=>{n.x=x+(n.hx-x)*q;n.y=y+(n.hy-y)*q;n.vx=n.vy=0;});
        draw();if(p<1)tw=requestAnimationFrame(st);};
      tw=requestAnimationFrame(st);
    };
    const center=()=>[V.tx+V.k*LW/2,V.ty+V.k*LH/2];
    let lab={};
    const setFull=on=>{stage.classList.toggle('full',on);kgSec.classList.toggle('kg-full',on);root.classList.toggle('lock',on);
      const b=ctl.querySelector('[data-k="full"]');b.setAttribute('aria-label',on?lab.exit:lab.full);b.setAttribute('aria-pressed',String(on));};
    stage.addEventListener('pointerdown',e=>{
      if(step<2||e.target.closest('.kg-ctl')||(e.pointerType==='mouse'&&e.button!==0))return;
      enterLive();if(!live)return;
      cancelAnimationFrame(tw);
      ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
      const nodeEl=e.target.closest('.kg-node');
      if(nodeEl&&ptrs.size===1){const id=nodeEl.dataset.id,n=S[id];if(!n)return;const [gx,gy]=toGraph(e.clientX,e.clientY);
        drag={type:'node',id,ox:n.x-gx,oy:n.y-gy};n.fix=true;nodeEl.setPointerCapture(e.pointerId);stage.classList.add('grab');e.preventDefault();kick();return;}
      if(drag&&drag.type==='node')return;
      /* no celular, um dedo no fundo continua rolando a página; dois dedos (ou a tela cheia) mexem no grafo */
      if(e.pointerType==='touch'&&ptrs.size<2&&!stage.classList.contains('full'))return;
      drag={type:ptrs.size>=2?'multi':(e.shiftKey?'rot':'pan')};
      try{stage.setPointerCapture(e.pointerId);}catch(_){}
      stage.classList.add('grab');e.preventDefault();
    });
    stage.addEventListener('pointermove',e=>{
      const prev=ptrs.get(e.pointerId);if(!prev)return;
      const cur={x:e.clientX,y:e.clientY};
      if(!drag){ptrs.set(e.pointerId,cur);return;}
      if(drag.type==='node'){ptrs.set(e.pointerId,cur);const [gx,gy]=toGraph(cur.x,cur.y),n=S[drag.id];n.x=gx+drag.ox;n.y=gy+drag.oy;kick();return;}
      if(ptrs.size>=2){
        const other=[...ptrs.entries()].find(([k])=>k!==e.pointerId)[1];
        const [ax,ay]=toVB(prev.x,prev.y),[bx,by]=toVB(cur.x,cur.y),[ox,oy]=toVB(other.x,other.y);
        const d0=Math.hypot(ax-ox,ay-oy)||1,d1=Math.hypot(bx-ox,by-oy)||1;
        const z=zoomed(d1/d0,ox,oy);Object.assign(V,z);
        V.th+=Math.atan2(by-oy,bx-ox)-Math.atan2(ay-oy,ax-ox);
        V.tx+=(bx-ax)/2;V.ty+=(by-ay)/2;
      }else{
        const [ax,ay]=toVB(prev.x,prev.y),[bx,by]=toVB(cur.x,cur.y);
        if(drag.type==='rot'||e.shiftKey){const [cx,cy]=center();V.th+=Math.atan2(by-cy,bx-cx)-Math.atan2(ay-cy,ax-cx);}
        else{V.tx+=bx-ax;V.ty+=by-ay;}
      }
      ptrs.set(e.pointerId,cur);draw();
    });
    const up=e=>{
      if(!ptrs.has(e.pointerId))return;ptrs.delete(e.pointerId);
      if(drag&&drag.type==='node'){const n=S[drag.id];if(n)n.fix=false;drag=null;kick();}
      else if(drag&&ptrs.size===1&&drag.type==='multi')drag={type:'pan'};
      if(!ptrs.size){drag=null;stage.classList.remove('grab');}
    };
    stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
    /* zoom: Ctrl + rolagem ou pinça no trackpad; em tela cheia, a rolagem sozinha já dá zoom */
    stage.addEventListener('wheel',e=>{
      if(step<2||!(e.ctrlKey||e.metaKey||stage.classList.contains('full')))return;
      e.preventDefault();enterLive();const [vx,vy]=toVB(e.clientX,e.clientY);Object.assign(V,zoomed(Math.exp(-e.deltaY*.0025),vx,vy));draw();
    },{passive:false});
    ctl.addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b)return;enterLive();const k=b.dataset.k;
      if(k==='in'||k==='out')tweenTo(zoomed(k==='in'?1.3:1/1.3,LW/2,LH/2));
      else if(k==='rl'||k==='rr')tweenTo({th:V.th+(k==='rl'?-1:1)*Math.PI/8});
      else if(k==='reset')tweenTo({k:1,tx:0,ty:0,th:Math.round(V.th/(2*Math.PI))*2*Math.PI},true);
      else if(k==='full'){setFull(!stage.classList.contains('full'));}
    });
    addEventListener('keydown',e=>{if(e.key==='Escape'&&stage.classList.contains('full'))setFull(false);});
    const KGUI={
      'pt-BR':{ctl:'Controles do grafo',rl:'Girar para a esquerda',rr:'Girar para a direita',reset:'Voltar à posição inicial',full:'Abrir em tela cheia',exit:'Sair da tela cheia',hint:'Arraste os nós e o fundo. Shift + arrastar gira, Ctrl + rolagem dá zoom.',hintT:'Arraste os nós. Use dois dedos para mover, girar e dar zoom.'},
      'pt-PT':{ctl:'Controlos do grafo',rl:'Rodar para a esquerda',rr:'Rodar para a direita',reset:'Voltar à posição inicial',full:'Abrir em ecrã inteiro',exit:'Sair do ecrã inteiro',hint:'Arraste os nós e o fundo. Shift + arrastar roda, Ctrl + scroll faz zoom.',hintT:'Arraste os nós. Use dois dedos para mover, rodar e fazer zoom.'},
      es:{ctl:'Controles del grafo',rl:'Girar a la izquierda',rr:'Girar a la derecha',reset:'Volver a la posición inicial',full:'Abrir en pantalla completa',exit:'Salir de pantalla completa',hint:'Arrastra los nodos y el fondo. Shift + arrastrar gira, Ctrl + rueda hace zoom.',hintT:'Arrastra los nodos. Usa dos dedos para mover, girar y hacer zoom.'},
      en:{ctl:'Graph controls',rl:'Rotate left',rr:'Rotate right',reset:'Back to the starting layout',full:'Open full screen',exit:'Exit full screen',hint:'Drag the nodes and the background. Shift + drag rotates, Ctrl + scroll zooms.',hintT:'Drag the nodes. Use two fingers to move, rotate and zoom.'}};
    kgUi=l=>{lab=KGUI[l]||KGUI['pt-BR'];ctl.setAttribute('aria-label',lab.ctl);
      const set=(k,v)=>ctl.querySelector(`[data-k="${k}"]`).setAttribute('aria-label',v);
      set('in',UI[l].mIn);set('out',UI[l].mOut);set('rl',lab.rl);set('rr',lab.rr);set('reset',lab.reset);set('full',stage.classList.contains('full')?lab.exit:lab.full);
      kgHint.textContent=matchMedia('(pointer:coarse)').matches?lab.hintT:lab.hint;};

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
    /* a folha de fontes entra depois (media=print): o ready pode chegar antes da mono existir; quando ela
       termina de carregar, as marcas das entidades são medidas de novo com a largura certa */
    if(document.fonts&&document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',e=>{if(kl&&[...(e.fontfaces||[])].some(f=>/mono/i.test(f.family)))build();});
  }



  /* projetos: lista com abas e uma animação 3D por projeto. O módulo é pequeno (o three.js só vem
     quando uma aba Animação 3D abre) e carrega com o navegador livre, quando a seção se aproxima
     ou na hora, se o endereço aponta para um projeto: #projetos/<id>/<aba>, #caso ou #alberflex */
  const pjSec=document.getElementById('projetos');
  if(pjSec&&pjSec.querySelector('.pj-lista')){
    let pj=null;
    const direto=()=>/^#(projetos\/|caso$|alberflex$)/.test(location.hash);
    const boot=()=>pj||(pj=import('./3d/projetos.js?v=20261220').then(m=>m.init(pjSec,{lang:root.lang,retag:techify}),()=>{pjSec.classList.add('pj-estatico');return null;}));
    pjRender=l=>{if(pj||l!=='pt-BR')boot().then(a=>{if(a)a.lang(l);});};
    if(direto())boot();
    else{
      addEventListener('hashchange',function h(){if(direto()){removeEventListener('hashchange',h);boot();}});
      if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();boot();}},{rootMargin:'900px 0px'});io.observe(pjSec);}
      (window.requestIdleCallback||(f=>setTimeout(f,2500)))(()=>boot(),{timeout:4000});
    }
  }

  /* abertura com o nome: entra em sequência, espera ~2,8 s e leva o nome até o título da página; clique, tecla ou rolagem pulam */
  const intro=document.querySelector('.intro');
  if(intro&&root.classList.contains('intro-on')){
    try{sessionStorage.setItem('intro','1');}catch(e){}
    const nameP=intro.querySelector('.intro-name'),roleP=intro.querySelector('.intro-role'),hint=intro.querySelector('.intro-hint');
    const coarse=matchMedia('(pointer:coarse)').matches,evs=['pointerdown','keydown','wheel','touchstart'];
    let started=false,leaving=false,timer;
    const textBox=el=>{const r=document.createRange();r.selectNodeContents(el);return r.getBoundingClientRect();};
    const finish=()=>{root.classList.remove('intro-on','intro-go','intro-out','intro-slide');intro.remove();evs.forEach(t=>removeEventListener(t,skip));};
    const leave=fast=>{
      if(leaving)return;leaving=true;clearTimeout(timer);
      const d=fast?520:900;intro.style.setProperty('--d',d+'ms');
      root.classList.add('intro-out');
      const h1=document.querySelector('.hero h1'),p=nameP.getBoundingClientRect(),a=textBox(nameP.firstElementChild),b=h1&&textBox(h1),s=b?b.height/a.height:0;
      if(b&&b.top>=0&&b.bottom<=innerHeight&&Math.abs(b.width/a.width-s)<s*.06){
        nameP.style.transform=`translate(${b.left-p.left-s*(a.left-p.left)}px,${b.top-p.top-s*(a.top-p.top)}px) scale(${s})`;
      }else{root.classList.add('intro-slide');intro.classList.add('slide');}
      setTimeout(finish,d+40);
    };
    const skip=()=>leave(true);
    evs.forEach(t=>addEventListener(t,skip,{passive:true}));
    introSync=l=>{
      if(!intro.isConnected)return;
      const t=(document.querySelector('.hero .role')||{}).textContent||'';
      const parts=t.split(/,\s*|\s+(?:&|e|y|and)\s+(?=IA |applied )/).map(x=>x.trim()).filter(Boolean);
      if(parts.length)roleP.innerHTML=parts.map((x,i)=>`<span style="--i:${i}">${esc(x.charAt(0).toUpperCase()+x.slice(1))}</span>`).join('');
      hint.textContent=UI[l][coarse?'introTap':'introSkip'];
      if(!started){started=true;requestAnimationFrame(()=>root.classList.add('intro-go'));timer=setTimeout(()=>leave(false),2800);}
    };
    setTimeout(()=>{if(!started)introSync(lang);},700);
  }

  apply(lang);
  if(document.fonts)document.fonts.ready.then(setNavH);
}
