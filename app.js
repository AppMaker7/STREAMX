(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var STORAGE_KEY = 'streamx-mega-state-v1';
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

  var catalog = [
    {id:'jjk',title:'JUJUTSU KAISEN',type:'Anime',year:2020,genres:['Action','Fantasy','Supernatural'],rating:'TV-14',description:'Yuji Itadori is drawn into the hidden world of curses after a dangerous encounter changes his life. A dark, high-energy supernatural action series.',poster:'https://a.storyblok.com/f/178900/1000x1500/31344fd68a/b593a8fac4e43ff71bda4102cfa4ea6b1599175943_main.png/m/filters%3Aquality%2895%29format%28webp%29',popularity:100,seasons:[{name:'Season 1 · 23 linked episodes',episodes:["Ryomen Sukuna","For Myself","Girl of Steel","Curse Womb Must Die","Curse Womb Must Die -II-","After Rain","Assault","Boredom","Small Fry and Reverse Retribution","Idle Transfiguration","Narrow-minded","To You, Someday","Tomorrow","Kyoto Sister School Exchange Event - Group Battle 0 -","Kyoto Sister School Exchange Event - Group Battle 1 -","Kyoto Sister School Exchange Event - Group Battle 2 -","Kyoto Sister School Exchange Event - Group Battle 3 -","Sage","Black Flash","Nonstandard","Jujutsu Koshien","The Origin of Blind Obedience","The Origin of Blind Obedience -II-"]}]},
    {id:'solo',title:'SOLO LEVELING',type:'Anime',year:2024,genres:['Action','Adventure','Fantasy'],rating:'TV-14',description:'Sung Jinwoo starts as the weakest hunter and gains a mysterious system that lets him grow stronger. Browse the episode list and open available viewing options.',poster:'https://cloudfront-us-east-1.images.arcpublishing.com/copesa/PONY6DXMCVC5XLSGGCGIHN3OUU.jpg',official:'',popularity:98,seasons:[{name:'Season 1',episodes:['I’m Used to It','If I Had One More Chance','It’s Like a Game','I’ve Gotta Get Stronger','A Pretty Good Deal','The Real Hunt Begins','Let’s See How Far I Can Go','The 10th S-Rank Hunter','You’ve Been Hiding Your Skills','What Is This, a Picnic?','A Knight Who Defends an Empty Throne','Arise']},{name:'Season 2 · English Dub · 13 Episodes',episodes:Array.from({length:13},function(_,i){return 'Episode '+(i+1);})}]},
    {id:'one-piece',title:'ONE PIECE',type:'Anime',year:1999,genres:['Action','Adventure','Comedy'],rating:'TV-14',description:'Monkey D. Luffy sets out with his crew on a huge adventure in search of the legendary treasure known as the One Piece.',poster:'https://images.justwatch.com/poster/146937912/s718/one-piece.jpg',official:'',popularity:97,seasons:[{name:'East Blue',episodes:['Episodes 001–061']},{name:'Arabasta',episodes:['Episodes 062–135']},{name:'Sky Island',episodes:['Episodes 136–206']},{name:'Water 7',episodes:['Episodes 207–325']},{name:'Thriller Bark',episodes:['Episodes 326–384']},{name:'Summit War',episodes:['Episodes 385–516']},{name:'New World',episodes:['Episodes 517–ongoing']}]},
    {id:'bleach',title:'BLEACH',type:'Anime',year:2004,genres:['Action','Adventure','Supernatural'],rating:'TV-14',description:'Ichigo Kurosaki gains the powers of a Soul Reaper and is pulled into battles that cross the worlds of the living and the dead.',poster:'',official:'',popularity:93,seasons:[{name:'Original Series',episodes:['Agent of the Shinigami','Soul Society','Arrancar','The Lost Substitute']},{name:'Thousand-Year Blood War',episodes:['The Blood Warfare','The Separation','The Conflict']}]},
    {id:'demon-slayer',title:'DEMON SLAYER',type:'Anime',year:2019,genres:['Action','Fantasy'],rating:'TV-14',description:'Tanjiro joins the Demon Slayer Corps and searches for a way to help his sister while protecting others from demons.',poster:'https://image.tmdb.org/t/p/original/xUfRZu2mi8jH6SzQEJGP6tjBuYj.jpg',official:'',popularity:90,seasons:[{name:'Season 1',episodes:['Final Selection','Asakusa','Tsuzumi Mansion','Natagumo Mountain']},{name:'Mugen Train',episodes:['Mugen Train Arc']},{name:'Entertainment District',episodes:['Entertainment District Arc']}]},
    {id:'fmab',title:'FULLMETAL ALCHEMIST: BROTHERHOOD',type:'Anime',year:2009,genres:['Action','Adventure','Fantasy'],rating:'TV-14',description:'Edward and Alphonse Elric search for the Philosopher’s Stone after a forbidden alchemy experiment changes their lives. English dub. 64 episodes.',poster:'https://d2gpx7np84fwh1.cloudfront.net/external/hls-mh.ondemandkorea.com/prod/season_None/season_posters/en-landscape-fullmetal-alchemist-brotherhood_0e50614e.jpg?width=1920',official:'https://amasian.tv/video/series/fullmetal-alchemist-brotherhood-eng-dub',popularity:89,seasons:[{name:'English Dub · 64 Episodes',episodes:Array.from({length:64},function(_,i){return 'Episode '+String(i+1).padStart(2,'0');})}]},
    {id:'naruto',title:'NARUTO',type:'Anime',year:2002,genres:['Action','Adventure'],rating:'TV-14',description:'The original Naruto series. Open the Roku listing to check playback options; Roku playback opens outside ANIMORA, which does not host or embed the video.',poster:'https://naruto-official.com/special/anime_gallery/anime-gallery1.webp',official:'https://app.roku.com/watch/c2b7d71fe3e45a4ab40e80d3efbae50d',popularity:88,seasons:[{name:'All 220 Episodes',episodes:Array.from({length:220},function(_,i){return 'Episode '+String(i+1).padStart(3,'0');})}]},

    {id:'boruto',title:'BORUTO: NARUTO NEXT GENERATIONS',type:'Anime',year:2017,genres:['Action','Adventure'],rating:'TV-14',description:'Boruto Uzumaki and the next generation of shinobi take on new missions and challenges.',poster:'',official:'',popularity:83,seasons:[{name:'Episodes 001–293',episodes:Array.from({length:293},function(_,i){return 'Episode '+String(i+1).padStart(3,'0');})}]},
    {id:'pokemon',title:'POKÉMON',type:'Anime',year:1997,genres:['Adventure','Comedy','Fantasy'],rating:'TV-Y7',description:'Ash, Pikachu, and their friends travel across regions, meet Pokémon, and take on new challenges.',poster:'',official:'',popularity:82,seasons:[{name:'Original Series · 276 Episodes',episodes:Array.from({length:276},function(_,i){return 'Episode '+String(i+1).padStart(3,'0');})}]},
    {id:'yugioh',title:'YU-GI-OH!',type:'Anime',year:2000,genres:['Adventure','Fantasy'],rating:'TV-Y7',description:'Yugi and his friends face rivals and challenges through the game of Duel Monsters.',poster:'',official:'',popularity:80,seasons:[{name:'Duel Monsters · 224 Episodes',episodes:Array.from({length:224},function(_,i){return 'Episode '+String(i+1).padStart(3,'0');})}]},
    {id:'sonic-x',title:'SONIC X',type:'Anime',year:2003,genres:['Action','Adventure','Comedy'],rating:'TV-Y7',description:'Sonic and his friends find themselves on Earth and race to protect it from danger.',poster:'',official:'',popularity:76,seasons:[{name:'Season 1–3 · 78 Episodes',episodes:Array.from({length:78},function(_,i){return 'Episode '+String(i+1).padStart(2,'0');})}]},
    {id:'hunter-x-hunter',title:'HUNTER × HUNTER',type:'Anime',year:2011,genres:['Action','Adventure','Fantasy'],rating:'TV-14',description:'Gon Freecss sets out to become a Hunter and find his father, meeting friends and formidable challenges along the way.',poster:'',official:'',popularity:87,seasons:[{name:'2011 Series · 148 Episodes',episodes:Array.from({length:148},function(_,i){return 'Episode '+String(i+1).padStart(3,'0');})}]},
    {id:'death-note',title:'DEATH NOTE',type:'Anime',year:2006,genres:['Mystery','Thriller','Supernatural'],rating:'TV-14',description:'A student discovers a mysterious notebook with extraordinary powers, setting off a battle of strategy and morality.',poster:'',official:'',popularity:85,seasons:[{name:'All 37 Episodes',episodes:Array.from({length:37},function(_,i){return 'Episode '+String(i+1).padStart(2,'0');})}]},
    {id:'jojo',title:'JOJO’S BIZARRE ADVENTURE',type:'Anime',year:2012,genres:['Action','Adventure','Supernatural'],rating:'TV-14',description:'Across generations, the Joestar family faces unusual enemies and supernatural battles.',poster:'',official:'',popularity:81,seasons:[{name:'Phantom Blood & Battle Tendency',episodes:Array.from({length:26},function(_,i){return 'Episode '+String(i+1).padStart(2,'0');})},{name:'Stardust Crusaders',episodes:Array.from({length:48},function(_,i){return 'Episode '+String(i+1).padStart(2,'0');})},{name:'Diamond Is Unbreakable',episodes:Array.from({length:39},function(_,i){return 'Episode '+String(i+1).padStart(2,'0');})},{name:'Golden Wind',episodes:Array.from({length:39},function(_,i){return 'Episode '+String(i+1).padStart(2,'0');})}]},
    {id:'inuyasha',title:'INUYASHA',type:'Anime',year:2000,genres:['Action','Adventure','Fantasy'],rating:'TV-14',description:'Kagome travels between modern Japan and the past, joining Inuyasha on a quest to recover the Shikon Jewel shards.',poster:'',official:'',popularity:78,seasons:[{name:'Original Series · 167 Episodes',episodes:Array.from({length:167},function(_,i){return 'Episode '+String(i+1).padStart(3,'0');})},{name:'The Final Act · 26 Episodes',episodes:Array.from({length:26},function(_,i){return 'Final Act Episode '+String(i+1).padStart(2,'0');})}]},
    {id:'attack-titan',title:'ATTACK ON TITAN',type:'Anime',year:2013,genres:['Action','Drama','Fantasy'],rating:'TV-MA',description:'Humanity fights for survival behind massive walls in a world where enormous threats roam beyond them.',poster:'https://images.justwatch.com/poster/8589253/s718/attack-on-titan.jpg',official:'',popularity:86,seasons:[{name:'Season 1',episodes:['To You, in 2000 Years','That Day','A Dim Light Amid Despair']},{name:'Final Season',episodes:['The Other Side of the Sea','The Final Chapters']}]},
    {id:'frieren',title:'FRIEREN: BEYOND JOURNEY’S END',type:'Anime',year:2023,genres:['Adventure','Drama','Fantasy'],rating:'TV-14',description:'After a heroic journey ends, an elven mage begins a quieter journey to understand the people and moments she once traveled past.',poster:'https://images.justwatch.com/poster/309935156/s718/frieren-beyond-journeys-end.jpg',official:'',popularity:84,seasons:[{name:'Season 1',episodes:['The End of the Journey','It Didn’t Have to Be Magic','Killing Magic']}]},
    {id:'dune2',title:'DUNE: PART TWO',type:'Movie',year:2024,genres:['Adventure','Drama','Sci-Fi'],rating:'PG-13',description:'Paul Atreides joins Chani and the Fremen while facing the choices that could shape the future of Arrakis.',poster:'https://occ-0-3012-2433.1.nflxso.net/dnm/api/v6/MgXQGyNr1xbI8tJSYiMWv5kXg5g/AAAABXxnf0m3-sygIdjExwlejdRzQ5d6MqTeaQaPsLfvam1Hh6cU-y83NDMS8Xcz6BgvWJsEvfHFY1skLv1-8uYhq6D0EU3daGOGUlEPoGI3DsaMbH73mxFn1U06UA.jpg?r=1ab',popularity:92},
    {id:'spiderverse',title:'SPIDER-MAN: ACROSS THE SPIDER-VERSE',type:'Movie',year:2023,genres:['Action','Adventure','Animation'],rating:'PG',description:'Miles Morales reunites with friends from across the multiverse and discovers a much bigger Spider-Verse.',poster:'https://occ-0-3012-2433.1.nflxso.net/dnm/api/v6/MgXQGyNr1xbI8tJSYiMWv5kXg5g/AAAABank3Bo2eplB7R0RJPoyIAEIO1_nqH1H2cCB6TEzY06QiCKNIx2oYsg3oPmuqAen6nI6n6eGoaVzX8PWO-miTYdnUnHPSe1DcFaI2QEmwMQOaMRNXnp3jkt7vQ.jpg?r=7ea',popularity:91},
    {id:'interstellar',title:'INTERSTELLAR',type:'Movie',year:2014,genres:['Adventure','Drama','Sci-Fi'],rating:'PG-13',description:'A team travels beyond familiar space in search of a future for humanity.',poster:'https://occ-0-3012-3996.1.nflxso.net/dnm/api/v6/MgXQGyNr1xbI8tJSYiMWv5kXg5g/AAAABVgTMlqs8e_nKaWfYtIZl_rtmKeFiyDoYyIDCvveNd_YnKYp5VhbMf_Z0yBSoaNWZIbL7oXEcns9cC6IEmWKDhY4_Yi1hh0S6r4wS7V4m7gprmRYUTkj6cshRg.jpg?r=835',popularity:89},
    {id:'batman',title:'THE BATMAN',type:'Movie',year:2022,genres:['Action','Crime','Drama'],rating:'PG-13',description:'A young Batman follows a trail of clues through Gotham while confronting corruption across the city.',poster:'https://occ-0-3012-114.1.nflxso.net/dnm/api/v6/Z-WHgqd_TeJxSuha8aZ5WpyLcX8/AAAABSn_cT-qW8mKjAz7GnkcpvPHTyR1lbDhyuTdApyrCVu75H1tFBXKnbE4NIQ9HFDDEwjSMdlTckx5Q8WxnRUd90bZ1lLBlGiVJ2n_.jpg?r=973',popularity:85},
    {id:'topgun',title:'TOP GUN: MAVERICK',type:'Movie',year:2022,genres:['Action','Drama'],rating:'PG-13',description:'A veteran pilot returns to train a new group of graduates for a demanding mission.',poster:'https://occ-0-3012-114.1.nflxso.net/dnm/api/v6/MgXQGyNr1xbI8tJSYiMWv5kXg5g/AAAABaEX93z8ScEhAchZ2kYjLgtNJFa5Vlr14SJkBDaFOXD3SrpdXDUnLmJOJpUBjDSy2wOisr7ZKoKcrwjPLyppvRvHszxRIY185Nn6xMI5kYNSH6w9vhaQfURu3Q.jpg?r=7a5',popularity:82},
    {id:'stranger-things',title:'STRANGER THINGS',type:'Series',year:2016,genres:['Drama','Fantasy','Mystery'],rating:'TV-14',description:'A group of friends in a small town encounter strange events and uncover mysteries that reach far beyond their neighborhood.',poster:'https://occ-0-3012-116.1.nflxso.net/dnm/api/v6/MgXQGyNr1xbI8tJSYiMWv5kXg5g/AAAABd4ufZ0MVAnGJT0lo5yY2IckTftPvViSfqgcClp-8NCTzZaByMUGhMDuPZZtljfbCF4bZAAYKsxbr_DLfj0X9E_h7RNCLIz8IoAAvtouYLpW-5CXT8PVzGJmIg.jpg?r=eb2',official:'https://www.netflix.com/title/80057281',popularity:87,seasons:[{name:'Season 1',episodes:['Chapter One: The Vanishing of Will Byers','Chapter Two: The Weirdo on Maple Street','Chapter Three: Holly, Jolly','Chapter Four: The Body','Chapter Five: The Flea and the Acrobat','Chapter Six: The Monster','Chapter Seven: The Bathtub','Chapter Eight: The Upside Down']},{name:'Season 2',episodes:['Chapter One: MADMAX','Chapter Two: Trick or Treat, Freak','Chapter Three: The Pollywog','Chapter Four: Will the Wise','Chapter Five: Dig Dug','Chapter Six: The Spy','Chapter Seven: The Lost Sister','Chapter Eight: The Mind Flayer','Chapter Nine: The Gate']},{name:'Season 3',episodes:['Chapter One: Suzie, Do You Copy?','Chapter Two: The Mall Rats','Chapter Three: The Case of the Missing Lifeguard','Chapter Four: The Sauna Test','Chapter Five: The Flayed','Chapter Six: E Pluribus Unum','Chapter Seven: The Bite','Chapter Eight: The Battle of Starcourt']},{name:'Season 4',episodes:['Chapter One: The Hellfire Club','Chapter Two: Vecna’s Curse','Chapter Three: The Monster and the Superhero','Chapter Four: Dear Billy','Chapter Five: The Nina Project','Chapter Six: The Dive','Chapter Seven: The Massacre at Hawkins Lab','Chapter Eight: Papa','Chapter Nine: The Piggyback']},{name:'Season 5',episodes:['Chapter One: The Crawl','Chapter Two: The Vanishing of Holly Wheeler','Chapter Three: The Turnbow Trap','Chapter Four: Sorcerer','Chapter Five: Shock Jock','Chapter Six: Escape from Camazotz','Chapter Seven: The Bridge','Chapter Eight: The Rightside Up']}]},
    {id:'planet-earth',title:'PLANET EARTH',type:'Series',year:2006,genres:['Documentary','Nature'],rating:'TV-G',description:'A documentary journey through remarkable habitats and the wildlife that lives in them.',poster:'https://occ-0-3012-33.1.nflxso.net/dnm/api/v6/MgXQGyNr1xbI8tJSYiMWv5kXg5g/AAAABVqksNlrFE78D5yFKX4t1oWnBWHEZ7yVvV0FKV3mnGjlUszLEkeCJM9ek5vyk_zdfxRdi3lCl8bftr6BGSM6xqDViKHk8PnGgxc_e6opuNHl20MpvgHHYn7QFQ.jpg?r=3c5',popularity:78,seasons:[{name:'Season 1',episodes:['From Pole to Pole','Mountains','Fresh Water']}]}
  ];


  // Expanded anime catalog: 79 additional titles. Sources are added only when authorized viewing options are available.
  catalog = catalog.concat([
    {id:"my-hero-academia",title:"MY HERO ACADEMIA",type:'Anime',year:2016,genres:["Action","Adventure","Superhero"],rating:'TV-14',description:"Explore MY HERO ACADEMIA, a action, adventure, superhero anime series.",poster:'',popularity:80,official:"https://www.justwatch.com/us/search?q=MY%20HERO%20ACADEMIA",providers:["Crunchyroll","Netflix","Hulu"]},
    {id:"black-clover",title:"BLACK CLOVER",type:'Anime',year:2017,genres:["Action","Fantasy"],rating:'TV-14',description:"Explore BLACK CLOVER, a action, fantasy anime series.",poster:'',popularity:79.9,official:"https://www.justwatch.com/us/search?q=BLACK%20CLOVER",providers:[]},
    {id:"one-punch-man",title:"ONE-PUNCH MAN",type:'Anime',year:2015,genres:["Action","Comedy","Superhero"],rating:'TV-14',description:"Explore ONE-PUNCH MAN, a action, comedy, superhero anime series.",poster:'',popularity:79.8,official:"https://www.justwatch.com/us/search?q=ONE-PUNCH%20MAN",providers:["Crunchyroll","Netflix","Hulu"]},
    {id:"mob-psycho-100",title:"MOB PSYCHO 100",type:'Anime',year:2016,genres:["Action","Comedy","Supernatural"],rating:'TV-14',description:"Explore MOB PSYCHO 100, a action, comedy, supernatural anime series.",poster:'',popularity:79.7,official:"https://www.justwatch.com/us/search?q=MOB%20PSYCHO%20100",providers:["Crunchyroll","Netflix","Hulu"]},
    {id:"dr-stone",title:"DR. STONE",type:'Anime',year:2019,genres:["Adventure","Sci-Fi"],rating:'TV-14',description:"Explore DR. STONE, a adventure, sci-fi anime series.",poster:'',popularity:79.6,official:"https://www.justwatch.com/us/search?q=DR.%20STONE",providers:["Crunchyroll","Netflix","Hulu"]},
    {id:"kaiju-no-8",title:"KAIJU NO. 8",type:'Anime',year:2024,genres:["Action","Sci-Fi"],rating:'TV-14',description:"Explore KAIJU NO. 8, a action, sci-fi anime series.",poster:'',popularity:79.5,official:"https://www.justwatch.com/us/search?q=KAIJU%20NO.%208",providers:["Crunchyroll"]},
    {id:"wind-breaker",title:"WIND BREAKER",type:'Anime',year:2024,genres:["Action","School"],rating:'TV-14',description:"Explore WIND BREAKER, a action, school anime series.",poster:'',popularity:79.4,official:"https://www.justwatch.com/us/search?q=WIND%20BREAKER",providers:[]},
    {id:"mashle",title:"MASHLE: MAGIC AND MUSCLES",type:'Anime',year:2023,genres:["Action","Comedy","Fantasy"],rating:'TV-14',description:"Explore MASHLE: MAGIC AND MUSCLES, a action, comedy, fantasy anime series.",poster:'',popularity:79.3,official:"https://www.justwatch.com/us/search?q=MASHLE%3A%20MAGIC%20AND%20MUSCLES",providers:["Crunchyroll","Netflix","Hulu"]},
    {id:"blue-exorcist",title:"BLUE EXORCIST",type:'Anime',year:2011,genres:["Action","Fantasy","Supernatural"],rating:'TV-14',description:"Explore BLUE EXORCIST, a action, fantasy, supernatural anime series.",poster:'',popularity:79.2,official:"https://www.justwatch.com/us/search?q=BLUE%20EXORCIST",providers:["Crunchyroll","Netflix"]},
    {id:"noragami",title:"NORAGAMI",type:'Anime',year:2014,genres:["Action","Fantasy","Supernatural"],rating:'TV-14',description:"Explore NORAGAMI, a action, fantasy, supernatural anime series.",poster:'',popularity:79.1,official:"https://www.justwatch.com/us/search?q=NORAGAMI",providers:["Crunchyroll"]},
    {id:"soul-eater",title:"SOUL EATER",type:'Anime',year:2008,genres:["Action","Fantasy"],rating:'TV-14',description:"Explore SOUL EATER, a action, fantasy anime series.",poster:'',popularity:79,official:"https://www.justwatch.com/us/search?q=SOUL%20EATER",providers:["Crunchyroll"]},
    {id:"fire-force",title:"FIRE FORCE",type:'Anime',year:2019,genres:["Action","Sci-Fi","Supernatural"],rating:'TV-14',description:"Explore FIRE FORCE, a action, sci-fi, supernatural anime series.",poster:'',popularity:78.9,official:"https://www.justwatch.com/us/search?q=FIRE%20FORCE",providers:["Crunchyroll","Hulu"]},
    {id:"bungo-stray-dogs",title:"BUNGO STRAY DOGS",type:'Anime',year:2016,genres:["Action","Mystery","Supernatural"],rating:'TV-14',description:"Explore BUNGO STRAY DOGS, a action, mystery, supernatural anime series.",poster:'',popularity:78.8,official:"https://www.justwatch.com/us/search?q=BUNGO%20STRAY%20DOGS",providers:["Crunchyroll"]},
    {id:"world-trigger",title:"WORLD TRIGGER",type:'Anime',year:2014,genres:["Action","Sci-Fi"],rating:'TV-14',description:"Explore WORLD TRIGGER, a action, sci-fi anime series.",poster:'',popularity:78.7,official:"https://www.justwatch.com/us/search?q=WORLD%20TRIGGER",providers:[]},
    {id:"assassination-classroom",title:"ASSASSINATION CLASSROOM",type:'Anime',year:2015,genres:["Action","Comedy","School"],rating:'TV-14',description:"Explore ASSASSINATION CLASSROOM, a action, comedy, school anime series.",poster:'',popularity:78.6,official:"https://www.justwatch.com/us/search?q=ASSASSINATION%20CLASSROOM",providers:["Crunchyroll","Netflix"]},
    {id:"promised-neverland",title:"THE PROMISED NEVERLAND",type:'Anime',year:2019,genres:["Mystery","Thriller","Fantasy"],rating:'TV-14',description:"Explore THE PROMISED NEVERLAND, a mystery, thriller, fantasy anime series.",poster:'',popularity:78.5,official:"https://www.justwatch.com/us/search?q=THE%20PROMISED%20NEVERLAND",providers:["Crunchyroll"]},
    {id:"tower-of-god",title:"TOWER OF GOD",type:'Anime',year:2020,genres:["Action","Adventure","Fantasy"],rating:'TV-14',description:"Explore TOWER OF GOD, a action, adventure, fantasy anime series.",poster:'',popularity:78.4,official:"https://www.justwatch.com/us/search?q=TOWER%20OF%20GOD",providers:["Crunchyroll","Hulu"]},
    {id:"god-of-high-school",title:"THE GOD OF HIGH SCHOOL",type:'Anime',year:2020,genres:["Action","Fantasy","Martial Arts"],rating:'TV-14',description:"Explore THE GOD OF HIGH SCHOOL, a action, fantasy, martial arts anime series.",poster:'',popularity:78.3,official:"https://www.justwatch.com/us/search?q=THE%20GOD%20OF%20HIGH%20SCHOOL",providers:["Crunchyroll","Hulu"]},
    {id:"d-gray-man",title:"D.GRAY-MAN",type:'Anime',year:2006,genres:["Action","Fantasy","Supernatural"],rating:'TV-14',description:"Explore D.GRAY-MAN, a action, fantasy, supernatural anime series.",poster:'',popularity:78.2,official:"https://www.justwatch.com/us/search?q=D.GRAY-MAN",providers:[]},
    {id:"fairy-tail",title:"FAIRY TAIL",type:'Anime',year:2009,genres:["Action","Adventure","Fantasy"],rating:'TV-14',description:"Explore FAIRY TAIL, a action, adventure, fantasy anime series.",poster:'',popularity:78.1,official:"https://www.justwatch.com/us/search?q=FAIRY%20TAIL",providers:["Crunchyroll"]},
    {id:"magi",title:"MAGI: THE LABYRINTH OF MAGIC",type:'Anime',year:2012,genres:["Adventure","Fantasy"],rating:'TV-14',description:"Explore MAGI: THE LABYRINTH OF MAGIC, a adventure, fantasy anime series.",poster:'',popularity:78,official:"https://www.justwatch.com/us/search?q=MAGI%3A%20THE%20LABYRINTH%20OF%20MAGIC",providers:[]},
    {id:"yona-of-dawn",title:"YONA OF THE DAWN",type:'Anime',year:2014,genres:["Adventure","Fantasy","Drama"],rating:'TV-14',description:"Explore YONA OF THE DAWN, a adventure, fantasy, drama anime series.",poster:'',popularity:77.9,official:"https://www.justwatch.com/us/search?q=YONA%20OF%20THE%20DAWN",providers:[]},
    {id:"ranking-of-kings",title:"RANKING OF KINGS",type:'Anime',year:2021,genres:["Adventure","Fantasy","Drama"],rating:'TV-14',description:"Explore RANKING OF KINGS, a adventure, fantasy, drama anime series.",poster:'',popularity:77.8,official:"https://www.justwatch.com/us/search?q=RANKING%20OF%20KINGS",providers:[]},
    {id:"delicious-in-dungeon",title:"DELICIOUS IN DUNGEON",type:'Anime',year:2024,genres:["Adventure","Comedy","Fantasy"],rating:'TV-14',description:"Explore DELICIOUS IN DUNGEON, a adventure, comedy, fantasy anime series.",poster:'',popularity:77.7,official:"https://www.justwatch.com/us/search?q=DELICIOUS%20IN%20DUNGEON",providers:[]},
    {id:"rezero",title:"RE:ZERO - STARTING LIFE IN ANOTHER WORLD",type:'Anime',year:2016,genres:["Adventure","Drama","Fantasy"],rating:'TV-14',description:"Explore RE:ZERO - STARTING LIFE IN ANOTHER WORLD, a adventure, drama, fantasy anime series.",poster:'',popularity:77.6,official:"https://www.justwatch.com/us/search?q=RE%3AZERO%20-%20STARTING%20LIFE%20IN%20ANOTHER%20WORLD",providers:["Crunchyroll","Hulu"]},
    {id:"slime",title:"THAT TIME I GOT REINCARNATED AS A SLIME",type:'Anime',year:2018,genres:["Adventure","Comedy","Fantasy"],rating:'TV-14',description:"Explore THAT TIME I GOT REINCARNATED AS A SLIME, a adventure, comedy, fantasy anime series.",poster:'',popularity:77.5,official:"https://www.justwatch.com/us/search?q=THAT%20TIME%20I%20GOT%20REINCARNATED%20AS%20A%20SLIME",providers:["Crunchyroll","Netflix"]},
    {id:"sao",title:"SWORD ART ONLINE",type:'Anime',year:2012,genres:["Action","Adventure","Sci-Fi"],rating:'TV-14',description:"Explore SWORD ART ONLINE, a action, adventure, sci-fi anime series.",poster:'',popularity:77.4,official:"https://www.justwatch.com/us/search?q=SWORD%20ART%20ONLINE",providers:["Crunchyroll","Hulu"]},
    {id:"log-horizon",title:"LOG HORIZON",type:'Anime',year:2013,genres:["Adventure","Fantasy","Sci-Fi"],rating:'TV-14',description:"Explore LOG HORIZON, a adventure, fantasy, sci-fi anime series.",poster:'',popularity:77.3,official:"https://www.justwatch.com/us/search?q=LOG%20HORIZON",providers:[]},
    {id:"shield-hero",title:"THE RISING OF THE SHIELD HERO",type:'Anime',year:2019,genres:["Action","Adventure","Fantasy"],rating:'TV-14',description:"Explore THE RISING OF THE SHIELD HERO, a action, adventure, fantasy anime series.",poster:'',popularity:77.2,official:"https://www.justwatch.com/us/search?q=THE%20RISING%20OF%20THE%20SHIELD%20HERO",providers:["Crunchyroll","Hulu","Netflix"]},
    {id:"ancient-magus-bride",title:"THE ANCIENT MAGUS' BRIDE",type:'Anime',year:2017,genres:["Fantasy","Drama","Supernatural"],rating:'TV-14',description:"Explore THE ANCIENT MAGUS' BRIDE, a fantasy, drama, supernatural anime series.",poster:'',popularity:77.1,official:"https://www.justwatch.com/us/search?q=THE%20ANCIENT%20MAGUS'%20BRIDE",providers:[]},
    {id:"to-your-eternity",title:"TO YOUR ETERNITY",type:'Anime',year:2021,genres:["Adventure","Drama","Fantasy"],rating:'TV-14',description:"Explore TO YOUR ETERNITY, a adventure, drama, fantasy anime series.",poster:'',popularity:77,official:"https://www.justwatch.com/us/search?q=TO%20YOUR%20ETERNITY",providers:["Crunchyroll"]},
    {id:"faraway-paladin",title:"THE FARAWAY PALADIN",type:'Anime',year:2021,genres:["Adventure","Fantasy"],rating:'TV-14',description:"Explore THE FARAWAY PALADIN, a adventure, fantasy anime series.",poster:'',popularity:76.9,official:"https://www.justwatch.com/us/search?q=THE%20FARAWAY%20PALADIN",providers:[]},
    {id:"case-study-vanitas",title:"THE CASE STUDY OF VANITAS",type:'Anime',year:2021,genres:["Fantasy","Mystery","Supernatural"],rating:'TV-14',description:"Explore THE CASE STUDY OF VANITAS, a fantasy, mystery, supernatural anime series.",poster:'',popularity:76.8,official:"https://www.justwatch.com/us/search?q=THE%20CASE%20STUDY%20OF%20VANITAS",providers:[]},
    {id:"apothecary-diaries",title:"THE APOTHECARY DIARIES",type:'Anime',year:2023,genres:["Drama","Mystery"],rating:'TV-14',description:"Explore THE APOTHECARY DIARIES, a drama, mystery anime series.",poster:'',popularity:76.7,official:"https://www.justwatch.com/us/search?q=THE%20APOTHECARY%20DIARIES",providers:["Crunchyroll","Netflix","Hulu"]},
    {id:"link-click",title:"LINK CLICK",type:'Anime',year:2021,genres:["Drama","Mystery","Supernatural"],rating:'TV-14',description:"Explore LINK CLICK, a drama, mystery, supernatural anime series.",poster:'',popularity:76.6,official:"https://www.justwatch.com/us/search?q=LINK%20CLICK",providers:[]},
    {id:"erased",title:"ERASED",type:'Anime',year:2016,genres:["Drama","Mystery","Thriller"],rating:'TV-14',description:"Explore ERASED, a drama, mystery, thriller anime series.",poster:'',popularity:76.5,official:"https://www.justwatch.com/us/search?q=ERASED",providers:["Crunchyroll","Hulu"]},
    {id:"steins-gate",title:"STEINS;GATE",type:'Anime',year:2011,genres:["Drama","Sci-Fi","Thriller"],rating:'TV-14',description:"Explore STEINS;GATE, a drama, sci-fi, thriller anime series.",poster:'',popularity:76.4,official:"https://www.justwatch.com/us/search?q=STEINS%3BGATE",providers:["Crunchyroll"]},
    {id:"hyouka",title:"HYOUKA",type:'Anime',year:2012,genres:["Mystery","School","Slice of Life"],rating:'TV-14',description:"Explore HYOUKA, a mystery, school, slice of life anime series.",poster:'',popularity:76.3,official:"https://www.justwatch.com/us/search?q=HYOUKA",providers:["Crunchyroll"]},
    {id:"moriarty-patriot",title:"MORIARTY THE PATRIOT",type:'Anime',year:2020,genres:["Drama","Mystery"],rating:'TV-14',description:"Explore MORIARTY THE PATRIOT, a drama, mystery anime series.",poster:'',popularity:76.2,official:"https://www.justwatch.com/us/search?q=MORIARTY%20THE%20PATRIOT",providers:[]},
    {id:"detective-conan",title:"DETECTIVE CONAN",type:'Anime',year:1996,genres:["Adventure","Mystery"],rating:'TV-14',description:"Explore DETECTIVE CONAN, a adventure, mystery anime series.",poster:'',popularity:76.1,official:"https://www.justwatch.com/us/search?q=DETECTIVE%20CONAN",providers:[]},
    {id:"classroom-elite",title:"CLASSROOM OF THE ELITE",type:'Anime',year:2017,genres:["Drama","Mystery","School"],rating:'TV-14',description:"Explore CLASSROOM OF THE ELITE, a drama, mystery, school anime series.",poster:'',popularity:76,official:"https://www.justwatch.com/us/search?q=CLASSROOM%20OF%20THE%20ELITE",providers:["Crunchyroll","Hulu"]},
    {id:"tomodachi-game",title:"TOMODACHI GAME",type:'Anime',year:2022,genres:["Drama","Mystery","Thriller"],rating:'TV-14',description:"Explore TOMODACHI GAME, a drama, mystery, thriller anime series.",poster:'',popularity:75.9,official:"https://www.justwatch.com/us/search?q=TOMODACHI%20GAME",providers:[]},
    {id:"spy-family",title:"SPY X FAMILY",type:'Anime',year:2022,genres:["Action","Comedy","Family"],rating:'TV-14',description:"Explore SPY X FAMILY, a action, comedy, family anime series.",poster:'',popularity:75.8,official:"https://www.justwatch.com/us/search?q=SPY%20X%20FAMILY",providers:["Crunchyroll","Hulu","Netflix"]},
    {id:"kaguya-sama",title:"KAGUYA-SAMA: LOVE IS WAR",type:'Anime',year:2019,genres:["Comedy","Romance","School"],rating:'TV-14',description:"Explore KAGUYA-SAMA: LOVE IS WAR, a comedy, romance, school anime series.",poster:'',popularity:75.7,official:"https://www.justwatch.com/us/search?q=KAGUYA-SAMA%3A%20LOVE%20IS%20WAR",providers:["Crunchyroll"]},
    {id:"komi-cant-communicate",title:"KOMI CAN'T COMMUNICATE",type:'Anime',year:2021,genres:["Comedy","School","Slice of Life"],rating:'TV-14',description:"Explore KOMI CAN'T COMMUNICATE, a comedy, school, slice of life anime series.",poster:'',popularity:75.6,official:"https://www.justwatch.com/us/search?q=KOMI%20CAN'T%20COMMUNICATE",providers:["Netflix"]},
    {id:"bocchi",title:"BOCCHI THE ROCK!",type:'Anime',year:2022,genres:["Comedy","Music","Slice of Life"],rating:'TV-14',description:"Explore BOCCHI THE ROCK!, a comedy, music, slice of life anime series.",poster:'',popularity:75.5,official:"https://www.justwatch.com/us/search?q=BOCCHI%20THE%20ROCK!",providers:["Crunchyroll"]},
    {id:"saiki-k",title:"THE DISASTROUS LIFE OF SAIKI K.",type:'Anime',year:2016,genres:["Comedy","Supernatural"],rating:'TV-14',description:"Explore THE DISASTROUS LIFE OF SAIKI K., a comedy, supernatural anime series.",poster:'',popularity:75.4,official:"https://www.justwatch.com/us/search?q=THE%20DISASTROUS%20LIFE%20OF%20SAIKI%20K.",providers:[]},
    {id:"nichijou",title:"NICHIJOU",type:'Anime',year:2011,genres:["Comedy","Slice of Life"],rating:'TV-14',description:"Explore NICHIJOU, a comedy, slice of life anime series.",poster:'',popularity:75.3,official:"https://www.justwatch.com/us/search?q=NICHIJOU",providers:[]},
    {id:"barakamon",title:"BARAKAMON",type:'Anime',year:2014,genres:["Comedy","Slice of Life"],rating:'TV-14',description:"Explore BARAKAMON, a comedy, slice of life anime series.",poster:'',popularity:75.2,official:"https://www.justwatch.com/us/search?q=BARAKAMON",providers:[]},
    {id:"silver-spoon",title:"SILVER SPOON",type:'Anime',year:2013,genres:["Comedy","Drama","Slice of Life"],rating:'TV-14',description:"Explore SILVER SPOON, a comedy, drama, slice of life anime series.",poster:'',popularity:75.1,official:"https://www.justwatch.com/us/search?q=SILVER%20SPOON",providers:[]},
    {id:"toradora",title:"TORADORA!",type:'Anime',year:2008,genres:["Comedy","Romance","School"],rating:'TV-14',description:"Explore TORADORA!, a comedy, romance, school anime series.",poster:'',popularity:75,official:"https://www.justwatch.com/us/search?q=TORADORA!",providers:["Crunchyroll"]},
    {id:"fruits-basket",title:"FRUITS BASKET",type:'Anime',year:2019,genres:["Drama","Fantasy","Romance"],rating:'TV-14',description:"Explore FRUITS BASKET, a drama, fantasy, romance anime series.",poster:'',popularity:74.9,official:"https://www.justwatch.com/us/search?q=FRUITS%20BASKET",providers:["Crunchyroll"]},
    {id:"violet-evergarden",title:"VIOLET EVERGARDEN",type:'Anime',year:2018,genres:["Drama","Slice of Life"],rating:'TV-14',description:"Explore VIOLET EVERGARDEN, a drama, slice of life anime series.",poster:'',popularity:74.8,official:"https://www.justwatch.com/us/search?q=VIOLET%20EVERGARDEN",providers:["Netflix"]},
    {id:"your-lie-in-april",title:"YOUR LIE IN APRIL",type:'Anime',year:2014,genres:["Drama","Music","Romance"],rating:'TV-14',description:"Explore YOUR LIE IN APRIL, a drama, music, romance anime series.",poster:'',popularity:74.7,official:"https://www.justwatch.com/us/search?q=YOUR%20LIE%20IN%20APRIL",providers:["Crunchyroll","Netflix","Hulu"]},
    {id:"sound-euphonium",title:"SOUND! EUPHONIUM",type:'Anime',year:2015,genres:["Drama","Music","School"],rating:'TV-14',description:"Explore SOUND! EUPHONIUM, a drama, music, school anime series.",poster:'',popularity:74.6,official:"https://www.justwatch.com/us/search?q=SOUND!%20EUPHONIUM",providers:[]},
    {id:"march-comes-in-like-a-lion",title:"MARCH COMES IN LIKE A LION",type:'Anime',year:2016,genres:["Drama","Slice of Life"],rating:'TV-14',description:"Explore MARCH COMES IN LIKE A LION, a drama, slice of life anime series.",poster:'',popularity:74.5,official:"https://www.justwatch.com/us/search?q=MARCH%20COMES%20IN%20LIKE%20A%20LION",providers:[]},
    {id:"natsume",title:"NATSUME'S BOOK OF FRIENDS",type:'Anime',year:2008,genres:["Drama","Fantasy","Slice of Life"],rating:'TV-14',description:"Explore NATSUME'S BOOK OF FRIENDS, a drama, fantasy, slice of life anime series.",poster:'',popularity:74.4,official:"https://www.justwatch.com/us/search?q=NATSUME'S%20BOOK%20OF%20FRIENDS",providers:[]},
    {id:"laid-back-camp",title:"LAID-BACK CAMP",type:'Anime',year:2018,genres:["Comedy","Slice of Life"],rating:'TV-14',description:"Explore LAID-BACK CAMP, a comedy, slice of life anime series.",poster:'',popularity:74.3,official:"https://www.justwatch.com/us/search?q=LAID-BACK%20CAMP",providers:[]},
    {id:"skip-and-loafer",title:"SKIP AND LOAFER",type:'Anime',year:2023,genres:["Comedy","Drama","School"],rating:'TV-14',description:"Explore SKIP AND LOAFER, a comedy, drama, school anime series.",poster:'',popularity:74.2,official:"https://www.justwatch.com/us/search?q=SKIP%20AND%20LOAFER",providers:[]},
    {id:"horimiya",title:"HORIMIYA",type:'Anime',year:2021,genres:["Comedy","Romance","School"],rating:'TV-14',description:"Explore HORIMIYA, a comedy, romance, school anime series.",poster:'',popularity:74.1,official:"https://www.justwatch.com/us/search?q=HORIMIYA",providers:["Crunchyroll"]},
    {id:"haikyu",title:"HAIKYU!!",type:'Anime',year:2014,genres:["Comedy","Drama","Sports"],rating:'TV-14',description:"Explore HAIKYU!!, a comedy, drama, sports anime series.",poster:'',popularity:74,official:"https://www.justwatch.com/us/search?q=HAIKYU!!",providers:["Crunchyroll","Netflix","Hulu"]},
    {id:"blue-lock",title:"BLUE LOCK",type:'Anime',year:2022,genres:["Drama","Sports"],rating:'TV-14',description:"Explore BLUE LOCK, a drama, sports anime series.",poster:'',popularity:73.9,official:"https://www.justwatch.com/us/search?q=BLUE%20LOCK",providers:["Crunchyroll","Netflix"]},
    {id:"kuroko-basketball",title:"KUROKO'S BASKETBALL",type:'Anime',year:2012,genres:["Comedy","Drama","Sports"],rating:'TV-14',description:"Explore KUROKO'S BASKETBALL, a comedy, drama, sports anime series.",poster:'',popularity:73.8,official:"https://www.justwatch.com/us/search?q=KUROKO'S%20BASKETBALL",providers:["Crunchyroll","Netflix"]},
    {id:"slam-dunk",title:"SLAM DUNK",type:'Anime',year:1993,genres:["Comedy","Drama","Sports"],rating:'TV-14',description:"Explore SLAM DUNK, a comedy, drama, sports anime series.",poster:'',popularity:73.7,official:"https://www.justwatch.com/us/search?q=SLAM%20DUNK",providers:[]},
    {id:"run-with-wind",title:"RUN WITH THE WIND",type:'Anime',year:2018,genres:["Drama","Sports"],rating:'TV-14',description:"Explore RUN WITH THE WIND, a drama, sports anime series.",poster:'',popularity:73.6,official:"https://www.justwatch.com/us/search?q=RUN%20WITH%20THE%20WIND",providers:[]},
    {id:"yowamushi-pedal",title:"YOWAMUSHI PEDAL",type:'Anime',year:2013,genres:["Drama","Sports"],rating:'TV-14',description:"Explore YOWAMUSHI PEDAL, a drama, sports anime series.",poster:'',popularity:73.5,official:"https://www.justwatch.com/us/search?q=YOWAMUSHI%20PEDAL",providers:[]},
    {id:"dragon-ball",title:"DRAGON BALL",type:'Anime',year:1986,genres:["Action","Adventure","Comedy"],rating:'TV-14',description:"Explore DRAGON BALL, a action, adventure, comedy anime series.",poster:'',popularity:73.4,official:"https://www.justwatch.com/us/search?q=DRAGON%20BALL",providers:[]},
    {id:"dragon-ball-z",title:"DRAGON BALL Z",type:'Anime',year:1989,genres:["Action","Adventure","Fantasy"],rating:'TV-14',description:"Explore DRAGON BALL Z, a action, adventure, fantasy anime series.",poster:'',popularity:73.3,official:"https://www.justwatch.com/us/search?q=DRAGON%20BALL%20Z",providers:[]},
    {id:"dragon-ball-super",title:"DRAGON BALL SUPER",type:'Anime',year:2015,genres:["Action","Adventure","Fantasy"],rating:'TV-14',description:"Explore DRAGON BALL SUPER, a action, adventure, fantasy anime series.",poster:'',popularity:73.2,official:"https://www.justwatch.com/us/search?q=DRAGON%20BALL%20SUPER",providers:[]},
    {id:"sailor-moon",title:"SAILOR MOON",type:'Anime',year:1992,genres:["Adventure","Fantasy","Romance"],rating:'TV-14',description:"Explore SAILOR MOON, a adventure, fantasy, romance anime series.",poster:'',popularity:73.1,official:"https://www.justwatch.com/us/search?q=SAILOR%20MOON",providers:[]},
    {id:"yu-yu-hakusho",title:"YU YU HAKUSHO",type:'Anime',year:1992,genres:["Action","Adventure","Supernatural"],rating:'TV-14',description:"Explore YU YU HAKUSHO, a action, adventure, supernatural anime series.",poster:'',popularity:73,official:"https://www.justwatch.com/us/search?q=YU%20YU%20HAKUSHO",providers:[]},
    {id:"cardcaptor-sakura",title:"CARDCAPTOR SAKURA",type:'Anime',year:1998,genres:["Adventure","Comedy","Fantasy"],rating:'TV-14',description:"Explore CARDCAPTOR SAKURA, a adventure, comedy, fantasy anime series.",poster:'',popularity:72.9,official:"https://www.justwatch.com/us/search?q=CARDCAPTOR%20SAKURA",providers:[]},
    {id:"digimon",title:"DIGIMON ADVENTURE",type:'Anime',year:1999,genres:["Action","Adventure","Fantasy"],rating:'TV-14',description:"Explore DIGIMON ADVENTURE, a action, adventure, fantasy anime series.",poster:'',popularity:72.8,official:"https://www.justwatch.com/us/search?q=DIGIMON%20ADVENTURE",providers:[]},
    {id:"beyblade",title:"BEYBLADE",type:'Anime',year:2001,genres:["Action","Adventure","Sports"],rating:'TV-14',description:"Explore BEYBLADE, a action, adventure, sports anime series.",poster:'',popularity:72.7,official:"https://www.justwatch.com/us/search?q=BEYBLADE",providers:[]},
    {id:"doraemon",title:"DORAEMON",type:'Anime',year:1979,genres:["Comedy","Family","Sci-Fi"],rating:'TV-14',description:"Explore DORAEMON, a comedy, family, sci-fi anime series.",poster:'',popularity:72.6,official:"https://www.justwatch.com/us/search?q=DORAEMON",providers:[]},
    {id:"initial-d",title:"INITIAL D",type:'Anime',year:1998,genres:["Drama","Sports"],rating:'TV-14',description:"Explore INITIAL D, a drama, sports anime series.",poster:'',popularity:72.5,official:"https://www.justwatch.com/us/search?q=INITIAL%20D",providers:[]},
    {id:"cowboy-bebop",title:"COWBOY BEBOP",type:'Anime',year:1998,genres:["Action","Adventure","Sci-Fi"],rating:'TV-14',description:"Explore COWBOY BEBOP, a action, adventure, sci-fi anime series.",poster:'',popularity:72.4,official:"https://www.justwatch.com/us/search?q=COWBOY%20BEBOP",providers:["Crunchyroll"]},
    {id:"samurai-champloo",title:"SAMURAI CHAMPLOO",type:'Anime',year:2004,genres:["Action","Adventure","Comedy"],rating:'TV-14',description:"Explore SAMURAI CHAMPLOO, a action, adventure, comedy anime series.",poster:'',popularity:72.3,official:"https://www.justwatch.com/us/search?q=SAMURAI%20CHAMPLOO",providers:["Crunchyroll"]},
    {id:"trigun-stampede",title:"TRIGUN STAMPEDE",type:'Anime',year:2023,genres:["Action","Adventure","Sci-Fi"],rating:'TV-14',description:"Explore TRIGUN STAMPEDE, a action, adventure, sci-fi anime series.",poster:'',popularity:72.2,official:"https://www.justwatch.com/us/search?q=TRIGUN%20STAMPEDE",providers:[]}
  ]);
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
  var state=loadState();
  function saveState(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}catch(e){notify('Browser storage is full or unavailable. Export your profile or clear old data.');}}
  function profile(){var found=state.profiles.find(function(p){return p.id===state.activeProfileId;});if(!found){found=state.profiles[0];state.activeProfileId=found.id;}return found;}
  function allItems(){return catalog.concat(profile().custom||[]).filter(function(item){return item.type==='Anime';});}
  function getItem(id){return allItems().find(function(x){return x.id===id;})||null;}
  function uid(prefix){return(prefix||'id')+'-'+Math.random().toString(36).slice(2,9);}
  function notify(message){var el=$('toast');if(!el)return;el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(function(){el.classList.remove('show');},2800);}
  function openModal(id){$(id).classList.remove('hidden');document.body.style.overflow='hidden';}
  function closeModals(){
    if(!$('player-modal').classList.contains('hidden')){savePlaybackProgress(true);stopMedia();}
    document.querySelectorAll('.modal-backdrop').forEach(function(el){el.classList.add('hidden');});
    document.body.style.overflow='';
  }
  function setView(view){
    var allowed=['home','discover','anime','mylist','settings'];
    if(allowed.indexOf(view)===-1)view='home';
    activeView=view;
    document.querySelectorAll('.view').forEach(function(el){el.classList.remove('active');});
    $(view+'-view').classList.add('active');
    document.querySelectorAll('[data-view]').forEach(function(b){b.classList.toggle('active',b.dataset.view===view);});
    var labels={home:'Home',discover:'Discover',anime:'Anime',movies:'Movies',series:'Series & VOD',mylist:'My List',live:'Live TV',sports:'Sports Center',calendar:'Release Calendar',settings:'Settings'};
    $('page-title').textContent=labels[view];
    if(view==='home')renderHome();if(view==='discover')renderDiscover();if(view==='anime')renderAnime();
    if(view==='movies'){renderByType('movies-grid','Movie');renderPlaylistVod('movie');}
    if(view==='series'){renderByType('series-grid','Series');renderPlaylistVod('series');}
    if(view==='mylist')renderMyList();if(view==='live'){renderChannels();renderEpgGuide();}if(view==='sports')renderSports();if(view==='calendar')renderCalendar();if(view==='settings')renderSettings();
    window.scrollTo(0,0);
  }
  function makePoster(item){
    var button=document.createElement('button');button.type='button';button.className='poster-card';button.dataset.itemId=item.id;button.setAttribute('aria-label','Open details for '+item.title);
    var art=document.createElement('span');art.className='poster-art';
    var fallback=document.createElement('span');fallback.className='poster-fallback';fallback.textContent=(item.title||'SX').split(/\s+/).slice(0,2).map(function(w){return w.charAt(0);}).join('');art.appendChild(fallback);
    if(item.poster){var img=document.createElement('img');img.src=item.poster;img.alt=item.title+' artwork';img.loading='lazy';img.decoding='async';img.onerror=function(){img.remove();};img.onload=function(){fallback.style.display='none';};art.appendChild(img);}
    var shade=document.createElement('span');shade.className='poster-gradient';art.appendChild(shade);
    var badge=document.createElement('span');badge.className='poster-badge';badge.textContent=item.type.toUpperCase();art.appendChild(badge);
    var info=document.createElement('span');info.className='poster-info';var title=document.createElement('b');title.textContent=item.title;var meta=document.createElement('small');meta.textContent=String(item.year||'—')+'  ·  '+(item.genres||[]).slice(0,2).join(' / ');
    info.appendChild(title);info.appendChild(meta);button.appendChild(art);button.appendChild(info);return button;
  }
  function fillGrid(id,items){
    var el=$(id);if(!el)return;el.innerHTML='';items.forEach(function(item){el.appendChild(makePoster(item));});
    if(!items.length){var empty=document.createElement('div');empty.className='empty-state';empty.innerHTML='<span class="empty-symbol">⌕</span><b>No matches found</b><small>Try another title, type, or genre.</small>';el.appendChild(empty);}
  }
  function renderHome(){
    var featured=getItem('jjk')||catalog[0];
    $('hero-title').textContent=featured.title;$('hero-description').textContent=featured.description;$('hero-kind').textContent=featured.type.toUpperCase();
    $('hero-image').src=featured.poster||'';$('hero-image').onerror=function(){this.style.display='none';};$('hero-image').onload=function(){this.style.display='';};
    $('hero-details').onclick=function(){openDetail(featured.id);};$('hero-add').onclick=function(){toggleWatchlist(featured.id);};
    $('list-count').textContent=profile().watchlist.length;
    var savedRow=$('home-my-list-row');savedRow.innerHTML='';var savedItems=profile().watchlist.map(getItem).filter(Boolean);
    if(!savedItems.length){savedRow.innerHTML='<div class="empty-state compact"><b>Your list is empty</b><small>Save titles with the ＋ MY LIST button and they will appear here.</small></div>';}
    else savedItems.forEach(function(item){savedRow.appendChild(makePoster(item));});
    var recents=profile().history.slice().sort(function(a,b){return(b.updated||0)-(a.updated||0);});
    var row=$('continue-row');row.innerHTML='';
    var resumable=recents.filter(function(h){return h.progress>0&&h.progress<0.96;}).slice(0,5);
    if(!resumable.length)row.innerHTML='<div class="empty-state compact"><span class="empty-symbol">▶</span><b>Nothing here yet</b><small>Play a video from a source you are authorized to use and your progress will appear here.</small></div>';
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
  function renderDiscover(){
    var genres={},years={};allItems().forEach(function(it){(it.genres||[]).forEach(function(g){genres[g]=true;});if(it.year)years[it.year]=true;});
    var gs=$('genre-filter'),cg=gs.value;gs.innerHTML='<option value="all">All genres</option>';
    Object.keys(genres).sort().forEach(function(g){var o=document.createElement('option');o.value=g;o.textContent=g;gs.appendChild(o);});gs.value=genres[cg]?cg:'all';
    var ys=$('year-filter'),cy=ys.value;ys.innerHTML='<option value="all">All years</option>';
    Object.keys(years).sort(function(a,b){return Number(b)-Number(a);}).forEach(function(y){var o=document.createElement('option');o.value=y;o.textContent=y;ys.appendChild(o);});ys.value=years[cy]?cy:'all';
    applyDiscoverFilters();
  }
  function applyDiscoverFilters(){
    var q=$('discover-search').value.toLowerCase().trim(),type=$('type-filter').value,genre=$('genre-filter').value,year=$('year-filter').value;
    var items=allItems().filter(function(it){
      var text=[it.title,it.description,(it.genres||[]).join(' ')].join(' ').toLowerCase();
      return it.type==='Anime'&&(!q||text.indexOf(q)!==-1)&&(genre==='all'||(it.genres||[]).indexOf(genre)!==-1)&&(year==='all'||String(it.year)===year);
    });
    $('results-count').textContent=items.length+(items.length===1?' title':' titles');fillGrid('discover-grid',items);
  }
  function renderAnime(){
    var genres={};allItems().filter(function(x){return x.type==='Anime';}).forEach(function(x){(x.genres||[]).forEach(function(g){genres[g]=true;});});
    var chips=$('anime-chips');chips.innerHTML='';var all=document.createElement('button');all.className='chip selected';all.dataset.genre='all';all.textContent='ALL ANIME';chips.appendChild(all);
    Object.keys(genres).sort().forEach(function(g){var b=document.createElement('button');b.className='chip';b.dataset.genre=g;b.textContent=g.toUpperCase();chips.appendChild(b);});
    fillGrid('anime-grid',allItems().filter(function(x){return x.type==='Anime';}));
  }
  function renderByType(target,type){fillGrid(target,allItems().filter(function(x){return x.type===type;}));}
  function openDetail(id){
    var item=getItem(id);if(!item){notify('That title is no longer in this profile.');return;}
    activeDetail=item;activeSeason=0;
    $('detail-image').src=item.poster||'';$('detail-image').alt=item.title+' artwork';$('detail-image').onerror=function(){this.style.display='none';};$('detail-image').onload=function(){this.style.display='';};
    $('detail-kicker').textContent=item.type.toUpperCase()+'  ·  ANIMORA TITLE PAGE';$('detail-title').textContent=item.title;
    var detailCopy=item.description||'Add details for this title in your personal catalog.';
    if(item.providers&&item.providers.length){detailCopy+='\n\nUS viewing sources checked November 10, 2026: '+item.providers.join(', ')+'. Availability, seasons, and audio can vary by plan; confirm on the provider page.';}
    else if(item.official){detailCopy+='\n\nNo US subscription source was confirmed in our current check. Use the legal availability search to see current options.';}
    $('detail-description').textContent=detailCopy;
    var tags=$('detail-tags');tags.innerHTML='';[String(item.year||'—'),item.rating||'UNRATED'].concat(item.genres||[]).forEach(function(tag){var s=document.createElement('span');s.textContent=String(tag).toUpperCase();tags.appendChild(s);});
    $('detail-watch').textContent=item.id==='jjk'?'CHOOSE GOOGLE DRIVE EPISODE ↓':item.id==='solo'?'GO TO EPISODES ↓':(item.id==='naruto'||item.id==='fmab')?'OPEN OFFICIAL STREAM ↗':item.streamUrl||sessionStreams[item.id]?'PLAY IN ANIMORA':item.official?'FIND LEGAL STREAMS ↗':'SOURCE NOT ADDED';
    $('detail-watch').disabled=item.id==='jjk'?false:!item.official&&!item.streamUrl&&!sessionStreams[item.id];
    $('detail-watch').onclick=function(){if(item.id==='jjk'||item.id==='solo'){$('detail-season-area').scrollIntoView({behavior:'smooth',block:'start'});return;}var url=item.streamUrl||sessionStreams[item.id];if(url){playMedia(item,url,'');return;}if(item.official)window.open(item.official,'_blank','noopener,noreferrer');else notify('Add a source you are authorized to use in your personal catalog.');};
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
  function loadEpisodeMetadata(item){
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
        if(data&&data.length>4&&item.seasons){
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
    if(!item.seasons||!item.seasons.length){wrap.innerHTML='<h3>Episode guide</h3><p class="fine-print">This anime is in the catalog. Its episode guide and authorized viewing source have not been connected yet.</p>';return;}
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
      var row=document.createElement('div');row.className='episode-row';
      var art=document.createElement('img');art.className='episode-art';art.alt=metadata&&metadata.name?metadata.name+' episode artwork':ep+' artwork';
      art.loading='lazy';art.decoding='async';art.src=metadata&&metadata.image&&(metadata.image.original||metadata.image.medium)?(metadata.image.original||metadata.image.medium):(item.banner||item.poster||'');
      art.title=metadata&&metadata.name?metadata.name:ep;
      art.onerror=function(){if(item.poster&&this.src!==item.poster){this.src=item.poster;}else{this.style.opacity='.22';}};
      var n=document.createElement('span');n.className='episode-number';n.textContent=String(index+1).padStart(2,'0');
      var copy=document.createElement('span');copy.className='episode-copy';
      var name=document.createElement('b');name.textContent=metadata&&metadata.name?metadata.name:ep;
      var sub=document.createElement('small');
      sub.textContent=watched?'WATCHED · '+chosen.name:item.id==='naruto'?'Episode '+(index+1)+' · Roku listing':item.id==='fmab'?'English dub · Direct Amasian episode':item.id==='solo'?(activeSeason===1?'English Dub · Season 2':'English Dub · Season 1'):'Episode entry · Uses the title’s available provider';
      copy.appendChild(name);copy.appendChild(sub);
      var actions=document.createElement('span');actions.className='episode-actions';
      var driveEpisode=item.id==='jjk'?jjkDriveEpisodes[index]:null;
      var soloEpisode=item.id==='solo'?(activeSeason===0?soloSeason1Episodes.find(function(link){return link.number===index+1;}):activeSeason===1?soloSeason2Episodes.find(function(link){return link.number===index+1;}):null):null;
      var directEpisodeUrl=driveEpisode?driveEpisode.url:soloEpisode?soloEpisode.url:'';
      var action;
      action=document.createElement('button');
      action.type='button';
      action.className='episode-play-link';
      action.textContent='PLAY EPISODE';
      if(directEpisodeUrl){
        action.addEventListener('click',function(){
          window.open(directEpisodeUrl,'_blank','noopener,noreferrer');
        });
      }
      if(!directEpisodeUrl)action.addEventListener('click',function(){
        if(item.id==='solo'){notify('No viewing source is attached to this episode yet.');return;}
        var playlistMatch=findPlaylistEpisode(item,activeSeason+1,index+1,ep);
        if(playlistMatch&&playlistMatch.url){playMedia(item,playlistMatch.url,episodeKey);return;}
        var url=item.streamUrl||sessionStreams[item.id];
        if(item.id==='fmab'){
          var episodeNumber=index+1;
          url='https://amasian.tv/video/series/fullmetal-alchemist-brotherhood-eng-dub/fullmetal-alchemist-brotherhood-eng-dub-season-1-e'+episodeNumber;
          window.open(url,'_blank','noopener,noreferrer');return;
        }
        if(url){playMedia(item,url,episodeKey);return;}
        if(item.official){window.open(item.official,'_blank','noopener,noreferrer');return;}
        notify('No viewing source is attached to this title yet.');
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
      actions.appendChild(action);
      var soloAlt=item.id==='solo'&&activeSeason===0?soloSeason1AltEpisodes.find(function(link){return link.number===index+1;}):null;
      if(soloAlt){var altLink=document.createElement('button');altLink.type='button';altLink.className='episode-play-link';altLink.textContent='ALT LINK';altLink.addEventListener('click',function(){window.open(soloAlt.url,'_blank','noopener,noreferrer');});actions.appendChild(altLink);}
      actions.appendChild(mark);
      row.appendChild(art);row.appendChild(n);row.appendChild(copy);row.appendChild(actions);list.appendChild(row);
    });
    wrap.appendChild(heading);wrap.appendChild(tabs);wrap.appendChild(list);
    var note=document.createElement('p');note.className='fine-print';
    note.textContent=item.id==='solo'?'Your supplied Solo Leveling episode links are assigned to Season 1.':item.id==='jjk'?'Season 1 has 24 episodes. Your 23 Drive links are matched in order to episodes 1–23; episode 24 (Accomplices) does not have a Drive link added yet.':item.id==='naruto'?'Open the Naruto Roku listing to check available viewing options.':item.id==='fmab'?'Each episode opens its own Amasian episode page. Episode artwork and titles load from TVmaze when available. ANIMORA links out; it does not host or embed the video.':'Jujutsu Kaisen uses your 23 supplied Google Drive episode links. Other titles open their saved viewing pages when available.';
    wrap.appendChild(note);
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
  function renderAll(){renderProfileHeader();renderHome();renderDiscover();renderAnime();renderByType('movies-grid','Movie');renderByType('series-grid','Series');renderMyList();renderSettings();renderCalendar();}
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
      var play=document.createElement('button');play.type='button';play.className='btn btn-light btn-small';play.textContent='PLAY IN ANIMORA';play.addEventListener('click',function(){playMedia({id:item.id,title:item.name,type:isSeries?'Series':'Movie',poster:item.logo||''},item.url,item.name);});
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
    var sub=$(subtitleId),audio=$(audioId);
    if(sub){
      sub.innerHTML='';var tracks=video.textTracks,available=[];if(tracks){for(var i=0;i<tracks.length;i++)available.push({label:tracks[i].label||tracks[i].language||('Track '+(i+1)),track:tracks[i]});}
      if(!available.length){var o=document.createElement('option');o.textContent='Unavailable';sub.appendChild(o);sub.disabled=true;}
      else{sub.disabled=false;var off=document.createElement('option');off.value='-1';off.textContent='Off';sub.appendChild(off);available.forEach(function(x,i){var op=document.createElement('option');op.value=String(i);op.textContent=x.label;sub.appendChild(op);});}
      sub.onchange=function(){available.forEach(function(x,i){x.track.mode=String(i)===sub.value?'showing':'disabled';});};
    }
    if(audio){
      audio.innerHTML='';var ats=video.audioTracks,arr=[];if(ats&&ats.length){for(var j=0;j<ats.length;j++)arr.push(ats[j]);}
      if(!arr.length){var def=document.createElement('option');def.textContent='Default';audio.appendChild(def);audio.disabled=true;}
      else{audio.disabled=false;arr.forEach(function(track,i){var op=document.createElement('option');op.value=String(i);op.textContent=track.label||track.language||('Track '+(i+1));audio.appendChild(op);});audio.onchange=function(){for(var k=0;k<arr.length;k++)arr[k].enabled=String(k)===audio.value;};}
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
    partyActive=true;$('party-button').textContent='STOP PARTY SYNC';$('party-note').classList.remove('hidden');sendPartySync('play');notify('Party sync is active in this browser. Open ANIMORA in another tab to test it.');
  }
  function sendPartySync(action){
    if(!partyActive||!partyChannel||syncingParty||!currentMedia)return;var video=$('media-video');
    partyChannel.postMessage({type:'sync',state:action,url:currentMedia.url,id:currentMedia.id,name:currentMedia.name,time:video.currentTime||0});
  }

  document.querySelectorAll('[data-view]').forEach(function(button){button.addEventListener('click',function(){setView(button.dataset.view);});});
  document.addEventListener('click',function(event){
    var itemButton=event.target.closest('[data-item-id]');if(itemButton){openDetail(itemButton.dataset.itemId);return;}
    var resume=event.target.closest('[data-resume-id]');if(resume){resumeHistory(resume.dataset.resumeId);return;}
    var genre=event.target.closest('[data-genre]');if(genre){$('anime-chips').querySelectorAll('.chip').forEach(function(c){c.classList.toggle('selected',c===genre);});var g=genre.dataset.genre;fillGrid('anime-grid',allItems().filter(function(x){return x.type==='Anime'&&(g==='all'||(x.genres||[]).indexOf(g)!==-1);}));return;}
    var cat=event.target.closest('[data-channel-category]');if(cat){selectedChannelCategory=cat.dataset.channelCategory;renderChannels();return;}
    var collection=event.target.closest('[data-collection]');if(collection){activeCollection=collection.dataset.collection;renderMyList();return;}
    var close=event.target.closest('[data-close-modal]');if(close){closeModals();return;}
  });
  document.querySelectorAll('.modal-backdrop').forEach(function(backdrop){backdrop.addEventListener('click',function(e){if(e.target===backdrop)closeModals();});});
  $('global-search-input').addEventListener('input',function(){$('discover-search').value=this.value;setView('discover');applyDiscoverFilters();});
  $('global-search-input').addEventListener('focus',function(){if(this.value){$('discover-search').value=this.value;setView('discover');}});
  $('discover-search').addEventListener('input',applyDiscoverFilters);
  ['type-filter','genre-filter','year-filter'].forEach(function(id){$(id).addEventListener('change',applyDiscoverFilters);});
  $('clear-filters').addEventListener('click',function(){$('discover-search').value='';$('global-search-input').value='';$('type-filter').value='all';$('genre-filter').value='all';$('year-filter').value='all';applyDiscoverFilters();});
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
  $('empty-live-import').addEventListener('click',importPlaylistFile);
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
    var url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='animora-profile.json';a.click();URL.revokeObjectURL(url);notify('Profile data exported.');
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
  function renderInit(){restorePlaylistLibrary();renderAll();renderChannels();renderSourceManager();setView('home');var params=new URLSearchParams(window.location.search);if(params.get('view')==='live')setView('live');}
  applyPreferences();renderInit();loadCatalogArtwork();
})();