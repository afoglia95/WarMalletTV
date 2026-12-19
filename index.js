const path = require('path');
const express = require('express');
const { addonBuilder, getRouter, publishToCentral } = require('stremio-addon-sdk');
const { series, films } = require('./data');

const BASE_URL = process.env.BASE_URL || 'https://warmallettv.onrender.com';

// Normalize IDs so base IDs never contain a colon
const normId = (id) => id.replace(/^warmallet:/, 'warmallet_');

const episodeThumb = (imdbId, season, episode) =>
  `https://episodes.metahub.space/${imdbId}/${season}/${episode}/w780.jpg`;

const normItem = (item) => {
  const ytLinks =
    item.ytLinks || (item.ytId ? [{ id: item.ytId, label: item.name }] : []);
  const primaryYtId = ytLinks[0]?.id || item.ytId;
  const ytThumb = primaryYtId
    ? `https://i.ytimg.com/vi/${primaryYtId}/hqdefault.jpg`
    : null;

  return {
    ...item,
    id: normId(item.id),
    ytLinks,
    poster: ytThumb || item.poster,
    background: ytThumb || item.background || item.poster,
    videos: item.videos
      ? item.videos.map((v) => ({
          ...v,
          id: normId(v.id),
          thumbnail:
            v.thumbnail ||
            episodeThumb(item.target_id, v.season, v.episode)
        }))
      : undefined
  };
};

const seriesN = series.map(normItem);
const filmsN = films.map(normItem);
const allItems = [...seriesN, ...filmsN];
const byId = Object.fromEntries(allItems.map((item) => [item.id, item]));

const findItem = (rawId) => {
  if (!rawId) return null;
  const cleaned = rawId.split(':')[0];
  return byId[rawId] || byId[cleaned] || byId[normId(cleaned)] || null;
};

const manifest = {
  id: 'org.warmallettv.addon',
  version: '1.8.1',
  name: 'WarMalletTv',
  description: 'All Warhammer+ series, films and shorts in one place',
  logo: `${BASE_URL}/logo.png`,
  resources: ['catalog', 'meta', 'stream', 'subtitles'],
  types: ['movie', 'series'],
  catalogs: [
    { type: 'series', id: 'warmallettv_series', name: 'WarMalletTv Series' },
    { type: 'movie',  id: 'warmallettv_films',  name: 'WarMalletTv Films & Shorts' }
  ],
  idPrefixes: ['warmallet_']
};

const builder = new addonBuilder(manifest);

const toCatalogMeta = (item) => ({
  id: item.id,
  type: item.type,
  name: item.name,
  poster: item.poster,
  background: item.background,
  description: item.description,
  year: item.year
});

builder.defineCatalogHandler(({ id }) => {
  if (id === 'warmallettv_series') return Promise.resolve({ metas: seriesN.map(toCatalogMeta) });
  if (id === 'warmallettv_films')  return Promise.resolve({ metas: filmsN.map(toCatalogMeta) });
  return Promise.resolve({ metas: [] });
});

builder.defineMetaHandler(async ({ id }) => {
  const item = findItem(id);
  if (!item) return { meta: null };

  const imdbId = item.target_id;
  const cinemetaType = item.type === 'series' ? 'series' : 'movie';

  let cm = null;
  try {
    const res = await fetch(
      `https://v3-cinemeta.strem.io/meta/${cinemetaType}/${imdbId}.json`,
      { headers: { 'User-Agent': 'Mozilla/5.0' } }
    );
    if (res.ok) {
      const json = await res.json();
      cm = json.meta || null;
    }
  } catch (err) {
    console.log('[meta] cinemeta fetch failed:', err.message);
  }

  const primaryYtId = item.ytLinks?.[0]?.id;
  const ytThumb = primaryYtId
    ? `https://i.ytimg.com/vi/${primaryYtId}/hqdefault.jpg`
    : null;

  const meta = {
    id: item.id,
    type: item.type,
    name: item.name,
    poster: ytThumb || item.poster || cm?.poster,
    background: ytThumb || item.background || cm?.background || item.poster,
    logo: item.ytLinks?.length ? null : cm?.logo,
    description: item.description || cm?.description,
    releaseInfo: cm?.releaseInfo || String(item.year),
    year: item.year,
    runtime: cm?.runtime,
    imdbRating: cm?.imdbRating,
    genres: cm?.genres || ['Animation', 'Sci-Fi', 'Warhammer'],
    cast: cm?.cast,
    director: cm?.director,
    trailers: cm?.trailers
  };

  if (item.type === 'series' && item.videos) {
    meta.videos = item.videos.map((v) => ({
      id: v.id,
      season: v.season,
      episode: v.episode,
      title: v.title,
      released: v.released,
      thumbnail: v.thumbnail
    }));
  }

  return { meta };
});

builder.defineSubtitlesHandler(async ({ id }) => {
  let baseId = id;
  let season, episode;

  const parts = id.split(':');
  if (parts.length >= 3) {
    baseId = parts.slice(0, -2).join(':');
    season = parts[parts.length - 2];
    episode = parts[parts.length - 1];
  }

  const item = findItem(baseId) || findItem(id);
  if (!item) return { subtitles: [] };

  const imdbId = item.target_id;
  const url =
    item.type === 'series' && season && episode
      ? `https://opensubtitles-v3.strem.io/subtitles/series/${imdbId}:${season}:${episode}.json`
      : `https://opensubtitles-v3.strem.io/subtitles/${item.type}/${imdbId}.json`;

  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (res.ok) {
      const data = await res.json();
      return { subtitles: data.subtitles || [] };
    }
  } catch (err) {
    console.error('[subtitles] fetch error:', err.message);
  }

  return { subtitles: [] };
});

async function fetchTorrentio(type, imdbId, season, episode) {
  const url =
    type === 'series' && season && episode
      ? `https://torrentio.strem.fun/stream/series/${imdbId}:${season}:${episode}.json`
      : `https://torrentio.strem.fun/stream/movie/${imdbId}.json`;

  try {
    const res = await fetch(url, {
      headers: {
        'Accept': 'application/json, text/plain, */*',
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36'
      }
    });

    if (res.ok) {
      const data = await res.json();
      return data.streams || [];
    }
  } catch (err) {
    console.error('[torrentio] fetch error:', err.message);
  }
  return [];
}

builder.defineStreamHandler(async ({ id, videoId }) => {
  let baseId = id;
  let season, episode;

  const idParts = id.split(':');
  if (idParts.length >= 3) {
    baseId = idParts.slice(0, -2).join(':');
    season = idParts[idParts.length - 2];
    episode = idParts[idParts.length - 1];
  }

  if ((!season || !episode) && videoId) {
    const vParts = videoId.split(':');
    if (vParts.length >= 2) {
      season = vParts[vParts.length - 2];
      episode = vParts[vParts.length - 1];
      if (vParts.length >= 3) baseId = vParts.slice(0, -2).join(':');
    }
  }

  const item = findItem(baseId) || findItem(id);
  if (!item) return { streams: [] };

  if (item.ytLinks && item.ytLinks.length) {
    const torrentStreams = await fetchTorrentio('movie', item.target_id);

    const ytStreams = item.ytLinks.map((link) => ({
      name: 'WarMalletTv • YouTube',
      title: link.label || `${item.name} — Open on YouTube`,
      externalUrl: `https://www.youtube.com/watch?v=${link.id}`
    }));

    return {
      streams: [
        ...torrentStreams.map((s) => ({
          ...s,
          name: `WarMalletTv • ${s.name || 'Torrentio'}`
        })),
        ...ytStreams
      ]
    };
  }

  if (item.type === 'series' && (!season || !episode)) {
    return { streams: [] };
  }

  const rawStreams = await fetchTorrentio(
    item.type,
    item.target_id,
    season,
    episode
  );

  const streams = rawStreams.map((s) => ({
    ...s,
    name: `WarMalletTv • ${s.name || 'Torrentio'}`
  }));

  return { streams };
});

// ---------------------------------------------------------------------------
// Custom Dark / Gold Landing Page
// ---------------------------------------------------------------------------
const manifestUrl = `${BASE_URL}/manifest.json`;
const stremioInstallUrl = `stremio://${BASE_URL.replace(/^https?:\/\//, '')}/manifest.json`;
const stremioWebUrl = `https://web.stremio.com/#/addons?addon=${encodeURIComponent(manifestUrl)}`;

const landingHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>WarMalletTv — Stremio Addon</title>
  <link rel="icon" type="image/png" href="/logo.png" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: #141414;
      --panel: #1b1a18;
      --gold: #d2b278;
      --gold-bright: #f0d59c;
      --gold-dim: #8f7648;
      --text: #eae4d7;
      --muted: #9b9384;
      --border: rgba(210, 178, 120, 0.28);
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      background:
        radial-gradient(circle at 50% 18%, rgba(185, 146, 82, 0.16), transparent 46%),
        radial-gradient(circle at 50% 100%, rgba(120, 88, 38, 0.10), transparent 55%),
        var(--bg);
      color: var(--text);
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 36px 18px;
    }
    .shell {
      width: 100%;
      max-width: 820px;
      background: linear-gradient(180deg, rgba(27, 26, 24, 0.92), rgba(17, 17, 16, 0.96));
      border: 1px solid var(--border);
      border-radius: 14px;
      box-shadow:
        0 24px 70px rgba(0, 0, 0, 0.65),
        inset 0 1px 0 rgba(255, 230, 180, 0.08);
      padding: 40px 32px 32px;
      text-align: center;
      position: relative;
      overflow: hidden;
    }
    .shell::before {
      content: "";
      position: absolute;
      inset: 0;
      background: radial-gradient(circle at 50% 0%, rgba(210, 178, 120, 0.10), transparent 55%);
      pointer-events: none;
    }
    .logo-wrap {
      position: relative;
      margin: 0 auto 18px;
      max-width: 520px;
    }
    .logo-wrap img {
      width: 100%;
      height: auto;
      display: block;
      border-radius: 6px;
      filter: drop-shadow(0 10px 28px rgba(0, 0, 0, 0.8));
    }
    .eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: var(--gold);
      border: 1px solid var(--border);
      background: rgba(210, 178, 120, 0.07);
      padding: 6px 14px;
      border-radius: 999px;
      margin-bottom: 16px;
    }
    h1 {
      font-family: 'Cinzel', Georgia, serif;
      font-size: clamp(26px, 4vw, 36px);
      letter-spacing: 0.08em;
      color: var(--gold-bright);
      margin-bottom: 10px;
      text-shadow: 0 2px 18px rgba(210, 178, 120, 0.22);
    }
    .tagline {
      color: var(--muted);
      font-size: 16px;
      line-height: 1.55;
      max-width: 580px;
      margin: 0 auto 26px;
    }
    .pills {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 10px;
      margin-bottom: 30px;
    }
    .pill {
      font-size: 13px;
      color: var(--text);
      background: rgba(210, 178, 120, 0.08);
      border: 1px solid rgba(210, 178, 120, 0.22);
      padding: 7px 14px;
      border-radius: 8px;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 12px;
      margin-bottom: 26px;
    }
    .btn-primary {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 14px 30px;
      border-radius: 8px;
      font-weight: 700;
      font-size: 15px;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      text-decoration: none;
      color: #18130b;
      background: linear-gradient(180deg, #e6c88d 0%, #b38e50 100%);
      border: 1px solid #f2d9a4;
      box-shadow: 0 10px 26px rgba(179, 142, 80, 0.35);
      transition: transform 0.15s ease, box-shadow 0.15s ease, filter 0.15s ease;
    }
    .btn-primary:hover {
      transform: translateY(-1px);
      filter: brightness(1.06);
      box-shadow: 0 14px 30px rgba(179, 142, 80, 0.45);
    }
    .btn-secondary {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 14px 22px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 14px;
      text-decoration: none;
      color: var(--gold-bright);
      background: rgba(210, 178, 120, 0.07);
      border: 1px solid var(--border);
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    .btn-secondary:hover {
      background: rgba(210, 178, 120, 0.14);
      border-color: rgba(210, 178, 120, 0.5);
    }
    .manifest-box {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 10px;
      background: #10100f;
      border: 1px solid rgba(210, 178, 120, 0.18);
      border-radius: 8px;
      padding: 12px 14px;
      margin-bottom: 22px;
    }
    .manifest-box code {
      font-size: 13px;
      color: #d8c7a2;
      word-break: break-all;
    }
    .copy-btn {
      background: rgba(210, 178, 120, 0.14);
      color: var(--gold-bright);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 6px 12px;
      font-size: 12px;
      cursor: pointer;
    }
    .copy-btn:hover { background: rgba(210, 178, 120, 0.24); }
    .footer {
      font-size: 12px;
      color: #7d7669;
      line-height: 1.5;
    }
    .footer a { color: var(--gold); text-decoration: none; }
    .footer a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <main class="shell">
    <div class="logo-wrap">
      <img src="/logo.png" alt="WarMalletTv" />
    </div>

    <div class="eyebrow">Stremio Addon • v1.8.0</div>
    <h1>WarMalletTv</h1>
    <p class="tagline">
      All Warhammer+ series, films and shorts gathered into one unified library — with Torrentio stream aggregation, OpenSubtitles tracks, and direct YouTube links for classic fan films.
    </p>

    <div class="pills">
      <span class="pill">Warhammer+ Series</span>
      <span class="pill">Films &amp; Shorts</span>
      <span class="pill">Torrent Streams</span>
      <span class="pill">Subtitles</span>
      <span class="pill">YouTube Classics</span>
    </div>

    <div class="actions">
      <a class="btn-primary" href="${stremioInstallUrl}">Install in Stremio</a>
      <a class="btn-secondary" href="${stremioWebUrl}" target="_blank" rel="noopener">Open in Stremio Web</a>
      <a class="btn-secondary" href="/manifest.json" target="_blank" rel="noopener">View Manifest</a>
    </div>

    <div class="manifest-box">
      <code id="manifestUrl">${manifestUrl}</code>
      <button class="copy-btn" onclick="navigator.clipboard.writeText('${manifestUrl}'); this.textContent='Copied'; setTimeout(()=>this.textContent='Copy URL', 1800);">Copy URL</button>
    </div>

    <div class="footer">
      Curated catalog layer only — hosts no video files. Streams are aggregated from public addons and open sources.<br />
      <a href="https://github.com/afoglia95/WarMalletTV" target="_blank" rel="noopener">Source on GitHub</a>
    </div>
  </main>
</body>
</html>`;

const app = express();

// Serve logo and landing page
app.get('/logo.png', (req, res) => {
  res.sendFile(path.join(__dirname, 'logo.png'));
});

app.get('/', (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(landingHtml);
});

// Mount Stremio addon routes (/manifest.json, /catalog, /meta, /stream, /subtitles)
app.use(getRouter(builder.getInterface()));

const port = process.env.PORT || 7000;
app.listen(port, () => {
  console.log(`WarMalletTv addon running on http://localhost:${port}/manifest.json`);
  console.log(`Landing page: http://localhost:${port}/`);

  // Publish WarMalletTv to the Stremio Community Addons catalog
  publishToCentral('https://warmallettv.onrender.com/manifest.json')
    .then(() => console.log('Published to Stremio central catalog'))
    .catch((err) => console.error('Central publish failed:', err.message));
});