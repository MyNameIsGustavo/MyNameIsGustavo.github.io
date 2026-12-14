// Lê data/projetos.json (só no build, em Node) e entrega os textos de cada idioma prontos para o
// site: com os nomes internos no lugar de {{chave}}, sem os campos de edição (_leia, todo) e
// marcando quais projetos já têm cena (um arquivo com o nome do campo "cena" em cenas/).
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const IDIOMAS = ['pt-BR', 'pt-PT', 'es', 'en'];
export const RAIZ = new URL('../../../', import.meta.url);
export const PASTA_CENAS = fileURLToPath(new URL('../cenas/', import.meta.url));
const MAX_CAP = 9;   // letras no nome de um capítulo
const CAMPOS = ['nome', 'status', 'periodo', 'problema', 'solucao', 'resultado', 'numeros', 'papel', 'tecnologias', 'detalhesTecnicos', 'cena'];

export function carrega() {
  const d = JSON.parse(readFileSync(new URL('data/projetos.json', RAIZ), 'utf8'));
  const nomes = d.nomes || {};
  const erros = [];
  const troca = s => s.replace(/\{\{(\w+)\}\}/g, (m, k) => {
    if (typeof nomes[k] !== 'string') { erros.push(`{{${k}}} não tem valor em "nomes"`); return m; }
    return nomes[k];
  });
  const fundo = v => typeof v === 'string' ? troca(v)
    : Array.isArray(v) ? v.map(fundo)
    : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fundo(x)]))
    : v;
  const temCena = p => !!p.cena && existsSync(PASTA_CENAS + p.cena + '.js');
  // capítulos: a cena diz quando cada um começa (CAPITULOS); o JSON dá o nome e a legenda
  const capsDaCena = p => {
    if (!temCena(p)) return 0;
    const m = /export const CAPITULOS = \[([\s\S]*?)\];/.exec(readFileSync(PASTA_CENAS + p.cena + '.js', 'utf8'));
    return m ? (m[1].match(/inicio\s*:/g) || []).length : 0;
  };

  // o que costuma quebrar ao editar o arquivo à mão
  const ids = new Set();
  for (const p of d.projetos) {
    if (!/^[a-z0-9-]+$/.test(p.id || '')) erros.push(`id inválido: "${p.id}" (use letras minúsculas, números e hífens)`);
    if (ids.has(p.id)) erros.push(`id repetido: ${p.id}`);
    ids.add(p.id);
    // todo projeto tem as três abas: Visão geral, Animação 3D e Detalhes técnicos
    if (!temCena(p)) erros.push(`${p.id}: falta a animação (tools/3d/cenas/${p.cena || p.id}.js); todo projeto tem Visão geral, Animação 3D e Detalhes técnicos`);
    if (!d.ui['pt-BR'].selos[p.onde]) erros.push(`${p.id}: "onde" deve ser ${Object.keys(d.ui['pt-BR'].selos).join(' ou ')}`);
    const nCaps = capsDaCena(p);
    for (const l of IDIOMAS) {
      const t = p[l];
      if (!t) { erros.push(`${p.id}: falta o idioma ${l}`); continue; }
      for (const c of CAMPOS) if (!(c in t)) erros.push(`${p.id} (${l}): falta o campo "${c}"`);
      if (!t.nome) erros.push(`${p.id} (${l}): "nome" vazio`);
      if ('numeros' in t && (!Array.isArray(t.numeros) || !t.numeros.length || t.numeros.some(n => !n || !n.valor || !n.texto)))
        erros.push(`${p.id} (${l}): "numeros" é uma lista de { "valor", "texto" } com pelo menos um item`);
      if (!(t.detalhesTecnicos && t.detalhesTecnicos.arquitetura)) erros.push(`${p.id} (${l}): "detalhesTecnicos" precisa de "arquitetura"`);
      if (temCena(p) && !(t.cena && t.cena.titulo && t.cena.alt)) erros.push(`${p.id} (${l}): a cena precisa de "titulo" e "alt"`);
      const caps = t.cena && t.cena.capitulos;
      if (nCaps || caps) {
        if (!Array.isArray(caps) || caps.length !== nCaps) erros.push(`${p.id} (${l}): a cena tem ${nCaps} capítulos e "capitulos" tem ${Array.isArray(caps) ? caps.length : 0}`);
        else caps.forEach((c, i) => {
          if (!c || !c.nome || !c.legenda) erros.push(`${p.id} (${l}): o capítulo ${i + 1} precisa de "nome" e "legenda"`);
          // no celular os botões dividem a largura em partes iguais
          else if ([...c.nome].length > MAX_CAP) erros.push(`${p.id} (${l}): o capítulo "${c.nome}" passa de ${MAX_CAP} letras e não cabe no celular`);
        });
      }
    }
  }
  for (const l of IDIOMAS) if (!d.secao[l] || !d.ui[l]) erros.push(`falta "secao" ou "ui" em ${l}`);
  const limite = d.limiteLista ?? 10;
  if (!Number.isInteger(limite) || limite < 1) erros.push(`"limiteLista" deve ser um número inteiro maior que zero`);

  const idioma = l => ({
    secao: fundo(d.secao[l]),
    ui: fundo(d.ui[l]),
    limite,
    projetos: d.projetos.map(p => ({ id: p.id, onde: p.onde, modulo: p.cena || null, temCena: temCena(p), ...fundo(p[l]) }))
  });
  IDIOMAS.forEach(idioma);   // passa por todos os textos para achar {{chave}} sem valor
  if (erros.length) throw new Error('data/projetos.json:\n  ' + [...new Set(erros)].join('\n  '));
  return { idioma, cenas: d.projetos.filter(temCena).map(p => p.cena) };
}
