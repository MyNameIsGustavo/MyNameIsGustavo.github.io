// Atualiza data/github.json com a atividade pública no GitHub, para o painel em /dados/.
// Roda todo dia pelo GitHub Actions (.github/workflows/youtube-stats.yml). Usa o GITHUB_TOKEN da própria automação, se houver.
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const USER = process.env.GH_USER || 'MyNameIsGustavo';
const OUT = new URL('../data/github.json', import.meta.url);
const TOKEN = process.env.GITHUB_TOKEN;

const get = async (url, gh = false) => {
  const headers = { 'User-Agent': 'site-stats', Accept: gh ? 'application/vnd.github+json' : 'application/json' };
  if (gh && TOKEN) headers.Authorization = `Bearer ${TOKEN}`;
  const r = await fetch(url, { headers });
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return r.json();
};

// contribuições do último ano, dia a dia (mesma fonte do quadro da página inicial)
const contrib = await get(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(USER)}?y=last`);
const today = new Date().toISOString().slice(0, 10);
const days = (contrib.contributions || []).filter((d) => d.date <= today).map((d) => ({ date: d.date, n: d.count || 0 }));
if (!days.length) throw new Error('contribuições vazias');

// semanas de domingo a sábado, como no GitHub
const weeks = [];
for (const d of days) {
  const dow = new Date(d.date + 'T00:00:00Z').getUTCDay();
  if (!weeks.length || dow === 0) weeks.push({ start: d.date, n: 0 });
  weeks[weeks.length - 1].n += d.n;
}
let longest = 0, run = 0;
for (const d of days) { run = d.n ? run + 1 : 0; longest = Math.max(longest, run); }
// a sequência atual não quebra só porque hoje ainda não teve contribuição
let current = 0;
for (let i = days.length - 1; i >= 0; i--) {
  if (days[i].n) current++;
  else if (i === days.length - 1) continue;
  else break;
}
const best = days.reduce((a, d) => (d.n > a.n ? d : a), { date: null, n: 0 });

// repositórios públicos próprios (sem forks) e linguagens por volume de código
const repos = (await get(`https://api.github.com/users/${encodeURIComponent(USER)}/repos?per_page=100&type=owner&sort=pushed`, true))
  .filter((r) => !r.fork && !r.archived && !r.private);
const bytes = {};
for (const r of repos) {
  const langs = await get(r.languages_url, true);
  for (const [k, v] of Object.entries(langs)) bytes[k] = (bytes[k] || 0) + v;
}
const all = Object.values(bytes).reduce((a, b) => a + b, 0) || 1;
const languages = Object.entries(bytes).sort((a, b) => b[1] - a[1]).slice(0, 6)
  .map(([name, b]) => ({ name, pct: Math.round((b / all) * 1000) / 10 }));

const next = {
  user: USER,
  total: days.reduce((a, d) => a + d.n, 0),
  activeDays: days.filter((d) => d.n).length,
  streak: { current, longest },
  best,
  weeks,
  repos: {
    count: repos.length,
    stars: repos.reduce((a, r) => a + (r.stargazers_count || 0), 0),
    recent: repos.slice(0, 4).map((r) => ({ name: r.name, url: r.html_url, desc: r.description || '', lang: r.language || '', stars: r.stargazers_count || 0, pushed: r.pushed_at })),
  },
  languages,
};

let prev = null;
try { prev = JSON.parse(await readFile(OUT, 'utf8')); } catch {}
const strip = (o) => { if (!o) return null; const { updated, ...rest } = o; return JSON.stringify(rest); };
if (strip(prev) === strip(next)) { console.log('GitHub: sem mudanças.'); process.exit(0); }
await mkdir(new URL('.', OUT), { recursive: true });
await writeFile(OUT, JSON.stringify({ updated: new Date().toISOString(), ...next }, null, 2) + '\n');
console.log(`GitHub: ${next.total} contribuições em 12 meses · ${next.repos.count} repositórios · ${languages.length} linguagens`);
