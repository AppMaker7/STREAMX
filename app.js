(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var STORAGE_KEY = 'streamx-mega-state-v1';
  var RECENT_SEARCHES_KEY = 'animora-recent-searches-v1';
  var recentSearches = [];
  var lastDiscoverItems = [];
  try { recentSearches = JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY) || '[]'); if (!Array.isArray(recentSearches)) recentSearches = []; } catch (e) { recentSearches = []; }
  var activeView = 'home', activeDetail = null, activeSeason = 0, activeCollection = 'all';
  var currentMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  var channels = [], playlistSources = [], selectedChannel = null, selectedChannelCategory = 'all';
  var currentMedia = null, mediaHls = null, liveHls = null, partyChannel = null, partyActive = false, syncingParty = false;
  var sessionStreams = Object.create(null), toastTimer = null, lastProgressWrite = 0;
  var PLAYLIST_STORAGE_KEY='streamx-playlist-library-v1';
  var epgChannels = [], epgPrograms = [], epgSourceUrl = '';
  var sportsActive = 'NFL', sportsCache = Object.create(null), fantasyAlertTimer = null;
  var fantasyArtCache = Object.create(null);
  var fantasyRoster = loadFantasyRoster();

  function animeSaltEpisodeLinks(slug, starts, counts, dubSeasons){
    return counts.map(function(count,seasonIndex){
      if(dubSeasons && dubSeasons.indexOf(seasonIndex+1)===-1)return null;
      return Array.from({length:count},function(_,episodeIndex){
        return 'https://animesalt.cx/episode/'+slug+'-'+(seasonIndex+1)+'x'+(starts[seasonIndex]+episodeIndex)+'/';
      });
    });
  }
  function numberedAnimeSeasons(names, starts, counts, width){
    return counts.map(function(count,seasonIndex){
      return {name:names[seasonIndex],episodes:Array.from({length:count},function(_,episodeIndex){
        return 'Episode '+String(starts[seasonIndex]+episodeIndex).padStart(width||3,'0');
      })};
    });
  }

  var catalog = [
    {id:'jjk',title:'JUJUTSU KAISEN',type:'Anime',year:2020,genres:['Action','Fantasy','Supernatural'],rating:'TV-14',description:'Yuji Itadori is drawn into the hidden world of curses after a dangerous encounter changes his life. A dark, high-energy supernatural action series.',poster:'https://a.storyblok.com/f/178900/1000x1500/31344fd68a/b593a8fac4e43ff71bda4102cfa4ea6b1599175943_main.png/m/filters%3Aquality%2895%29format%28webp%29',popularity:100,seasons:[{name:'Season 1 · 23 linked episodes',episodes:["Ryomen Sukuna","For Myself","Girl of Steel","Curse Womb Must Die","Curse Womb Must Die -II-","After Rain","Assault","Boredom","Small Fry and Reverse Retribution","Idle Transfiguration","Narrow-minded","To You, Someday","Tomorrow","Kyoto Sister School Exchange Event - Group Battle 0 -","Kyoto Sister School Exchange Event - Group Battle 1 -","Kyoto Sister School Exchange Event - Group Battle 2 -","Kyoto Sister School Exchange Event - Group Battle 3 -","Sage","Black Flash","Nonstandard","Jujutsu Koshien","The Origin of Blind Obedience","The Origin of Blind Obedience -II-"]}]},
    {id:'solo',title:'SOLO LEVELING',type:'Anime',year:2024,genres:['Action','Adventure','Fantasy'],rating:'TV-14',description:'Sung Jinwoo starts as the weakest hunter and gains a mysterious system that lets him grow stronger. Browse the episode list and open available viewing options.',poster:'https://cloudfront-us-east-1.images.arcpublishing.com/copesa/PONY6DXMCVC5XLSGGCGIHN3OUU.jpg',popularity:98,seasons:[{name:'Season 1',episodes:['I’m Used to It','If I Had One More Chance','It’s Like a Game','I’ve Gotta Get Stronger','A Pretty Good Deal','The Real Hunt Begins','Let’s See How Far I Can Go','The 10th S-Rank Hunter','You’ve Been Hiding Your Skills','What Is This, a Picnic?','A Knight Who Defends an Empty Throne','Arise']},{name:'Season 2 · English Dub · 13 Episodes',episodes:Array.from({length:13},function(_,i){return 'Episode '+(i+1);})}]},
    {id:'the-beginning-after-the-end',title:'THE BEGINNING AFTER THE END',type:'Anime',year:2025,genres:['Action','Adventure','Fantasy','Isekai'],rating:'TV-14',description:'King Grey is reborn as Arthur Leywin in a world of magic. The anime has two completed seasons with 12 episodes each. Poster artwork loads from the anime artwork catalog.',poster:'',popularity:91,manualEpisodes:true,seasons:[{name:'Season 1 · 12 Episodes',episodes:['The Rebirth of the King','The King, Under Attack','Meeting the King','Saved by the King',"The King's Test","The King's Training",'The King Says Goodbye','Reunited with the King','The King Teaches',"The King's Defiance","The King's Decision","The King's Departure"]},{name:'Season 2 · 12 Episodes',episodes:['The King Begins Adventuring','The Princess Begins Adventuring','The King Is Stranded',"The King's Homecoming","The King's Struggles",'The King Is Betrayed','The King Survives',"The King's Day in Court","The King's Gratitude",'The King Negotiates','The King Celebrates','The King Enrolls']}]},
    {id:'one-piece',title:'ONE PIECE',type:'Anime',year:1999,genres:['Action','Adventure','Comedy'],rating:'TV-14',description:'Monkey D. Luffy sets out with his crew on a huge adventure. AnimeSalt lists 1,155 episodes; its season guide marks seasons 1, 20 and 21 as dubbed and seasons 2–19 as sub-only.',poster:'https://images.justwatch.com/poster/146937912/s718/one-piece.jpg',popularity:97,episodeLinks:[],seasons:numberedAnimeSeasons(["Season 1 · English Dub · 61 Episodes","Season 2 · Sub Only · 16 Episodes","Season 3 · Sub Only · 15 Episodes","Season 4 · Sub Only · 38 Episodes","Season 5 · Sub Only · 13 Episodes","Season 6 · Sub Only · 52 Episodes","Season 7 · Sub Only · 33 Episodes","Season 8 · Sub Only · 35 Episodes","Season 9 · Sub Only · 73 Episodes","Season 10 · Sub Only · 45 Episodes","Season 11 · Sub Only · 26 Episodes","Season 12 · Sub Only · 14 Episodes","Season 13 · Sub Only · 35 Episodes","Season 14 · Sub Only · 60 Episodes","Season 15 · Sub Only · 62 Episodes","Season 16 · Sub Only · 50 Episodes","Season 17 · Sub Only · 118 Episodes","Season 18 · Sub Only · 36 Episodes","Season 19 · Sub Only · 109 Episodes","Season 20 · English Dub · 197 Episodes","Season 21 · English Dub · 67 Episodes"],[1,62,78,93,131,144,196,229,264,337,382,408,422,457,517,579,629,747,783,892,1089],[61,16,15,38,13,52,33,35,73,45,26,14,35,60,62,50,118,36,109,197,67],3)},
    {id:'bleach',title:'BLEACH',type:'Anime',year:2004,genres:['Action','Adventure','Supernatural'],rating:'TV-14',description:'Ichigo Kurosaki gains the powers of a Soul Reaper and is pulled into battles that cross the worlds of the living and the dead.',poster:'',popularity:93,seasons:[{name:'Original Series',episodes:['Agent of the Shinigami','Soul Society','Arrancar','The Lost Substitute']},{name:'Thousand-Year Blood War',episodes:['The Blood Warfare','The Separation','The Conflict']}]},
    {id:'demon-slayer',title:'DEMON SLAYER',type:'Anime',year:2019,genres:['Action','Fantasy'],rating:'TV-14',description:'Tanjiro joins the Demon Slayer Corps and searches for a way to help his sister while protecting others from demons.',poster:'https://image.tmdb.org/t/p/original/xUfRZu2mi8jH6SzQEJGP6tjBuYj.jpg',popularity:90,seasons:[{name:'Season 1',episodes:['Final Selection','Asakusa','Tsuzumi Mansion','Natagumo Mountain']},{name:'Mugen Train',episodes:['Mugen Train Arc']},{name:'Entertainment District',episodes:['Entertainment District Arc']}]},
    {id:'fmab',title:'FULLMETAL ALCHEMIST: BROTHERHOOD',type:'Anime',year:2009,genres:['Action','Adventure','Fantasy'],rating:'TV-14',description:'Edward and Alphonse Elric search for the Philosopher’s Stone after a forbidden alchemy experiment changes their lives. English dub. 64 episodes.',poster:'https://d2gpx7np84fwh1.cloudfront.net/external/hls-mh.ondemandkorea.com/prod/season_None/season_posters/en-landscape-fullmetal-alchemist-brotherhood_0e50614e.jpg?width=1920',popularity:89,seasons:[{name:'English Dub · 64 Episodes',episodes:Array.from({length:64},function(_,i){return 'Episode '+String(i+1).padStart(2,'0');})}]},
    {id:'naruto',title:'NARUTO',type:'Anime',year:2002,genres:['Action','Adventure'],rating:'TV-14',description:'The original Naruto series. AnimeSalt lists English audio across all 220 episodes.',poster:'https://naruto-official.com/special/anime_gallery/anime-gallery1.webp',popularity:88,episodeSourceName:'AnimeSalt',episodeLinks:animeSaltEpisodeLinks('naruto',[1,58,101,142,184],[57,43,41,42,37]),altEpisodeLinks:['https://pluto.tv/us/shows/2740026/episode/5d278d5f9e0908329b25beae/','https://pluto.tv/us/shows/2740026/episode/5d278cf89e0908329b25bdc1/','https://pluto.tv/us/shows/2740026/episode/5d278cfe9e0908329b25be16/','https://pluto.tv/us/shows/2740026/episode/5d278cf89e0908329b25bde3/','https://pluto.tv/us/shows/2740026/episode/5d278cf89e0908329b25bdd2/','https://pluto.tv/us/shows/2740026/episode/5d278cfe9e0908329b25be27/','https://pluto.tv/us/shows/2740026/episode/5d278cf89e0908329b25bdb0/','https://pluto.tv/us/shows/2740026/episode/5d278cf49e0908329b25bd99/','https://pluto.tv/us/shows/2740026/episode/5d278cf89e0908329b25bdf4/','https://pluto.tv/us/shows/2740026/episode/5d278ca09e0908329b25bcd8/','https://pluto.tv/us/shows/2740026/episode/5d278ca09e0908329b25bce9/','https://pluto.tv/us/shows/2740026/episode/5d278c9d9e0908329b25bc6a/','https://pluto.tv/us/shows/2740026/episode/5d278ca09e0908329b25bca2/','https://pluto.tv/us/shows/2740026/episode/5d278ca09e0908329b25bc80/','https://pluto.tv/us/shows/2740026/episode/5d278ca09e0908329b25bc91/','https://pluto.tv/us/shows/2740026/episode/5d278ca09e0908329b25bcc7/','https://pluto.tv/us/shows/2740026/episode/5d278ca09e0908329b25bcb6/','https://pluto.tv/us/shows/2740026/episode/5d278c5a9e0908329b25bb61/','https://pluto.tv/us/shows/2740026/episode/5d278c5a9e0908329b25bb50/','https://pluto.tv/us/shows/2740026/episode/5d278c699e0908329b25bbd4/','https://pluto.tv/us/shows/2740026/episode/5d278c5a9e0908329b25bba7/','https://pluto.tv/us/shows/2740026/episode/5d278c5a9e0908329b25bb96/','https://pluto.tv/us/shows/2740026/episode/5d278c5a9e0908329b25bb85/','https://pluto.tv/us/shows/2740026/episode/5d278c589e0908329b25bb74/','https://pluto.tv/us/shows/2740026/episode/5d278c589e0908329b25bb3a/','https://pluto.tv/us/shows/2740026/episode/5d278c2f9e0908329b25ba9e/','https://pluto.tv/us/shows/2740026/episode/5d278c299e0908329b25ba75/','https://pluto.tv/us/shows/2740026/episode/5d278c299e0908329b25ba64/','https://pluto.tv/us/shows/2740026/episode/5d278c299e0908329b25ba53/','https://pluto.tv/us/shows/2740026/episode/5d278c299e0908329b25ba31/','https://pluto.tv/us/shows/2740026/episode/5d278c299e0908329b25ba42/','https://pluto.tv/us/shows/2740026/episode/5d278c289e0908329b25ba20/','https://pluto.tv/us/shows/2740026/episode/5d278c289e0908329b25ba0a/','https://pluto.tv/us/shows/2740026/episode/5d278c0d9e0908329b25b947/','https://pluto.tv/us/shows/2740026/episode/5d278c0c9e0908329b25b8da/','https://pluto.tv/us/shows/2740026/episode/5d278c0d9e0908329b25b912/','https://pluto.tv/us/shows/2740026/episode/5d278c0e9e0908329b25b966/','https://pluto.tv/us/shows/2740026/episode/5d278c0d9e0908329b25b8f0/','https://pluto.tv/us/shows/2740026/episode/5d278c0d9e0908329b25b934/','https://pluto.tv/us/shows/2740026/episode/5d278c0d9e0908329b25b923/','https://pluto.tv/us/shows/2740026/episode/5d40d45490bdab1c079bb55a/','https://pluto.tv/us/shows/2740026/episode/5d40d45490bdab1c079bb56b/','https://pluto.tv/us/shows/2740026/episode/5d278c0d9e0908329b25b901/','https://pluto.tv/us/shows/2740026/episode/5d40d080f6aea5174107bc74/','https://pluto.tv/us/shows/2740026/episode/5d40d07ff6aea5174107bc50/','https://pluto.tv/us/shows/2740026/episode/5d40d3f790bdab1c079bb525/','https://pluto.tv/us/shows/2740026/episode/5d40d07ff6aea5174107bc61/','https://pluto.tv/us/shows/2740026/episode/5d40d044f6aea5174107bc35/','https://pluto.tv/us/shows/2740026/episode/5d40d3f790bdab1c079bb514/'],seasons:numberedAnimeSeasons(['Season 1 · 57 Episodes','Season 2 · 43 Episodes','Season 3 · 41 Episodes','Season 4 · 42 Episodes','Season 5 · 37 Episodes'],[1,58,101,142,184],[57,43,41,42,37],3)},

    {id:'boruto',title:'BORUTO: NARUTO NEXT GENERATIONS',type:'Anime',year:2017,genres:['Action','Adventure'],rating:'TV-14',description:'Boruto Uzumaki and the next generation of shinobi take on new missions and challenges.',poster:'',popularity:83,seasons:[{name:'Episodes 001–293',episodes:Array.from({length:293},function(_,i){return 'Episode '+String(i+1).padStart(3,'0');})}]},
    {id:'pokemon',title:'POKÉMON',type:'Anime',year:1997,genres:['Adventure','Comedy','Fantasy'],rating:'TV-Y7',description:'Ash, Pikachu, and their friends travel across regions, meet Pokémon, and take on new challenges.',poster:'',popularity:82,seasons:[{name:'Original Series · 276 Episodes',episodes:Array.from({length:276},function(_,i){return 'Episode '+String(i+1).padStart(3,'0');})}]},
    {id:'yugioh',title:'YU-GI-OH!',type:'Anime',year:2000,genres:['Adventure','Fantasy'],rating:'TV-Y7',description:'Yugi and his friends face rivals and challenges through the game of Duel Monsters.',poster:'',popularity:80,seasons:[{name:'Duel Monsters · 224 Episodes',episodes:Array.from({length:224},function(_,i){return 'Episode '+String(i+1).padStart(3,'0');})}]},
    {id:'sonic-x',title:'SONIC X',type:'Anime',year:2003,genres:['Action','Adventure','Comedy'],rating:'TV-Y7',description:'Sonic and his friends find themselves on Earth and race to protect it from danger.',poster:'',popularity:76,seasons:[{name:'Season 1–3 · 78 Episodes',episodes:Array.from({length:78},function(_,i){return 'Episode '+String(i+1).padStart(2,'0');})}]},
    {id:'hunter-x-hunter',title:'HUNTER × HUNTER',type:'Anime',year:2011,genres:['Action','Adventure','Fantasy'],rating:'TV-14',description:'Gon Freecss sets out to become a Hunter and find his father. AnimeSalt lists English audio across all 148 episodes.',poster:'',popularity:87,episodeSourceName:'AnimeSalt',episodeLinks:animeSaltEpisodeLinks('hunter-x-hunter',[1,27,39,59,76,137],[26,12,20,17,61,12]),altEpisodeLinks:['https://pluto.tv/us/shows/2480090/episode/5a9746bf01e9cef754fab6d0/'],seasons:numberedAnimeSeasons(['Season 1 · 26 Episodes','Season 2 · 12 Episodes','Season 3 · 20 Episodes','Season 4 · 17 Episodes','Season 5 · 61 Episodes','Season 6 · 12 Episodes'],[1,27,39,59,76,137],[26,12,20,17,61,12],3)},
    {id:'death-note',title:'DEATH NOTE',type:'Anime',year:2006,genres:['Mystery','Thriller','Supernatural'],rating:'TV-14',description:'A student discovers a mysterious notebook with extraordinary powers, setting off a battle of strategy and morality.',poster:'',popularity:85,episodeLinks:['https://pluto.tv/us/shows/2470040/episode/5981252c79170a222aba65c2/'],seasons:[{name:'All 37 Episodes',episodes:Array.from({length:37},function(_,i){return 'Episode '+String(i+1).padStart(2,'0');})}]},
    {id:'jojo',title:'JOJO’S BIZARRE ADVENTURE',type:'Anime',year:2012,genres:['Action','Adventure','Supernatural'],rating:'TV-14',description:'Across generations, the Joestar family faces unusual enemies and supernatural battles.',poster:'',popularity:81,episodeLinks:['https://pluto.tv/us/shows/2900152/episode/5c13dde95bd20aa426d4ac29/'],seasons:[{name:'Phantom Blood & Battle Tendency',episodes:Array.from({length:26},function(_,i){return 'Episode '+String(i+1).padStart(2,'0');})},{name:'Stardust Crusaders',episodes:Array.from({length:48},function(_,i){return 'Episode '+String(i+1).padStart(2,'0');})},{name:'Diamond Is Unbreakable',episodes:Array.from({length:39},function(_,i){return 'Episode '+String(i+1).padStart(2,'0');})},{name:'Golden Wind',episodes:Array.from({length:39},function(_,i){return 'Episode '+String(i+1).padStart(2,'0');})}]},
    {id:'inuyasha',title:'INUYASHA',type:'Anime',year:2000,genres:['Action','Adventure','Fantasy'],rating:'TV-14',description:'Kagome travels between modern Japan and the past, joining Inuyasha on a quest to recover the Shikon Jewel shards.',poster:'',popularity:78,episodeLinks:['https://pluto.tv/us/shows/2800080/episode/63b7d669d576210013020caf/','https://pluto.tv/us/shows/2800080/episode/63b7ece96d7934001350a013/','https://pluto.tv/us/shows/2800080/episode/63bc929de21bf90013c697b2/','https://pluto.tv/us/shows/2800080/episode/63b7ee58a6bb3b001474d3a3/','https://pluto.tv/us/shows/2800080/episode/63b7efbf8ffdc40013eef6ca/','https://pluto.tv/us/shows/2800080/episode/63b81d07bc65210013557a19/','https://pluto.tv/us/shows/2800080/episode/63b81e271f9a4e0013930af9/','https://pluto.tv/us/shows/2800080/episode/63b820f1bc65210013557e7c/','https://pluto.tv/us/shows/2800080/episode/63b820fbbc65210013558060/','https://pluto.tv/us/shows/2800080/episode/63b8d4f18ba71d0013edcdb6/','https://pluto.tv/us/shows/2800080/episode/63bc8e696d793400135202bb/','https://pluto.tv/us/shows/2800080/episode/63bc8e616d793400135201b4/','https://pluto.tv/us/shows/2800080/episode/63bc91398ffdc40013f03e07/','https://pluto.tv/us/shows/2800080/episode/63bc9299e21bf90013c696d5/','https://pluto.tv/us/shows/2800080/episode/63bc92a8e21bf90013c69a10/','https://pluto.tv/us/shows/2800080/episode/63bc92a4e21bf90013c69933/','https://pluto.tv/us/shows/2800080/episode/63bc9405a6bb3b001476adf3/','https://pluto.tv/us/shows/2800080/episode/63bc9401a6bb3b001476ad16/','https://pluto.tv/us/shows/2800080/episode/63bc96d6eb85c5001334a4bb/','https://pluto.tv/us/shows/2800080/episode/63bc96d1eb85c5001334a3d7/','https://pluto.tv/us/shows/2800080/episode/63bc96e3eb85c5001334a72e/','https://pluto.tv/us/shows/2800080/episode/63bc96e8eb85c5001334a80b/','https://pluto.tv/us/shows/2800080/episode/63bc983d501aab0013bb0e43/','https://pluto.tv/us/shows/2800080/episode/63bc9839501aab0013bb0d66/','https://pluto.tv/us/shows/2800080/episode/63bc9845501aab0013bb0fa0/','https://pluto.tv/us/shows/2800080/episode/63bc9b0de21bf90013c6a16b/','https://pluto.tv/us/shows/2800080/episode/63bc9b13e21bf90013c6a2c2/'],seasons:[{name:'Original Series · 167 Episodes',episodes:Array.from({length:167},function(_,i){return 'Episode '+String(i+1).padStart(3,'0');})},{name:'The Final Act · 26 Episodes',episodes:Array.from({length:26},function(_,i){return 'Final Act Episode '+String(i+1).padStart(2,'0');})}]},
    {id:'attack-titan',title:'ATTACK ON TITAN',type:'Anime',year:2013,genres:['Action','Drama','Fantasy'],rating:'TV-MA',description:'Humanity fights for survival behind massive walls in a world where enormous threats roam beyond them.',poster:'https://images.justwatch.com/poster/8589253/s718/attack-on-titan.jpg',popularity:86,seasons:[{name:'Season 1',episodes:['To You, in 2000 Years','That Day','A Dim Light Amid Despair']},{name:'Final Season',episodes:['The Other Side of the Sea','The Final Chapters']}]},
    {id:'frieren',title:'FRIEREN: BEYOND JOURNEY’S END',type:'Anime',year:2023,genres:['Adventure','Drama','Fantasy'],rating:'TV-14',description:'After a heroic journey ends, an elven mage begins a quieter journey to understand the people and moments she once traveled past.',poster:'https://images.justwatch.com/poster/309935156/s718/frieren-beyond-journeys-end.jpg',popularity:84,seasons:[{name:'Season 1',episodes:['The End of the Journey','It Didn’t Have to Be Magic','Killing Magic']}]},
    {id:'dune2',title:'DUNE: PART TWO',type:'Movie',year:2024,genres:['Adventure','Drama','Sci-Fi'],rating:'PG-13',description:'Paul Atreides joins Chani and the Fremen while facing the choices that could shape the future of Arrakis.',poster:'https://occ-0-3012-2433.1.nflxso.net/dnm/api/v6/MgXQGyNr1xbI8tJSYiMWv5kXg5g/AAAABXxnf0m3-sygIdjExwlejdRzQ5d6MqTeaQaPsLfvam1Hh6cU-y83NDMS8Xcz6BgvWJsEvfHFY1skLv1-8uYhq6D0EU3daGOGUlEPoGI3DsaMbH73mxFn1U06UA.jpg?r=1ab',popularity:92},
    {id:'spiderverse',title:'SPIDER-MAN: ACROSS THE SPIDER-VERSE',type:'Movie',year:2023,genres:['Action','Adventure','Animation'],rating:'PG',description:'Miles Morales reunites with friends from across the multiverse and discovers a much bigger Spider-Verse.',poster:'https://occ-0-3012-2433.1.nflxso.net/dnm/api/v6/MgXQGyNr1xbI8tJSYiMWv5kXg5g/AAAABank3Bo2eplB7R0RJPoyIAEIO1_nqH1H2cCB6TEzY06QiCKNIx2oYsg3oPmuqAen6nI6n6eGoaVzX8PWO-miTYdnUnHPSe1DcFaI2QEmwMQOaMRNXnp3jkt7vQ.jpg?r=7ea',popularity:91},
    {id:'interstellar',title:'INTERSTELLAR',type:'Movie',year:2014,genres:['Adventure','Drama','Sci-Fi'],rating:'PG-13',description:'A team travels beyond familiar space in search of a future for humanity.',poster:'https://occ-0-3012-3996.1.nflxso.net/dnm/api/v6/MgXQGyNr1xbI8tJSYiMWv5kXg5g/AAAABVgTMlqs8e_nKaWfYtIZl_rtmKeFiyDoYyIDCvveNd_YnKYp5VhbMf_Z0yBSoaNWZIbL7oXEcns9cC6IEmWKDhY4_Yi1hh0S6r4wS7V4m7gprmRYUTkj6cshRg.jpg?r=835',popularity:89},
    {id:'batman',title:'THE BATMAN',type:'Movie',year:2022,genres:['Action','Crime','Drama'],rating:'PG-13',description:'A young Batman follows a trail of clues through Gotham while confronting corruption across the city.',poster:'https://occ-0-3012-114.1.nflxso.net/dnm/api/v6/Z-WHgqd_TeJxSuha8aZ5WpyLcX8/AAAABSn_cT-qW8mKjAz7GnkcpvPHTyR1lbDhyuTdApyrCVu75H1tFBXKnbE4NIQ9HFDDEwjSMdlTckx5Q8WxnRUd90bZ1lLBlGiVJ2n_.jpg?r=973',popularity:85},
    {id:'topgun',title:'TOP GUN: MAVERICK',type:'Movie',year:2022,genres:['Action','Drama'],rating:'PG-13',description:'A veteran pilot returns to train a new group of graduates for a demanding mission.',poster:'https://occ-0-3012-114.1.nflxso.net/dnm/api/v6/MgXQGyNr1xbI8tJSYiMWv5kXg5g/AAAABaEX93z8ScEhAchZ2kYjLgtNJFa5Vlr14SJkBDaFOXD3SrpdXDUnLmJOJpUBjDSy2wOisr7ZKoKcrwjPLyppvRvHszxRIY185Nn6xMI5kYNSH6w9vhaQfURu3Q.jpg?r=7a5',popularity:82},
    {id:'stranger-things',title:'STRANGER THINGS',type:'Series',year:2016,genres:['Drama','Fantasy','Mystery'],rating:'TV-14',description:'A group of friends in a small town encounter strange events and uncover mysteries that reach far beyond their neighborhood.',poster:'https://occ-0-3012-116.1.nflxso.net/dnm/api/v6/MgXQGyNr1xbI8tJSYiMWv5kXg5g/AAAABd4ufZ0MVAnGJT0lo5yY2IckTftPvViSfqgcClp-8NCTzZaByMUGhMDuPZZtljfbCF4bZAAYKsxbr_DLfj0X9E_h7RNCLIz8IoAAvtouYLpW-5CXT8PVzGJmIg.jpg?r=eb2',popularity:87,seasons:[{name:'Season 1',episodes:['Chapter One: The Vanishing of Will Byers','Chapter Two: The Weirdo on Maple Street','Chapter Three: Holly, Jolly','Chapter Four: The Body','Chapter Five: The Flea and the Acrobat','Chapter Six: The Monster','Chapter Seven: The Bathtub','Chapter Eight: The Upside Down']},{name:'Season 2',episodes:['Chapter One: MADMAX','Chapter Two: Trick or Treat, Freak','Chapter Three: The Pollywog','Chapter Four: Will the Wise','Chapter Five: Dig Dug','Chapter Six: The Spy','Chapter Seven: The Lost Sister','Chapter Eight: The Mind Flayer','Chapter Nine: The Gate']},{name:'Season 3',episodes:['Chapter One: Suzie, Do You Copy?','Chapter Two: The Mall Rats','Chapter Three: The Case of the Missing Lifeguard','Chapter Four: The Sauna Test','Chapter Five: The Flayed','Chapter Six: E Pluribus Unum','Chapter Seven: The Bite','Chapter Eight: The Battle of Starcourt']},{name:'Season 4',episodes:['Chapter One: The Hellfire Club','Chapter Two: Vecna’s Curse','Chapter Three: The Monster and the Superhero','Chapter Four: Dear Billy','Chapter Five: The Nina Project','Chapter Six: The Dive','Chapter Seven: The Massacre at Hawkins Lab','Chapter Eight: Papa','Chapter Nine: The Piggyback']},{name:'Season 5',episodes:['Chapter One: The Crawl','Chapter Two: The Vanishing of Holly Wheeler','Chapter Three: The Turnbow Trap','Chapter Four: Sorcerer','Chapter Five: Shock Jock','Chapter Six: Escape from Camazotz','Chapter Seven: The Bridge','Chapter Eight: The Rightside Up']}]},
    {id:'planet-earth',title:'PLANET EARTH',type:'Series',year:2006,genres:['Documentary','Nature'],rating:'TV-G',description:'A documentary journey through remarkable habitats and the wildlife that lives in them.',poster:'https://occ-0-3012-33.1.nflxso.net/dnm/api/v6/MgXQGyNr1xbI8tJSYiMWv5kXg5g/AAAABVqksNlrFE78D5yFKX4t1oWnBWHEZ7yVvV0FKV3mnGjlUszLEkeCJM9ek5vyk_zdfxRdi3lCl8bftr6BGSM6xqDViKHk8PnGgxc_e6opuNHl20MpvgHHYn7QFQ.jpg?r=3c5',popularity:78,seasons:[{name:'Season 1',episodes:['From Pole to Pole','Mountains','Fresh Water']}]}
  ];



  // Expanded anime discovery set. Season and episode details are fetched on demand;
  // titles are not marked as playable unless a verified source is attached.
  catalog = catalog.concat([
    {id:'worlds-best-martial-artist',title:"WORLD'S BEST MARTIAL ARTIST",type:'Anime',year:2024,genres:['Action','Fantasy','Martial Arts'],rating:'TV-14',description:'Fang Ping is reborn in a parallel world and discovers a martial-arts system that drives his growth. Chinese animated series (全球高武), also known as Global Martial Arts.',poster:'',popularity:88,seasons:[{name:'Season 1 · 16 Episodes',episodes:Array.from({length:16},function(_,i){return 'Episode '+String(i+1).padStart(2,'0');})}],metadataSource:'Moviefone / Tencent Video listing · 1 season · 16 episodes'} ,
    {id:'my-hero-academia',title:'MY HERO ACADEMIA',type:'Anime',year:2016,genres:['Action','Superhero','School'],rating:'TV-14',description:'Izuku Midoriya dreams of becoming a hero. AnimeSalt lists English audio across 171 episodes in 8 seasons.',poster:'',popularity:91,episodeSourceName:'AnimeSalt',episodeLinks:animeSaltEpisodeLinks('my-hero-academia',[1,1,1,1,1,1,1,1],[13,25,25,25,25,25,21,12]),seasons:numberedAnimeSeasons(["Season 1 · 13 Episodes","Season 2 · 25 Episodes","Season 3 · 25 Episodes","Season 4 · 25 Episodes","Season 5 · 25 Episodes","Season 6 · 25 Episodes","Season 7 · 21 Episodes","Season 8 · 12 Episodes"],[1,1,1,1,1,1,1,1],[13,25,25,25,25,25,21,12],2)},
    {id:'dragon-ball-z',title:'DRAGON BALL Z',type:'Anime',year:1989,genres:['Action','Adventure','Martial Arts'],rating:'TV-14',description:'Goku and his friends defend Earth against powerful foes.',poster:'',popularity:93},
    {id:'dragon-ball-super',title:'DRAGON BALL SUPER',type:'Anime',year:2015,genres:['Action','Adventure','Martial Arts'],rating:'TV-14',description:'Goku encounters new rivals and powerful universes.',poster:'',popularity:89},
    {id:'fairy-tail',title:'FAIRY TAIL',type:'Anime',year:2009,genres:['Action','Adventure','Fantasy'],rating:'TV-14',description:'The mages of the Fairy Tail guild take on dangerous missions together.',poster:'',popularity:87},
    {id:'tokyo-ghoul',title:'TOKYO GHOUL',type:'Anime',year:2014,genres:['Action','Horror','Supernatural'],rating:'TV-MA',description:'A college student is drawn into the hidden world of ghouls.',poster:'',popularity:86},
    {id:'mob-psycho-100',title:'MOB PSYCHO 100',type:'Anime',year:2016,genres:['Action','Comedy','Supernatural'],rating:'TV-14',description:'A quiet student with extraordinary psychic abilities tries to live an ordinary life.',poster:'',popularity:89},
    {id:'blue-lock',title:'BLUE LOCK',type:'Anime',year:2022,genres:['Sports','Drama'],rating:'TV-14',description:'Strikers compete in an intense program designed to create Japan’s ultimate forward.',poster:'',popularity:88},
    {id:'haikyu',title:'HAIKYU!!',type:'Anime',year:2014,genres:['Sports','Comedy','Drama'],rating:'TV-14',description:'Shoyo Hinata works to become a great volleyball player.',poster:'',popularity:90},
    {id:'dr-stone',title:'DR. STONE',type:'Anime',year:2019,genres:['Adventure','Sci-Fi'],rating:'TV-14',description:'Senku sets out to rebuild civilization through science.',poster:'',popularity:87},
    {id:'fire-force',title:'FIRE FORCE',type:'Anime',year:2019,genres:['Action','Fantasy','Supernatural'],rating:'TV-14',description:'Special fire soldiers investigate spontaneous human combustion.',poster:'',popularity:85},
    {id:'chainsaw-man',title:'CHAINSAW MAN',type:'Anime',year:2022,genres:['Action','Horror','Supernatural'],rating:'TV-MA',description:'Denji becomes a devil hunter after a life-changing encounter.',poster:'',popularity:92},
    {id:'spy-family',title:'SPY × FAMILY',type:'Anime',year:2022,genres:['Action','Comedy','Family'],rating:'TV-14',description:'A spy, an assassin, and a telepath form an unusual family.',poster:'',popularity:91},
    {id:'vinland-saga',title:'VINLAND SAGA',type:'Anime',year:2019,genres:['Action','Adventure','Drama'],rating:'TV-MA',description:'Thorfinn grows up amid conflict and journeys toward a life beyond war.',poster:'',popularity:90},
    {id:'code-geass',title:'CODE GEASS',type:'Anime',year:2006,genres:['Action','Drama','Sci-Fi'],rating:'TV-14',description:'Lelouch gains a mysterious power and leads a rebellion.',poster:'',popularity:89},
    {id:'steins-gate',title:'STEINS;GATE',type:'Anime',year:2011,genres:['Sci-Fi','Thriller'],rating:'TV-14',description:'A group of friends discover a way to send messages through time.',poster:'',popularity:90},
    {id:'sao',title:'SWORD ART ONLINE',type:'Anime',year:2012,genres:['Action','Adventure','Sci-Fi'],rating:'TV-14',description:'Players become trapped inside a virtual reality game.',poster:'',popularity:86},
    {id:'rezero',title:'RE:ZERO − STARTING LIFE IN ANOTHER WORLD',type:'Anime',year:2016,genres:['Adventure','Drama','Fantasy'],rating:'TV-14',description:'Subaru finds himself in a fantasy world with an unusual ability.',poster:'',popularity:88},
    {id:'overlord',title:'OVERLORD',type:'Anime',year:2015,genres:['Action','Adventure','Fantasy'],rating:'TV-14',description:'A player remains in a game world after its servers shut down.',poster:'',popularity:85},
    {id:'slime',title:'THAT TIME I GOT REINCARNATED AS A SLIME',type:'Anime',year:2018,genres:['Adventure','Comedy','Fantasy'],rating:'TV-14',description:'A man is reincarnated as a slime and builds a new community.',poster:'',popularity:89},
    {id:'seven-deadly-sins',title:'THE SEVEN DEADLY SINS',type:'Anime',year:2014,genres:['Action','Adventure','Fantasy'],rating:'TV-14',description:'A group of legendary knights reunite to protect a kingdom.',poster:'',popularity:84},
    {id:'assassination-classroom',title:'ASSASSINATION CLASSROOM',type:'Anime',year:2015,genres:['Action','Comedy','School'],rating:'TV-14',description:'A class of students trains under an extraordinary teacher.',poster:'',popularity:87},
    {id:'soul-eater',title:'SOUL EATER',type:'Anime',year:2008,genres:['Action','Fantasy','Supernatural'],rating:'TV-14',description:'Students at a special academy train to create powerful weapons and meister teams.',poster:'',popularity:84},
    {id:'noragami',title:'NORAGAMI',type:'Anime',year:2014,genres:['Action','Fantasy','Supernatural'],rating:'TV-14',description:'A minor god seeks followers and takes on odd jobs.',poster:'',popularity:85},
    {id:'bungo-stray-dogs',title:'BUNGO STRAY DOGS',type:'Anime',year:2016,genres:['Action','Mystery','Supernatural'],rating:'TV-14',description:'Gifted detectives and criminals clash in a supernatural city.',poster:'',popularity:86},
    {id:'kuroko-basketball',title:'KUROKO’S BASKETBALL',type:'Anime',year:2012,genres:['Sports','Comedy','Drama'],rating:'TV-14',description:'A high-school basketball team aims for the national championship.',poster:'',popularity:85},
    {id:'food-wars',title:'FOOD WARS! SHOKUGEKI NO SOMA',type:'Anime',year:2015,genres:['Comedy','Drama'],rating:'TV-14',description:'Young chefs compete at an elite culinary academy.',poster:'',popularity:84},
    {id:'promised-neverland',title:'THE PROMISED NEVERLAND',type:'Anime',year:2019,genres:['Mystery','Thriller','Fantasy'],rating:'TV-14',description:'Children uncover a disturbing secret about the world they live in.',poster:'',popularity:86},
    {id:'classroom-elite',title:'CLASSROOM OF THE ELITE',type:'Anime',year:2017,genres:['Drama','Mystery','School'],rating:'TV-14',description:'Students compete in a school system built around strategy and merit.',poster:'',popularity:85},
    {id:'mashle',title:'MASHLE: MAGIC AND MUSCLES',type:'Anime',year:2023,genres:['Action','Comedy','Fantasy'],rating:'TV-14',description:'A boy without magic relies on physical strength in a magical society.',poster:'',popularity:84},
    {id:'kaiju-no-8',title:'KAIJU NO. 8',type:'Anime',year:2024,genres:['Action','Sci-Fi'],rating:'TV-14',description:'Kafka Hibino joins a defense force that battles giant monsters. AnimeSalt lists English audio for 23 episodes across 2 seasons.',poster:'',popularity:88,episodeSourceName:'AnimeSalt',episodeLinks:animeSaltEpisodeLinks('kaiju-no-8',[1,1],[12,11]),seasons:numberedAnimeSeasons(["Season 1 · 12 Episodes","Season 2 · 11 Episodes"],[1,1],[12,11],2)},
    {id:'black-butler',title:'BLACK BUTLER',type:'Anime',year:2008,genres:['Mystery','Supernatural','Drama'],rating:'TV-14',description:'A young earl and his mysterious butler investigate strange cases.',poster:'',popularity:83},
    {id:'gintama',title:'GINTAMA',type:'Anime',year:2006,genres:['Action','Comedy','Sci-Fi'],rating:'TV-14',description:'An odd-jobs samurai navigates an alternate-history city.',poster:'',popularity:88},
    {id:'initial-d',title:'INITIAL D',type:'Anime',year:1998,genres:['Action','Sports','Drama'],rating:'TV-14',description:'A young driver discovers a talent for competitive street racing.',poster:'',popularity:83},
    {id:'black-clover',title:'BLACK CLOVER',type:'Anime',year:2017,genres:['Action','Adventure','Fantasy'],rating:'TV-14',description:'Asta and Yuno compete to become the next Wizard King in a world where magic shapes everyday life.',poster:'',popularity:90,episodeCount:170,jikanMetadata:true,seasons:[]},
    {id:'dragon-ball',title:'DRAGON BALL',type:'Anime',year:1986,genres:['Action','Adventure','Comedy'],rating:'TV-14',description:'Young Goku travels the world in search of the Dragon Balls and meets friends and rivals along the way.',poster:'',popularity:91,episodeCount:153,jikanMetadata:true,seasons:[]},
    {id:'rising-shield-hero',title:'THE RISING OF THE SHIELD HERO',type:'Anime',year:2019,genres:['Action','Adventure','Fantasy'],rating:'TV-14',description:'Naofumi is summoned to another world as the Shield Hero and must build trust while protecting it.',poster:'',popularity:86,episodeCount:50,jikanMetadata:true,seasons:[]},
    {id:'ancient-magus-bride',title:'THE ANCIENT MAGUS’ BRIDE',type:'Anime',year:2017,genres:['Fantasy','Drama','Romance'],rating:'TV-14',description:'Chise enters a hidden world of magic, folklore, and unusual companions.',poster:'',popularity:84,episodeCount:48,jikanMetadata:true,seasons:[]},
    {id:'toradora',title:'TORADORA!',type:'Anime',year:2008,genres:['Comedy','Romance','Drama'],rating:'TV-14',description:'Two classmates help each other pursue their crushes and discover an unexpected friendship.',poster:'',popularity:87,episodeCount:25,jikanMetadata:true,seasons:[]},
    {id:'ouran-high-school-host-club',title:'OURAN HIGH SCHOOL HOST CLUB',type:'Anime',year:2006,genres:['Comedy','Romance','School'],rating:'TV-14',description:'A scholarship student becomes involved with the eccentric Host Club at an elite academy.',poster:'',popularity:85,episodeCount:26,jikanMetadata:true,seasons:[]},
    {id:'sailor-moon',title:'SAILOR MOON',type:'Anime',year:1992,genres:['Action','Fantasy','Romance'],rating:'TV-Y7',description:'Usagi and her friends discover their identities as guardians and protect the world.',poster:'',popularity:88,episodeCount:200,jikanMetadata:true,seasons:[]},
    {id:'saiki-k',title:'THE DISASTROUS LIFE OF SAIKI K.',type:'Anime',year:2016,genres:['Comedy','Supernatural','School'],rating:'TV-14',description:'A powerful psychic tries to keep his abilities secret while navigating everyday school life.',poster:'',popularity:88,episodeCount:56,jikanMetadata:true,seasons:[]},
    {id:'komi-cant-communicate',title:'KOMI CAN’T COMMUNICATE',type:'Anime',year:2021,genres:['Comedy','Romance','School'],rating:'TV-14',description:'Komi works toward her goal of making one hundred friends with help from her classmates.',poster:'',popularity:84,episodeCount:24,jikanMetadata:true,seasons:[]},
    {id:'k-on',title:'K-ON!',type:'Anime',year:2009,genres:['Comedy','Music','Slice of Life'],rating:'TV-PG',description:'A group of students bring their school light-music club to life through friendship and practice.',poster:'',popularity:83,episodeCount:39,jikanMetadata:true,seasons:[]},
    {id:'bocchi-the-rock',title:'BOCCHI THE ROCK!',type:'Anime',year:2022,genres:['Comedy','Music','Slice of Life'],rating:'TV-14',description:'A shy guitarist joins a band and gradually finds confidence through music and friendship.',poster:'',popularity:90,episodeCount:12,jikanMetadata:true,seasons:[]},
    {id:'hyoka',title:'HYOUKA',type:'Anime',year:2012,genres:['Mystery','Slice of Life','School'],rating:'TV-14',description:'A quiet student joins the Classic Literature Club and helps solve small mysteries around school.',poster:'',popularity:85,episodeCount:22,jikanMetadata:true,seasons:[]},
    {id:'your-lie-in-april',title:'YOUR LIE IN APRIL',type:'Anime',year:2014,genres:['Drama','Music','Romance'],rating:'TV-14',description:'A young pianist rediscovers music after meeting an expressive violinist.',poster:'',popularity:89,episodeCount:22,jikanMetadata:true,seasons:[]},
    {id:'magi-labyrinth',title:'MAGI: THE LABYRINTH OF MAGIC',type:'Anime',year:2012,genres:['Action','Adventure','Fantasy'],rating:'TV-14',description:'Aladdin and his companions explore mysterious dungeons and a world shaped by magic.',poster:'',popularity:85,episodeCount:50,jikanMetadata:true,seasons:[]},
    {id:'quintessential-quintuplets',title:'THE QUINTESSENTIAL QUINTUPLETS',type:'Anime',year:2019,genres:['Comedy','Romance','School'],rating:'TV-14',description:'A student tutor works with five sisters who are struggling with their studies.',poster:'',popularity:85,episodeCount:24,jikanMetadata:true,seasons:[]},
    {id:'haruhi-suzumiya',title:'THE MELANCHOLY OF HARUHI SUZUMIYA',type:'Anime',year:2006,genres:['Comedy','Sci-Fi','Slice of Life'],rating:'TV-14',description:'Haruhi forms a school club in search of the supernatural, while her classmates know more than they let on.',poster:'',popularity:84,episodeCount:28,jikanMetadata:true,seasons:[]},
    {id:'kaguya-sama',title:'KAGUYA-SAMA: LOVE IS WAR',type:'Anime',year:2019,genres:['Comedy','Romance','School'],rating:'TV-14',description:'Two student council leaders turn their mutual crush into a battle of clever schemes.',poster:'',popularity:92,episodeCount:37,jikanMetadata:true,seasons:[]},
    {id:'oshi-no-ko',title:'OSHI NO KO',type:'Anime',year:2023,genres:['Drama','Mystery','Supernatural'],rating:'TV-14',description:'A doctor and a young fan are drawn into the complicated world of the entertainment industry.',poster:'',popularity:91,episodeCount:35,jikanMetadata:true,seasons:[]},
    {id:'apothecary-diaries',title:'THE APOTHECARY DIARIES',type:'Anime',year:2023,genres:['Drama','Mystery'],rating:'TV-14',description:'Maomao uses her knowledge of medicine and poisons to solve mysteries in the imperial court.',poster:'',popularity:93,episodeCount:48,jikanMetadata:true,seasons:[]},
    {id:'mushoku-tensei',title:'MUSHOKU TENSEI: JOBLESS REINCARNATION',type:'Anime',year:2021,genres:['Adventure','Drama','Fantasy'],rating:'TV-14',description:'A man begins a new life in a fantasy world and tries to make better choices as he grows up.',poster:'',popularity:88,episodeCount:48,jikanMetadata:true,seasons:[]}
  ]);


  // Expanded anime catalog: 79 additional titles. Sources are added only when authorized viewing options are available.
  catalog = catalog.concat([
    {id:"black-clover",title:"BLACK CLOVER",type:'Anime',year:2017,genres:["Action","Fantasy"],rating:'TV-14',description:"Explore BLACK CLOVER, a action, fantasy anime series.",poster:'',popularity:79.9},
    {id:"wind-breaker",title:"WIND BREAKER",type:'Anime',year:2024,genres:["Action","School"],rating:'TV-14',description:"Explore WIND BREAKER, a action, school anime series.",poster:'',popularity:79.4},
    {id:"world-trigger",title:"WORLD TRIGGER",type:'Anime',year:2014,genres:["Action","Sci-Fi"],rating:'TV-14',description:"Explore WORLD TRIGGER, a action, sci-fi anime series.",poster:'',popularity:78.7},
    {id:"d-gray-man",title:"D.GRAY-MAN",type:'Anime',year:2006,genres:["Action","Fantasy","Supernatural"],rating:'TV-14',description:"Explore D.GRAY-MAN, a action, fantasy, supernatural anime series.",poster:'',popularity:78.2},
    {id:"magi",title:"MAGI: THE LABYRINTH OF MAGIC",type:'Anime',year:2012,genres:["Adventure","Fantasy"],rating:'TV-14',description:"Explore MAGI: THE LABYRINTH OF MAGIC, a adventure, fantasy anime series.",poster:'',popularity:78},
    {id:"yona-of-dawn",title:"YONA OF THE DAWN",type:'Anime',year:2014,genres:["Adventure","Fantasy","Drama"],rating:'TV-14',description:"Explore YONA OF THE DAWN, a adventure, fantasy, drama anime series.",poster:'',popularity:77.9},
    {id:"ranking-of-kings",title:"RANKING OF KINGS",type:'Anime',year:2021,genres:["Adventure","Fantasy","Drama"],rating:'TV-14',description:"Explore RANKING OF KINGS, a adventure, fantasy, drama anime series.",poster:'',popularity:77.8},
    {id:"delicious-in-dungeon",title:"DELICIOUS IN DUNGEON",type:'Anime',year:2024,genres:["Adventure","Comedy","Fantasy"],rating:'TV-14',description:"Explore DELICIOUS IN DUNGEON, a adventure, comedy, fantasy anime series.",poster:'',popularity:77.7},
    {id:"log-horizon",title:"LOG HORIZON",type:'Anime',year:2013,genres:["Adventure","Fantasy","Sci-Fi"],rating:'TV-14',description:"Explore LOG HORIZON, a adventure, fantasy, sci-fi anime series.",poster:'',popularity:77.3},
    {id:"ancient-magus-bride",title:"THE ANCIENT MAGUS' BRIDE",type:'Anime',year:2017,genres:["Fantasy","Drama","Supernatural"],rating:'TV-14',description:"Explore THE ANCIENT MAGUS' BRIDE, a fantasy, drama, supernatural anime series.",poster:'',popularity:77.1},
    {id:"faraway-paladin",title:"THE FARAWAY PALADIN",type:'Anime',year:2021,genres:["Adventure","Fantasy"],rating:'TV-14',description:"Explore THE FARAWAY PALADIN, a adventure, fantasy anime series.",poster:'',popularity:76.9},
    {id:"case-study-vanitas",title:"THE CASE STUDY OF VANITAS",type:'Anime',year:2021,genres:["Fantasy","Mystery","Supernatural"],rating:'TV-14',description:"Explore THE CASE STUDY OF VANITAS, a fantasy, mystery, supernatural anime series.",poster:'',popularity:76.8},
    {id:"link-click",title:"LINK CLICK",type:'Anime',year:2021,genres:["Drama","Mystery","Supernatural"],rating:'TV-14',description:"Explore LINK CLICK, a drama, mystery, supernatural anime series.",poster:'',popularity:76.6},
    {id:"moriarty-patriot",title:"MORIARTY THE PATRIOT",type:'Anime',year:2020,genres:["Drama","Mystery"],rating:'TV-14',description:"Explore MORIARTY THE PATRIOT, a drama, mystery anime series.",poster:'',popularity:76.2},
    {id:"detective-conan",title:"DETECTIVE CONAN",type:'Anime',year:1996,genres:["Adventure","Mystery"],rating:'TV-14',description:"Explore DETECTIVE CONAN, a adventure, mystery anime series.",poster:'',popularity:76.1},
    {id:"tomodachi-game",title:"TOMODACHI GAME",type:'Anime',year:2022,genres:["Drama","Mystery","Thriller"],rating:'TV-14',description:"Explore TOMODACHI GAME, a drama, mystery, thriller anime series.",poster:'',popularity:75.9},
    {id:"komi-cant-communicate",title:"KOMI CAN'T COMMUNICATE",type:'Anime',year:2021,genres:["Comedy","School","Slice of Life"],rating:'TV-14',description:"Explore KOMI CAN'T COMMUNICATE, a comedy, school, slice of life anime series.",poster:'',popularity:75.6},
    {id:"saiki-k",title:"THE DISASTROUS LIFE OF SAIKI K.",type:'Anime',year:2016,genres:["Comedy","Supernatural"],rating:'TV-14',description:"Explore THE DISASTROUS LIFE OF SAIKI K., a comedy, supernatural anime series.",poster:'',popularity:75.4},
    {id:"nichijou",title:"NICHIJOU",type:'Anime',year:2011,genres:["Comedy","Slice of Life"],rating:'TV-14',description:"Explore NICHIJOU, a comedy, slice of life anime series.",poster:'',popularity:75.3},
    {id:"barakamon",title:"BARAKAMON",type:'Anime',year:2014,genres:["Comedy","Slice of Life"],rating:'TV-14',description:"Explore BARAKAMON, a comedy, slice of life anime series.",poster:'',popularity:75.2},
    {id:"silver-spoon",title:"SILVER SPOON",type:'Anime',year:2013,genres:["Comedy","Drama","Slice of Life"],rating:'TV-14',description:"Explore SILVER SPOON, a comedy, drama, slice of life anime series.",poster:'',popularity:75.1},
    {id:"violet-evergarden",title:"VIOLET EVERGARDEN",type:'Anime',year:2018,genres:["Drama","Slice of Life"],rating:'TV-14',description:"Explore VIOLET EVERGARDEN, a drama, slice of life anime series.",poster:'',popularity:74.8},
    {id:"sound-euphonium",title:"SOUND! EUPHONIUM",type:'Anime',year:2015,genres:["Drama","Music","School"],rating:'TV-14',description:"Explore SOUND! EUPHONIUM, a drama, music, school anime series.",poster:'',popularity:74.6},
    {id:"march-comes-in-like-a-lion",title:"MARCH COMES IN LIKE A LION",type:'Anime',year:2016,genres:["Drama","Slice of Life"],rating:'TV-14',description:"Explore MARCH COMES IN LIKE A LION, a drama, slice of life anime series.",poster:'',popularity:74.5},
    {id:"natsume",title:"NATSUME'S BOOK OF FRIENDS",type:'Anime',year:2008,genres:["Drama","Fantasy","Slice of Life"],rating:'TV-14',description:"Explore NATSUME'S BOOK OF FRIENDS, a drama, fantasy, slice of life anime series.",poster:'',popularity:74.4},
    {id:"laid-back-camp",title:"LAID-BACK CAMP",type:'Anime',year:2018,genres:["Comedy","Slice of Life"],rating:'TV-14',description:"Explore LAID-BACK CAMP, a comedy, slice of life anime series.",poster:'',popularity:74.3},
    {id:"skip-and-loafer",title:"SKIP AND LOAFER",type:'Anime',year:2023,genres:["Comedy","Drama","School"],rating:'TV-14',description:"Explore SKIP AND LOAFER, a comedy, drama, school anime series.",poster:'',popularity:74.2},
    {id:"slam-dunk",title:"SLAM DUNK",type:'Anime',year:1993,genres:["Comedy","Drama","Sports"],rating:'TV-14',description:"Explore SLAM DUNK, a comedy, drama, sports anime series.",poster:'',popularity:73.7},
    {id:"run-with-wind",title:"RUN WITH THE WIND",type:'Anime',year:2018,genres:["Drama","Sports"],rating:'TV-14',description:"Explore RUN WITH THE WIND, a drama, sports anime series.",poster:'',popularity:73.6},
    {id:"yowamushi-pedal",title:"YOWAMUSHI PEDAL",type:'Anime',year:2013,genres:["Drama","Sports"],rating:'TV-14',description:"Explore YOWAMUSHI PEDAL, a drama, sports anime series.",poster:'',popularity:73.5},
    {id:"dragon-ball",title:"DRAGON BALL",type:'Anime',year:1986,genres:["Action","Adventure","Comedy"],rating:'TV-14',description:"Explore DRAGON BALL, a action, adventure, comedy anime series.",poster:'',popularity:73.4},
    {id:"dragon-ball-z",title:"DRAGON BALL Z",type:'Anime',year:1989,genres:["Action","Adventure","Fantasy"],rating:'TV-14',description:"Explore DRAGON BALL Z, a action, adventure, fantasy anime series.",poster:'',popularity:73.3},
    {id:"dragon-ball-super",title:"DRAGON BALL SUPER",type:'Anime',year:2015,genres:["Action","Adventure","Fantasy"],rating:'TV-14',description:"Explore DRAGON BALL SUPER, a action, adventure, fantasy anime series.",poster:'',popularity:73.2},
    {id:"sailor-moon",title:"SAILOR MOON",type:'Anime',year:1992,genres:["Adventure","Fantasy","Romance"],rating:'TV-14',description:"Explore SAILOR MOON, a adventure, fantasy, romance anime series.",poster:'',popularity:73.1},
    {id:"yu-yu-hakusho",title:"YU YU HAKUSHO",type:'Anime',year:1992,genres:["Action","Adventure","Supernatural"],rating:'TV-14',description:"Explore YU YU HAKUSHO, a action, adventure, supernatural anime series.",poster:'',popularity:73},
    {id:"cardcaptor-sakura",title:"CARDCAPTOR SAKURA",type:'Anime',year:1998,genres:["Adventure","Comedy","Fantasy"],rating:'TV-14',description:"Explore CARDCAPTOR SAKURA, a adventure, comedy, fantasy anime series.",poster:'',popularity:72.9},
    {id:"digimon",title:"DIGIMON ADVENTURE",type:'Anime',year:1999,genres:["Action","Adventure","Fantasy"],rating:'TV-14',description:"Explore DIGIMON ADVENTURE, a action, adventure, fantasy anime series.",poster:'',popularity:72.8},
    {id:"beyblade",title:"BEYBLADE",type:'Anime',year:2001,genres:["Action","Adventure","Sports"],rating:'TV-14',description:"Explore BEYBLADE, a action, adventure, sports anime series.",poster:'',popularity:72.7},
    {id:"doraemon",title:"DORAEMON",type:'Anime',year:1979,genres:["Comedy","Family","Sci-Fi"],rating:'TV-14',description:"Explore DORAEMON, a comedy, family, sci-fi anime series.",poster:'',popularity:72.6},
    {id:"initial-d",title:"INITIAL D",type:'Anime',year:1998,genres:["Drama","Sports"],rating:'TV-14',description:"Explore INITIAL D, a drama, sports anime series.",poster:'',popularity:72.5},
    {id:"trigun-stampede",title:"TRIGUN STAMPEDE",type:'Anime',year:2023,genres:["Action","Adventure","Sci-Fi"],rating:'TV-14',description:"Explore TRIGUN STAMPEDE, a action, adventure, sci-fi anime series.",poster:'',popularity:72.2},
    {id:"one-punch-man",title:"ONE-PUNCH MAN",type:'Anime',year:2015,genres:["Action","Comedy","Superhero"],rating:"TV-14",description:"Saitama becomes a hero for fun and searches for an opponent who can challenge him. Pluto TV lists two seasons of this series as free to watch in English dub.",poster:'',popularity:95,freeSources:[{name:'Pluto TV · English Dub',mode:"Free with ads · English dub · 2 seasons listed",url:'https://pluto.tv/us/shows/one-punch-man-english-dubbed/'}]},
    {id:"kenichi",title:"KENICHI: THE MIGHTIEST DISCIPLE",type:'Anime',year:2006,genres:["Action","Comedy","Martial Arts"],rating:"TV-14",description:"A bullied student trains under a group of eccentric martial-arts masters. Pluto TV announced this series as a free English-dub offering.",poster:'',popularity:83,freeSources:[{name:'Pluto TV Anime',mode:"Pluto TV announced free English-dub availability.",url:'https://pluto.tv/us/shows/category/anime/'}]},
    {id:"vinland-saga",title:"VINLAND SAGA",type:'Anime',year:2019,genres:["Action","Adventure","Drama"],rating:"TV-14",description:"A young warrior is shaped by conflict and a search for purpose. Pluto TV announced English-dubbed and subtitled availability.",poster:'',popularity:94,freeSources:[{name:'Pluto TV Anime',mode:"Pluto TV currently lists the English-subtitled version; an English dub is not verified.",url:'https://pluto.tv/us/shows/category/anime/'}]},
    {id:"dororo",title:"DORORO",type:'Anime',year:2019,genres:["Action","Adventure","Supernatural"],rating:"TV-14",description:"A young warrior travels with a child thief while reclaiming what was taken from him. Pluto TV announced English-dubbed and subtitled availability.",poster:'',popularity:86,freeSources:[{name:'Pluto TV Anime',mode:"Pluto TV announced English-dubbed and subtitled availability.",url:'https://pluto.tv/us/shows/category/anime/'}]},
    {id:"inuyashiki",title:"INUYASHIKI: LAST HERO",type:'Anime',year:2017,genres:["Action","Drama","Sci-Fi"],rating:"TV-MA",description:"An ordinary man receives extraordinary abilities and faces a life-changing choice. Pluto TV announced this title in its free anime expansion; confirm the audio track in the listing.",poster:'',popularity:77,freeSources:[{name:'Pluto TV Anime',mode:"Pluto TV announced free streaming availability; confirm audio track.",url:'https://pluto.tv/us/shows/category/anime/'}]},
    {id:"kabaneri",title:"KABANERI OF THE IRON FORTRESS",type:'Anime',year:2016,genres:["Action","Horror","Fantasy"],rating:"TV-14",description:"Survivors travel between fortified stations in a world threatened by dangerous creatures. Pluto TV announced this title in its free anime expansion; confirm the audio track in the listing.",poster:'',popularity:79,freeSources:[{name:'Pluto TV Anime',mode:"Pluto TV announced free streaming availability; confirm audio track.",url:'https://pluto.tv/us/shows/category/anime/'}]},
    {id:"zom-100",title:"ZOM 100: BUCKET LIST OF THE DEAD",type:'Anime',year:2023,genres:["Comedy","Horror","Supernatural"],rating:"TV-14",description:"A young office worker rediscovers life after a zombie outbreak changes everything. Pluto TV announced broader English-dub access.",poster:'',popularity:85,freeSources:[{name:'Pluto TV Anime',mode:"Pluto TV announced broader English-dub access.",url:'https://pluto.tv/us/shows/category/anime/'}]},
    {id:"captain-tsubasa",title:"CAPTAIN TSUBASA",type:'Anime',year:2018,genres:["Sports","Drama"],rating:"TV-Y7",description:"A young football player pursues his dream of reaching the top of the sport. Pluto TV announced broader English-dub access.",poster:'',popularity:80,freeSources:[{name:'Pluto TV Anime',mode:"Pluto TV announced broader English-dub access.",url:'https://pluto.tv/us/shows/category/anime/'}]},
    {id:"gargantia",title:"GARGANTIA ON THE VERDUROUS PLANET",type:'Anime',year:2013,genres:["Adventure","Sci-Fi"],rating:"TV-14",description:"A stranded soldier discovers a new way of life aboard a fleet of ships on a water-covered world.",poster:'',popularity:75,freeSources:[{name:"Pluto TV Anime",mode:"Pluto TV lists this series as English dubbed.",url:"https://pluto.tv/us/category/5cda2197-5f07-4da1-95b6-c91339eb08a0/"}]},
    {id:"blue-dragon",title:"BLUE DRAGON",type:'Anime',year:2007,genres:["Action","Adventure","Fantasy"],rating:"TV-Y7",description:"A young adventurer and his friends discover mysterious powers and set out on a journey.",poster:'',popularity:74,freeSources:[{name:"Pluto TV Anime",mode:"Pluto TV lists this series as English dubbed.",url:"https://pluto.tv/us/category/5cda2197-5f07-4da1-95b6-c91339eb08a0/"}]},
    {id:"hikaru-no-go",title:"HIKARU NO GO",type:'Anime',year:2001,genres:["Drama","Sports","Supernatural"],rating:"TV-PG",description:"A student discovers a passion for Go after encountering the spirit of an ancient player.",poster:'',popularity:78,freeSources:[{name:"Pluto TV Anime",mode:"Pluto TV lists this series as English dubbed.",url:"https://pluto.tv/us/category/5cda2197-5f07-4da1-95b6-c91339eb08a0/"}]},
    {id:"sailor-moon-crystal",title:"SAILOR MOON CRYSTAL",type:'Anime',year:2014,genres:["Adventure","Fantasy","Magical Girl"],rating:"TV-14",description:"Usagi and the Sailor Guardians reunite in a new adaptation of the classic magical-girl story.",poster:'',popularity:81,freeSources:[{name:"Pluto TV Anime",mode:"Pluto TV lists this series as English dubbed.",url:"https://pluto.tv/us/category/5cda2197-5f07-4da1-95b6-c91339eb08a0/"}]},
    {id:"captain-tsubasa-junior-youth",title:"CAPTAIN TSUBASA: JUNIOR YOUTH ARC",type:'Anime',year:2023,genres:["Drama","Sports"],rating:"TV-Y7",description:"Tsubasa and his teammates compete on the international stage in the Junior Youth tournament.",poster:'',popularity:77,freeSources:[{name:"Pluto TV Anime",mode:"Pluto TV lists this series as English dubbed.",url:"https://pluto.tv/us/category/5cda2197-5f07-4da1-95b6-c91339eb08a0/"}]},
    {id:"mr-osomatsu",title:"MR. OSOMATSU",type:'Anime',year:2015,genres:["Comedy"],rating:"TV-14",description:"The six Matsuno brothers stumble through chaotic everyday adventures.",poster:'',popularity:72,freeSources:[{name:"Pluto TV Anime",mode:"Pluto TV lists an English-dubbed version.",url:"https://pluto.tv/us/category/16d5ceaf-9b67-4bad-879d-d51acb0e47fd/3/"}]},
    {id:"hakugei",title:"HAKUGEI: LEGEND OF THE MOBY DICK",type:'Anime',year:1997,genres:["Adventure","Sci-Fi"],rating:"TV-14",description:"A science-fiction anime adaptation inspired by the classic tale of Moby-Dick.",poster:'',popularity:68,freeSources:[{name:"Pluto TV Anime",mode:"Pluto TV lists an English-dubbed version.",url:"https://pluto.tv/us/category/16d5ceaf-9b67-4bad-879d-d51acb0e47fd/3/"}]},
    {id:"ghost-stories",title:"GHOST STORIES",type:'Anime',year:2000,genres:["Comedy","Horror","Supernatural"],rating:"TV-MA",description:"A group of students investigate supernatural events around their town. Tubi lists a dubbed version in its free anime catalog.",poster:'',popularity:88,freeSources:[{name:"Tubi Anime",mode:"Tubi lists this series as dubbed.",url:"https://tubitv.com/category/anime"}]},
    {id:"world-war-blue",title:"WORLD WAR BLUE",type:'Anime',year:2012,genres:["Action","Fantasy"],rating:"TV-MA",description:"A fantasy adventure inspired by a world divided between rival gaming factions. Tubi lists a dubbed version in its free anime catalog.",poster:'',popularity:65,freeSources:[{name:"Tubi Anime",mode:"Tubi lists this series as dubbed.",url:"https://tubitv.com/category/anime"}]}
  ]);

  // Free-source anime additions. Provider links open the service's anime catalog;
  // availability rotates, so these are catalog checks, not guaranteed episode links.
  var freeTubiUrl='https://tubitv.com/category/anime';
  var freePlutoUrl='https://pluto.tv/us/shows/category/anime/';
  var freeAnimeAdds=[
    {id:'ghost-in-the-shell-sac',title:'GHOST IN THE SHELL: STAND ALONE COMPLEX',year:2002,genres:['Action','Sci-Fi','Thriller'],source:'Pluto TV',episodeLinks:['https://www-prod.pluto.tv/us/shows/970038228/episode/6af7464c2c92f2905bc5b520/'],seasons:[{name:'Season 1 · 26 Episodes',episodes:Array.from({length:26},function(_,i){return 'Episode '+(i+1);})}]},
    {id:'blood-plus',title:'BLOOD+',year:2005,genres:['Action','Drama','Supernatural'],source:'Tubi'},
    {id:'terror-in-resonance',title:'TERROR IN RESONANCE',year:2014,genres:['Drama','Mystery','Thriller'],source:'Pluto TV',episodeLinks:['https://pluto.tv/us/shows/970004022/episode/6a6a70d9fb2bd7ef080e1656/','https://pluto.tv/us/shows/970004022/episode/6a6a70dcfb2bd7ef080e8b19/','https://pluto.tv/us/shows/970004022/episode/6a6a70dffb2bd7ef080effce/','https://pluto.tv/us/shows/970004022/episode/6a6a70e1fb2bd7ef080f747d/','https://pluto.tv/us/shows/970004022/episode/6a6a70e4fb2bd7ef080fe92a/','https://pluto.tv/us/shows/970004022/episode/6a6a70e6fb2bd7ef08105dd7/','https://pluto.tv/us/shows/970004022/episode/6a6a70e9fb2bd7ef0810d288/','https://pluto.tv/us/shows/970004022/episode/6a6a70ebfb2bd7ef08114735/','https://pluto.tv/us/shows/970004022/episode/6a6a70eefb2bd7ef0811bbe2/','https://pluto.tv/us/shows/970004022/episode/6a6a70f0fb2bd7ef0812308f/','https://pluto.tv/us/shows/970004022/episode/6a6a70f3fb2bd7ef0812a53d/'],seasons:[{name:'Season 1 · 11 Episodes',episodes:Array.from({length:11},function(_,i){return 'Episode '+(i+1);})}] },
    {id:'kabaneri',title:'KABANERI OF THE IRON FORTRESS',year:2016,genres:['Action','Fantasy','Horror'],source:'Tubi'},
    {id:'twelve-kingdoms',title:'THE TWELVE KINGDOMS',year:2002,genres:['Adventure','Fantasy'],source:'Pluto TV',episodeLinks:['https://pluto.tv/us/shows/4830111/episode/66d74ea238c4a00013b9ec2d/','https://pluto.tv/us/shows/4830111/episode/66d8991fe087310013898059/','https://pluto.tv/us/shows/4830111/episode/66d8992be08731001389837e/','https://pluto.tv/us/shows/4830111/episode/66d89a8c4d3043001359fd9a/','https://pluto.tv/us/shows/4830111/episode/66dafa024d3043001375e11f/','https://pluto.tv/us/shows/4830111/episode/66dafb6af98f52001356dad2/','https://pluto.tv/us/shows/4830111/episode/66dafb6df98f52001356dba6/','https://pluto.tv/us/shows/4830111/episode/66dafe3bd404600013ba3423/','https://pluto.tv/us/shows/4830111/episode/66daffa7a1c8920013dbc32c/','https://pluto.tv/us/shows/4830111/episode/66db010a6ec6ad00139e2b17/','https://pluto.tv/us/shows/4830111/episode/66db6650d99fc70013d06daa/','https://pluto.tv/us/shows/4830111/episode/66db67b36ec6ad0013a0465a/','https://pluto.tv/us/shows/4830111/episode/66db67b86ec6ad0013a04795/','https://pluto.tv/us/shows/4830111/episode/66db691d6ec6ad0013a04a4f/','https://pluto.tv/us/shows/4830111/episode/66db6a82e087310013a0459b/','https://pluto.tv/us/shows/4830111/episode/66db6a87e087310013a046bc/','https://pluto.tv/us/shows/4830111/episode/66db6a8ee087310013a04964/','https://pluto.tv/us/shows/4830111/episode/66db6be9f98f5200135beff1/','https://pluto.tv/us/shows/4830111/episode/66db6beff98f5200135bf0e3/','https://pluto.tv/us/shows/4830111/episode/66db6bf3f98f5200135bf208/'],seasons:[{name:'Season 1 · 45 Episodes',episodes:Array.from({length:45},function(_,i){return 'Episode '+(i+1);})}] },
    {id:'ranma-half',title:'RANMA ½',year:1989,genres:['Action','Comedy','Romance'],source:'Pluto TV',episodeLinks:['https://pluto.tv/us/shows/3200339/episode/67c9d0597e87a84c9edac369/'],seasons:[{name:'Season 1 · 23 Episodes',episodes:Array.from({length:23},function(_,i){return 'Episode '+(i+1);})}]},
    {id:'dororo',title:'DORORO',year:2019,genres:['Action','Adventure','Supernatural'],source:'Pluto TV',episodeLinks:['https://pluto.tv/us/shows/970005102/episode/6a7ca691be4922519cd919c3/'],seasons:[{name:'Season 1 · 24 Episodes',episodes:Array.from({length:24},function(_,i){return 'Episode '+(i+1);})}]},
    {id:'vinland-saga',title:'VINLAND SAGA',year:2019,genres:['Action','Adventure','Drama'],source:'Pluto TV'},
    {id:'vampire-knight',title:'VAMPIRE KNIGHT',year:2008,genres:['Drama','Fantasy','Romance'],source:'Pluto TV'},
    {id:'one-punch-man-free',title:'ONE-PUNCH MAN',year:2015,genres:['Action','Comedy'],source:'Pluto TV',episodeLinks:['https://pluto.tv/us/shows/970005728/episode/6a8f132028c873c7c48534d8/'],seasons:[{name:'Season 1 · 12 Episodes',episodes:Array.from({length:12},function(_,i){return 'Episode '+(i+1);})}]},
    {id:'speed-racer',title:'SPEED RACER',year:1967,genres:['Action','Adventure','Sports'],source:'Pluto TV',episodeLinks:['https://pluto.tv/us/shows/2140992/episode/66b291a161ac500014ea7532/','https://pluto.tv/us/shows/2140992/episode/66ba05f050ed6e00138e818a/','https://pluto.tv/us/shows/2140992/episode/66ba08b92cb3a00013b17b7b/','https://pluto.tv/us/shows/2140992/episode/66ba112a5b669a001357dd22/','https://pluto.tv/us/shows/2140992/episode/66ba20a594a18400133622ed/','https://pluto.tv/us/shows/2140992/episode/66ba220950ed6e00138eb0f1/','https://pluto.tv/us/shows/2140992/episode/66ba237161349300138dc856/','https://pluto.tv/us/shows/2140992/episode/66ba237861349300138dc9bb/','https://pluto.tv/us/shows/2140992/episode/66ba24d95b669a001357f76b/','https://pluto.tv/us/shows/2140992/episode/66ba26492cb3a00013b29520/','https://pluto.tv/us/shows/2140992/episode/66ba45315b669a001358485d/','https://pluto.tv/us/shows/2140992/episode/66ba4699dc6f2f0013f54736/','https://pluto.tv/us/shows/2140992/episode/66ba469ddc6f2f0013f54843/','https://pluto.tv/us/shows/2140992/episode/66ba4969b20e790013f6f6ff/','https://pluto.tv/us/shows/2140992/episode/66ba496cb20e790013f6f7d5/','https://pluto.tv/us/shows/2140992/episode/66ba4ad394a18400133b4d9a/','https://pluto.tv/us/shows/2140992/episode/66ba4c397e5167001320728e/','https://pluto.tv/us/shows/2140992/episode/66ba4c3d7e51670013207403/','https://pluto.tv/us/shows/2140992/episode/66ba4da157d82b0013c35712/','https://pluto.tv/us/shows/2140992/episode/66ba4da457d82b0013c35815/'],seasons:[{name:'Season 1 · 52 Episodes',episodes:Array.from({length:52},function(_,i){return 'Episode '+(i+1);})}] }
  ];
  freeAnimeAdds.forEach(function(entry){
    if(!catalog.some(function(item){return item.id===entry.id;})){
      catalog.push({id:entry.id,title:entry.title,type:'Anime',year:entry.year,genres:entry.genres,rating:'TV-14',
        description:'Browse this anime in a free, ad-supported catalog. Exact seasons and episode availability can change by region and date.',
        poster:'',popularity:70,seasons:entry.seasons||[],episodeLinks:entry.episodeLinks||[],freeSources:[{name:entry.source,url:entry.source==='Tubi'?freeTubiUrl:freePlutoUrl,mode:entry.source==='Pluto TV'?'Free on-demand catalog':'On-demand catalog'}]});
    }
  });
  // Keep the user's supplied title-specific episode URLs intact. These open
  // externally as provided; playlist playback remains available as well.


  var jjkDriveEpisodes=[{"number":1,"url":"https://drive.google.com/file/d/1-gzkX3g1uOBO7VIDZrDn3BQXOEWKWQuM/view"},{"number":2,"url":"https://drive.google.com/file/d/1lbd0WDaCAfILZh6KNvp5v7ybj4wCZNv7/view"},{"number":3,"url":"https://drive.google.com/file/d/1Pc1IS4P1XSSK8nHykEmKMI62TRE2u2ME/view"},{"number":4,"url":"https://drive.google.com/file/d/1krlsytMsDMa6oeUJdvd_vrRj8rNN7OYu/view"},{"number":5,"url":"https://drive.google.com/file/d/1nsrF9TYEmwXzmAGSTlRqKD5BsyPcKzyN/view"},{"number":6,"url":"https://drive.google.com/file/d/1NRKr-sqdVuv-Mv1UpwowHOeJykwox_AN/view"},{"number":7,"url":"https://drive.google.com/file/d/1VxzDrXKB-OPibQAHlMZTrI9A2AJZxdXS/view"},{"number":8,"url":"https://drive.google.com/file/d/1RKbzpBoFa-TXaJ0ULmPkNrXropFSM2HB/view"},{"number":9,"url":"https://drive.google.com/file/d/1jdMorrNIUXC4lCnUKmbBblkLuOK2CnPc/view"},{"number":10,"url":"https://drive.google.com/file/d/1_jXKGMXE1iMRqXVMq-xslI1NOYUHG9n8/view"},{"number":11,"url":"https://drive.google.com/file/d/1oAm5hRpWPEW_Xz-jRuGuPWFM8lc-6qU/view"},{"number":12,"url":"https://drive.google.com/file/d/1SO-Irr557UIWxf_otvxJ3DXU5ijDhIlJ/view"},{"number":13,"url":"https://drive.google.com/file/d/1cMHBLHeZIExD7ycKJ2_cKoWDmY5oHupM/view"},{"number":14,"url":"https://drive.google.com/file/d/1eQhWkAF289v_6VI7SZ2agXJE-gr8rWeU/view"},{"number":15,"url":"https://drive.google.com/file/d/1PxEnaR4-pIjRAuU6eqY6h8bTK2j-CPiZ/view"},{"number":16,"url":"https://drive.google.com/file/d/1wtM1epoqmGLA1NEz6p_CowoVwUV-tdd3/view"},{"number":17,"url":"https://drive.google.com/file/d/1mviA7Ss3_WP06Cfi9qm0yLvcBDiMTTf_/view"},{"number":18,"url":"https://drive.google.com/file/d/1LFiA_fR4pJRt5VS7CVkT_KlYoRqnU7E9/view"},{"number":19,"url":"https://drive.google.com/file/d/1TGuJlLasdJ44Q0p23vQKpq4IjvjWkXds/view"},{"number":20,"url":"https://drive.google.com/file/d/1cWzGlGX3fLSGYKIb3w280cv6aHyI7ZHj/view"},{"number":21,"url":"https://drive.google.com/file/d/1TNmN3GcPtG5Nh8agqLLybWdlXWmV4YAI/view"},{"number":22,"url":"https://drive.google.com/file/d/1hGsLPV2HVo30uxZYvIkVoWf5VcvL-Zy6/view"},{"number":23,"url":"https://drive.google.com/file/d/1r0bYF72DZ_jLTIOZUPn0Uk-pxraVoy71/view"}];
  var soloSeason1Episodes=[{number:1,url:'https://www.sololevelingseason2.com/2025/01/solo-leveling-episode-1-english-dub.html'},{number:2,url:'https://www.sololevelingseason2.com/2025/01/solo-leveling-episode-2-english.html'},{number:3,url:'https://www.sololevelingseason2.com/2025/01/solo-leveling-episode-3-english-dub.html'},{number:4,url:'https://www.sololevelingseason2.com/2025/01/solo-leveling-episode-4-english-dub.html'},{number:5,url:'https://www.sololevelingseason2.com/2025/01/solo-leveling-episode-5-english-dub.html'},{number:6,url:'https://www.sololevelingseason2.com/2025/01/solo-leveling-episode-6-english.html'},{number:7,url:'https://www.sololevelingseason2.com/2025/01/solo-leveling-episode-7-english-dub.html'},{number:8,url:'https://www.sololevelingseason2.com/2025/01/solo-leveling-episode-8-english-dub.html'},{number:9,url:'https://www.sololevelingseason2.com/2025/01/solo-leveling-episode-9-english-dub.html'},{number:10,url:'https://www.sololevelingseason2.com/2025/01/solo-leveling-episode-10-english-dub.html'},{number:11,url:'https://www.sololevelingseason2.com/2025/01/solo-leveling-episode-11-english-dub.html'},{number:12,url:'https://www.sololevelingseason2.com/2025/01/solo-leveling-episode-12-english-dub.html'}];
  var soloSeason2Episodes=[{number:1,url:'https://www.sololevelingseason2.com/2025/01/solo-leveling-season-2-episode-1-eng.html'},{number:2,url:'https://www.sololevelingseason2.com/2025/01/solo-leveling-season-2-episode-2-eng-sub.html'},{number:3,url:'https://www.sololevelingseason2.com/2025/01/solo-leveling-season-2-episode-3-english-subbed.html'},{number:4,url:'https://www.sololevelingseason2.com/2025/01/solo-leveling-season-2-episode-4-english.html'},{number:5,url:'https://www.sololevelingseason2.com/2025/01/solo-leveling-season-2-episode-5-eng.html'},{number:6,url:'https://www.sololevelingseason2.com/2025/02/solo-leveling-season-2-episode-6-english.html'},{number:7,url:'https://www.sololevelingseason2.com/2025/02/solo-leveling-season-2-episode-7-eng.html'},{number:8,url:'https://www.sololevelingseason2.com/2025/02/solo-leveling-season-2-episode-8-english-sub.html'},{number:9,url:'https://www.sololevelingseason2.com/2025/02/solo-leveling-season-2-episode-9-eng-sub.html'},{number:10,url:'https://www.sololevelingseason2.com/2025/03/solo-leveling-season-2-episode-10-english.html'},{number:11,url:'https://www.sololevelingseason2.com/2025/10/solo-leveling-season-2-episode-11-eng-sub.html'},{number:12,url:'https://www.sololevelingseason2.com/2025/11/solo-leveling-season-2-episode-12-english.html'},{number:13,url:'https://www.sololevelingseason2.com/2025/11/solo-leveling-season-2-episode-13-english.html'}];
  var soloSeason1AltEpisodes=[{number:1,url:'https://odysee.com/@AnimatonKing:4/getvid-(2):d'}];

  var defaultState = {activeProfileId:'profile-main',profiles:[{id:'profile-main',name:'Main Profile',avatar:'S',watchlist:[],history:[],collections:[],custom:[],releases:[]}],preferences:{reduceMotion:false,largeControls:false}};
  function clone(value){return JSON.parse(JSON.stringify(value));}
  function loadState(){
    try{
      var saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');
      if(saved&&Array.isArray(saved.profiles)&&saved.profiles.length){
        saved.preferences=saved.preferences||{};
        saved.profiles.forEach(function(p){p.watchlist=Array.isArray(p.watchlist)?p.watchlist:[];p.history=Array.isArray(p.history)?p.history:[];p.collections=Array.isArray(p.collections)?p.collections:[];p.custom=Array.isArray(p.custom)?p.custom:[];p.releases=Array.isArray(p.releases)?p.releases:[];});
        return saved;
      }
    }catch(e){}
    var fresh=clone(defaultState);
    try{var oldRecent=JSON.parse(localStorage.getItem('streamx-continue-watching')||'null');if(oldRecent&&oldRecent.name)fresh.profiles[0].history.push({id:oldRecent.type||'legacy',name:oldRecent.name,type:'Anime',episode:oldRecent.detail||'Recently watched',position:0,duration:0,progress:0,legacy:true});}catch(e2){}
    return fresh;
  }

  var expandedAnimeCatalog = [
    {id:'worlds-best-martial-artist',title:"WORLD'S BEST MARTIAL ARTIST",type:'Anime',year:2024,genres:['Action','Fantasy','Martial Arts'],rating:'PG-13',description:'Fang Ping is reborn in a parallel world where martial artists hold extraordinary status. With a mysterious system helping him grow stronger, he enters a martial arts university and discovers the responsibilities that come with power.',poster:'',popularity:96,jikanMetadata:true,episodeCount:16,seasonLabel:'Season 1'},
    {id:'chainsaw-man',title:'CHAINSAW MAN',type:'Anime',year:2022,genres:['Action','Fantasy','Horror'],rating:'TV-MA',description:'Denji, a young devil hunter, is betrayed and transformed into Chainsaw Man after merging with his devil companion.',poster:'',popularity:95,jikanMetadata:true},
    {id:'blue-lock',title:'BLUE LOCK',type:'Anime',year:2022,genres:['Sports','Drama'],rating:'TV-14',description:'A radical training program brings Japan’s young strikers together to compete for the chance to become the country’s ultimate forward.',poster:'',popularity:94,jikanMetadata:true},
    {id:'kaiju-no-8',title:'KAIJU NO. 8',type:'Anime',year:2024,genres:['Action','Sci-Fi'],rating:'TV-14',description:'Kafka Hibino works around the aftermath of kaiju attacks until an unexpected transformation gives him a new path toward the Defense Force.',poster:'',popularity:94,jikanMetadata:true},
    {id:'my-hero-academia',title:'MY HERO ACADEMIA',type:'Anime',year:2016,genres:['Action','Adventure','Superhero'],rating:'TV-14',description:'In a world where most people have superpowers, Izuku Midoriya works toward his dream of becoming a hero.',poster:'',popularity:96,jikanMetadata:true},
    {id:'black-clover',title:'BLACK CLOVER',type:'Anime',year:2017,genres:['Action','Fantasy'],rating:'TV-14',description:'Asta, born without magic, refuses to give up on his goal of becoming the Wizard King.',poster:'',popularity:93,jikanMetadata:true},
    {id:'one-punch-man',title:'ONE-PUNCH MAN',type:'Anime',year:2015,genres:['Action','Comedy','Superhero'],rating:'TV-14',description:'Saitama can defeat any opponent with one punch, but finding a worthy challenge proves difficult.',poster:'',popularity:95,jikanMetadata:true},
    {id:'mob-psycho-100',title:'MOB PSYCHO 100',type:'Anime',year:2016,genres:['Action','Comedy','Supernatural'],rating:'TV-14',description:'A quiet middle-schooler with overwhelming psychic abilities tries to live an ordinary life and understand his emotions.',poster:'',popularity:93,jikanMetadata:true},
    {id:'vinland-saga',title:'VINLAND SAGA',type:'Anime',year:2019,genres:['Action','Adventure','Drama'],rating:'TV-MA',description:'A young Icelandic warrior is drawn into the conflicts of the Viking age while searching for his own purpose.',poster:'',popularity:92,jikanMetadata:true},
    {id:'dr-stone',title:'DR. STONE',type:'Anime',year:2019,genres:['Adventure','Sci-Fi'],rating:'TV-14',description:'Thousands of years after humanity is mysteriously petrified, science-minded Senku sets out to rebuild civilization.',poster:'',popularity:91,jikanMetadata:true},
    {id:'spy-family',title:'SPY × FAMILY',type:'Anime',year:2022,genres:['Action','Comedy','Slice of Life'],rating:'TV-14',description:'A spy, an assassin, and a telepath form a pretend family while each hides their unusual identity.',poster:'',popularity:95,jikanMetadata:true},
    {id:'hells-paradise',title:'HELL’S PARADISE',type:'Anime',year:2023,genres:['Action','Adventure','Fantasy'],rating:'TV-MA',description:'A condemned shinobi joins a dangerous expedition to a mysterious island in search of an elixir of immortality.',poster:'',popularity:89,jikanMetadata:true},
    {id:'tower-of-god',title:'TOWER OF GOD',type:'Anime',year:2020,genres:['Action','Adventure','Fantasy'],rating:'TV-14',description:'A boy enters a vast, mysterious tower where each floor tests those seeking the rewards at its summit.',poster:'',popularity:88,jikanMetadata:true},
    {id:'wind-breaker',title:'WIND BREAKER',type:'Anime',year:2024,genres:['Action','School'],rating:'TV-14',description:'Haruka Sakura arrives at Furin High, expecting to fight his way to the top, and discovers a group that protects its town.',poster:'',popularity:90,jikanMetadata:true},
    {id:'dandadan',title:'DAN DA DAN',type:'Anime',year:2024,genres:['Action','Comedy','Supernatural'],rating:'TV-14',description:'Two students investigate the paranormal from opposite points of view and stumble into extraordinary encounters.',poster:'',popularity:96,jikanMetadata:true},
    {id:'apothecary-diaries',title:'THE APOTHECARY DIARIES',type:'Anime',year:2023,genres:['Drama','Mystery'],rating:'TV-14',description:'Maomao, a sharp-minded apothecary, is drawn into palace intrigue after using her knowledge to solve a medical mystery.',poster:'',popularity:94,jikanMetadata:true},
    {id:'re-zero',title:'RE:ZERO − STARTING LIFE IN ANOTHER WORLD',type:'Anime',year:2016,genres:['Drama','Fantasy','Thriller'],rating:'TV-14',description:'After being transported to another world, Subaru discovers that he returns to an earlier point whenever he dies.',poster:'',popularity:93,jikanMetadata:true},
    {id:'mushoku-tensei',title:'MUSHOKU TENSEI: JOBLESS REINCARNATION',type:'Anime',year:2021,genres:['Adventure','Drama','Fantasy'],rating:'TV-MA',description:'A man is reborn in a fantasy world as Rudeus and resolves to make the most of his new life.',poster:'',popularity:91,jikanMetadata:true},
    {id:'overlord',title:'OVERLORD',type:'Anime',year:2015,genres:['Action','Adventure','Fantasy'],rating:'TV-MA',description:'When a virtual world shuts down, a player remains inside as his powerful skeletal avatar and explores what comes next.',poster:'',popularity:90,jikanMetadata:true},
    {id:'slime-isekai',title:'THAT TIME I GOT REINCARNATED AS A SLIME',type:'Anime',year:2018,genres:['Action','Adventure','Fantasy'],rating:'TV-14',description:'A man is reincarnated as a slime in a fantasy world and begins building a community with monsters and allies.',poster:'',popularity:92,jikanMetadata:true},
    {id:'sword-art-online',title:'SWORD ART ONLINE',type:'Anime',year:2012,genres:['Action','Adventure','Fantasy'],rating:'TV-14',description:'Players become trapped in a virtual reality game where clearing the game is the only way out.',poster:'',popularity:91,jikanMetadata:true},
    {id:'haikyuu',title:'HAIKYU!!',type:'Anime',year:2014,genres:['Sports','Comedy','Drama'],rating:'TV-14',description:'Shoyo Hinata joins Karasuno’s volleyball team and works to become a stronger player alongside his teammates.',poster:'',popularity:94,jikanMetadata:true},
    {id:'blue-exorcist',title:'BLUE EXORCIST',type:'Anime',year:2011,genres:['Action','Fantasy','Supernatural'],rating:'TV-14',description:'Rin Okumura discovers his demonic heritage and enters an academy to train as an exorcist.',poster:'',popularity:87,jikanMetadata:true},
    {id:'fairy-tail',title:'FAIRY TAIL',type:'Anime',year:2009,genres:['Action','Adventure','Fantasy'],rating:'TV-14',description:'Lucy joins the Fairy Tail guild and takes on magical missions with Natsu, Happy, and their friends.',poster:'',popularity:90,jikanMetadata:true},
    {id:'seven-deadly-sins',title:'THE SEVEN DEADLY SINS',type:'Anime',year:2014,genres:['Action','Adventure','Fantasy'],rating:'TV-14',description:'Princess Elizabeth seeks the legendary Seven Deadly Sins to help reclaim her kingdom.',poster:'',popularity:89,jikanMetadata:true},
    {id:'tokyo-revengers',title:'TOKYO REVENGERS',type:'Anime',year:2021,genres:['Action','Drama','Supernatural'],rating:'TV-14',description:'Takemichi gains the ability to travel to the past and tries to change the future of people he cares about.',poster:'',popularity:90,jikanMetadata:true},
    {id:'fire-force',title:'FIRE FORCE',type:'Anime',year:2019,genres:['Action','Sci-Fi','Supernatural'],rating:'TV-14',description:'Shinra joins Special Fire Force Company 8 to fight spontaneous human combustion and uncover its cause.',poster:'',popularity:89,jikanMetadata:true},
    {id:'soul-land',title:'SOUL LAND',type:'Anime',year:2018,genres:['Action','Adventure','Fantasy'],rating:'TV-14',description:'Tang San enters a world where people develop spiritual abilities and train to become powerful masters.',poster:'',popularity:88,jikanMetadata:true},
    {id:'battle-through-heavens',title:'BATTLE THROUGH THE HEAVENS',type:'Anime',year:2017,genres:['Action','Adventure','Fantasy'],rating:'TV-14',description:'After losing his powers, Xiao Yan begins a long journey to regain his strength and uncover the truth behind his decline.',poster:'',popularity:92,jikanMetadata:true},
    {id:'perfect-world',title:'PERFECT WORLD',type:'Anime',year:2021,genres:['Action','Adventure','Fantasy'],rating:'TV-14',description:'Shi Hao grows up in a world of ancient clans, mysterious treasures, and extraordinary cultivation.',poster:'',popularity:88,jikanMetadata:true},
    {id:'swallowed-star',title:'SWALLOWED STAR',type:'Anime',year:2020,genres:['Action','Sci-Fi','Fantasy'],rating:'TV-14',description:'In a future threatened by monsters, Luo Feng pursues strength to protect humanity and his family.',poster:'',popularity:89,jikanMetadata:true},
    {id:'stellar-transformations',title:'STELLAR TRANSFORMATIONS',type:'Anime',year:2018,genres:['Action','Adventure','Fantasy'],rating:'TV-14',description:'Qin Yu follows an extraordinary cultivation path after discovering a mysterious technique.',poster:'',popularity:86,jikanMetadata:true},
    {id:'daily-life-immortal-king',title:'THE DAILY LIFE OF THE IMMORTAL KING',type:'Anime',year:2020,genres:['Action','Comedy','Fantasy'],rating:'TV-14',description:'A powerful young cultivator tries to keep a low profile while attending an ordinary high school.',poster:'',popularity:88,jikanMetadata:true},
    {id:'throne-of-seal',title:'THRONE OF SEAL',type:'Anime',year:2022,genres:['Action','Adventure','Fantasy'],rating:'TV-14',description:'A young knight rises through a world threatened by demons, hoping to protect humanity.',poster:'',popularity:86,jikanMetadata:true},
    {id:'a-will-eternal',title:'A WILL ETERNAL',type:'Anime',year:2020,genres:['Action','Adventure','Comedy','Fantasy'],rating:'TV-14',description:'Bai Xiaochun is a determined but often unpredictable cultivator pursuing immortality.',poster:'',popularity:87,jikanMetadata:true},
    {id:'the-kings-avatar',title:'THE KING’S AVATAR',type:'Anime',year:2017,genres:['Action','Drama'],rating:'TV-14',description:'A top professional esports player starts over in a new game server and works his way back to the top.',poster:'',popularity:89,jikanMetadata:true},
    {id:'takopis-original-sin',title:"TAKOPI’S ORIGINAL SIN",searchTitle:"Takopi's Original Sin",alternateTitles:["Takopii no Genzai"],type:'Anime',year:2025,genres:['Drama','Sci-Fi'],rating:'TV-14',description:'A mysterious visitor from another world meets a young girl and tries to bring happiness into her life.',poster:'',popularity:94,jikanMetadata:true},
    {id:'inazuma-eleven',title:'INAZUMA ELEVEN',searchTitle:'Inazuma Eleven',type:'Anime',year:2008,genres:['Sports','Action'],rating:'TV-Y7',description:'A determined goalkeeper works to rebuild his school football team and compete against powerful rivals.',poster:'',popularity:86,jikanMetadata:true},
    {id:'dragon-ball-super-beerus',title:'DRAGON BALL SUPER: BEERUS',type:'Anime',year:2026,genres:['Action','Adventure','Sci-Fi'],rating:'TV-14',description:'An enhanced retelling of the Dragon Ball Super story, beginning with Beerus awakening as the God of Destruction. Episode guide reflects episodes released as of December 22, 2026.',poster:'',popularity:93,manualEpisodes:true,seasons:[{name:'Season 1 · 11 Episodes available',episodes:['The God Who Destroys','The God of Destruction Heads to the Planet of the Kai','The God of Destruction Heads to Earth','The God of Saiyans','The God of Destruction and Son Goku','Battle of Gods',"Resurrection 'F'","Revenge 'F'","Clash 'F'","Gold 'F'","Climax 'F'"]}]}
  ];


  // Loaded from the public Flixer title-page index generated by the catalog workflow.
  var flixerCuratedCatalog=[];
  var flixerVodCatalogLoaded=false;
  var flixerVodCatalogLoading=false;
  function loadFlixerVodCatalog(){
    if(flixerVodCatalogLoaded||flixerVodCatalogLoading)return;
    flixerVodCatalogLoading=true;
    fetch('assets/flixer-vod-catalog.json?v=20261223-vod-catalog-2')
      .then(function(response){if(!response.ok)throw new Error('Flixer catalogue index unavailable');return response.json();})
      .then(function(payload){
        var rows=payload&&Array.isArray(payload.items)?payload.items:[];
        flixerCuratedCatalog=rows.filter(function(item){
          return item&&item.id&&item.title&&(item.type==='Movie'||item.type==='Series');
        });
        flixerVodCatalogLoaded=true;flixerVodCatalogLoading=false;
        try{renderByType('movies-grid','Movie');}catch(e){console.error('Movie catalog render failed',e);}
        try{renderByType('series-grid','Series');}catch(e){console.error('TV catalog render failed',e);}
        try{renderAll();}catch(renderError){console.error('CINEMATIC catalog render error',renderError);}
        if(activeView==='movies'||activeView==='series')setView(activeView);
        if(!flixerCuratedCatalog.length)notify('Flixer catalog loaded, but it contains no movie or show entries.');
      })
      .catch(function(error){flixerVodCatalogLoading=false;console.error('CINEMATIC Flixer catalog failed to load',error);notify('Movie and TV catalog could not load. Please refresh.');});
  }

  var state=loadState();
  function saveState(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}catch(e){notify('Browser storage is full or unavailable. Export your profile or clear old data.');}}
  function profile(){var found=state.profiles.find(function(p){return p.id===state.activeProfileId;});if(!found){found=state.profiles[0];state.activeProfileId=found.id;}return found;}
  var approvedAnimeSources={};
  function allItems(){
    var seenIds=Object.create(null),seenTitles=Object.create(null);
    return flixerCuratedCatalog.concat(expandedAnimeCatalog.filter(function(item){return Array.isArray(item.flixerEpisodeLinks)&&item.flixerEpisodeLinks.some(function(season){return Array.isArray(season)&&season.length;});}),profile().custom||[]).filter(function(item){
      if(!item)return false;
      var id=String(item.id||'').toLowerCase(),title=String(item.title||'').toLowerCase().replace(/[^a-z0-9]/g,'');
      if((id&&seenIds[id])||(title&&seenTitles[title]))return false;
      if(id)seenIds[id]=true;if(title)seenTitles[title]=true;
      if(item.flixerEpisodeLinks&&item.flixerEpisodeLinks[0]&&item.flixerEpisodeLinks[0][0]){item.episodeSourceName='Flixer';item.flixerUrl=item.flixerEpisodeLinks[0][0];}
      return true;
    });
  }
  function getItem(id){return allItems().find(function(x){return x.id===id;})||null;}
  function uid(prefix){return(prefix||'id')+'-'+Math.random().toString(36).slice(2,9);}
  function notify(message){var el=$('toast');if(!el)return;el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(function(){el.classList.remove('show');},2800);}
  function openModal(id){$(id).classList.remove('hidden');document.body.style.overflow='hidden';}
  function closeModals(){
    if(!$('player-modal').classList.contains('hidden')){savePlaybackProgress(true);stopMedia();}
    document.querySelectorAll('.modal-backdrop').forEach(function(el){el.classList.add('hidden');});
    document.body.style.overflow='';
  }
  var MCU_PROGRESS_KEY='animeshon-mcu-watched-v1';
  var MCU_TIMELINE=[
    ['Eyes of Wakanda · Season 1','Series','1260 BC–1896 AD'],
    ['Captain America: The First Avenger','Movie','1943–1945'],
    ['Captain Marvel','Movie','1995'],
    ['Iron Man','Movie','2010'],
    ['Iron Man 2','Movie','2011'],
    ['The Incredible Hulk','Movie','2011'],
    ['Thor','Movie','2011'],
    ['The Avengers','Movie','2012'],
    ['Thor: The Dark World','Movie','2013'],
    ['Iron Man 3','Movie','2013'],
    ['Captain America: The Winter Soldier','Movie','2014'],
    ['Guardians of the Galaxy','Movie','2014'],
    ['Guardians of the Galaxy Vol. 2','Movie','2014'],
    ['I Am Groot · Season 1','Series','After Guardians Vol. 2'],
    ['I Am Groot · Season 2','Series','After Guardians Vol. 2'],
    ['Daredevil · Season 1','Series','2015'],
    ['Jessica Jones · Season 1','Series','2015'],
    ['Avengers: Age of Ultron','Movie','2015'],
    ['Ant-Man','Movie','2015'],
    ['Daredevil · Season 2','Series','2016'],
    ['Luke Cage · Season 1','Series','2016'],
    ['Iron Fist · Season 1','Series','2017'],
    ['The Defenders · Limited Series','Series','2017'],
    ['Captain America: Civil War','Movie','2016'],
    ['Black Widow','Movie','2016 · Main story'],
    ['Black Panther','Movie','2016'],
    ['Spider-Man: Homecoming','Movie','2016'],
    ['The Punisher · Season 1','Series','2017'],
    ['Doctor Strange','Movie','2016–2017'],
    ['Jessica Jones · Season 2','Series','2017'],
    ['Luke Cage · Season 2','Series','2017'],
    ['Iron Fist · Season 2','Series','2017'],
    ['Daredevil · Season 3','Series','2017'],
    ['Thor: Ragnarok','Movie','2017'],
    ['The Punisher · Season 2','Series','2018'],
    ['Jessica Jones · Season 3','Series','2018'],
    ['Ant-Man and the Wasp','Movie','2018'],
    ['Avengers: Infinity War','Movie','2018'],
    ['Avengers: Endgame','Movie','2018–2023'],
    ['Loki · Season 1','Series','Branches from 2012'],
    ['What If…? · Season 1','Series','Multiverse'],
    ['Marvel Zombies','Series','Animated alternate universe'],
    ['WandaVision','Series','2023'],
    ['Shang-Chi and the Legend of the Ten Rings','Movie','2024'],
    ['The Falcon and the Winter Soldier','Series','2024'],
    ['Spider-Man: Far From Home','Movie','2024'],
    ['Eternals','Movie','2024'],
    ['Spider-Man: No Way Home','Movie','2024'],
    ['Doctor Strange in the Multiverse of Madness','Movie','2025'],
    ['Hawkeye · Season 1','Series','Christmas 2024'],
    ['Moon Knight · Season 1','Series','2025'],
    ['Black Panther: Wakanda Forever','Movie','2025'],
    ['Echo · Season 1','Series','2025'],
    ['She-Hulk: Attorney at Law · Season 1','Series','2025'],
    ['Ms. Marvel · Season 1','Series','2025'],
    ['Thor: Love and Thunder','Movie','2025'],
    ['Ironheart · Season 1','Series','After Wakanda Forever'],
    ['Ant-Man and the Wasp: Quantumania','Movie','2026'],
    ['Guardians of the Galaxy Vol. 3','Movie','2026'],
    ['Secret Invasion · Season 1','Series','2026'],
    ['The Marvels','Movie','2026'],
    ['Loki · Season 2','Series','Multiverse'],
    ['What If…? · Season 2','Series','Multiverse'],
    ['Deadpool & Wolverine','Movie','Multiverse'],
    ['Agatha All Along · Season 1','Series','2026'],
    ['What If…? · Season 3','Series','Multiverse'],
    ['Daredevil: Born Again · Season 1','Series','2026'],
    ['Captain America: Brave New World','Movie','2026'],
    ['Thunderbolts*','Movie','2026'],
    ['The Fantastic Four: First Steps','Movie','1960s · Earth-828 (alternate universe)'],
    ['Wonder Man · Season 1','Series','2026'],
    ['Daredevil: Born Again · Season 2','Series','2027'],
    ['VisionQuest · Season 1','Series','2027'],
    ['Avengers: Doomsday','Finish line','Upcoming · Watch after the catch-up list']
  ];
  var MCU_TMDB_DATA={items:{}};
  function loadMcuTmdb(){
    fetch('assets/tmdb-mcu.json?v=1').then(function(response){if(!response.ok)throw new Error('TMDB catalog not published yet');return response.json();}).then(function(data){
      MCU_TMDB_DATA=data||{items:{}};if(activeView==='mcu')renderMcu();
    }).catch(function(){});
  }
  function loadMcuWatched(){try{var value=JSON.parse(localStorage.getItem(MCU_PROGRESS_KEY)||'[]');return Array.isArray(value)?value:[];}catch(e){return [];}}
  function saveMcuWatched(items){try{localStorage.setItem(MCU_PROGRESS_KEY,JSON.stringify(items));}catch(e){notify('Could not save MCU progress in this browser.');}}
  function openMcuDetail(entry,index,tmdb){
    var isSeries=entry[1]==='Series';
    var seasons=(tmdb&&tmdb.seasons||[]).map(function(season){return {name:season.name||('Season '+season.number),episodes:(season.episodes||[]).map(function(ep){return ep.name||('Episode '+ep.number);})};});
    var item={id:'mcu-'+index,title:entry[0],type:isSeries?'Series':'Movie',year:entry[2],poster:tmdb&&tmdb.poster||'',banner:tmdb&&tmdb.backdrop||'',description:tmdb&&tmdb.overview||'TMDB details are not available yet for this title.',genres:tmdb&&tmdb.genres||[],rating:tmdb&&tmdb.rating?tmdb.rating.toFixed(1)+'/10':'UNRATED',seasons:seasons};
    activeDetail=item;activeSeason=0;
    $('detail-image').src=item.poster||'';$('detail-image').alt=item.title+' artwork';$('detail-image').style.display=item.poster?'':'none';
    $('detail-kicker').textContent='MARVEL CINEMATIC UNIVERSE · '+item.type.toUpperCase();$('detail-title').textContent=item.title;
    $('detail-description').textContent=item.description;
    var tags=$('detail-tags');tags.innerHTML='';[entry[2],item.rating].concat(item.genres).forEach(function(tag){var span=document.createElement('span');span.textContent=String(tag).toUpperCase();tags.appendChild(span);});
    var matching=channels.filter(function(ch){var n=String(ch.name||'')+' '+String(ch.tvgName||'');return n.toLowerCase().indexOf(entry[0].toLowerCase())!==-1;});
    $('detail-watch').textContent=matching.length?'PLAY MATCHING PLAYLIST SOURCE':'CHECK OFFICIAL WATCH OPTIONS';
    $('detail-watch').disabled=false;
    $('detail-watch').onclick=function(){
      if(matching.length){playMedia({id:item.id,title:item.title,type:item.type,poster:item.poster},matching[0].url,matching[0].name);return;}
      window.open('https://www.google.com/search?q='+encodeURIComponent(item.title+' official streaming options'),'_blank','noopener,noreferrer');
    };
    $('detail-trailer').onclick=function(){window.open('https://www.youtube.com/results?search_query='+encodeURIComponent(item.title+' official trailer'),'_blank','noopener,noreferrer');};
    $('detail-season-area').innerHTML='';
    if(isSeries&&seasons.length)renderDetailSeasons(item);
    else if(isSeries){$('detail-season-area').innerHTML='<h3>Episode guide</h3><p class="fine-print">Season and episode data is still loading. Refresh the catalog when the TMDB sync finishes.</p>';}
    else {$('detail-season-area').innerHTML='<h3>Watch options</h3><p class="fine-print">'+(matching.length?'A matching item was found in your connected playlist. Use Play to start it.':'No matching movie stream is connected. Use the official watch-options link to find a licensed provider, or add a compatible authorized playlist.')+'</p>';}
    updateSaveButtons();openModal('detail-modal');
  }
  function renderMcu(){
    var wrap=$('mcu-list');if(!wrap)return;
    var watched=loadMcuWatched(),query=($('mcu-search').value||'').trim().toLowerCase(),filter=$('mcu-filter').value;
    var rows=MCU_TIMELINE.map(function(entry,index){return {entry:entry,index:index,id:String(index)};}).filter(function(row){
      var done=watched.indexOf(row.id)!==-1,kind=row.entry[1].toLowerCase();
      var matches=!query||row.entry.join(' ').toLowerCase().indexOf(query)!==-1;
      var filterMatch=filter==='all'||(filter==='watched'&&done)||(filter==='unwatched'&&!done)||(filter==='movie'&&kind==='movie')||(filter==='series'&&kind==='series');
      return matches&&filterMatch;
    });
    var total=MCU_TIMELINE.length,doneCount=watched.filter(function(id){return Number(id)<total;}).length,pct=Math.round(doneCount/total*100);
    $('mcu-progress-text').textContent=doneCount+' / '+total+' watched';$('mcu-progress-percent').textContent=pct+'%';$('mcu-progress-fill').style.width=pct+'%';$('mcu-visible-count').textContent=rows.length+' titles';
    wrap.innerHTML='';
    if(!rows.length){var empty=document.createElement('div');empty.className='empty-state compact';empty.textContent='No MCU titles match that filter.';wrap.appendChild(empty);return;}
    var lastGroup='';
    rows.forEach(function(row){
      var entry=row.entry,done=watched.indexOf(row.id)!==-1,group=entry[1],tmdb=MCU_TMDB_DATA.items&&MCU_TMDB_DATA.items[entry[0]];
      if(group!==lastGroup){var label=document.createElement('div');label.className='mcu-group-label';label.textContent=group==='Movie'?'MOVIES':'SERIES';wrap.appendChild(label);lastGroup=group;}
      var card=document.createElement('article');card.className='mcu-card'+(done?' is-watched':'');
      var open=document.createElement('button');open.type='button';open.className='mcu-card-open';open.setAttribute('aria-label','View '+entry[0]);
      var art=document.createElement('span');art.className='mcu-card-art';
      if(tmdb&&tmdb.found&&tmdb.poster){var poster=document.createElement('img');poster.src=tmdb.poster;poster.alt='';poster.loading='lazy';poster.onerror=function(){poster.remove();art.classList.add('no-poster');};art.appendChild(poster);}else{art.classList.add('no-poster');art.textContent='MARVEL';}
      var copy=document.createElement('span');copy.className='mcu-card-copy';
      var type=document.createElement('small');type.className='mcu-card-type';type.textContent=group+' · '+entry[2];
      var title=document.createElement('b');title.textContent=entry[0];
      var desc=document.createElement('small');desc.className='mcu-card-description';desc.textContent=tmdb&&tmdb.found&&tmdb.overview?tmdb.overview:'Open for details, seasons, episodes and available watch options.';
      copy.appendChild(type);copy.appendChild(title);copy.appendChild(desc);open.appendChild(art);open.appendChild(copy);
      var actions=document.createElement('div');actions.className='mcu-card-actions';
      var check=document.createElement('input');check.type='checkbox';check.checked=done;check.dataset.mcuId=row.id;check.setAttribute('aria-label',(done?'Mark unwatched: ':'Mark watched: ')+entry[0]);
      var checkLabel=document.createElement('label');checkLabel.className='mcu-watched-control';checkLabel.appendChild(check);var checkText=document.createElement('span');checkText.textContent=done?'Watched':'Mark watched';checkLabel.appendChild(checkText);
      var view=document.createElement('button');view.type='button';view.className='mcu-view-button';view.textContent='DETAILS';view.addEventListener('click',function(){openMcuDetail(entry,row.index,tmdb);});
      open.addEventListener('click',function(){openMcuDetail(entry,row.index,tmdb);});
      actions.appendChild(checkLabel);actions.appendChild(view);card.appendChild(open);card.appendChild(actions);wrap.appendChild(card);
    });
  }    function setView(view){
    var allowed=['home','movies','series','anime','mylist','settings'];
    if(allowed.indexOf(view)===-1)view='home';
    activeView=view;
    document.querySelectorAll('.view').forEach(function(el){el.classList.remove('active');});
    var targetView=$(view+'-view');if(!targetView){console.error('Missing view container:',view+'-view');return;}targetView.classList.add('active');
    document.querySelectorAll('.main-nav .nav-item[data-view]').forEach(function(b){var selected=b.dataset.view===view;b.classList.toggle('active',selected);if(selected)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
    var labels={home:'Home',movies:'Movies',series:'TV Shows',anime:'Anime',mylist:'My List',settings:'Settings'};
    $('page-title').textContent=labels[view]||labels.home;
    if(view==='home')renderHome();if(view==='discover')renderDiscover();if(view==='anime')renderAnime();if(view==='mcu')renderMcu();
    if(view==='movies'){renderMovies();try{renderPlaylistVod('movie');}catch(e){console.error('Movie playlist render failed',e);}}
    if(view==='series'){renderSeries();try{renderPlaylistVod('series');}catch(e){console.error('TV playlist render failed',e);}}
    if(view==='mylist')renderMyList();if(view==='live'){renderChannels();renderEpgGuide();}if(view==='sports')renderSports();if(view==='calendar')renderCalendar();if(view==='settings')renderSettings();
    window.scrollTo(0,0);
  }
  var artworkLookupCache=Object.create(null),artworkLookupPending=Object.create(null);
  function findAnimeArtwork(item,done){
    var key=String(item.title||'').toLowerCase();
    if(artworkLookupCache[key]){done(artworkLookupCache[key]);return;}
    if(artworkLookupPending[key]){artworkLookupPending[key].push(done);return;}
    artworkLookupPending[key]=[done];
    var query=encodeURIComponent(String(item.title||'').replace(/[:：]/g,' ').trim());
    fetch('https://api.jikan.moe/v4/anime?q='+query+'&limit=1&sfw=true')
      .then(function(response){if(!response.ok)throw new Error('Artwork lookup unavailable');return response.json();})
      .then(function(data){
        var entry=data&&data.data&&data.data[0],url=entry&&entry.images&&entry.images.webp&&(entry.images.webp.large_image_url||entry.images.webp.image_url)||entry&&entry.images&&entry.images.jpg&&entry.images.jpg.large_image_url||'';
        artworkLookupCache[key]=url;
        var callbacks=artworkLookupPending[key]||[];delete artworkLookupPending[key];callbacks.forEach(function(callback){callback(url);});
      }).catch(function(){
        var callbacks=artworkLookupPending[key]||[];delete artworkLookupPending[key];callbacks.forEach(function(callback){callback('');});
      });
  }
  function attachPosterImage(img,item,fallback,primary){
    var attemptedLookup=false;
    img.onload=function(){fallback.style.display='none';img.classList.add('is-loaded');};
    img.onerror=function(){
      if(!attemptedLookup&&item.type==='Anime'){
        attemptedLookup=true;
        findAnimeArtwork(item,function(url){
          if(url&&url!==img.src){img.src=url;return;}
          img.remove();fallback.classList.add('is-visible');
        });
      }else{img.remove();fallback.classList.add('is-visible');}
    };
    if(primary)img.src=primary;
    else if(item.type==='Anime'){
      findAnimeArtwork(item,function(url){if(url)img.src=url;else fallback.classList.add('is-visible');});
    }else fallback.classList.add('is-visible');
  }
  function makePoster(item){
    var button=document.createElement('button');button.type='button';button.className='poster-card';button.dataset.itemId=item.id;button.setAttribute('aria-label','Open details for '+item.title);
    var art=document.createElement('span');art.className='poster-art';
    var fallback=document.createElement('span');fallback.className='poster-fallback';fallback.textContent=(item.title||'AN').split(/\s+/).slice(0,2).map(function(w){return w.charAt(0);}).join('');art.appendChild(fallback);
    var img=document.createElement('img');img.alt=item.title+' artwork';img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';art.appendChild(img);attachPosterImage(img,item,fallback,item.poster||'');
    var shade=document.createElement('span');shade.className='poster-gradient';art.appendChild(shade);
    var badge=document.createElement('span');badge.className='poster-badge';badge.textContent=item.type.toUpperCase();art.appendChild(badge);
    var info=document.createElement('span');info.className='poster-info';var title=document.createElement('b');title.textContent=item.title;var meta=document.createElement('small');meta.textContent=String(item.year||'—')+'  ·  '+(item.genres||[]).slice(0,2).join(' / ');
    info.appendChild(title);info.appendChild(meta);button.appendChild(art);button.appendChild(info);return button;
  }
  function fillGrid(id,items){
    var el=$(id);if(!el)return;el.innerHTML='';items.forEach(function(item){el.appendChild(makePoster(item));});
    if(!items.length){var empty=document.createElement('div');empty.className='empty-state';empty.innerHTML='<span class="empty-symbol">⌕</span><b>No matches found</b><small>Try another title, type, or genre.</small>';el.appendChild(empty);}
  }
  function renderHomeCatalogRow(id,type){
    var items=allItems().filter(function(x){return x.type===type;});
    items.sort(function(a,b){return (b.popularity||0)-(a.popularity||0);});
    fillGrid(id,items.slice(0,14));
  }
  function renderHome(){
    var featured=allItems().slice().sort(function(a,b){return (b.popularity||0)-(a.popularity||0);})[0]||catalog[0];
    if(featured){
      $('hero-title').textContent=featured.title;$('hero-description').textContent=featured.description||'Discover your next favorite on CINEMATIC.';$('hero-kind').textContent=featured.type.toUpperCase();
      $('hero-image').src=featured.poster||'';$('hero-image').alt=featured.title+' featured artwork';$('hero-image').onerror=function(){this.style.display='none';};$('hero-image').onload=function(){this.style.display='';};
      $('hero-details').onclick=function(){openDetail(featured.id);};$('hero-add').onclick=function(){toggleWatchlist(featured.id);};
    }
    renderHomeCatalogRow('home-popular-movies','Movie');
    renderHomeCatalogRow('home-popular-series','Series');
    renderHomeCatalogRow('home-popular-anime','Anime');
    $('list-count').textContent=profile().watchlist.length;
    var savedRow=$('home-my-list-row');savedRow.innerHTML='';var savedItems=profile().watchlist.map(getItem).filter(Boolean);
    if(!savedItems.length){savedRow.innerHTML='<div class="empty-state compact"><b>Your list is empty</b><small>Save titles with the ＋ MY LIST button and they will appear here.</small></div>';}
    else savedItems.forEach(function(item){savedRow.appendChild(makePoster(item));});
    var recents=profile().history.slice().sort(function(a,b){return(b.updated||0)-(a.updated||0);});
    var row=$('continue-row');row.innerHTML='';
    var resumable=recents.filter(function(h){return h.progress>0&&h.progress<0.96;}).slice(0,5);
    if(!resumable.length)row.innerHTML='<div class="empty-state compact"><b>Nothing here yet</b><small>Play something from a source you are authorized to use and your progress will appear here.</small></div>';
    else resumable.forEach(function(h){
      var item=getItem(h.id)||{id:h.id,title:h.name,type:h.type||'Video',year:'',poster:h.poster||''};
      var card=document.createElement('button');card.type='button';card.className='continue-card';card.dataset.resumeId=h.id;
      var art=document.createElement('img');art.className='continue-art';art.alt='';art.src=item.poster||h.poster||'';art.onerror=function(){this.style.display='none';};
      var copy=document.createElement('span');copy.className='continue-copy';var name=document.createElement('b');name.textContent=h.name||item.title;var ep=document.createElement('small');ep.textContent=h.episode||'Continue watching';
      var track=document.createElement('span');track.className='progress-track';var fill=document.createElement('span');fill.className='progress-fill';fill.style.width=Math.round((h.progress||0)*100)+'%';track.appendChild(fill);
      copy.appendChild(name);copy.appendChild(ep);copy.appendChild(track);card.appendChild(art);card.appendChild(copy);row.appendChild(card);
    });
    renderProfileHeader();
  }
  function rememberSearch(query){
    query=String(query||'').trim();if(!query)return;
    recentSearches=[query].concat(recentSearches.filter(function(value){return value.toLowerCase()!==query.toLowerCase();})).slice(0,6);
    try{localStorage.setItem(RECENT_SEARCHES_KEY,JSON.stringify(recentSearches));}catch(e){}
  }
  function hideSearchSuggestions(){
    var panel=$('search-suggestions');if(panel)panel.classList.add('hidden');
  }
  function renderSearchSuggestions(){
    var panel=$('search-suggestions');if(!panel)return;
    var query=$('global-search-input').value.trim().toLowerCase();panel.innerHTML='';
    var heading=document.createElement('div');heading.className='suggestion-heading';heading.textContent=query?'QUICK RESULTS':'RECENT SEARCHES';panel.appendChild(heading);
    if(query){
      var terms=query.split(/\\s+/).filter(Boolean);
      var matches=allItems().map(function(item){
        var title=(item.title||'').toLowerCase(),text=[item.title,item.description,(item.genres||[]).join(' '),item.year].join(' ').toLowerCase();
        var score=terms.reduce(function(total,term){return total+(title===term?10:title.indexOf(term)===0?6:title.indexOf(term)!==-1?3:text.indexOf(term)!==-1?1:0);},0);
        return {item:item,score:score};
      }).filter(function(result){return result.score>0;}).sort(function(a,b){return b.score-a.score||(b.item.popularity||0)-(a.item.popularity||0);}).slice(0,6);
      if(!matches.length){var empty=document.createElement('div');empty.className='suggestion-empty';empty.textContent='No matching anime yet. Press Enter to search the full catalog.';panel.appendChild(empty);}
      matches.forEach(function(result){
        var button=document.createElement('button');button.type='button';button.className='suggestion-row';button.dataset.searchItem=result.item.id;
        var title=document.createElement('b');title.textContent=result.item.title;
        var meta=document.createElement('small');meta.textContent=[result.item.year,(result.item.genres||[]).slice(0,2).join(' · ')].filter(Boolean).join('  /  ');
        var icon=document.createElement('span');icon.className='suggestion-arrow';icon.textContent='↗';
        button.appendChild(title);button.appendChild(meta);button.appendChild(icon);panel.appendChild(button);
      });
    }else if(recentSearches.length){
      recentSearches.forEach(function(term){var button=document.createElement('button');button.type='button';button.className='suggestion-row recent-suggestion';button.dataset.searchQuery=term;var icon=document.createElement('span');icon.textContent='↺';var label=document.createElement('b');label.textContent=term;button.appendChild(icon);button.appendChild(label);panel.appendChild(button);});
    }else{
      var hint=document.createElement('div');hint.className='suggestion-empty';hint.textContent='Search anime by title, character, genre, or keyword.';panel.appendChild(hint);
    }
    panel.classList.remove('hidden');
  }
  function commitSearch(query){
    query=String(query||'').trim();$('global-search-input').value=query;$('discover-search').value=query;
    if(query)rememberSearch(query);setView('discover');applyDiscoverFilters();hideSearchSuggestions();
  }
  var selectedDiscoverSources=[];
  var DISCOVER_SOURCE_FILTER_KEY='animeshon-discover-sources-v1';
  function normalizeDiscoverSource(value){
    var name=String(value||'').trim();if(!name)return '';
    var lower=name.toLowerCase();
    if(lower.indexOf('animesalt')===0)return 'AnimeSalt';
    if(lower.indexOf('pluto')===0)return 'Pluto TV';
    if(lower.indexOf('tubi')===0)return 'Tubi';
    return name;
  }
  function getDiscoverSources(item){
    var names=[];
    if(item.episodeSourceName)names.push(item.episodeSourceName);
    if(item.source)names.push(item.source);
    (item.freeSources||[]).forEach(function(source){if(source&&source.name)names.push(source.name);});
    return Array.from(new Set(names.map(normalizeDiscoverSource).filter(Boolean)));
  }
  function loadDiscoverSourceFilters(){
    try{var saved=JSON.parse(localStorage.getItem(DISCOVER_SOURCE_FILTER_KEY)||'[]');if(Array.isArray(saved))selectedDiscoverSources=saved;}catch(e){selectedDiscoverSources=[];}
  }
  function renderDiscoverSourceFilters(){
    var wrap=$('source-filter-options');if(!wrap)return;
    var available={};allItems().forEach(function(item){getDiscoverSources(item).forEach(function(name){available[name]=true;});});
    var names=Object.keys(available).sort(function(a,b){return a.localeCompare(b);});
    selectedDiscoverSources=selectedDiscoverSources.filter(function(name){return !!available[name];});
    wrap.innerHTML='';
    if(!names.length){var empty=document.createElement('span');empty.className='source-filter-empty';empty.textContent='No connected anime providers yet.';wrap.appendChild(empty);}
    names.forEach(function(name){
      var label=document.createElement('label');label.className='source-filter-option';
      var input=document.createElement('input');input.type='checkbox';input.value=name;input.checked=selectedDiscoverSources.indexOf(name)!==-1;
      var text=document.createElement('span');text.textContent=name;
      label.appendChild(input);label.appendChild(text);wrap.appendChild(label);
    });
    var count=$('source-filter-count');if(count)count.textContent=selectedDiscoverSources.length?String(selectedDiscoverSources.length)+' SELECTED':'ALL';
    try{localStorage.setItem(DISCOVER_SOURCE_FILTER_KEY,JSON.stringify(selectedDiscoverSources));}catch(e){}
  }
  function renderDiscover(){
    var genres={},years={};allItems().forEach(function(it){(it.genres||[]).forEach(function(g){genres[g]=true;});if(it.year)years[it.year]=true;});
    var gs=$('genre-filter'),cg=gs.value;gs.innerHTML='<option value="all">All genres</option>';
    Object.keys(genres).sort().forEach(function(g){var o=document.createElement('option');o.value=g;o.textContent=g;gs.appendChild(o);});gs.value=genres[cg]?cg:'all';
    var ys=$('year-filter'),cy=ys.value;ys.innerHTML='<option value="all">All years</option>';
    Object.keys(years).sort(function(a,b){return Number(b)-Number(a);}).forEach(function(y){var o=document.createElement('option');o.value=y;o.textContent=y;ys.appendChild(o);});ys.value=years[cy]?cy:'all';
    renderDiscoverSourceFilters();applyDiscoverFilters();
  }
  function applyDiscoverFilters(){
    var q=$('discover-search').value.toLowerCase().trim(),genre=$('genre-filter').value,year=$('year-filter').value,sort=$('sort-filter').value;
    var terms=q.split(/\\s+/).filter(Boolean);
    var items=allItems().filter(function(it){
      var text=[it.title,it.description,(it.genres||[]).join(' '),it.year].join(' ').toLowerCase();
      var sourceMatch=!selectedDiscoverSources.length||getDiscoverSources(it).some(function(name){return selectedDiscoverSources.indexOf(name)!==-1;});
      return terms.every(function(term){return text.indexOf(term)!==-1;})&&(genre==='all'||(it.genres||[]).indexOf(genre)!==-1)&&(year==='all'||String(it.year)===year)&&sourceMatch;
    });
    items.sort(function(a,b){
      if(sort==='az')return a.title.localeCompare(b.title);
      if(sort==='newest')return Number(b.year||0)-Number(a.year||0)||a.title.localeCompare(b.title);
      if(sort==='oldest')return Number(a.year||9999)-Number(b.year||9999)||a.title.localeCompare(b.title);
      if(sort==='relevance'&&q){
        function score(item){var title=item.title.toLowerCase();return terms.reduce(function(total,term){return total+(title===term?10:title.indexOf(term)===0?6:title.indexOf(term)!==-1?3:0);},0);}
        return score(b)-score(a)||(b.popularity||0)-(a.popularity||0);
      }
      return (b.popularity||0)-(a.popularity||0)||a.title.localeCompare(b.title);
    });
    if(sort==='top50')items=items.slice(0,50);
    lastDiscoverItems=items.slice();
    $('results-count').textContent=items.length+(items.length===1?' title':' titles');
    fillGrid('discover-grid',items);
  }
  function renderGenreSection(type,chipId,gridId,label){
    var items=allItems().filter(function(x){return x.type===type;}),genres={};
    items.forEach(function(x){(x.genres||[]).forEach(function(g){genres[g]=true;});});
    var chips=$(chipId);chips.innerHTML='';
    var all=document.createElement('button');all.className='chip selected';all.dataset.genre='all';all.dataset.genreType=type;all.textContent='ALL '+label;chips.appendChild(all);
    Object.keys(genres).sort().forEach(function(g){var b=document.createElement('button');b.className='chip';b.dataset.genre=g;b.dataset.genreType=type;b.textContent=g.toUpperCase();chips.appendChild(b);});
    fillGrid(gridId,items);
  }
  function renderAnime(){renderGenreSection('Anime','anime-chips','anime-grid','ANIME');}
  function renderByType(target,type){fillGrid(target,allItems().filter(function(x){return x.type===type;}));}
  function renderMovies(){renderGenreSection('Movie','movies-chips','movies-grid','MOVIES');}
  function renderSeries(){renderGenreSection('Series','series-chips','series-grid','TV SHOWS');}
  function openDetail(id){
    var item=getItem(id);if(!item){notify('That title is no longer in this profile.');return;}
    activeDetail=item;activeSeason=0;
    $('detail-image').src=item.poster||'';$('detail-image').alt=item.title+' artwork';$('detail-image').onerror=function(){var img=this;if(item.type==='Anime'){findAnimeArtwork(item,function(url){if(url){item.poster=url;img.src=url;img.style.display='';}else{img.style.display='none';}});}else{this.style.display='none';}};$('detail-image').onload=function(){this.style.display='';};if(!item.poster&&item.type==='Anime'){findAnimeArtwork(item,function(url){if(url){item.poster=url;if(activeDetail&&activeDetail.id===item.id){$('detail-image').src=url;$('detail-image').style.display='';}}});}
    $('detail-kicker').textContent=item.type.toUpperCase()+'  ·  CINEMATIC TITLE PAGE';$('detail-title').textContent=item.title;
    var detailCopy=item.description||'Add details for this title in your personal catalog.';
    if(item.freeSources&&item.freeSources.length){detailCopy+='\n\nFREE SOURCES TO CHECK: '+item.freeSources.map(function(source){return source.name+' ('+source.mode+')';}).join(', ')+'. Free catalogs rotate; this opens the listed provider page, so confirm the title is currently available.';}
    else if(item.providers&&item.providers.length){detailCopy+='\n\nPreviously listed providers are not being used as free sources. Check only the free catalogs linked in CINEMATIC.';}
    else if(item.type==='Anime'){detailCopy+='\n\nNo title-specific free episode link is verified yet. Use the free-source finder or an authorized playlist to check viewing options.';}
    if(item.type==='Anime')detailCopy+='\\n\\nAUDIO & SUBTITLES: English dub and English subtitle availability is provider-dependent and is not assumed unless confirmed by the source.';
    $('detail-description').textContent=detailCopy;
    var tags=$('detail-tags');tags.innerHTML='';[String(item.year||'—'),item.rating||'UNRATED'].concat(item.genres||[]).forEach(function(tag){var s=document.createElement('span');s.textContent=String(tag).toUpperCase();tags.appendChild(s);});
    $('detail-watch').textContent=item.streamUrl||sessionStreams[item.id]?'PLAY IN CINEMATIC':item.flixerUrl?'OPEN FLIXER EPISODE ↗':item.sourceCategoryUrl?'BROWSE ON FLIXER ↗':'VIEW EPISODES ↓';
    $('detail-watch').disabled=false;
    $('detail-watch').onclick=function(){
      var url=item.streamUrl||sessionStreams[item.id];
      if(url){playMedia(item,url,'');return;}
      
      if(item.flixerUrl){window.open(item.flixerUrl,'_blank','noopener,noreferrer');return;}
      if(item.sourceCategoryUrl){window.open(item.sourceCategoryUrl,'_blank','noopener,noreferrer');return;}
      $('detail-season-area').scrollIntoView({behavior:'smooth',block:'start'});
    };
    updateSaveButtons();$('detail-trailer').onclick=function(){window.open('https://www.youtube.com/results?search_query='+encodeURIComponent(item.title+' official trailer'),'_blank','noopener,noreferrer');};
    renderDetailSeasons(item);openModal('detail-modal');
  }
  function updateSaveButtons(){
    if(!activeDetail)return;
    $('detail-save').textContent=profile().watchlist.indexOf(activeDetail.id)!==-1?'✓ IN MY LIST':'＋ ADD TO MY LIST';
    var select=$('detail-collection');select.innerHTML='<option value="">Choose collection…</option>';
    profile().collections.forEach(function(c){var o=document.createElement('option');o.value=c.id;o.textContent=c.name;select.appendChild(o);});
  }
  var episodeMetadataCache={};
  var jikanMetadataPending=Object.create(null);
  var jikanMetadataCache=Object.create(null);
  function jikanGet(url){
    return new Promise(function(resolve){setTimeout(resolve,380);}).then(function(){
      return fetch(url).then(function(response){if(!response.ok)throw new Error('Anime metadata request failed');return response.json();});
    });
  }
  function jikanEpisodeTitles(malId){
    var all=[];
    function page(n){
      return jikanGet('https://api.jikan.moe/v4/anime/'+malId+'/episodes?page='+n).then(function(payload){
        all=all.concat(payload.data||[]);
        if(payload.pagination&&payload.pagination.has_next_page&&n<10)return page(n+1);
      });
    }
    return page(1).then(function(){
      all.sort(function(a,b){return Number(a.mal_id||0)-Number(b.mal_id||0);});
      return all.map(function(ep,i){return ep.title||ep.title_romanji||('Episode '+(i+1));});
    });
  }
  function loadJikanAnimeMetadata(item){
    if(!Array.isArray(item.seasons))item.seasons=[];
    if(jikanMetadataCache[item.id]||jikanMetadataPending[item.id])return;
    jikanMetadataPending[item.id]=true;
    if(!item.seasons.length&&Number(item.episodeCount)>0){
      item.seasons=[{name:(item.seasonLabel||'Complete Series')+' · '+Number(item.episodeCount)+' Episodes',episodes:Array.from({length:Number(item.episodeCount)},function(_,i){return 'Episode '+String(i+1).padStart(3,'0');})}];
      if(activeDetail&&activeDetail.id===item.id)renderDetailSeasons(item);
    }
    var norm=function(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');};
    var query=encodeURIComponent(item.searchTitle||item.title||'');
    jikanGet('https://api.jikan.moe/v4/anime?q='+query+'&limit=10&sfw=true')
      .then(function(payload){
        var rows=payload&&payload.data||[];
        var exact=rows.find(function(row){
          return norm(row.title_english)===norm(item.title)||norm(row.title)===norm(item.title)||
            (item.alternateTitles||[]).some(function(alias){return norm(row.title_english)===norm(alias)||norm(row.title)===norm(alias);});
        });
        var match=exact||(rows.length===1?rows[0]:null);
        if(!match)throw new Error('No exact anime metadata match');
        item.jikanId=match.mal_id;
        var image=match.images&&match.images.webp&&(match.images.webp.large_image_url||match.images.webp.image_url)||match.images&&match.images.jpg&&match.images.jpg.large_image_url;
        if(image&&!item.poster)item.poster=image;
        if(match.synopsis)item.description=match.synopsis.replace(/\[Written by MAL Rewrite\]/g,'').trim();
        if(match.year)item.year=match.year;
        if(match.genres&&match.genres.length)item.genres=match.genres.map(function(g){return g.name;});
        return jikanEpisodeTitles(match.mal_id).then(function(titles){
          if(!titles.length&&Number(match.episodes||item.episodeCount)>0)titles=Array.from({length:Number(match.episodes||item.episodeCount)},function(_,i){return 'Episode '+(i+1);});
          if(titles.length)item.seasons=[{name:(item.seasonLabel||'Season 1')+' · '+titles.length+' Episodes',episodes:titles}];
          return jikanGet('https://api.jikan.moe/v4/anime/'+match.mal_id+'/relations');
        });
      })
      .then(function(rel){
        var entries=[];
        (rel.data||[]).forEach(function(group){
          (group.entry||[]).forEach(function(entry){
            if(entry.type==='anime'&&!entries.some(function(x){return x.malId===entry.mal_id;})){
              entries.push({name:entry.name,malId:entry.mal_id,relation:group.relation,url:entry.url});
            }
          });
        });
        item.relatedMedia=[];
        function enrich(index){
          if(index>=entries.length||index>=10)return Promise.resolve();
          var entry=entries[index];
          return jikanGet('https://api.jikan.moe/v4/anime/'+entry.malId+'/full')
            .then(function(payload){
              var data=payload&&payload.data||{};
              entry.format=data.type||'Anime';
              entry.poster=data.images&&data.images.webp&&(data.images.webp.large_image_url||data.images.webp.image_url)||data.images&&data.images.jpg&&data.images.jpg.large_image_url||'';
              if(entry.relation==='Sequel'&&['TV','ONA','OVA'].indexOf(entry.format)!==-1&&item.seasons.length<8){
                return jikanEpisodeTitles(entry.malId).then(function(titles){
                  if(titles.length)item.seasons.push({name:entry.name+' · '+titles.length+' Episodes',episodes:titles,relatedMalId:entry.malId});
                  item.relatedMedia.push(entry);
                });
              }
              item.relatedMedia.push(entry);
            })
            .catch(function(){item.relatedMedia.push(entry);})
            .then(function(){return enrich(index+1);});
        }
        return enrich(0);
      })
      .catch(function(){
        if(!item.seasons||!item.seasons.length){
          var count=Number(item.episodeCount)||0;
          if(count)item.seasons=[{name:(item.seasonLabel||'Complete Series')+' · '+count+' Episodes',episodes:Array.from({length:count},function(_,i){return 'Episode '+String(i+1).padStart(3,'0');})}];
        }
      })
      .finally(function(){
        jikanMetadataPending[item.id]=false;
        if(activeDetail&&activeDetail.id===item.id)renderDetailSeasons(item);
      });
  }
  function loadEpisodeMetadata(item){
    if(item.manualEpisodes||item.flixerEpisodeLinks&&item.flixerEpisodeLinks.length)return;
    if(item.jikanMetadata||(item.type==='Anime'&&item.id!=='jjk'&&item.id!=='solo'&&!item.manualEpisodes&&(!item.episodeLinks||!Array.isArray(item.episodeLinks[0])))){loadJikanAnimeMetadata(item);return;}
    if(episodeMetadataCache[item.id]||episodeMetadataCache[item.id+'_loading'])return;
    episodeMetadataCache[item.id+'_loading']=true;
    var fixedIds={naruto:495,fmab:2071};
    var known=fixedIds[item.id], lookup=known?Promise.resolve(known):fetch('https://api.tvmaze.com/search/shows?q='+encodeURIComponent(item.title))
      .then(function(response){if(!response.ok)throw new Error('Show lookup unavailable');return response.json();})
      .then(function(rows){
        var wanted=(item.title||'').toLowerCase().replace(/[^a-z0-9]/g,'');
        var exact=(rows||[]).find(function(row){var n=((row.show||{}).name||'').toLowerCase().replace(/[^a-z0-9]/g,'');return n===wanted||n.indexOf(wanted)!==-1||wanted.indexOf(n)!==-1;});
        if(exact&&exact.show&&exact.show.image)item.banner=exact.show.image.original||exact.show.image.medium||item.banner;return exact&&exact.show&&exact.show.id;
      });
    lookup.then(function(showId){
      if(!showId)throw new Error('No matching episode database entry');
      return fetch('https://api.tvmaze.com/shows/'+showId+'/episodes');
    }).then(function(response){if(!response.ok)throw new Error('Episode metadata unavailable');return response.json();})
      .then(function(data){
        episodeMetadataCache[item.id]=data||[];
        episodeMetadataCache[item.id+'_loading']=false;
        if(data&&data.length>0){
          var grouped={};data.forEach(function(ep){var sn=Number(ep.season)||1;(grouped[sn]||(grouped[sn]=[])).push(ep);});
          var seasonKeys=Object.keys(grouped).sort(function(a,b){return Number(a)-Number(b);});
          if(seasonKeys.length){item.seasons=seasonKeys.map(function(sn){return {name:'Season '+sn, tvmazeSeason:Number(sn), episodes:grouped[sn].map(function(ep){return ep.name||('Episode '+ep.number);})};});}
        }
        if(activeDetail&&activeDetail.id===item.id)renderDetailSeasons(item);
      })
      .catch(function(){episodeMetadataCache[item.id+'_loading']=false;});
  }
  function findPlaylistEpisode(item,seasonNumber,episodeNumber,episodeTitle){
    var normalize=function(value){return String(value||'').toLowerCase().replace(/[^a-z0-9]/g,'');};
    var titleNeedle=normalize(episodeTitle);
    var aliases={
      'solo':['sololeveling'],'one-piece':['onepiece'],'jjk':['jujutsukaisen','jjk'],'naruto':['naruto'],'boruto':['boruto'],
      'pokemon':['pokemon'],'yugioh':['yugioh'],'sonic-x':['sonicx'],'hunter-x-hunter':['hunterxhunter','hunterhunter'],
      'death-note':['deathnote'],'jojo':['jojo','jojosbizarreadventure'],'inuyasha':['inuyasha'],
      'bleach':['bleach'],'demon-slayer':['demonslayer','kimetsunoyaiba'],'attack-titan':['attackontitan','shingekinokyojin'],
      'frieren':['frieren','sousounofrieren'],'fmab':['fullmetalalchemistbrotherhood','fmab']
    };
    var needles=aliases[item.id]||[normalize(item.title)];
    var candidates=channels.filter(function(channel){
      var label=normalize(String(channel.name||'')+' '+String(channel.tvgName||'')+' '+String(channel.group||''));
      return needles.some(function(needle){return needle&&label.indexOf(needle)!==-1;});
    });
    var numberPatterns=[
      new RegExp('s0?'+seasonNumber+'e0?'+episodeNumber+'(?![0-9])','i'),
      new RegExp('0?'+seasonNumber+'x0?'+episodeNumber+'(?![0-9])','i'),
      new RegExp('season\\s*0?'+seasonNumber+'\\s*(?:episode|ep)\\s*0?'+episodeNumber+'(?![0-9])','i'),
      new RegExp('(?:episode|ep|e)\\s*0?'+episodeNumber+'(?![0-9])','i')
    ];
    var exact=candidates.find(function(channel){
      var label=String(channel.name||'')+' '+String(channel.tvgName||'');
      return numberPatterns.some(function(pattern){return pattern.test(label);});
    });
    if(exact)return exact;
    return candidates.find(function(channel){
      var label=normalize((channel.name||'')+' '+(channel.tvgName||''));
      return titleNeedle.length>5&&label.indexOf(titleNeedle)!==-1;
    })||null;
  }
  function renderDetailSeasons(item){
    var wrap=$('detail-season-area');wrap.innerHTML='';
    if(!item.seasons||!item.seasons.length){
      wrap.innerHTML='<h3>Episode guide</h3><p class="fine-print">Loading the complete season and episode guide when metadata is available. Playback links are shown only when an authorized episode URL is verified.</p>';
      loadEpisodeMetadata(item);return;
    }
    loadEpisodeMetadata(item);
    var episodeData=episodeMetadataCache[item.id]||[];
    var heading=document.createElement('h3');heading.textContent='Seasons & episodes';
    var tabs=document.createElement('div');tabs.className='season-tabs';
    var list=document.createElement('div');list.className='episode-list';
    item.seasons.forEach(function(season,index){
      var tab=document.createElement('button');tab.type='button';
      tab.className='season-tab'+(index===activeSeason?' active':'');
      tab.textContent=season.name;
      tab.addEventListener('click',function(){activeSeason=index;renderDetailSeasons(item);});
      tabs.appendChild(tab);
    });
    var chosen=item.seasons[activeSeason]||item.seasons[0];
    (chosen.episodes||[]).forEach(function(ep,index){
      var episodeKey=chosen.name+' · '+ep;
      var watched=profile().history.some(function(h){return h.id===item.id&&h.episode===episodeKey&&h.watched===true;});
      var metadata=episodeData.filter(function(ep){return !chosen.tvmazeSeason||Number(ep.season)===Number(chosen.tvmazeSeason);})[index]||episodeData[index]||null;
      var driveEpisode=null;
      var soloEpisode=item.id==='solo'?(activeSeason===0?soloSeason1Episodes.find(function(link){return link.number===index+1;}):activeSeason===1?soloSeason2Episodes.find(function(link){return link.number===index+1;}):null):null;
      var soloAltEpisode=item.id==='solo'&&activeSeason===0?soloSeason1AltEpisodes.find(function(link){return link.number===index+1;}):null;
      var episodeOffset=item.seasons.slice(0,activeSeason).reduce(function(total,season){return total+(season.episodes||[]).length;},0);
      var episodeGlobalIndex=episodeOffset+index;
      var nestedEpisodeLinks=item.episodeLinks&&Array.isArray(item.episodeLinks[0]);
      var episodeLinkSet=nestedEpisodeLinks?item.episodeLinks[activeSeason]:item.episodeLinks;
      var flixerSeasonLinks=item.flixerEpisodeLinks&&item.flixerEpisodeLinks[activeSeason];
      var directEpisodeUrl=driveEpisode?driveEpisode.url:soloEpisode?soloEpisode.url:flixerSeasonLinks&&flixerSeasonLinks[index]?flixerSeasonLinks[index]:episodeLinkSet&&episodeLinkSet[nestedEpisodeLinks?index:episodeGlobalIndex]?episodeLinkSet[nestedEpisodeLinks?index:episodeGlobalIndex]:'';
      var playlistMatch=findPlaylistEpisode(item,activeSeason+1,index+1,ep);
      var hasInAppSource=!!(playlistMatch&&playlistMatch.url||item.streamUrl||sessionStreams[item.id]);
      var row=document.createElement('div');row.className='episode-row';
      var art=document.createElement('img');art.className='episode-art';art.alt=metadata&&metadata.name?metadata.name+' episode artwork':ep+' artwork';
      art.loading='lazy';art.decoding='async';art.src=metadata&&metadata.image&&(metadata.image.original||metadata.image.medium)?(metadata.image.original||metadata.image.medium):(item.banner||item.poster||'');
      art.title=metadata&&metadata.name?metadata.name:ep;
      art.onerror=function(){if(item.poster&&this.src!==item.poster){this.src=item.poster;}else{this.style.opacity='.22';}};
      var n=document.createElement('span');n.className='episode-number';n.textContent=String(index+1).padStart(2,'0');
      var copy=document.createElement('span');copy.className='episode-copy';
      var name=document.createElement(directEpisodeUrl&&!hasInAppSource?'a':'b');name.textContent=metadata&&metadata.name?metadata.name:ep;
      if(directEpisodeUrl&&!hasInAppSource){name.href=directEpisodeUrl;name.target='_blank';name.rel='noopener noreferrer';name.className='episode-title-link';}
      var sub=document.createElement('small');
      sub.textContent=watched?'WATCHED · '+chosen.name:playlistMatch&&playlistMatch.url?'READY IN ANIMĒSHON':hasInAppSource?'IN-APP SOURCE AVAILABLE':item.flixerUrl?'FLIXER EPISODE PAGE':directEpisodeUrl?(item.episodeSourceName==='AnimeSalt'?'EXTERNAL EPISODE LINK':'PROVIDER EPISODE LINK'):'ADD AN AUTHORIZED PLAYLIST';
      copy.appendChild(name);copy.appendChild(sub);
      var actions=document.createElement('span');actions.className='episode-actions';
      var action=document.createElement('button');action.type='button';action.className='episode-play-link';
      action.textContent=hasInAppSource?'PLAY IN ANIMĒSHON':item.flixerUrl?'OPEN FLIXER ↗':directEpisodeUrl?(item.episodeSourceName==='AnimeSalt'?'OPEN EPISODE SOURCE':'OPEN PROVIDER LINK'):'ADD PLAYLIST SOURCE';
      action.addEventListener('click',function(){
        if(playlistMatch&&playlistMatch.url){playMedia(item,playlistMatch.url,episodeKey);return;}
        var url=item.streamUrl||sessionStreams[item.id];
        if(url){playMedia(item,url,episodeKey);return;}
        if(directEpisodeUrl){window.open(directEpisodeUrl,'_blank','noopener,noreferrer');return;}
        notify('Import an authorized playlist containing this episode to play it inside CINEMATIC.');
      });
      var mark=document.createElement('button');mark.type='button';
      mark.className='episode-watched';mark.textContent=watched?'UNMARK':'MARK WATCHED';
      mark.setAttribute('aria-label',(watched?'Unmark ':'Mark watched ')+ep);
      mark.addEventListener('click',function(){
        var history=profile().history;
        var existing=history.find(function(h){return h.id===item.id&&h.episode===episodeKey;});
        if(existing){existing.watched=!existing.watched;existing.progress=existing.watched?1:0;existing.updated=Date.now();}
        else history.unshift({id:item.id,name:item.title,type:item.type,episode:episodeKey,position:0,duration:0,progress:1,watched:true,updated:Date.now(),poster:item.poster||''});
        saveState();renderDetailSeasons(item);
      });
      actions.appendChild(action);actions.appendChild(mark);
      var alternateEpisodeUrl=item.altEpisodeLinks&&Array.isArray(item.altEpisodeLinks[0])?item.altEpisodeLinks[activeSeason]&&item.altEpisodeLinks[activeSeason][index]:item.altEpisodeLinks&&item.altEpisodeLinks[index];
      if(alternateEpisodeUrl){
        var altProviderAction=document.createElement('button');altProviderAction.type='button';
        altProviderAction.className='episode-watched';altProviderAction.textContent='ALT SOURCE';
        altProviderAction.setAttribute('aria-label','Open alternate source for '+ep);
        altProviderAction.addEventListener('click',function(){window.open(alternateEpisodeUrl,'_blank','noopener,noreferrer');});
        actions.appendChild(altProviderAction);
      }
      if(soloAltEpisode){
        var altAction=document.createElement('button');altAction.type='button';
        altAction.className='episode-watched';altAction.textContent='ALT LINK';
        altAction.setAttribute('aria-label','Open alternate link for '+ep);
        altAction.addEventListener('click',function(){window.open(soloAltEpisode.url,'_blank','noopener,noreferrer');});
        actions.appendChild(altAction);
      }
      row.appendChild(art);row.appendChild(n);row.appendChild(copy);row.appendChild(actions);list.appendChild(row);
    });
    wrap.appendChild(heading);wrap.appendChild(tabs);wrap.appendChild(list);
    var note=document.createElement('p');note.className='fine-print';
    note.textContent='Only title-specific links from a known licensed provider or your own authorized playlist are opened as episodes. Otherwise, CHECK FREE OPTIONS opens the Anime-Planet watch-online directory; it is a discovery guide, not a promise that a free episode is available.';
    wrap.appendChild(note);
    if(item.relatedMedia&&item.relatedMedia.length){
      var relatedHeading=document.createElement('h3');relatedHeading.textContent='Related movies, OVAs, specials & connected anime';wrap.appendChild(relatedHeading);
      var relatedGrid=document.createElement('div');relatedGrid.className='related-media-grid';
      item.relatedMedia.forEach(function(media){
        var card=document.createElement('div');card.className='related-media-card';
        var poster=document.createElement('img');poster.alt=media.name+' poster';poster.loading='lazy';poster.src=media.poster||'';
        poster.onerror=function(){this.style.display='none';};
        if(!media.poster)findAnimeArtwork({title:media.name,type:'Anime'},function(url){if(url)poster.src=url;});
        var info=document.createElement('span');var title=document.createElement('b');title.textContent=media.name;
        var meta=document.createElement('small');meta.textContent=(media.format||'Anime')+' · '+media.relation;
        info.appendChild(title);info.appendChild(meta);card.appendChild(poster);card.appendChild(info);relatedGrid.appendChild(card);
      });
      wrap.appendChild(relatedGrid);
    }
    var credit=document.createElement('span');credit.textContent=' Episode artwork and metadata: ';
    var creditLink=document.createElement('a');creditLink.href='https://www.tvmaze.com/api';creditLink.target='_blank';creditLink.rel='noopener noreferrer';creditLink.textContent='TVmaze (CC BY-SA)';
    wrap.appendChild(credit);wrap.appendChild(creditLink);
  }
  function loadFantasyRoster(){
    var fallback=[{name:'Jayden Daniels',position:'QB'},{name:"Ja'Marr Chase",position:'WR'},{name:'Brock Bowers',position:'TE'}];
    try{var saved=JSON.parse(localStorage.getItem('streamx-fantasy-roster-v1')||'null');return Array.isArray(saved)?saved:fallback;}catch(e){return fallback;}
  }
  function saveFantasyRoster(){try{localStorage.setItem('streamx-fantasy-roster-v1',JSON.stringify(fantasyRoster));}catch(e){}}
  function renderFantasyRoster(){
    var wrap=$('fantasy-roster');if(!wrap)return;wrap.innerHTML='';
    if(!fantasyRoster.length){wrap.innerHTML='<div class="empty-state compact"><b>No players added</b><small>Add players to your watchlist.</small></div>';return;}
    fantasyRoster.forEach(function(player,index){
      var card=document.createElement('div');card.className='fantasy-player';
      var initials=(player.name||'?').split(/\s+/).map(function(x){return x.charAt(0);}).join('').slice(0,2).toUpperCase();
      var art=document.createElement('span');art.className='fantasy-player-art';art.textContent=initials;
      var copy=document.createElement('span');copy.className='fantasy-player-copy';
      var name=document.createElement('b');name.textContent=player.name;
      var pos=document.createElement('small');pos.textContent=player.position||'PLAYER';
      copy.appendChild(name);copy.appendChild(pos);
      var remove=document.createElement('button');remove.type='button';remove.className='fantasy-remove';remove.dataset.removeFantasy=String(index);remove.textContent='×';remove.setAttribute('aria-label','Remove '+player.name);
      card.appendChild(art);card.appendChild(copy);card.appendChild(remove);wrap.appendChild(card);
    });
  }
  function showFantasyAlert(player,message,isLive){
    if(!$('fantasy-alert-overlay'))return;
    if(!$('fantasy-alerts-enabled').checked&&!isLive)return;
    $('fantasy-alert-player').textContent=player||'Fantasy player';
    $('fantasy-alert-message').textContent=message||'Player update';
    $('fantasy-alert-tag').textContent=isLive?'FANTASY ALERT · LIVE DATA':'FANTASY ALERT · PREVIEW';
    $('fantasy-alert-overlay').classList.remove('hidden');
    clearTimeout(fantasyAlertTimer);
    fantasyAlertTimer=setTimeout(function(){$('fantasy-alert-overlay').classList.add('hidden');},7500);
  }
  function renderSportEvents(events,category){
    var wrap=$('sports-events');wrap.innerHTML='';
    if(!events||!events.length){wrap.innerHTML='<div class="empty-state compact"><b>No events returned</b><small>This feed may not list games for this league or date. Try another sport or refresh later.</small></div>';return;}
    events.slice(0,12).forEach(function(ev){
      var card=document.createElement('div');card.className='sport-event-card';
      var head=document.createElement('div');head.className='sport-event-head';var league=document.createElement('span');league.textContent=ev.strLeague||category;var date=document.createElement('small');date.textContent=[ev.dateEvent,ev.strTime].filter(Boolean).join(' · ');head.appendChild(league);head.appendChild(date);
      var teams=document.createElement('div');teams.className='sport-event-teams';
      function team(name,badge,score){var node=document.createElement('div');node.className='sport-team';if(badge){var im=document.createElement('img');im.src=badge;im.alt='';im.loading='lazy';im.onerror=function(){im.remove();};node.appendChild(im);}var label=document.createElement('b');label.textContent=name||'TBD';node.appendChild(label);if(score!==undefined&&score!==null&&score!==''){var sc=document.createElement('strong');sc.textContent=score;node.appendChild(sc);}return node;}
      teams.appendChild(team(ev.strHomeTeam,ev.strHomeTeamBadge,ev.intHomeScore));var vs=document.createElement('span');vs.className='sport-vs';vs.textContent=ev.strStatus||'VS';teams.appendChild(vs);teams.appendChild(team(ev.strAwayTeam,ev.strAwayTeamBadge,ev.intAwayScore));
      card.appendChild(head);card.appendChild(teams);wrap.appendChild(card);
    });
  }
  var sportNames={NFL:'American Football',NBA:'Basketball',MLB:'Baseball',NHL:'Ice Hockey',SOCCER:'Soccer',COLLEGE:'American Football'};
  function loadSportsEvents(category,force){
    category=category||sportsActive;sportsActive=category;
    document.querySelectorAll('[data-sport]').forEach(function(b){b.classList.toggle('selected',b.dataset.sport===category);});
    var wrap=$('sports-events');if(!wrap)return;
    var cache=sportsCache[category];
    if(cache&&!force&&Date.now()-cache.time<300000){renderSportEvents(cache.events,category);$('sports-updated').textContent='UPDATED '+new Date(cache.time).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});return;}
    wrap.innerHTML='<div class="empty-state compact"><b>Loading schedule…</b><small>Fetching public event data.</small></div>';
    var day=new Date(),date=day.getFullYear()+'-'+String(day.getMonth()+1).padStart(2,'0')+'-'+String(day.getDate()).padStart(2,'0');
    var sportsToFetch=category==='COLLEGE'?['American Football','Basketball']:[sportNames[category]||'Soccer'];
    Promise.all(sportsToFetch.map(function(sport){var url='https://www.thesportsdb.com/api/v1/json/123/eventsday.php?d='+date+'&s='+encodeURIComponent(sport);return fetch(url).then(function(response){if(!response.ok)throw new Error('Sports feed unavailable');return response.json();});}))
      .then(function(payloads){var events=payloads.reduce(function(all,data){return all.concat(data.events||[]);},[]);if(category==='COLLEGE')events=events.filter(function(ev){return /college|ncaa|university/i.test(ev.strLeague||'');});sportsCache[category]={events:events,time:Date.now()};renderSportEvents(events,category);$('sports-updated').textContent='UPDATED '+new Date().toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});})
      .catch(function(){$('sports-events').innerHTML='<div class="empty-state compact"><b>Sports feed unavailable</b><small>The public provider may be rate-limited or blocking this browser request. Try again later.</small></div>';});
  }

  var nflTeams=[
    {id:'22',abbr:'ARI',name:'Arizona Cardinals'},{id:'1',abbr:'ATL',name:'Atlanta Falcons'},{id:'33',abbr:'BAL',name:'Baltimore Ravens'},{id:'2',abbr:'BUF',name:'Buffalo Bills'},
    {id:'29',abbr:'CAR',name:'Carolina Panthers'},{id:'3',abbr:'CHI',name:'Chicago Bears'},{id:'4',abbr:'CIN',name:'Cincinnati Bengals'},{id:'5',abbr:'CLE',name:'Cleveland Browns'},
    {id:'6',abbr:'DAL',name:'Dallas Cowboys'},{id:'7',abbr:'DEN',name:'Denver Broncos'},{id:'8',abbr:'DET',name:'Detroit Lions'},{id:'9',abbr:'GB',name:'Green Bay Packers'},
    {id:'34',abbr:'HOU',name:'Houston Texans'},{id:'11',abbr:'IND',name:'Indianapolis Colts'},{id:'30',abbr:'JAX',name:'Jacksonville Jaguars'},{id:'12',abbr:'KC',name:'Kansas City Chiefs'},
    {id:'13',abbr:'LV',name:'Las Vegas Raiders'},{id:'24',abbr:'LAC',name:'Los Angeles Chargers'},{id:'14',abbr:'LAR',name:'Los Angeles Rams'},{id:'15',abbr:'MIA',name:'Miami Dolphins'},
    {id:'16',abbr:'MIN',name:'Minnesota Vikings'},{id:'17',abbr:'NE',name:'New England Patriots'},{id:'18',abbr:'NO',name:'New Orleans Saints'},{id:'19',abbr:'NYG',name:'New York Giants'},
    {id:'20',abbr:'NYJ',name:'New York Jets'},{id:'21',abbr:'PHI',name:'Philadelphia Eagles'},{id:'23',abbr:'PIT',name:'Pittsburgh Steelers'},{id:'25',abbr:'SF',name:'San Francisco 49ers'},
    {id:'26',abbr:'SEA',name:'Seattle Seahawks'},{id:'27',abbr:'TB',name:'Tampa Bay Buccaneers'},{id:'10',abbr:'TEN',name:'Tennessee Titans'},{id:'28',abbr:'WSH',name:'Washington Commanders'}
  ];
  var nflPlayers=[],nflPlayersLoading=false,nflPlayerFilter='ALL',nflPlayerSearch='';
  function loadNflPlayers(force){
    if(nflPlayersLoading)return;
    if(nflPlayers.length&&!force){renderNflPlayers();return;}
    nflPlayersLoading=true;
    var wrap=$('nfl-player-grid'),count=$('nfl-player-count');
    if(wrap)wrap.innerHTML='<div class="empty-state compact"><b>Loading all 32 NFL rosters…</b><small>Player photos and roster information are coming in.</small></div>';
    if(count)count.textContent='LOADING PLAYER DIRECTORY';
    var all=[],failed=0,index=0;
    function worker(){
      if(index>=nflTeams.length)return Promise.resolve();
      var team=nflTeams[index++];
      return fetch('https://site.api.espn.com/apis/site/v2/sports/football/nfl/teams/'+team.id+'/roster?limit=500')
        .then(function(res){if(!res.ok)throw new Error('Roster unavailable');return res.json();})
        .then(function(data){
          var groups=Array.isArray(data.athletes)?data.athletes:[];
          groups.forEach(function(group){
            var list=Array.isArray(group.items)?group.items:(Array.isArray(group.athletes)?group.athletes:[]);
            list.forEach(function(a){
              var id=String(a.id||a.uid||'');if(!id)return;
              var pos=a.position||{},status=a.status||{};
              all.push({id:id,name:a.fullName||a.displayName||a.shortName||'NFL Player',team:team.name,abbr:team.abbr,teamId:team.id,jersey:a.jersey||'',position:pos.abbreviation||group.position||'NFL',positionName:pos.name||group.position||'Player',status:status.name||status.type||'',age:a.age||'',experience:a.experience&&a.experience.years!=null?a.experience.years:'',college:a.college&&a.college.name||a.college||'',headshot:(a.headshot&&a.headshot.href)||a.headshot||('https://a.espncdn.com/i/headshots/nfl/players/full/'+id+'.png'),href:'https://www.espn.com/nfl/player/_/id/'+id});
            });
          });
        }).catch(function(){failed++;}).then(worker);
    }
    Promise.all(Array.from({length:5},worker)).then(function(){
      var seen=Object.create(null);
      nflPlayers=all.filter(function(p){if(seen[p.id])return false;seen[p.id]=true;return true;}).sort(function(a,b){return a.name.localeCompare(b.name);});
      nflPlayersLoading=false;renderNflPlayers();
      if(failed)notify('Loaded '+nflPlayers.length+' players. '+failed+' team roster(s) could not be reached.');
      else if(!nflPlayers.length)notify('The NFL roster feed returned no players. Try refreshing.');
    });
  }
  function renderNflPlayers(){
    var wrap=$('nfl-player-grid'),count=$('nfl-player-count');if(!wrap)return;
    var q=nflPlayerSearch.trim().toLowerCase();
    var list=nflPlayers.filter(function(p){
      var teamOk=nflPlayerFilter==='ALL'||p.abbr===nflPlayerFilter;
      var searchOk=!q||[p.name,p.team,p.position,p.positionName,p.college].join(' ').toLowerCase().indexOf(q)>=0;
      return teamOk&&searchOk;
    });
    if(count)count.textContent=list.length.toLocaleString()+' PLAYERS · '+(nflPlayers.length.toLocaleString())+' IN DIRECTORY';
    wrap.innerHTML='';
    if(!list.length){wrap.innerHTML='<div class="empty-state compact"><b>No players found</b><small>Try another name or team.</small></div>';return;}
    var frag=document.createDocumentFragment();
    list.forEach(function(p){
      var card=document.createElement('button');card.type='button';card.className='nfl-player-card';card.dataset.nflPlayer=p.id;
      var art=document.createElement('span');art.className='nfl-player-photo';
      var initials=document.createElement('span');initials.className='nfl-player-initials';initials.textContent=p.name.split(/\s+/).map(function(v){return v[0]||'';}).join('').slice(0,2).toUpperCase();art.appendChild(initials);
      var img=document.createElement('img');img.src=p.headshot;img.alt=p.name+' player photo';img.loading='lazy';img.decoding='async';img.onerror=function(){img.remove();};img.onload=function(){initials.style.display='none';};art.appendChild(img);
      var meta=document.createElement('span');meta.className='nfl-player-meta';
      var name=document.createElement('b');name.textContent=p.name;
      var details=document.createElement('small');details.textContent=(p.position||'NFL')+' · '+p.team;
      var jersey=document.createElement('span');jersey.className='nfl-player-jersey';jersey.textContent=p.jersey?'#'+p.jersey:'VIEW PLAYER';
      meta.appendChild(name);meta.appendChild(details);card.appendChild(art);card.appendChild(meta);card.appendChild(jersey);frag.appendChild(card);
    });
    wrap.appendChild(frag);
  }
  function collectNflStats(payload){
    var rows=[],seen=Object.create(null);
    function add(label,value,group){
      if(value===undefined||value===null||value==='')return;
      var textValue=typeof value==='object'?(value.displayValue||value.value||''):value;
      if(textValue===undefined||textValue===null||textValue==='')return;
      var key=(group||'')+'|'+label+'|'+String(textValue);if(seen[key])return;seen[key]=true;
      rows.push({label:label||'Stat',value:String(textValue),group:group||'SEASON'});
    }
    function walk(node,group,depth){
      if(!node||typeof node!=='object'||depth>9)return;
      if(Array.isArray(node)){node.slice(0,120).forEach(function(v){walk(v,group,depth+1);});return;}
      var localGroup=node.displayName||node.name||node.abbreviation||group||'SEASON';
      if(Array.isArray(node.stats)){
        node.stats.forEach(function(st){if(st&&typeof st==='object')add(st.displayName||st.name||st.abbreviation,st.displayValue!==undefined?st.displayValue:st.value,localGroup);});
      }
      if(Array.isArray(node.categories))node.categories.forEach(function(cat){walk(cat,cat.displayName||cat.name||localGroup,depth+1);});
      ['statistics','splits','leaders','events','seasonTypes','categories','items','athletes'].forEach(function(k){if(node[k]&&node[k]!==node.stats&&node[k]!==node.categories)walk(node[k],localGroup,depth+1);});
    }
    walk(payload,'SEASON',0);
    return rows.slice(0,36);
  }
  function openNflPlayer(id){
    var p=nflPlayers.find(function(player){return player.id===String(id);});if(!p)return;
    var modal=$('nfl-player-modal');if(!modal)return;
    $('nfl-player-name').textContent=p.name;
    $('nfl-player-subtitle').textContent=p.team+' · '+p.positionName+' ('+p.position+')'+(p.jersey?' · #'+p.jersey:'');
    $('nfl-player-status').textContent=[p.status,p.age?'Age '+p.age:'',p.experience!==''?p.experience+' yrs experience':'',p.college].filter(Boolean).join(' · ')||'NFL roster';
    var photo=$('nfl-player-detail-photo');photo.src=p.headshot;photo.alt=p.name+' player photo';photo.onerror=function(){photo.style.display='none';};photo.onload=function(){photo.style.display='block';};
    $('nfl-player-stats').innerHTML='<div class="empty-state compact"><b>Loading player stats…</b><small>Fetching this season’s recorded performance and game log.</small></div>';
    $('nfl-player-espn').href=p.href;modal.classList.remove('hidden');document.body.style.overflow='hidden';
    var year=new Date().getFullYear();
    var base='https://site.web.api.espn.com/apis/common/v3/sports/football/nfl/athletes/'+p.id+'/';
    Promise.allSettled([
      fetch(base+'overview?region=us&lang=en&contentorigin=espn').then(function(r){if(!r.ok)throw new Error('Overview unavailable');return r.json();}),
      fetch(base+'gamelog?region=us&lang=en&contentorigin=espn').then(function(r){if(!r.ok)throw new Error('Game log unavailable');return r.json();})
    ]).then(function(results){
      if(!$('nfl-player-modal')||$('nfl-player-modal').classList.contains('hidden')||$('nfl-player-name').textContent!==p.name)return;
      var rows=[];
      results.forEach(function(result){if(result.status==='fulfilled')rows=rows.concat(collectNflStats(result.value));});
      var unique=[],seen=Object.create(null);rows.forEach(function(row){var k=row.group+'|'+row.label+'|'+row.value;if(!seen[k]){seen[k]=true;unique.push(row);}});
      var target=$('nfl-player-stats');target.innerHTML='';
      if(unique.length){
        var heading=document.createElement('h4');heading.textContent='RECORDED PLAYER STATS';target.appendChild(heading);
        var grid=document.createElement('div');grid.className='nfl-stat-grid';
        unique.slice(0,24).forEach(function(row){var cell=document.createElement('div');cell.className='nfl-stat-cell';var val=document.createElement('b');val.textContent=row.value;var label=document.createElement('small');label.textContent=row.label;cell.appendChild(val);cell.appendChild(label);grid.appendChild(cell);});
        target.appendChild(grid);
      }else{
        var empty=document.createElement('div');empty.className='empty-state compact';var b=document.createElement('b');b.textContent='No season stats posted yet';var small=document.createElement('small');small.textContent='This player’s ESPN profile is available, but this feed has not returned a stat line for the current season or position.';empty.appendChild(b);empty.appendChild(small);target.appendChild(empty);
      }
      if(results.every(function(r){return r.status==='rejected';})){var err=document.createElement('p');err.className='fine-print';err.textContent='The stats provider could not be reached. Try opening the player profile or refresh later.';target.appendChild(err);}
    });
  }
  function closeNflPlayer(){var modal=$('nfl-player-modal');if(modal)modal.classList.add('hidden');document.body.style.overflow='';}

  function renderSports(){
    renderFantasyRoster();
    if(!nflPlayers.length&&!nflPlayersLoading)loadNflPlayers(false);
    if(!$('fantasy-format').dataset.ready){$('fantasy-format').dataset.ready='1';$('fantasy-format').value=localStorage.getItem('streamx-fantasy-format')||'ppr';}
    if(!$('fantasy-alerts-enabled').dataset.ready){$('fantasy-alerts-enabled').dataset.ready='1';$('fantasy-alerts-enabled').checked=localStorage.getItem('streamx-fantasy-alerts')!=='off';}
    loadSportsEvents(sportsActive,false);
  }
  function loadCatalogArtwork(){
    var items=catalog.filter(function(item){return item.type==='Anime'&&!item.anilistLoaded;});
    var cursor=0;
    var query='query ($search:String){Media(search:$search,type:ANIME){coverImage{extraLarge large}bannerImage}}';
    async function worker(){
      while(cursor<items.length){
        var item=items[cursor++];
        if(item.anilistLoading||item.anilistLoaded)continue;
        item.anilistLoading=true;
        try{
          var response=await fetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({query:query,variables:{search:item.title}})});
          if(!response.ok)throw new Error('Artwork lookup unavailable');
          var payload=await response.json(),media=payload&&payload.data&&payload.data.Media;
          if(media){
            if(media.coverImage&&(media.coverImage.extraLarge||media.coverImage.large))item.poster=media.coverImage.extraLarge||media.coverImage.large;
            if(media.bannerImage)item.banner=media.bannerImage;
          }
          item.anilistLoaded=true;
          if(activeDetail&&activeDetail.id===item.id){$('detail-image').src=item.poster||'';renderDetailSeasons(item);}
          if(activeView==='home')renderHome();
          if(activeView==='anime')renderAnime();
          if(activeView==='discover')renderDiscover();
          if(activeView==='mylist')renderMyList();
        }catch(error){item.anilistLoading=false;}
      }
    }
    Promise.all([worker(),worker(),worker(),worker()]);
  }
  var expandedCatalogLoaded=false,expandedCatalogLoading=false,flixerIndexLoaded=false,flixerIndexLoading=false;
  function loadFlixerEpisodeIndex(){
    if(flixerIndexLoaded||flixerIndexLoading)return;
    flixerIndexLoading=true;
    fetch('assets/flixer-anime-episodes.json?v=20261223-flixer-index-2')
      .then(function(response){if(!response.ok)throw new Error('Flixer episode index unavailable');return response.json();})
      .then(function(payload){
        var rows=payload&&Array.isArray(payload.series)?payload.series:[];
        function key(value){return String(value||'').toLowerCase().replace(/[^a-z0-9]/g,'');}
        rows.forEach(function(series){
          var item=catalog.concat(expandedAnimeCatalog).find(function(candidate){
            return Number(candidate.anilistId)===Number(series.anilistId)||key(candidate.title)===key(series.title)||(series.flixerSeriesId===127532&&candidate.id==='solo');
          });
          if(!item){
            item={id:'anilist-'+series.anilistId,title:String(series.title||series.sourceTitle||'ANIME').toUpperCase(),type:'Anime',
              anilistId:series.anilistId,year:series.year||null,genres:series.genres||[],description:series.description||'Anime catalog entry.',
              rating:series.score?'AVG '+series.score+'/100':'UNRATED',poster:series.poster||'',banner:series.banner||'',popularity:series.popularity||0};
            expandedAnimeCatalog.push(item);
          }
          var seasons=(series.seasons||[]).filter(function(season){return season.episodes&&season.episodes.length;});
          if(!seasons.length)return;
          item.flixerSeriesId=series.flixerSeriesId;
          item.flixerEpisodeLinks=seasons.map(function(season){return season.episodes.map(function(episode){return episode.url;});});
          item.flixerSeasonNumbers=seasons.map(function(season){return season.number;});
          item.flixerEpisodeRecords=seasons;
          item.flixerUrl=item.id==='solo'?'https://flixer.gd/watch/tv/127532/1/11':(item.flixerEpisodeLinks[0][0]||'');
          item.seasons=seasons.map(function(season){return {name:'Season '+season.number+' · '+season.episodes.length+' Episodes',flixerSeasonNumber:season.number,episodes:season.episodes.map(function(episode){return 'Episode '+episode.number;})};});
          // A real episode-index match is stronger than a manually configured fallback source.
          approvedAnimeSources[item.id]='Flixer';
          item.episodeSourceName='Flixer';
        });
        flixerIndexLoaded=true;flixerIndexLoading=false;
        renderAll();
        if(activeDetail)renderDetailSeasons(getItem(activeDetail.id)||activeDetail);
      })
      .catch(function(){flixerIndexLoading=false;});
  }
  function loadExpandedAnimeCatalog(){
    if(expandedCatalogLoaded||expandedCatalogLoading)return;
    expandedCatalogLoading=true;
    var query='query ($page:Int) { Page(page:$page, perPage:50) { media(type: ANIME, isAdult: false, sort: POPULARITY_DESC) { id title { romaji english } description(asHtml: false) startDate { year } genres episodes format averageScore popularity coverImage { extraLarge large } bannerImage } } }';
    var requests=[];
    for(var page=1;page<=10;page++){
      requests.push(fetch('https://graphql.anilist.co',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({query:query,variables:{page:page}})})
        .then(function(response){if(!response.ok)throw new Error('AniList catalog request failed');return response.json();})
        .catch(function(){return null;}));
    }
    Promise.all(requests).then(function(payloads){
      var rows=[];
      payloads.forEach(function(payload){var pageRows=payload&&payload.data&&payload.data.Page&&payload.data.Page.media||[];rows=rows.concat(pageRows);});
      var existing=Object.create(null);
      catalog.concat(expandedAnimeCatalog).forEach(function(item){existing[String(item.title||'').toLowerCase().replace(/[^a-z0-9]/g,'')]=true;});
      rows.forEach(function(media){
        var title=media.title&&(media.title.english||media.title.romaji)||'';
        var key=String(title).toLowerCase().replace(/[^a-z0-9]/g,'');
        if(!title||existing[key])return;
        existing[key]=true;
        var description=String(media.description||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
        var episodes=Number(media.episodes)||0;
        expandedAnimeCatalog.push({
          id:'anilist-'+media.id,title:title.toUpperCase(),type:'Anime',year:media.startDate&&media.startDate.year||null,
          genres:Array.isArray(media.genres)?media.genres:[],rating:media.averageScore?'AVG '+media.averageScore+'/100':'UNRATED',
          description:description||'Anime catalog entry. Viewing availability depends on the provider.',
          poster:media.coverImage&&(media.coverImage.extraLarge||media.coverImage.large)||'',banner:media.bannerImage||'',
          popularity:Number(media.popularity)||0,anilistId:media.id,jikanMetadata:true,episodeCount:episodes,
          seasons:episodes?[{name:'Episode guide · '+episodes+' episodes',episodes:Array.from({length:episodes},function(_,i){return 'Episode '+(i+1);})}]:[],
          audioSubtitleNote:'English dub and subtitle availability varies by title and provider.'
        });
      });
      expandedCatalogLoaded=true;expandedCatalogLoading=false;
      loadFlixerEpisodeIndex();
      renderAll();
      if(activeDetail&&String(activeDetail.id).indexOf('anilist-')===0)renderDetailSeasons(getItem(activeDetail.id)||activeDetail);
      if(activeView==='discover')applyDiscoverFilters();
    }).catch(function(){expandedCatalogLoading=false;loadFlixerEpisodeIndex();});
  }
  function parseXmltvDate(value){
    var m=String(value||'').match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(?:\s*([+-])(\d{2})(\d{2}))?/);
    if(!m)return new Date(value);
    var date=new Date(Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5],+m[6]));
    if(m[7]){var offset=(+m[8]*60+(+m[9]))*60000;date=new Date(date.getTime()-(m[7]==='+'?offset:-offset));}
    return date;
  }
  function loadEpgUrl(){
    var url=$('epg-url').value.trim();if(!/^https?:\/\//i.test(url)){notify('Enter a valid XMLTV URL first.');return;}
    $('epg-note').textContent='Loading XMLTV programme data…';
    fetch(url,{mode:'cors'}).then(function(response){if(!response.ok)throw new Error('Guide returned '+response.status);return response.text();})
      .then(function(xml){var doc=new DOMParser().parseFromString(xml,'application/xml');if(doc.querySelector('parsererror'))throw new Error('Invalid XMLTV document');
        epgChannels=Array.from(doc.querySelectorAll('channel')).map(function(ch){return {id:ch.getAttribute('id')||'',name:(ch.querySelector('display-name')||{}).textContent||''};});
        epgPrograms=Array.from(doc.querySelectorAll('programme')).map(function(p){return {channel:p.getAttribute('channel')||'',start:parseXmltvDate(p.getAttribute('start')),stop:parseXmltvDate(p.getAttribute('stop')),title:(p.querySelector('title')||{}).textContent||'Untitled programme',description:(p.querySelector('desc')||{}).textContent||''};}).filter(function(p){return !isNaN(p.start.getTime())&&!isNaN(p.stop.getTime());});
        epgSourceUrl=url;renderCurrentEpg();renderEpgGuide();$('epg-note').textContent='Loaded '+epgChannels.length+' channels and '+epgPrograms.length+' programmes. Channel matching uses tvg-id first.';notify('XMLTV guide loaded.');
      }).catch(function(){epgChannels=[];epgPrograms=[];renderEpgGuide();$('epg-note').textContent='Could not load this EPG. The host may block browser access (CORS), or the XMLTV URL may be unavailable.';notify('Could not load EPG.');});
  }
  function renderEpgGuide(){
    var wrap=$('epg-guide-grid'),count=$('epg-guide-count');if(!wrap||!count)return;
    var live=channels.filter(function(c){return playlistEntryKind(c)==='live';});
    count.textContent=live.length+' channels';wrap.innerHTML='';
    if(!epgPrograms.length){
      var empty=document.createElement('div');empty.className='empty-state compact';var b=document.createElement('b');b.textContent='No programme guide loaded';var small=document.createElement('small');small.textContent='Load an XMLTV URL above. Matching uses tvg-id first, then channel names.';empty.appendChild(b);empty.appendChild(small);wrap.appendChild(empty);return;
    }
    var normalize=function(value){return String(value||'').toLowerCase().replace(/[^a-z0-9]/g,'');};
    var now=new Date(),shown=0;
    live.forEach(function(channel){
      var match=channel.tvgId?epgChannels.find(function(item){return item.id===channel.tvgId;}):null;
      if(!match){
        var target=normalize(channel.tvgName||channel.name);
        match=epgChannels.find(function(item){return normalize(item.name)===target;});
      }
      if(!match)return;
      var programs=epgPrograms.filter(function(p){return p.channel===match.id;}).sort(function(a,b){return a.start-b.start;});
      var current=programs.find(function(p){return p.start<=now&&p.stop>now;}),next=programs.find(function(p){return p.start>now;});
      if(!current&&!next)return;
      var row=document.createElement('button');row.type='button';row.className='epg-guide-row';
      var logo=document.createElement('span');logo.className='epg-guide-logo';logo.textContent=(channel.name||'TV').slice(0,2).toUpperCase();
      if(channel.logo){var image=document.createElement('img');image.src=channel.logo;image.alt='';image.onerror=function(){image.remove();};logo.textContent='';logo.appendChild(image);}
      var info=document.createElement('span');info.className='epg-guide-info';var title=document.createElement('b');title.textContent=channel.name;var nowText=document.createElement('small');nowText.textContent=current?'NOW · '+current.title+' · '+current.start.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}):'No current programme';info.appendChild(title);info.appendChild(nowText);
      if(current){
        var track=document.createElement('span');track.className='epg-progress';var fill=document.createElement('i');var pct=Math.max(0,Math.min(100,((now-current.start)/(current.stop-current.start))*100));fill.style.width=pct+'%';track.appendChild(fill);info.appendChild(track);
      }
      if(next){var nextText=document.createElement('small');nextText.className='epg-next';nextText.textContent='NEXT · '+next.title+' · '+next.start.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});info.appendChild(nextText);}
      row.appendChild(logo);row.appendChild(info);row.addEventListener('click',function(){playChannel(channel);});wrap.appendChild(row);shown++;
    });
    if(!shown){var none=document.createElement('div');none.className='empty-state compact';none.textContent='No channels matched this guide. Check playlist tvg-id values and the XMLTV channel IDs.';wrap.appendChild(none);}
  }
  function renderCurrentEpg(){
    if(!selectedChannel||!epgPrograms.length){if($('epg-note')&&!epgPrograms.length)$('epg-note').textContent='Load an XMLTV URL to show current and next programmes for channels with matching tvg-id values.';return;}
    var channel=epgChannels.find(function(ch){return selectedChannel.tvgId&&ch.id===selectedChannel.tvgId;});
    if(!channel&&selectedChannel.tvgName){var norm=selectedChannel.tvgName.toLowerCase();channel=epgChannels.find(function(ch){return ch.name.toLowerCase()===norm;});}
    if(!channel){$('epg-note').textContent='No EPG match for '+selectedChannel.name+'. Check this channel’s tvg-id in the M3U.';return;}
    var now=new Date(),programs=epgPrograms.filter(function(p){return p.channel===channel.id;}).sort(function(a,b){return a.start-b.start;});
    var current=programs.find(function(p){return p.start<=now&&p.stop>now;}),next=programs.find(function(p){return p.start>now;});
    $('epg-note').textContent=(current?'NOW: '+current.title+' · '+current.start.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})+'–'+current.stop.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}):'No current programme listed')+(next?'  |  NEXT: '+next.title+' · '+next.start.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}):'');
  }

  function toggleWatchlist(id){
    var list=profile().watchlist,index=list.indexOf(id);
    if(index>=0){list.splice(index,1);notify('Removed from My List.');}else{list.push(id);notify('Added to My List.');}
    saveState();renderHome();renderMyList();updateSaveButtons();
  }
  function addToCollection(id,collectionId){
    var c=profile().collections.find(function(x){return x.id===collectionId;});if(!c){notify('Create a collection first.');return;}
    if(!c.items)c.items=[];if(c.items.indexOf(id)===-1)c.items.push(id);
    if(profile().watchlist.indexOf(id)===-1)profile().watchlist.push(id);
    saveState();renderMyList();updateSaveButtons();notify('Saved to '+c.name+'.');
  }
  function renderMyList(){
    var tabs=$('collection-tabs');tabs.innerHTML='';
    var all=document.createElement('button');all.className='collection-tab'+(activeCollection==='all'?' selected':'');all.dataset.collection='all';all.textContent='ALL SAVED';tabs.appendChild(all);
    profile().collections.forEach(function(c){var b=document.createElement('button');b.className='collection-tab'+(activeCollection===c.id?' selected':'');b.dataset.collection=c.id;b.textContent=c.name.toUpperCase();tabs.appendChild(b);});
    var ids=profile().watchlist.slice();
    if(activeCollection!=='all'){var col=profile().collections.find(function(c){return c.id===activeCollection;});ids=col?col.items||[]:[];}
    var items=ids.map(getItem).filter(Boolean);$('mylist-empty').classList.toggle('hidden',items.length>0);$('mylist-grid').classList.toggle('hidden',!items.length);fillGrid('mylist-grid',items);
  }
  function openForm(title,fields,onSubmit){
    $('form-title').textContent=title;var form=$('dynamic-form');form.innerHTML='';
    fields.forEach(function(field){
      var label=document.createElement('label');label.textContent=field.label.toUpperCase();label.htmlFor='form-'+field.name;
      var input;if(field.type==='textarea')input=document.createElement('textarea');else if(field.type==='select'){input=document.createElement('select');field.options.forEach(function(opt){var o=document.createElement('option');o.value=opt.value;o.textContent=opt.label;input.appendChild(o);});}else input=document.createElement('input');
      input.id='form-'+field.name;input.name=field.name;
      if(field.type!=='textarea'&&field.type!=='select')input.type=field.type||'text';
      if(field.placeholder)input.placeholder=field.placeholder;if(field.required)input.required=true;if(field.maxlength)input.maxLength=field.maxlength;if(field.value)input.value=field.value;if(field.step)input.step=field.step;
      form.appendChild(label);form.appendChild(input);
    });
    var submit=document.createElement('button');submit.className='btn btn-light';submit.type='submit';submit.textContent='SAVE';form.appendChild(submit);
    form.onsubmit=function(e){e.preventDefault();var values={};fields.forEach(function(f){values[f.name]=form.elements[f.name].value.trim();});if(onSubmit(values)!==false)closeModals();};
    openModal('form-modal');
  }
  function createCollection(){
    openForm('New collection',[{name:'name',label:'Collection name',placeholder:'Weekend watchlist',required:true,maxlength:24}],function(v){profile().collections.push({id:uid('collection'),name:v.name,items:[]});saveState();renderMyList();notify('Collection created.');return true;});
  }
  function renderProfileHeader(){
    $('sidebar-profile-name').textContent=profile().name;$('sidebar-avatar').textContent=profile().avatar||profile().name.charAt(0).toUpperCase();$('top-avatar').textContent=profile().avatar||profile().name.charAt(0).toUpperCase();if($('stat-profile'))$('stat-profile').textContent=profile().name.split(' ')[0].toUpperCase();
  }
  function renderProfiles(){
    var list=$('profile-choices');list.innerHTML='';
    state.profiles.forEach(function(p){
      var b=document.createElement('button');b.type='button';b.className='profile-choice'+(p.id===state.activeProfileId?' selected':'');
      var av=document.createElement('span');av.className='avatar';av.textContent=p.avatar||p.name.charAt(0).toUpperCase();
      var copy=document.createElement('span'),name=document.createElement('b'),small=document.createElement('small');name.textContent=p.name;small.textContent=p.watchlist.length+' saved · '+p.history.length+' watched';copy.appendChild(name);copy.appendChild(small);b.appendChild(av);b.appendChild(copy);
      b.addEventListener('click',function(){state.activeProfileId=p.id;saveState();closeModals();renderAll();setView('home');});list.appendChild(b);
    });
  }
  function addProfile(){
    var name=$('profile-name-input').value.trim();if(!name){notify('Enter a profile name.');return;}if(state.profiles.length>=6){notify('This version supports up to six profiles.');return;}
    var p={id:uid('profile'),name:name,avatar:name.charAt(0).toUpperCase(),watchlist:[],history:[],collections:[],custom:[],releases:[]};state.profiles.push(p);state.activeProfileId=p.id;$('profile-name-input').value='';saveState();closeModals();renderAll();setView('home');notify('Profile created.');
  }
  function renderSettings(){
    var list=$('settings-profiles');list.innerHTML='';
    state.profiles.forEach(function(p){var b=document.createElement('button');b.className='settings-profile';b.type='button';var av=document.createElement('span');av.className='avatar';av.textContent=p.avatar||p.name.charAt(0).toUpperCase();var t=document.createElement('span');t.textContent=p.name;b.appendChild(av);b.appendChild(t);b.addEventListener('click',function(){state.activeProfileId=p.id;saveState();renderAll();setView('home');notify('Switched profile.');});list.appendChild(b);});
    $('reduce-motion').checked=!!state.preferences.reduceMotion;$('large-controls').checked=!!state.preferences.largeControls;
  }
  function renderAll(){renderProfileHeader();renderHome();renderAnime();renderMovies();renderSeries();renderMyList();renderSettings();renderCalendar();}
  function addCustomTitle(){
    openForm('Add anime to your library',[
      {name:'title',label:'Title',placeholder:'My saved title',required:true,maxlength:65},
      {name:'year',label:'Year',type:'number',placeholder:'2026'},
      {name:'genres',label:'Genres',placeholder:'Action, Adventure'},
      {name:'description',label:'Description',type:'textarea',placeholder:'A short note about this title'},
      {name:'poster',label:'Poster image URL (optional)',type:'url',placeholder:'https://…'},
      {name:'official',label:'Official viewing page (optional)',type:'url',placeholder:'https://…'},
      {name:'streamUrl',label:'Direct video URL you are authorized to use (optional)',type:'url',placeholder:'https://…'},
      {name:'introEnd',label:'Skip intro at (seconds, optional)',type:'number',placeholder:'0'},
      {name:'creditsStart',label:'Skip credits at (seconds, optional)',type:'number',placeholder:'0'}
    ],function(v){
      var id=uid('custom'),item={id:id,title:v.title.toUpperCase(),type:'Anime',year:Number(v.year)||new Date().getFullYear(),genres:v.genres.split(',').map(function(x){return x.trim();}).filter(Boolean),description:v.description,poster:v.poster,official:v.official,popularity:1,introEnd:Number(v.introEnd)||0,creditsStart:Number(v.creditsStart)||0};
      item.seasons=[{name:'Season 1',episodes:['Episode 01','Episode 02','Episode 03']}];
      profile().custom.push(item);if(v.streamUrl)sessionStreams[id]=v.streamUrl;
      saveState();renderAll();notify('Personal title added.');return true;
    });
  }
  function addRelease(){
    openForm('Add a calendar reminder',[{name:'title',label:'Title',placeholder:'New season or movie',required:true,maxlength:65},{name:'date',label:'Date',type:'date',required:true},{name:'note',label:'Note',placeholder:'Premiere, dub release, or reminder'}],function(v){profile().releases.push({id:uid('release'),title:v.title,date:v.date,note:v.note});saveState();renderCalendar();notify('Calendar reminder added.');return true;});
  }
  function renderCalendar(){
    var year=currentMonth.getFullYear(),month=currentMonth.getMonth();$('calendar-month').textContent=currentMonth.toLocaleDateString(undefined,{month:'long',year:'numeric'});
    var grid=$('calendar-grid');grid.innerHTML='';['SUN','MON','TUE','WED','THU','FRI','SAT'].forEach(function(d){var h=document.createElement('div');h.className='calendar-day-name';h.textContent=d;grid.appendChild(h);});
    var first=new Date(year,month,1).getDay(),days=new Date(year,month+1,0).getDate(),today=new Date();
    for(var i=0;i<first;i++){var blank=document.createElement('div');blank.className='calendar-day muted';grid.appendChild(blank);}
    for(var day=1;day<=days;day++){
      var key=year+'-'+String(month+1).padStart(2,'0')+'-'+String(day).padStart(2,'0'),has=profile().releases.some(function(r){return r.date===key;});
      var cell=document.createElement('div');cell.className='calendar-day'+(year===today.getFullYear()&&month===today.getMonth()&&day===today.getDate()?' today':'')+(has?' has-release':'');cell.textContent=day;cell.title=has?'Reminder scheduled':'';grid.appendChild(cell);
    }
    var releases=profile().releases.slice().sort(function(a,b){return a.date.localeCompare(b.date);}),list=$('release-list');list.innerHTML='';
    if(!releases.length){list.innerHTML='<div class="empty-state compact"><b>No reminders yet</b><small>Add a title and date to build your calendar.</small></div>';return;}
    releases.forEach(function(r){
      var d=new Date(r.date+'T12:00:00'),row=document.createElement('div');row.className='release-item';
      var date=document.createElement('span');date.className='release-date';var num=document.createElement('b');num.textContent=d.getDate();var mon=document.createElement('small');mon.textContent=d.toLocaleDateString(undefined,{month:'short'}).toUpperCase();date.appendChild(num);date.appendChild(mon);
      var cp=document.createElement('span');cp.className='release-copy';var title=document.createElement('b');title.textContent=r.title;var note=document.createElement('small');note.textContent=r.note||d.toLocaleDateString();cp.appendChild(title);cp.appendChild(note);
      var remove=document.createElement('button');remove.type='button';remove.textContent='×';remove.setAttribute('aria-label','Remove reminder');remove.addEventListener('click',function(){profile().releases=profile().releases.filter(function(x){return x.id!==r.id;});saveState();renderCalendar();});
      row.appendChild(date);row.appendChild(cp);row.appendChild(remove);list.appendChild(row);
    });
  }
  function parseM3U(text,sourceId,sourceName){
    var lines=String(text||'').split(/\r?\n/),pending=null,result=[];
    lines.forEach(function(line){
      line=line.trim();if(!line)return;
      if(line.indexOf('#EXTINF:')===0){
        var title=line.substring(line.lastIndexOf(',')+1).trim(),group=(line.match(/group-title="([^"]*)"/i)||[])[1]||'Other',logo=(line.match(/tvg-logo="([^"]*)"/i)||[])[1]||'',tvg=(line.match(/tvg-name="([^"]*)"/i)||[])[1]||title,tvgId=(line.match(/tvg-id="([^"]*)"/i)||[])[1]||'';
        pending={id:uid('channel'),name:title||tvg||'Unnamed channel',tvgName:tvg,tvgId:tvgId,group:group,logo:logo,sourceId:sourceId,sourceName:sourceName};
      }else if(line.charAt(0)!=='#'&&pending){
        if(/^https?:\/\//i.test(line)){pending.url=line;result.push(pending);}pending=null;
      }
    });
    return result;
  }
  function importPlaylistFile(){$('playlist-file').click();}
  function savePlaylistLibrary(){try{localStorage.setItem(PLAYLIST_STORAGE_KEY,JSON.stringify(playlistSources.map(function(s){return {id:s.id,name:s.name,url:s.url||'',text:s.text||''};})));}catch(e){notify('Playlist could not be saved. The playlist may be too large for browser storage.');}}
  function restorePlaylistLibrary(){try{var saved=JSON.parse(localStorage.getItem(PLAYLIST_STORAGE_KEY)||'[]');if(!Array.isArray(saved))return;saved.forEach(function(s){if(!s||!s.text)return;var entries=parseM3U(s.text,s.id||uid('source'),s.name||'Saved playlist');if(!entries.length)return;var source={id:s.id||entries[0].sourceId,name:s.name||'Saved playlist',url:s.url||'',count:entries.length,text:s.text};playlistSources.push(source);channels=channels.concat(entries);});}catch(e){notify('A saved playlist could not be restored. Re-import it in Settings.');}}
  function addPlaylistSource(name,url,text){
    var id=uid('source'),entries=parseM3U(text,id,name);if(!entries.length)throw new Error('No playlist entries were found in that M3U file.');
    playlistSources.push({id:id,name:name,url:url,count:entries.length,text:text});channels=channels.concat(entries);savePlaylistLibrary();renderChannels();renderSourceManager();renderHome();renderPlaylistVod('movie');renderPlaylistVod('series');renderEpgGuide();
    var liveCount=entries.filter(function(x){return playlistEntryKind(x)==='live';}).length,vodCount=entries.length-liveCount;
    notify('Loaded '+entries.length+' entries · '+liveCount+' live · '+vodCount+' VOD.');
  }
  async function loadPlaylistUrl(url){
    if(!/^https?:\/\//i.test(url)){notify('Enter a valid http or https playlist URL.');return;}
    try{var response=await fetch(url,{mode:'cors'});if(!response.ok)throw new Error('Server returned '+response.status);var text=await response.text();var guide=(text.match(/(?:x-tvg-url|url-tvg)="([^"]+)"/i)||[])[1];if(guide&&$('epg-url'))$('epg-url').value=guide;addPlaylistSource('Playlist '+(playlistSources.length+1),url,text);$('playlist-url').value='';}
    catch(e){notify('Could not load playlist. The provider may block browser requests, or the URL may be unavailable.');}
  }
  function renderSourceManager(){
    var el=$('source-manager');el.innerHTML='';if(!playlistSources.length){el.textContent='No playlists imported yet.';return;}
    playlistSources.forEach(function(source){
      var pill=document.createElement('div');pill.className='source-pill';var label=document.createElement('span');label.textContent=source.name+' · '+source.count+' channels';
      var remove=document.createElement('button');remove.type='button';remove.textContent='REMOVE';remove.addEventListener('click',function(){
        channels=channels.filter(function(c){return c.sourceId!==source.id;});playlistSources=playlistSources.filter(function(s){return s.id!==source.id;});savePlaylistLibrary();
        if(selectedChannel&&selectedChannel.sourceId===source.id){stopLive();selectedChannel=null;}if($('stat-sources'))$('stat-sources').textContent=playlistSources.length;renderChannels();renderSourceManager();renderHome();renderPlaylistVod('movie');renderPlaylistVod('series');
      });
      pill.appendChild(label);pill.appendChild(remove);el.appendChild(pill);
    });
  }
  function hasSeasonEpisodePattern(value){
    var s=String(value||'').toLowerCase();
    for(var i=0;i<s.length-3;i++){
      if(s.charAt(i)==='s'&&s.charAt(i+1)>='0'&&s.charAt(i+1)<='9'){
        var j=i+1;while(j<s.length&&s.charAt(j)>='0'&&s.charAt(j)<='9')j++;
        if(s.charAt(j)==='e'&&s.charAt(j+1)>='0'&&s.charAt(j+1)<='9')return true;
      }
    }
    return false;
  }
  function playlistEntryKind(entry){
    var group=String(entry.group||'').toLowerCase(),name=String(entry.name||'').toLowerCase(),url=String(entry.url||'').toLowerCase();
    if(group.indexOf('movie')!==-1||group.indexOf('film')!==-1)return 'movie';
    if(group.indexOf('anime')!==-1)return 'series';
    if(group.indexOf('series')!==-1||group.indexOf('show')!==-1||hasSeasonEpisodePattern(name)||name.indexOf('episode ')!==-1||name.indexOf('ep ')!==-1)return 'series';
    if(group.indexOf('vod')!==-1)return 'movie';
    if(['.mp4','.mkv','.avi','.mov','.webm','.m4v'].some(function(ext){return url.indexOf(ext)!==-1;}))return 'movie';
    return 'live';
  }
  function playlistVodItems(kind){
    return channels.filter(function(entry){return playlistEntryKind(entry)===kind;});
  }
  function playlistSeriesName(item){
    var name=String(item.name||'').trim(),lower=name.toLowerCase(),marker=-1;
    for(var i=0;i<lower.length-3;i++){
      if(lower.charAt(i)==='s'&&lower.charAt(i+1)>='0'&&lower.charAt(i+1)<='9'){
        var j=i+1;while(j<lower.length&&lower.charAt(j)>='0'&&lower.charAt(j)<='9')j++;
        if(lower.charAt(j)==='e'&&lower.charAt(j+1)>='0'&&lower.charAt(j+1)<='9'){marker=i;break;}
      }
    }
    if(marker>0)return name.slice(0,marker).replace(/[ ._\-]+$/,'').trim();
    var group=String(item.group||'').trim(),generic=['series','anime','shows','vod','tv shows'];
    return group&&generic.indexOf(group.toLowerCase())===-1?group:name;
  }
  function renderPlaylistVod(kind){
    var isSeries=kind==='series',items=playlistVodItems(kind),search=$(isSeries?'playlist-series-search':'playlist-movie-search'),list=$(isSeries?'playlist-series-list':'playlist-movie-list'),count=$(isSeries?'playlist-series-count':'playlist-movie-count');
    if(!list||!search||!count)return;
    var query=search.value.toLowerCase().trim(),visible=items.filter(function(item){return !query||(item.name+' '+item.group+' '+item.tvgName).toLowerCase().indexOf(query)!==-1;});
    count.textContent=items.length+(isSeries?' episodes':' titles');list.innerHTML='';
    if(!visible.length){
      var empty=document.createElement('div');empty.className='empty-state compact';var b=document.createElement('b');b.textContent=items.length?'No matches':'No playlist '+(isSeries?'episodes':'movies')+' yet';var small=document.createElement('small');small.textContent=items.length?'Try another search.':'Import an authorized playlist with '+(isSeries?'series or anime':'movie')+' VOD entries.';empty.appendChild(b);empty.appendChild(small);list.appendChild(empty);return;
    }
    function makeVodRow(item){
      var row=document.createElement('div');row.className='vod-row';
      var art=document.createElement('span');art.className='vod-art';if(item.logo){var image=document.createElement('img');image.src=item.logo;image.alt='';image.loading='lazy';image.onerror=function(){image.remove();};art.appendChild(image);}else{art.textContent=isSeries?'S':'▶';}
      var info=document.createElement('span');info.className='vod-info';var title=document.createElement('b');title.textContent=item.name;var meta=document.createElement('small');meta.textContent=[item.group||'Playlist VOD',item.sourceName||'Connected source'].join(' · ');info.appendChild(title);info.appendChild(meta);
      var play=document.createElement('button');play.type='button';play.className='btn btn-light btn-small';play.textContent='PLAY IN CINEMATIC';play.addEventListener('click',function(){playMedia({id:item.id,title:item.name,type:isSeries?'Series':'Movie',poster:item.logo||''},item.url,item.name);});
      row.appendChild(art);row.appendChild(info);row.appendChild(play);return row;
    }
    if(isSeries){
      var grouped=Object.create(null);
      visible.forEach(function(item){var name=playlistSeriesName(item);(grouped[name]||(grouped[name]=[])).push(item);});
      Object.keys(grouped).sort(function(a,b){return a.localeCompare(b);}).forEach(function(name,index){
        var details=document.createElement('details');details.className='vod-series-group';if(index===0)details.open=true;
        var summary=document.createElement('summary');summary.textContent=name+' · '+grouped[name].length+' episode'+(grouped[name].length===1?'':'s');details.appendChild(summary);
        var episodes=document.createElement('div');episodes.className='vod-series-episodes';grouped[name].forEach(function(item){episodes.appendChild(makeVodRow(item));});details.appendChild(episodes);list.appendChild(details);
      });
    }else{
      visible.slice(0,250).forEach(function(item){list.appendChild(makeVodRow(item));});
    }
    if(visible.length>250){var limit=document.createElement('p');limit.className='fine-print';limit.textContent='Showing the first 250 matches. Narrow your search to find more.';list.appendChild(limit);}
  }
  function renderChannels(){
    var liveChannels=channels.filter(function(c){return playlistEntryKind(c)==='live';});
    $('channel-total').textContent=liveChannels.length+' live channels · '+playlistVodItems('movie').length+' movies · '+playlistVodItems('series').length+' episodes';
    var groups={};liveChannels.forEach(function(c){groups[c.group||'Other']=true;});
    var cats=$('channel-categories');cats.innerHTML='';var all=document.createElement('button');all.className='chip'+(selectedChannelCategory==='all'?' selected':'');all.dataset.channelCategory='all';all.textContent='ALL';cats.appendChild(all);
    Object.keys(groups).sort().forEach(function(g){var b=document.createElement('button');b.className='chip'+(selectedChannelCategory===g?' selected':'');b.dataset.channelCategory=g;b.textContent=g.toUpperCase();cats.appendChild(b);});
    var q=$('channel-search').value.toLowerCase().trim(),rows=liveChannels.filter(function(c){return(selectedChannelCategory==='all'||c.group===selectedChannelCategory)&&(!q||c.name.toLowerCase().indexOf(q)!==-1);});
    var list=$('channel-list');list.innerHTML='';
    if(!rows.length){
      var message=channels.length?'No live channels match. Your playlist may contain VOD entries only.':'No channels connected';
      list.innerHTML='<div class="empty-state"><span class="empty-symbol">◉</span><b>'+message+'</b><small>'+(channels.length?'Open Movies or Series & VOD to browse imported videos.':'Import an authorized M3U playlist to build your guide.')+'</small><button class="btn btn-light" id="empty-live-import">IMPORT M3U</button></div>';
      var btn=$('empty-live-import');if(btn)btn.addEventListener('click',importPlaylistFile);return;
    }
    rows.forEach(function(c,index){
      var b=document.createElement('button');b.type='button';b.className='channel-row'+(selectedChannel&&selectedChannel.id===c.id?' selected':'');
      var logo=document.createElement('span');logo.className='channel-logo';logo.textContent=(c.name||'TV').slice(0,2).toUpperCase();
      if(c.logo){var im=document.createElement('img');im.src=c.logo;im.alt='';im.style.width='100%';im.style.height='100%';im.style.objectFit='contain';im.onerror=function(){im.remove();};logo.textContent='';logo.appendChild(im);}
      var info=document.createElement('span');info.className='channel-info';var name=document.createElement('b');name.textContent=c.name;var sub=document.createElement('small');sub.textContent=c.group+' · '+c.sourceName;info.appendChild(name);info.appendChild(sub);
      var num=document.createElement('span');num.textContent=String(index+1).padStart(2,'0');b.appendChild(logo);b.appendChild(info);b.appendChild(num);b.addEventListener('click',function(){playChannel(c);});list.appendChild(b);
    });
  }
  function setupVideo(video,url,mode){
    var isHls=/\.m3u8($|[?#])/i.test(url);
    if(mode==='media'&&mediaHls){mediaHls.destroy();mediaHls=null;}if(mode==='live'&&liveHls){liveHls.destroy();liveHls=null;}
    try{
      if(isHls&&window.Hls&&window.Hls.isSupported()){
        var hls=new window.Hls({enableWorker:true,lowLatencyMode:true});hls.loadSource(url);hls.attachMedia(video);
        if(mode==='media')mediaHls=hls;else liveHls=hls;
        var subtitleId=mode==='media'?'media-subtitles':'subtitle-select',audioId=mode==='media'?'media-audio':'audio-select';
        [window.Hls.Events.MANIFEST_PARSED,window.Hls.Events.SUBTITLE_TRACKS_UPDATED,window.Hls.Events.AUDIO_TRACKS_UPDATED].forEach(function(eventName){if(eventName)hls.on(eventName,function(){refreshTracks(video,subtitleId,audioId);});});
        hls.on(window.Hls.Events.ERROR,function(event,data){if(data&&data.fatal)notify('The stream could not be played in this browser. Check the source format or provider access.');});
      }else{video.src=url;video.load();}
      var result=video.play();if(result&&result.catch)result.catch(function(){notify('Press play in the player to start the stream.');});
    }catch(e){notify('Unable to start playback. Check this source and your browser support.');}
  }
  function playChannel(channel){
    if(!channel||!channel.url)return;selectedChannel=channel;$('playing-title').textContent=channel.name;$('playing-meta').textContent=channel.group+' · '+channel.sourceName;
    $('video-empty').classList.add('hidden');$('live-video').style.display='block';setupVideo($('live-video'),channel.url,'live');renderChannels();refreshTracks($('live-video'),'subtitle-select','audio-select');renderCurrentEpg();
  }
  function stopLive(){
    var video=$('live-video');try{video.pause();video.removeAttribute('src');video.load();}catch(e){}
    if(liveHls){liveHls.destroy();liveHls=null;}$('video-empty').classList.remove('hidden');
  }
  function refreshTracks(video,subtitleId,audioId){
    var sub=$(subtitleId),audio=$(audioId),hls=video.id==='media-video'?mediaHls:liveHls;
    if(sub){
      sub.innerHTML='';
      var nativeTracks=video.textTracks,available=[];
      if(nativeTracks){for(var i=0;i<nativeTracks.length;i++)available.push({label:nativeTracks[i].label||nativeTracks[i].language||('Track '+(i+1)),track:nativeTracks[i],kind:'native'});}
      if(!available.length&&hls&&hls.subtitleTracks){hls.subtitleTracks.forEach(function(track,index){available.push({label:track.name||track.lang||track.language||('Subtitle '+(index+1)),index:index,kind:'hls'});});}
      if(!available.length){var o=document.createElement('option');o.textContent='No subtitles in this source';sub.appendChild(o);sub.disabled=true;}
      else{
        sub.disabled=false;var off=document.createElement('option');off.value='-1';off.textContent='Off';sub.appendChild(off);
        available.forEach(function(x,i){var op=document.createElement('option');op.value=String(i);op.textContent=x.label;sub.appendChild(op);});
        sub.onchange=function(){available.forEach(function(x,i){if(x.kind==='native')x.track.mode=String(i)===sub.value?'showing':'disabled';});if(hls&&available.some(function(x){return x.kind==='hls';}))hls.subtitleTrack=sub.value==='-1'?-1:available[Number(sub.value)]&&available[Number(sub.value)].kind==='hls'?available[Number(sub.value)].index:-1;};
      }
    }
    if(audio){
      audio.innerHTML='';var nativeAudio=video.audioTracks,arr=[];
      if(nativeAudio&&nativeAudio.length){for(var j=0;j<nativeAudio.length;j++)arr.push({track:nativeAudio[j],label:nativeAudio[j].label||nativeAudio[j].language||('Track '+(j+1)),kind:'native'});}
      if(!arr.length&&hls&&hls.audioTracks){hls.audioTracks.forEach(function(track,index){arr.push({index:index,label:track.name||track.lang||track.language||('Audio '+(index+1)),kind:'hls'});});}
      if(!arr.length){var def=document.createElement('option');def.textContent='Source default';audio.appendChild(def);audio.disabled=true;}
      else{audio.disabled=false;arr.forEach(function(track,i){var op=document.createElement('option');op.value=String(i);op.textContent=track.label;audio.appendChild(op);});audio.onchange=function(){arr.forEach(function(x,i){if(x.kind==='native')x.track.enabled=String(i)===audio.value;});if(hls&&arr.some(function(x){return x.kind==='hls';}))hls.audioTrack=arr[Number(audio.value)].index;};}
    }
  }
  function playMedia(item,url,episode){
    if(!url){notify('There is no authorized source attached to this title.');return;}
    currentMedia={id:item.id,name:item.title||item.name,type:item.type||'Video',episode:episode||'Now playing',url:url,introEnd:item.introEnd||0,creditsStart:item.creditsStart||0,resumeAt:0};
    var prior=profile().history.find(function(h){return h.id===item.id&&h.episode===currentMedia.episode;});currentMedia.resumeAt=prior&&prior.position>5?prior.position:0;
    $('player-modal-title').textContent=currentMedia.name+(episode?' · '+episode:'');$('media-video-empty').classList.remove('hidden');$('media-video').style.display='block';
    $('player-status').textContent=currentMedia.resumeAt?'Resume from '+formatTime(currentMedia.resumeAt):'Progress saves to this browser profile.';
    $('skip-intro').classList.toggle('hidden',!currentMedia.introEnd);$('skip-credits').classList.toggle('hidden',!currentMedia.creditsStart);
    openModal('player-modal');setupVideo($('media-video'),url,'media');
    $('media-video').addEventListener('loadedmetadata',function onLoaded(){
      if(currentMedia&&currentMedia.resumeAt>0){try{$('media-video').currentTime=currentMedia.resumeAt;}catch(e){}}
      $('media-video').removeEventListener('loadedmetadata',onLoaded);refreshTracks($('media-video'),'media-subtitles','media-audio');$('media-video-empty').classList.add('hidden');
    });
  }
  function formatTime(seconds){seconds=Math.max(0,Math.floor(seconds||0));var h=Math.floor(seconds/3600),m=Math.floor((seconds%3600)/60),s=seconds%60;return h?h+':'+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0'):m+':'+String(s).padStart(2,'0');}
  function savePlaybackProgress(force){
    if(!currentMedia)return;var video=$('media-video');
    if(!isFinite(video.duration)||video.duration<=0||!isFinite(video.currentTime))return;
    if(!force&&Date.now()-lastProgressWrite<8000)return;lastProgressWrite=Date.now();
    var p=profile(),progress=Math.min(1,video.currentTime/video.duration),existing=p.history.find(function(h){return h.id===currentMedia.id&&h.episode===currentMedia.episode;});
    var entry={id:currentMedia.id,name:currentMedia.name,type:currentMedia.type,episode:currentMedia.episode,url:currentMedia.url,position:video.currentTime,duration:video.duration,progress:progress,updated:Date.now(),poster:(getItem(currentMedia.id)||{}).poster||''};
    if(existing)Object.assign(existing,entry);else p.history.unshift(entry);p.history.sort(function(a,b){return(b.updated||0)-(a.updated||0);});p.history=p.history.slice(0,30);saveState();if(activeView==='home')renderHome();
  }
  function resumeHistory(id){
    var entry=profile().history.find(function(h){return h.id===id;});if(!entry)return;var item=getItem(id);
    if(entry.url){playMedia(item||{id:entry.id,title:entry.name,type:entry.type,poster:entry.poster},entry.url,entry.episode);return;}
    if(item&&(item.streamUrl||sessionStreams[id])){playMedia(item,item.streamUrl||sessionStreams[id],entry.episode);return;}
    if(item){closeModals();openDetail(id);notify('Open the official provider page or reconnect your source to continue.');return;}
    notify('That source is no longer available in this browser session. Reimport your playlist or add the title again.');
  }
  function stopMedia(){
    var video=$('media-video');try{video.pause();video.removeAttribute('src');video.load();}catch(e){}
    if(mediaHls){mediaHls.destroy();mediaHls=null;}currentMedia=null;
    if(partyChannel){partyChannel.close();partyChannel=null;}partyActive=false;$('party-button').textContent='START PARTY SYNC';$('party-note').classList.add('hidden');
  }
  function toggleParty(){
    if(!('BroadcastChannel'in window)){notify('Party sync is not supported by this browser.');return;}
    if(partyActive){if(partyChannel)partyChannel.close();partyChannel=null;partyActive=false;$('party-button').textContent='START PARTY SYNC';$('party-note').classList.add('hidden');notify('Party sync stopped.');return;}
    partyChannel=new BroadcastChannel('streamx-party-sync');
    partyChannel.onmessage=function(event){
      var message=event.data||{};if(message.type!=='sync'||!message.url)return;var video=$('media-video');syncingParty=true;
      if(video.currentSrc!==message.url&&video.src!==message.url){currentMedia={id:message.id||'party',name:message.name||'Party stream',type:'Video',episode:'Party sync',url:message.url,resumeAt:message.time||0};$('player-modal-title').textContent=currentMedia.name+' · PARTY SYNC';setupVideo(video,message.url,'media');}
      if(isFinite(message.time)&&Math.abs((video.currentTime||0)-message.time)>2){try{video.currentTime=message.time;}catch(e){}}
      if(message.state==='play')video.play().catch(function(){});if(message.state==='pause')video.pause();setTimeout(function(){syncingParty=false;},250);
    };
    partyActive=true;$('party-button').textContent='STOP PARTY SYNC';$('party-note').classList.remove('hidden');sendPartySync('play');notify('Party sync is active in this browser. Open CINEMATIC in another tab to test it.');
  }
  function sendPartySync(action){
    if(!partyActive||!partyChannel||syncingParty||!currentMedia)return;var video=$('media-video');
    partyChannel.postMessage({type:'sync',state:action,url:currentMedia.url,id:currentMedia.id,name:currentMedia.name,time:video.currentTime||0});
  }

  $('mcu-search')?.addEventListener('input',renderMcu);
  $('mcu-filter')?.addEventListener('change',renderMcu);
  $('mcu-list')?.addEventListener('change',function(event){
    var input=event.target.closest('input[data-mcu-id]');if(!input)return;
    var watched=loadMcuWatched(),id=input.dataset.mcuId;
    if(input.checked){if(watched.indexOf(id)===-1)watched.push(id);}else{watched=watched.filter(function(value){return value!==id;});}
    saveMcuWatched(watched);renderMcu();
  });
  document.querySelectorAll('[data-view]').forEach(function(button){button.addEventListener('click',function(){setView(button.dataset.view);});});
  document.addEventListener('click',function(event){
    if(!event.target.closest('.top-actions'))hideSearchSuggestions();
    var itemButton=event.target.closest('[data-item-id]');if(itemButton){openDetail(itemButton.dataset.itemId);return;}
    var resume=event.target.closest('[data-resume-id]');if(resume){resumeHistory(resume.dataset.resumeId);return;}
    var genre=event.target.closest('[data-genre]');if(genre){var type=genre.dataset.genreType||'Anime',gridId=type==='Anime'?'anime-grid':type==='Movie'?'movies-grid':'series-grid',chipsId=type==='Anime'?'anime-chips':type==='Movie'?'movies-chips':'series-chips',g=genre.dataset.genre;$(chipsId).querySelectorAll('.chip').forEach(function(c){c.classList.toggle('selected',c===genre);});fillGrid(gridId,allItems().filter(function(x){return x.type===type&&(g==='all'||(x.genres||[]).indexOf(g)!==-1);}));return;}
    var cat=event.target.closest('[data-channel-category]');if(cat){selectedChannelCategory=cat.dataset.channelCategory;renderChannels();return;}
    var collection=event.target.closest('[data-collection]');if(collection){activeCollection=collection.dataset.collection;renderMyList();return;}
    var close=event.target.closest('[data-close-modal]');if(close){closeModals();return;}
  });
  document.querySelectorAll('.modal-backdrop').forEach(function(backdrop){backdrop.addEventListener('click',function(e){if(e.target===backdrop)closeModals();});});
  $('global-search-input').addEventListener('input',function(){$('discover-search').value=this.value;setView('discover');applyDiscoverFilters();renderSearchSuggestions();});
  $('global-search-input').addEventListener('focus',function(){if(this.value){$('discover-search').value=this.value;setView('discover');}renderSearchSuggestions();});
  $('global-search-input').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();commitSearch(this.value);}else if(e.key==='Escape'){hideSearchSuggestions();}else if(e.key==='ArrowDown'){var first=$('search-suggestions').querySelector('button');if(first){e.preventDefault();first.focus();}}});
  $('search-suggestions').addEventListener('click',function(e){var item=e.target.closest('[data-search-item]');if(item){rememberSearch($('global-search-input').value);hideSearchSuggestions();openDetail(item.dataset.searchItem);return;}var query=e.target.closest('[data-search-query]');if(query)commitSearch(query.dataset.searchQuery);});
  $('discover-search')?.addEventListener('input',function(){$('global-search-input').value=this.value;applyDiscoverFilters();});
  $('sort-filter')?.addEventListener('change',applyDiscoverFilters);
  loadDiscoverSourceFilters();
  $('source-filter-options')?.addEventListener('change',function(e){
    if(!e.target||e.target.type!=='checkbox')return;
    selectedDiscoverSources=Array.from(this.querySelectorAll('input[type="checkbox"]:checked')).map(function(input){return input.value;});
    renderDiscoverSourceFilters();applyDiscoverFilters();
  });
  $('surprise-anime')?.addEventListener('click',function(){var pool=lastDiscoverItems.length?lastDiscoverItems:allItems();if(!pool.length){notify('No anime to choose from yet.');return;}var pick=pool[Math.floor(Math.random()*pool.length)];openDetail(pick.id);});
  $('discover-search')?.addEventListener('input',function(){$('global-search-input').value=this.value;applyDiscoverFilters();});
  ['type-filter','genre-filter','year-filter'].forEach(function(id){$(id).addEventListener('change',applyDiscoverFilters);});
  $('clear-filters')?.addEventListener('click',function(){$('discover-search').value='';$('global-search-input').value='';$('type-filter').value='all';$('genre-filter').value='all';$('year-filter').value='all';$('sort-filter').value='popular';selectedDiscoverSources=[];renderDiscoverSourceFilters();applyDiscoverFilters();hideSearchSuggestions();});
  $('detail-save').addEventListener('click',function(){if(activeDetail)toggleWatchlist(activeDetail.id);});
  $('detail-collection').addEventListener('change',function(){if(activeDetail&&this.value)addToCollection(activeDetail.id,this.value);this.value='';});
  $('profile-switch').addEventListener('click',function(){renderProfiles();openModal('profile-modal');});
  $('open-profile').addEventListener('click',function(){renderProfiles();openModal('profile-modal');});
  $('create-profile').addEventListener('click',addProfile);
  $('add-profile').addEventListener('click',function(){renderProfiles();openModal('profile-modal');});
  $('new-collection').addEventListener('click',createCollection);
  $('add-custom-title').addEventListener('click',addCustomTitle);
  $('add-release').addEventListener('click',addRelease);
  $('calendar-prev').addEventListener('click',function(){currentMonth=new Date(currentMonth.getFullYear(),currentMonth.getMonth()-1,1);renderCalendar();});
  $('calendar-next').addEventListener('click',function(){currentMonth=new Date(currentMonth.getFullYear(),currentMonth.getMonth()+1,1);renderCalendar();});
  $('live-import').addEventListener('click',importPlaylistFile);$('settings-import').addEventListener('click',importPlaylistFile);
  $('load-epg').addEventListener('click',loadEpgUrl);
  document.querySelectorAll('[data-playlist-preset]').forEach(function(button){button.addEventListener('click',function(){var urls={teleonline:'https://teleonline.github.io/listas/tv.m3u8','free-tv':'https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8'};loadPlaylistUrl(urls[button.dataset.playlistPreset]);});});
  document.querySelectorAll('[data-epg-preset]').forEach(function(button){button.addEventListener('click',function(){$('epg-url').value='https://github.com/teleonline/epg/releases/download/epg-latest/epg.xml';loadEpgUrl();});});
  $('fantasy-add-player').addEventListener('click',function(){var name=$('fantasy-player-input').value.trim();if(!name)return;if(fantasyRoster.some(function(p){return p.name.toLowerCase()===name.toLowerCase();})){notify('That player is already on your watchlist.');return;}fantasyRoster.push({name:name,position:'PLAYER'});$('fantasy-player-input').value='';saveFantasyRoster();renderFantasyRoster();});
  $('fantasy-player-input').addEventListener('keydown',function(e){if(e.key==='Enter')$('fantasy-add-player').click();});
  $('fantasy-roster').addEventListener('click',function(e){var b=e.target.closest('[data-remove-fantasy]');if(!b)return;fantasyRoster.splice(Number(b.dataset.removeFantasy),1);saveFantasyRoster();renderFantasyRoster();});
  $('fantasy-format').addEventListener('change',function(){localStorage.setItem('streamx-fantasy-format',this.value);});
  $('fantasy-alerts-enabled').addEventListener('change',function(){localStorage.setItem('streamx-fantasy-alerts',this.checked?'on':'off');});
  $('fantasy-test-alert').addEventListener('click',function(){var p=fantasyRoster[0]||{name:'Fantasy player'};showFantasyAlert(p.name,p.name+' gained 1 yard — sample preview only.',false);});
  $('fantasy-alert-dismiss').addEventListener('click',function(){$('fantasy-alert-overlay').classList.add('hidden');clearTimeout(fantasyAlertTimer);});
  $('sports-refresh').addEventListener('click',function(){loadSportsEvents(sportsActive,true);});
  $('nfl-player-search').addEventListener('input',function(){nflPlayerSearch=this.value;renderNflPlayers();});
  $('nfl-team-filter').addEventListener('change',function(){nflPlayerFilter=this.value;renderNflPlayers();});
  $('nfl-player-refresh').addEventListener('click',function(){nflPlayers=[];loadNflPlayers(true);});
  $('nfl-player-grid').addEventListener('click',function(e){var card=e.target.closest('[data-nfl-player]');if(card)openNflPlayer(card.dataset.nflPlayer);});
  $('nfl-player-close').addEventListener('click',closeNflPlayer);
  $('nfl-player-modal').addEventListener('click',function(e){if(e.target===$('nfl-player-modal'))closeNflPlayer();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&$('nfl-player-modal')&&!$('nfl-player-modal').classList.contains('hidden'))closeNflPlayer();});

  document.querySelectorAll('[data-sport]').forEach(function(button){button.addEventListener('click',function(){loadSportsEvents(button.dataset.sport,true);});});
  $('channel-refresh').addEventListener('click',renderChannels);$('channel-search').addEventListener('input',renderChannels);
  $('playlist-movie-search').addEventListener('input',function(){renderPlaylistVod('movie');});
  $('playlist-series-search').addEventListener('input',function(){renderPlaylistVod('series');});
  $('add-playlist-url').addEventListener('click',function(){var url=$('playlist-url').value.trim();if(url)loadPlaylistUrl(url);else notify('Enter a playlist URL first.');});
  $('playlist-file').addEventListener('change',function(e){
    var file=e.target.files&&e.target.files[0];if(!file)return;var reader=new FileReader();
    reader.onload=function(){try{addPlaylistSource(file.name,'',String(reader.result||''));}catch(err){notify(err.message);}};
    reader.onerror=function(){notify('Could not read that playlist file.');};reader.readAsText(file);e.target.value='';
  });
  $('fullscreen-live').addEventListener('click',function(){var video=$('live-video');if(video.requestFullscreen)video.requestFullscreen();else notify('Fullscreen is not available in this browser.');});
  $('media-fullscreen').addEventListener('click',function(){$('player-modal').classList.add('video-only');});
  $('video-only-exit').addEventListener('click',function(){$('player-modal').classList.remove('video-only');if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen();});
  document.addEventListener('fullscreenchange',function(){if(!document.fullscreenElement)$('player-modal').classList.remove('video-only');});
  $('party-button').addEventListener('click',toggleParty);
  $('media-video').addEventListener('timeupdate',function(){savePlaybackProgress(false);});
  $('media-video').addEventListener('play',function(){$('media-video-empty').classList.add('hidden');sendPartySync('play');});
  $('media-video').addEventListener('pause',function(){savePlaybackProgress(true);sendPartySync('pause');});
  $('media-video').addEventListener('seeked',function(){savePlaybackProgress(true);sendPartySync('play');});
  $('media-video').addEventListener('error',function(){if(currentMedia)notify('This video format or source could not be played. Try the provider’s official player or a compatible stream.');});
  $('live-video').addEventListener('play',function(){$('video-empty').classList.add('hidden');});
  $('live-video').addEventListener('error',function(){if(selectedChannel)notify('The selected channel could not be played by this browser or provider.');});
  $('skip-intro').addEventListener('click',function(){if(currentMedia&&currentMedia.introEnd)$('media-video').currentTime=currentMedia.introEnd;});
  $('skip-credits').addEventListener('click',function(){if(currentMedia&&currentMedia.creditsStart)$('media-video').currentTime=currentMedia.creditsStart;});
  $('export-data').addEventListener('click',function(){
    var safeProfile=clone(profile());var blob=new Blob([JSON.stringify({profile:safeProfile,preferences:state.preferences},null,2)],{type:'application/json'});
    var url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='CINEMATIC-profile.json';a.click();URL.revokeObjectURL(url);notify('Profile data exported.');
  });
  $('clear-profile-data').addEventListener('click',function(){
    if(!window.confirm('Clear this profile’s saved list, watch history, collections, personal titles, and reminders?'))return;
    var p=profile();p.watchlist=[];p.history=[];p.collections=[];p.custom=[];p.releases=[];saveState();renderAll();notify('This profile’s data was cleared.');
  });
  $('reduce-motion').addEventListener('change',function(){state.preferences.reduceMotion=this.checked;document.body.classList.toggle('reduce-motion',this.checked);saveState();});
  $('large-controls').addEventListener('change',function(){state.preferences.largeControls=this.checked;document.body.classList.toggle('large-controls',this.checked);saveState();});
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape')closeModals();
    if((e.key==='/'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'))&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();$('global-search-input').focus();}
  });
  $('media-video').addEventListener('loadedmetadata',function(){refreshTracks($('media-video'),'media-subtitles','media-audio');});
  function flushPlaybackOnExit(){savePlaybackProgress(true);if(mediaHls)mediaHls.destroy();if(liveHls)liveHls.destroy();if(partyChannel)partyChannel.close();}
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')savePlaybackProgress(true);});
  window.addEventListener('pagehide',flushPlaybackOnExit);
  window.addEventListener('beforeunload',flushPlaybackOnExit);
  function applyPreferences(){document.body.classList.toggle('reduce-motion',!!state.preferences.reduceMotion);document.body.classList.toggle('large-controls',!!state.preferences.largeControls);}
  function renderInit(){
    function safeInit(label,fn){try{fn();}catch(error){console.error('CINEMATIC startup '+label+' failed',error);}}
    safeInit('view activation',function(){setView('home');});
    safeInit('playlist restore',restorePlaylistLibrary);
    safeInit('VOD catalog request',loadFlixerVodCatalog);
    safeInit('catalog rendering',renderAll);
    safeInit('channel rendering',renderChannels);
    safeInit('source manager rendering',renderSourceManager);
    safeInit('home activation retry',function(){if(!document.querySelector('.view.active'))setView('home');});
  }
  // Restore the primary navigation: every visible data-view control must switch the active page.
  document.addEventListener('click',function(event){
    var control=event.target.closest('[data-view]');
    if(!control)return;
    var requestedView=control.getAttribute('data-view');
    if(!requestedView)return;
    event.preventDefault();
    setView(requestedView);
  });

  applyPreferences();renderInit();loadCatalogArtwork();loadFlixerEpisodeIndex();
  loadMcuTmdb();
})();