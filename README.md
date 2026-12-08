# STREAMX

STREAMX is a browser-based media hub with a TV-first layout. It uses your own authorized M3U/M3U8 sources; it does not supply subscriptions, paid channels, movies, or copyrighted episodes.

## Features

- Responsive navigation for Home, Discover, Anime, Movies, Series & VOD, Live TV, My List, Sports Center, Release Calendar, and Settings.
- M3U playlist import from a local file or a URL when the provider permits browser access.
- Live TV guide separated from playlist movie, series, and anime VOD entries.
- Searchable playlist movie and episode lists with playback in the built-in player.
- HLS playback through hls.js when supported, with browser-native playback fallback.
- XMLTV EPG loading and channel matching.
- Profiles, watchlists, collections, playback history, and personal titles stored in the browser.
- Sports schedules and fantasy watchlist tools.
- Keyboard search shortcut (/ or Ctrl/Cmd+K), reduced-motion preference, and larger-control preference.

## Connect your own sources

1. Open Settings or Live TV.
2. Import an M3U/M3U8 playlist file or enter a playlist URL from a provider you are authorized to use.
3. Live entries appear in Live TV. Entries identified as movies, series, or anime VOD appear in Movies or Series & VOD.
4. Select PLAY IN STREAMX to use the built-in player.

Some playlist URLs block browser requests through CORS. Some streams require provider-specific headers, authentication, DRM, or codecs that a browser cannot support. STREAMX does not bypass provider access controls or DRM. Use the provider's official app when its stream is not browser-compatible.

## Storage and privacy

Playlist text, profiles, watch history, and preferences are stored in this browser's local storage. Large playlists may exceed browser storage limits. Do not put private credentials into public source code or share a browser profile containing personal data.

## Samsung TV

This is a web app, not a native Samsung TV app. Older Samsung TV browsers may not support modern codecs, HLS playback, or all web APIs. Test on the target TV. No DRM bypass or transcoding is provided.

## Publish

In GitHub, open Settings -> Pages, select Deploy from a branch, choose main and /(root), then save.

## Free anime source finder

 The Anime library source panel includes Cinera and Anime-Planet, which the user supplied, plus Tubi, Pluto TV, and RetroCrush. These links open the external websites directly.

Episode buttons preserve and open the user's supplied title-specific links, including the Jujutsu Kaisen Google Drive episode links and Solo Leveling Season 1 and Season 2 episode links. They can also play matching entries from an imported playlist. If no episode-specific URL or playlist match exists, the episode row opens the Anime-Planet watch guide. External-site availability and playback are controlled by those sites. Crunchyroll is not used as a provider or fallback.
