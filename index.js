const { addonBuilder, serveHTTP } = require('stremio-addon-sdk');
const { series, films } = require('./data');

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
  version: '1.7.0',
  name: 'WarMalletTv',
  description: 'All Warhammer+ series, films and shorts in one place',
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

builder.defineMetaHandler(async ({ id, type }) => {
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

builder.defineSubtitlesHandler(async ({ type, id }) => {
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

builder.defineStreamHandler(async ({ type, id, videoId }) => {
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

  // YouTube-backed movies (Astartes, Helsreach): Torrentio + all YouTube links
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

serveHTTP(builder.getInterface(), { port: process.env.PORT || 7000 });
console.log('WarMalletTv addon running on http://localhost:7000/manifest.json');