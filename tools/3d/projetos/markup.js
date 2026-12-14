// HTML da seção Projetos. O mesmo código gera o português no index.html (build) e refaz os
// textos na troca de idioma (navegador), para as duas versões nunca divergirem.
// p: textos de um projeto num idioma, com id, onde e cena; ui: textos da interface no mesmo idioma.

export const ABAS = ['visao-geral', '3d', 'detalhes'];
const LOGO = {
  Alberflex: ['img/logos/alberflex.png', 22, 32],
  Unicamp: ['img/logos/unicamp.png', 94, 96]
};

export const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// texto com <strong> permitido; o resto vira texto puro
export const rico = s => esc(s).replace(/&lt;(\/?)strong&gt;/g, '<$1strong>');

const idTab = (id, aba) => aba ? `pj-${id}-t-${aba}` : `pj-t-${id}`;
const idPainel = (id, aba) => aba ? `pj-${id}-${aba}` : `pj-${id}`;
export const temAba = (p, aba) => aba !== '3d' || !!p.temCena;

// botão da lista de projetos; "extra" marca os que passam do limite da lista no computador
export function abaProjeto(p, ui, sel, extra) {
  return `<button type="button" role="tab"${extra ? ' class="pj-extra"' : ''} id="${idTab(p.id)}" aria-controls="${idPainel(p.id)}" aria-selected="${sel}" tabindex="${sel ? 0 : -1}" data-p="${p.id}"><span class="pj-nome">${esc(p.nome)}</span><span class="pj-selo">${esc(ui.selos[p.onde])}</span></button>`;
}

// no computador a lista mostra os primeiros projetos; este botão abre e fecha o resto
export function maisProjetos(n, ui) {
  const mais = ui.mais.replace('{n}', n);
  return `<button type="button" class="pj-mais" aria-expanded="false" aria-controls="pj-lista" data-mais="${esc(mais)}" data-menos="${esc(ui.menos)}">${esc(mais)}</button>`;
}

// a linha Em números: cada número com o que ele conta
function numeros(p, ui) {
  if (!p.numeros || !p.numeros.length) return '';
  return `<div class="pj-numeros"><h4>${esc(ui.campos.numeros)}</h4><ul>` +
    p.numeros.map(n => `<li><strong>${esc(n.valor)}</strong> <span>${rico(n.texto)}</span></li>`).join('') + `</ul></div>`;
}

export function visao(p, ui) {
  const [src, w, h] = LOGO[p.onde] || [];
  const fato = (k, v) => v ? `<div><dt>${esc(ui.campos[k])}</dt><dd>${v}</dd></div>` : '';
  const onde = (src ? `<img src="${src}" alt="" width="${w}" height="${h}" loading="lazy" decoding="async">` : '') + esc(ui.onde[p.onde]);
  const bloco = k => p[k] ? `<div class="pj-${k}"><h4>${esc(ui.campos[k])}</h4><p>${rico(p[k])}</p></div>` : '';
  return `<dl class="pj-fatos">${fato('onde', onde)}${fato('status', esc(p.status))}${fato('periodo', esc(p.periodo))}</dl>` +
    `<div class="pj-caso">${bloco('problema')}${bloco('solucao')}${bloco('resultado')}${numeros(p, ui)}${bloco('papel')}</div>`;
}

export function detalhes(p, ui) {
  const d = p.detalhesTecnicos || {};
  const tags = (p.tecnologias || []).map(t => `<span>${esc(t)}</span>`).join('');
  const int = (d.integracoes || []).map(x => `<li>${rico(x)}</li>`).join('');
  return `<div class="pj-tecs">` +
    (d.arquitetura ? `<div><h4>${esc(ui.campos.arquitetura)}</h4><p>${rico(d.arquitetura)}</p></div>` : '') +
    (tags ? `<div><h4>${esc(ui.campos.tecnologias)}</h4><div class="tags">${tags}</div></div>` : '') +
    (int ? `<div><h4>${esc(ui.campos.integracoes)}</h4><ul class="pj-int">${int}</ul></div>` : '') +
    `</div>`;
}

// legenda da figura: o título da cena ou, nas cenas com capítulos, a frase do capítulo
export const legenda = (p, i = 0) => p.cena.capitulos ? p.cena.capitulos[i].legenda : p.cena.titulo;
// com capítulos, todas as frases ficam empilhadas na mesma célula e só a do capítulo atual
// aparece: a legenda já nasce com a altura da maior e o texto abaixo não pula na troca.
// O título fica guardado ao lado: é ele que aparece quando a animação não roda (sem WebGL ou
// sem JavaScript), porque aí não há capítulo para acompanhar
const textoLegenda = (p, cap) => p.cena.capitulos
  ? p.cena.capitulos.map((c, i) => `<span class="pj-leg-c${i === cap ? ' on' : ''}">${esc(c.legenda)}</span>`).join('') +
    `<span class="pj-leg-t">${esc(p.cena.titulo)}</span>`
  : esc(p.cena.titulo);

export function figura(p, ui, cap = 0) {
  const c = p.cena;
  const caps = c.capitulos ? `<div class="pj-caps" role="group" aria-label="${esc(ui.capitulos)}">` +
    c.capitulos.map((x, i) => `<button type="button" aria-pressed="${i === cap}" data-c="${i}">${esc(x.nome)}</button>`).join('') + `</div>` : '';
  return `<figure class="pj-fig"><div class="pj-tela">` +
    `<div class="ap-scene pj-palco" aria-hidden="true"><div class="pj-skel"><span>${esc(ui.carregando)}</span></div></div>` +
    `<p class="pj-desc"><span class="pj-semgl">${esc(ui.semWebgl)} </span>${esc(c.alt)}</p>` +
    `<span class="pj-vivo" aria-live="polite"></span>` +
    `<button class="ap-play" type="button" hidden></button></div>` +
    caps + `<figcaption class="pj-leg">${textoLegenda(p, cap)}</figcaption></figure>`;
}

// painel completo de um projeto, com as abas internas
export function painel(p, ui, sel, abaSel = 'visao-geral') {
  const abas = ABAS.filter(a => temAba(p, a));
  const conteudo = { 'visao-geral': () => visao(p, ui), '3d': () => figura(p, ui), detalhes: () => detalhes(p, ui) };
  const classe = { 'visao-geral': 'pj-visao', '3d': 'pj-3d', detalhes: 'pj-tec' };
  return `<article class="pj-proj${sel ? ' on' : ''}" id="${idPainel(p.id)}" role="tabpanel" aria-labelledby="${idTab(p.id)}" data-p="${p.id}"${p.temCena ? ` data-cena="${p.modulo}"` : ''}>` +
    `<h3 class="pj-nome-h">${esc(p.nome)}</h3>` +
    `<div class="pj-abas" role="tablist" aria-label="${esc(ui.abasAria.replace('{nome}', p.nome))}">` +
    abas.map(a => `<button type="button" role="tab" id="${idTab(p.id, a)}" aria-controls="${idPainel(p.id, a)}" aria-selected="${a === abaSel}" tabindex="${a === abaSel ? 0 : -1}" data-aba="${a}">${esc(ui.abas[a])}</button>`).join('') +
    `</div>` +
    abas.map(a => `<div class="pj-aba ${classe[a]}${a === abaSel ? ' on' : ''}" role="tabpanel" id="${idPainel(p.id, a)}" aria-labelledby="${idTab(p.id, a)}" tabindex="0" data-aba="${a}">${conteudo[a]()}</div>`).join('') +
    `</article>`;
}
