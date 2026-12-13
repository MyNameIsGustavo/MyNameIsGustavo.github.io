// Gera ../../3d/: projetos.js (a seção Projetos) e as partes que ela carrega sob demanda: os textos
// de cada idioma, o motor com o three.js e uma parte por cena. As partes levam hash no nome para o
// cache; a entrada tem nome fixo, e o script.js a importa com ?v= para renovar o cache.
import { build } from 'esbuild';
import { rmSync, mkdirSync, readdirSync, renameSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { carrega, IDIOMAS, PASTA_CENAS } from './projetos/dados.mjs';

const saida = fileURLToPath(new URL('../../3d/', import.meta.url));
const D = carrega();

// módulos que só existem no build: textos:<idioma> e cenas:mapa (as cenas que já têm arquivo)
const virtuais = {
  name: 'projetos',
  setup(b) {
    b.onResolve({ filter: /^(textos|cenas):/ }, a => ({ path: a.path, namespace: 'projetos' }));
    b.onLoad({ filter: /.*/, namespace: 'projetos' }, a => {
      if (a.path === 'cenas:mapa') {
        const linhas = D.cenas.map(c => `  ${JSON.stringify(c)}: () => import(${JSON.stringify('./' + c + '.js')})`);
        return { contents: `export default {\n${linhas.join(',\n')}\n};\n`, loader: 'js', resolveDir: PASTA_CENAS };
      }
      const l = a.path.slice('textos:'.length);
      if (!IDIOMAS.includes(l)) return { errors: [{ text: `idioma desconhecido: ${l}` }] };
      return { contents: JSON.stringify(D.idioma(l)), loader: 'json' };
    });
  }
};

rmSync(saida, { recursive: true, force: true });
mkdirSync(saida, { recursive: true });

await build({
  entryPoints: { projetos: 'projetos/secao.js' },
  bundle: true,
  splitting: true,
  format: 'esm',
  minify: true,
  target: 'es2020',
  legalComments: 'none',
  outdir: saida,
  entryNames: '[name]-[hash]',
  chunkNames: 'c-[hash]',
  logLevel: 'warning',
  plugins: [virtuais]
});

const ent = readdirSync(saida).find(f => /^projetos-[A-Z0-9]+\.js$/.test(f));
renameSync(saida + ent, saida + 'projetos.js');
console.log('cenas:', D.cenas.join(', ') || 'nenhuma');
console.log('3d/:', readdirSync(saida).join(', '));
