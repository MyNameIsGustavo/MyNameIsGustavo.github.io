// Lê data/projetos.json (só no build, em Node) e entrega os textos de cada idioma prontos para o
// site: com os nomes internos no lugar de {{chave}}, sem os campos de edição (_leia, todo) e
// marcando quais projetos já têm cena (um arquivo com o nome do campo "cena" em cenas/).
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const IDIOMAS = ['pt-BR', 'pt-PT', 'es', 'en'];
export const RAIZ = new URL('../../../', import.meta.url);
export const PASTA_CENAS = fileURLToPath(new URL('../cenas/', import.meta.url));
const CAMPOS = ['nome', 'status', 'periodo', 'problema', 'solucao', 'resultado', 'papel', 'tecnologias', 'detalhesTecnicos', 'cena'];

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

  // o que costuma quebrar ao editar o arquivo à mão
  const ids = new Set();
  for (const p of d.projetos) {
    if (!/^[a-z0-9-]+$/.test(p.id || '')) erros.push(`id inválido: "${p.id}" (use letras minúsculas, números e hífens)`);
    if (ids.has(p.id)) erros.push(`id repetido: ${p.id}`);
    ids.add(p.id);
    if (!d.ui['pt-BR'].selos[p.onde]) erros.push(`${p.id}: "onde" deve ser ${Object.keys(d.ui['pt-BR'].selos).join(' ou ')}`);
    for (const l of IDIOMAS) {
      const t = p[l];
      if (!t) { erros.push(`${p.id}: falta o idioma ${l}`); continue; }
      for (const c of CAMPOS) if (!(c in t)) erros.push(`${p.id} (${l}): falta o campo "${c}"`);
      if (!t.nome) erros.push(`${p.id} (${l}): "nome" vazio`);
      if (temCena(p) && !(t.cena && t.cena.alt)) erros.push(`${p.id} (${l}): a cena precisa de "titulo" e "alt"`);
    }
  }
  for (const l of IDIOMAS) if (!d.secao[l] || !d.ui[l]) erros.push(`falta "secao" ou "ui" em ${l}`);

  const idioma = l => ({
    secao: fundo(d.secao[l]),
    ui: fundo(d.ui[l]),
    projetos: d.projetos.map(p => ({ id: p.id, onde: p.onde, modulo: p.cena || null, temCena: temCena(p), ...fundo(p[l]) }))
  });
  IDIOMAS.forEach(idioma);   // passa por todos os textos para achar {{chave}} sem valor
  if (erros.length) throw new Error('data/projetos.json:\n  ' + [...new Set(erros)].join('\n  '));
  return { idioma, cenas: d.projetos.filter(temCena).map(p => p.cena) };
}
