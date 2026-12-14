// Escreve a seção Projetos em português no index.html, entre os marcadores projetos:cabeca e
// projetos:corpo, com o mesmo código que refaz os textos na troca de idioma (projetos/markup.js).
// Assim o conteúdo fica no HTML estático: leitores de tela, buscadores e quem está sem JavaScript.
import { readFileSync, writeFileSync } from 'node:fs';
import { carrega, RAIZ } from './projetos/dados.mjs';
import { abaProjeto, maisProjetos, painel, esc, rico } from './projetos/markup.js';

const t = carrega().idioma('pt-BR');
const arq = new URL('index.html', RAIZ);
const antes = readFileSync(arq, 'utf8');
let html = antes;
const sel = t.projetos[0].id;   // o primeiro projeto do arquivo abre selecionado
const extras = Math.max(0, t.projetos.length - t.limite);   // no computador, atrás do Ver mais projetos

function troca(nome, linhas, recuo) {
  const A = `<!-- projetos:${nome}:inicio -->`, B = `<!-- projetos:${nome}:fim -->`;
  const i = html.indexOf(A), j = html.indexOf(B);
  if (i < 0 || j < i) { console.error(`index.html: marcadores projetos:${nome}:inicio e :fim não encontrados`); process.exit(1); }
  html = html.slice(0, i + A.length) + '\n' + linhas.map(x => recuo + x).join('\n') + '\n' + recuo + html.slice(j);
}

troca('cabeca', [
  `<h2 id="pj-title">${esc(t.secao.titulo)}</h2>`,
  `<p class="lede pj-lede">${rico(t.secao.lede)}</p>`,
  `<div class="pj-lista" id="pj-lista" role="tablist" aria-label="${esc(t.secao.titulo)}" aria-orientation="vertical">`,
  ...t.projetos.map((p, i) => '  ' + abaProjeto(p, t.ui, p.id === sel, i >= t.limite)),
  `</div>`,
  // no celular a lista é um carrossel: o trilho mostra quanto falta para os lados
  `<div class="pj-trilho" aria-hidden="true"><span></span></div>`,
  ...(extras ? [maisProjetos(extras, t.ui)] : [])
], '      ');
troca('corpo', t.projetos.map(p => painel(p, t.ui, p.id === sel)), '        ');

if (html !== antes) { writeFileSync(arq, html); console.log('index.html: seção Projetos atualizada'); }
else console.log('index.html: seção Projetos sem mudanças');
