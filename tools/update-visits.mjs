// Atualiza data/visits.json com as visitas do site, lidas do GoatCounter.
// Roda todo dia pelo GitHub Actions (.github/workflows/youtube-stats.yml) com o token em GOATCOUNTER_TOKEN.
// O site mostra só números agregados: total, últimos 30 dias, países, dispositivos e origem.
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const SITE = process.env.GOATCOUNTER_SITE || 'mynameisgustavo';
const START = '2026-12-01T00:00:00Z'; // início da contagem
const OUT = new URL('../data/visits.json', import.meta.url);
// aceita o token colado com espaços, quebra de linha ou com "Bearer " na frente
const TOKEN = (process.env.GOATCOUNTER_TOKEN || '').trim().replace(/^Bearer\s+/i, '').trim();
if (!TOKEN) { console.log('GOATCOUNTER_TOKEN não definido: visitas não atualizadas.'); process.exit(0); }
// diagnóstico sem expor o token (o log de um repositório público é público): só o tamanho e o formato
console.log(`Token: ${TOKEN.length} caracteres, ${/^[a-z0-9]+$/i.test(TOKEN) ? 'só letras e números' : 'com caracteres inesperados'}.`);

const hour = (d) => { const x = new Date(d); x.setUTCMinutes(0, 0, 0); return x.toISOString().replace('.000Z', 'Z'); };
const end = hour(Date.now() + 3600e3); // até a próxima hora cheia, para incluir a hora atual
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const api = async (path, params = {}, tries = 5) => {
  const url = new URL(`https://${SITE}.goatcounter.com/api/v0/${path}`);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  await wait(400); // a API aceita no máximo 4 chamadas por segundo
  const r = await fetch(url, { headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' } });
  if (r.status === 429 && tries > 1) {
    // limite estourado: espera o tempo que a API pede (ou 1,5 s) e tenta de novo
    const ms = parseFloat(((await r.text()).match(/in ([\d.]+)ms/) || [])[1]) || 1500;
    await wait(Math.ceil(ms) + 500);
    return api(path, params, tries - 1);
  }
  if (!r.ok) {
    // o GoatCounter explica o erro no corpo (JSON ou HTML): mostra só a mensagem
    const body = await r.text();
    const msg = (body.match(/"errors?"\s*:\s*"([^"]+)"/) || body.match(/<p>([^<]+)<\/p>/) || [])[1] || body.slice(0, 200);
    const hint = r.status === 401 ? ' (token desconhecido: crie outra chave em goatcounter → seu usuário → API e cole no secret GOATCOUNTER_TOKEN)'
      : r.status === 403 ? ' (falta a permissão de ler estatísticas na chave)'
      : r.status === 404 ? ' (o secret GOATCOUNTER_TOKEN não é desta conta ou a chave não tem acesso a mynameisgustavo.goatcounter.com)' : '';
    throw new Error(`${path}: HTTP ${r.status}: ${msg.trim()}${hint}`);
  }
  return r.json();
};
const list = async (page, limit) => {
  const d = await api(`stats/${page}`, { start: START, end, limit });
  return (d.stats || []).map((s) => ({ id: s.id ?? '', name: s.name ?? '', count: s.count || 0 })).filter((s) => s.count > 0);
};

const since30 = hour(Date.now() - 30 * 864e5);
// uma chamada por vez: a API aceita no máximo 4 por segundo
const all = await api('stats/total', { start: START, end });
const month = await api('stats/total', { start: since30, end });
const locations = await list('locations', 100);
const sizes = await list('sizes', 20);
const refs = await list('toprefs', 6);

// tamanhos de tela agrupados em celular, tablet e computador
const dev = { phone: 0, tablet: 0, desktop: 0 };
for (const s of sizes) {
  const k = /phone/.test(s.id) ? 'phone' : s.id === 'tablet' ? 'tablet' : /desktop/.test(s.id) ? 'desktop' : null;
  if (k) dev[k] += s.count;
}

const next = {
  since: START.slice(0, 10),
  total: all.total || 0,
  last30: month.total || 0,
  daily: (() => { // os 30 últimos dias, com zero nos dias sem visita
    const byDay = new Map((month.stats || []).map((s) => [s.day, s.daily || 0]));
    return Array.from({ length: 30 }, (_, i) => { const day = new Date(Date.now() - (29 - i) * 864e5).toISOString().slice(0, 10); return { day, n: byDay.get(day) || 0 }; });
  })(),
  countries: { count: locations.filter((s) => s.id).length, top: locations.filter((s) => s.id).slice(0, 5).map(({ id, count }) => ({ id, count })) },
  devices: dev,
  referrers: refs.map(({ name, count }) => ({ name, count })),
};

let prev = null;
try { prev = JSON.parse(await readFile(OUT, 'utf8')); } catch {}
if (prev) { delete prev.updated; }
if (prev && JSON.stringify(prev) === JSON.stringify(next)) { console.log('Visitas: sem mudanças.'); process.exit(0); }

await mkdir(new URL('.', OUT), { recursive: true });
await writeFile(OUT, JSON.stringify({ updated: new Date().toISOString(), ...next }, null, 2) + '\n');
console.log(`Visitas: ${next.total} no total · ${next.last30} em 30 dias · ${next.countries.count} países`);
