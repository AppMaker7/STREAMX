import fs from 'node:fs/promises';

const key = process.env.TMDB_API_KEY;
if (!key) throw new Error('TMDB_API_KEY is missing. Add it as a GitHub Actions repository secret.');

const app = await fs.readFile('app.js', 'utf8');
const start = app.indexOf('  var MCU_TIMELINE=[');
const end = app.indexOf('\n  ];', start);
if (start < 0 || end < 0) throw new Error('Could not locate MCU_TIMELINE in app.js.');
const source = app.slice(start, end);
const rows = [...source.matchAll(/\['((?:[^'\\\\]|\\\\.)*)','(Movie|Series|Special|Finish line)','((?:[^'\\\\]|\\\\.)*)'\]/g)];
if (!rows.length) throw new Error('No MCU timeline rows were found.');

const cache = { generatedAt: new Date().toISOString(), source: 'TMDB', items: {} };
const base = 'https://api.themoviedb.org/3';
async function tmdb(path) {
  const url = new URL(base + path);
  url.searchParams.set('api_key', key);
  url.searchParams.set('language', 'en-US');
  const response = await fetch(url);
  if (!response.ok) throw new Error('TMDB request failed (' + response.status + ') for ' + path);
  return response.json();
}
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
for (const match of rows) {
  const rawTitle = match[1].replace(/\\'/g, "'");
  const kind = match[2];
  if (kind === 'Finish line') continue;
  const seasonMatch = rawTitle.match(/ · Season (\d+)/);
  const cleanTitle = rawTitle.replace(/ · (Season \d+|One-Shot|Limited Series)$/,'').replace(/ · Season \d+$/,'');
  try {
    const search = await tmdb('/search/multi?query=' + encodeURIComponent(cleanTitle) + '&include_adult=false');
    const candidates = (search.results || []).filter(x => x.media_type === 'movie' || x.media_type === 'tv');
    const expected = kind === 'Movie' ? 'movie' : 'tv';
    const chosen = candidates.find(x => x.media_type === expected) || candidates[0];
    if (!chosen) { cache.items[rawTitle] = { found: false }; continue; }
    const type = chosen.media_type;
    const details = await tmdb('/' + type + '/' + chosen.id);
    const item = {
      found: true,
      id: chosen.id,
      mediaType: type,
      title: details.title || details.name || cleanTitle,
      overview: details.overview || '',
      poster: details.poster_path ? 'https://image.tmdb.org/t/p/w500' + details.poster_path : '',
      backdrop: details.backdrop_path ? 'https://image.tmdb.org/t/p/w1280' + details.backdrop_path : '',
      releaseDate: details.release_date || details.first_air_date || '',
      rating: details.vote_average || null,
      genres: (details.genres || []).map(g => g.name),
      runtime: details.runtime || null,
      seasons: []
    };
    if (type === 'tv') {
      const seasonNumber = seasonMatch ? Number(seasonMatch[1]) : null;
      const seasons = (details.seasons || []).filter(s => s.season_number > 0 && (seasonNumber === null || s.season_number === seasonNumber));
      for (const season of seasons) {
        await wait(180);
        const seasonData = await tmdb('/tv/' + chosen.id + '/season/' + season.season_number);
        item.seasons.push({
          number: season.season_number,
          name: seasonData.name || season.name,
          episodeCount: seasonData.episodes?.length || season.episode_count || 0,
          episodes: (seasonData.episodes || []).map(ep => ({
            number: ep.episode_number,
            name: ep.name,
            airDate: ep.air_date || '',
            overview: ep.overview || '',
            still: ep.still_path ? 'https://image.tmdb.org/t/p/w300' + ep.still_path : ''
          }))
        });
      }
    }
    cache.items[rawTitle] = item;
  } catch (error) {
    console.error('Failed metadata lookup for', rawTitle, error.message);
    cache.items[rawTitle] = { found: false, error: error.message };
  }
  await wait(220);
}
await fs.mkdir('assets', { recursive: true });
await fs.writeFile('assets/tmdb-mcu.json', JSON.stringify(cache, null, 2) + '\n');
console.log('Wrote TMDB metadata for ' + Object.keys(cache.items).length + ' MCU timeline entries.');
