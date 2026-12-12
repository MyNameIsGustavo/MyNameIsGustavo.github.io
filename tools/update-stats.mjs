// Atualiza data/stats.json com os números públicos do canal no YouTube.
// Roda todo dia pelo GitHub Actions (.github/workflows/youtube-stats.yml) com a chave em YT_API_KEY.
// Vídeos e Shorts são separados pelas listas automáticas do canal: UULF… (vídeos) e UUSH… (Shorts).
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const CHANNEL = 'UC1UOC-4N4SZ_z33XLhPGPtA';
const OUT = new URL('../data/stats.json', import.meta.url);
const KEY = process.env.YT_API_KEY;
if (!KEY) { console.error('YT_API_KEY não definida'); process.exit(1); }

const api = async (path, params) => {
  const url = new URL('https://www.googleapis.com/youtube/v3/' + path);
  for (const [k, v] of Object.entries({ ...params, key: KEY })) url.searchParams.set(k, v);
  const r = await fetch(url);
  if (r.status === 404) return null; // lista que ainda não existe (canal sem vídeos ou sem Shorts)
  if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`); // não mostra a URL, que contém a chave
  return r.json();
};

const playlistIds = async (playlistId) => {
  const ids = [];
  let pageToken = '';
  for (let i = 0; i < 40; i++) {
    const d = await api('playlistItems', { part: 'contentDetails', playlistId, maxResults: 50, ...(pageToken && { pageToken }) });
    if (!d) break;
    for (const it of d.items || []) ids.push(it.contentDetails.videoId);
    if (!d.nextPageToken) break;
    pageToken = d.nextPageToken;
  }
  return ids;
};

const cleanTitle = (t) => t.replace(/#\S+/g, '').replace(/\s{2,}/g, ' ').trim();

const summarize = async (playlistId) => {
  const ids = await playlistIds(playlistId);
  let views = 0, top = null;
  for (let i = 0; i < ids.length; i += 50) {
    const d = await api('videos', { part: 'statistics,snippet', id: ids.slice(i, i + 50).join(',') });
    for (const v of d?.items || []) {
      const n = Number(v.statistics.viewCount || 0);
      views += n;
      if (!top || n > top.views) top = { id: v.id, title: cleanTitle(v.snippet.title), views: n };
    }
  }
  return { count: ids.length, views, top };
};

const suffix = CHANNEL.slice(2);
const [videos, shorts] = await Promise.all([summarize('UULF' + suffix), summarize('UUSH' + suffix)]);
const next = { total: videos.views + shorts.views, videos, shorts };

let prev = null;
try { prev = JSON.parse(await readFile(OUT, 'utf8')); } catch {}
const same = prev && JSON.stringify({ total: prev.total, videos: prev.videos, shorts: prev.shorts }) === JSON.stringify(next);
if (same) { console.log('Sem mudanças.'); process.exit(0); }

await mkdir(new URL('.', OUT), { recursive: true });
await writeFile(OUT, JSON.stringify({ updated: new Date().toISOString(), ...next }, null, 2) + '\n');
console.log(`Atualizado: ${next.total} visualizações · ${videos.count} vídeos (${videos.views}) · ${shorts.count} Shorts (${shorts.views})`);
