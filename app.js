(function(){
"use strict";
var channels=[],playlistChannels=[],providerChannels=[],playlistSources=[],category="All",selected=null,provider=null,providerCreds=null,providerCategories={live:[],vod:[],series:[]},media=[{id:"jjk",name:"Jujutsu Kaisen",kind:"Anime",year:"2020",initial:"呪",tone:"red",desc:"Available through your connected authorized provider."},{id:"solo",name:"Solo Leveling",kind:"Anime",year:"2024",initial:"SL",tone:"purple",audio:"ENGLISH DUB",rating:"Odysee · Episode 1",providerUrl:"https://odysee.com/@AnimatonKing:4/getvid-(2):d%20upside%201",sourceName:"Odysee",desc:"English-dub Episode 1. Opens the supplied Odysee upload."},{id:"pokemon-movie",name:"Pokémon: The First Movie",kind:"Anime",year:"1998",initial:"P",tone:"gold",audio:"ENGLISH DUB",rating:"Check content rating",providerUrl:"https://www.hoopladigital.com/collection/english-dubbed-anime/119480",sourceName:"Hoopla",desc:"Listed in Hoopla’s English-dubbed anime collection."},{id:"digimon",name:"Digimon Adventure",kind:"Anime",year:"1999",initial:"D",tone:"blue",audio:"ENGLISH DUB",rating:"Check content rating",providerUrl:"https://www.hoopladigital.com/collection/english-dubbed-anime/119480",sourceName:"Hoopla",desc:"Season 1 is listed as English dubbed on Hoopla."},{id:"yugioh",name:"Yu-Gi-Oh!",kind:"Anime",year:"2000",initial:"Y",tone:"purple",audio:"ENGLISH DUB",rating:"Check content rating",providerUrl:"https://www.hoopladigital.com/collection/english-dubbed-anime/119480",sourceName:"Hoopla",desc:"Season 1 is listed in Hoopla’s English-dubbed anime collection."},{id:"one-piece",name:"One Piece",kind:"Anime",year:"1999–",initial:"OP",tone:"gold",audio:"ENGLISH DUB ONLY",rating:"Dub source",sourceName:"AnimeWatch",desc:"Season-style episode guide. Choose English dub on the source page where available."}, {id:"bleach",name:"Bleach",kind:"Anime",year:"2004–2026",initial:"BLEACH",tone:"blue",audio:"ENGLISH DUB",rating:"Official streaming",sourceName:"Hulu",desc:"Original series and Thousand-Year Blood War guide. Official US streaming page."}]
var soloEpisodes=[
{number:1,url:"https://www.sololevelingseason2.com/2025/01/solo-leveling-episode-1-english-dub.html",source:"Third-party page"},
{number:2,url:"https://www.sololevelingseason2.com/2025/01/solo-leveling-episode-2-english.html",source:"Third-party page"},
{number:3,url:"https://www.sololevelingseason2.com/2025/01/solo-leveling-episode-3-english-dub.html",source:"Third-party page"},
{number:4,url:"https://www.sololevelingseason2.com/2025/01/solo-leveling-episode-4-english-dub.html",source:"Third-party page"},
{number:5,url:"https://www.sololevelingseason2.com/2025/01/solo-leveling-episode-5-english-dub.html",source:"Third-party page"},
{number:6,url:"https://www.sololevelingseason2.com/2025/01/solo-leveling-episode-6-english.html",source:"Third-party page"},
{number:7,url:"https://www.sololevelingseason2.com/2025/01/solo-leveling-episode-7-english-dub.html",source:"Third-party page"},
{number:8,url:"https://www.sololevelingseason2.com/2025/01/solo-leveling-episode-8-english-dub.html",source:"Third-party page"},
{number:9,url:"https://www.sololevelingseason2.com/2025/01/solo-leveling-episode-9-english-dub.html",source:"Third-party page"},
{number:10,url:"https://www.sololevelingseason2.com/2025/01/solo-leveling-episode-10-english-dub.html",source:"Third-party page"},
{number:11,url:"https://www.sololevelingseason2.com/2025/01/solo-leveling-episode-11-english-dub.html",source:"Third-party page"},
{number:12,url:"https://www.sololevelingseason2.com/2025/01/solo-leveling-episode-12-english-dub.html",source:"Third-party page"}];var soloSeason2Episodes=[{"number":1,"url":"https://www.sololevelingseason2.com/2025/01/solo-leveling-season-2-episode-1-eng.html","source":"Third-party page"},{"number":2,"url":"https://www.sololevelingseason2.com/2025/01/solo-leveling-season-2-episode-2-eng-sub.html","source":"Third-party page"},{"number":3,"url":"https://www.sololevelingseason2.com/2025/01/solo-leveling-season-2-episode-3-english-subbed.html","source":"Third-party page"},{"number":4,"url":"https://www.sololevelingseason2.com/2025/01/solo-leveling-season-2-episode-4-english.html","source":"Third-party page"},{"number":5,"url":"https://www.sololevelingseason2.com/2025/01/solo-leveling-season-2-episode-5-eng.html","source":"Third-party page"},{"number":6,"url":"https://www.sololevelingseason2.com/2025/02/solo-leveling-season-2-episode-6-english.html","source":"Third-party page"},{"number":7,"url":"https://www.sololevelingseason2.com/2025/02/solo-leveling-season-2-episode-7-eng.html","source":"Third-party page"},{"number":8,"url":"https://www.sololevelingseason2.com/2025/02/solo-leveling-season-2-episode-8-english-sub.html","source":"Third-party page"},{"number":9,"url":"https://www.sololevelingseason2.com/2025/02/solo-leveling-season-2-episode-9-eng-sub.html","source":"Third-party page"},{"number":10,"url":"https://www.sololevelingseason2.com/2025/03/solo-leveling-season-2-episode-10-english.html","source":"Third-party page"},{"number":11,"url":"https://www.sololevelingseason2.com/2025/10/solo-leveling-season-2-episode-11-eng-sub.html","source":"Third-party page"},{"number":12,"url":"https://www.sololevelingseason2.com/2025/11/solo-leveling-season-2-episode-12-english.html","source":"Third-party page"},{"number":13,"url":"https://www.sololevelingseason2.com/2025/11/solo-leveling-season-2-episode-13-english.html","source":"Third-party page"}];
var activeView="home",currentUrl="",recentItem=null;
var jjkEpisodes=[{"number":1,"url":"https://drive.google.com/file/d/1-gzkX3g1uOBO7VIDZrDn3BQXOEWKWQuM/view"},{"number":2,"url":"https://drive.google.com/file/d/1lbd0WDaCAfILZh6KNvp5v7ybj4wCZNv7/view"},{"number":3,"url":"https://drive.google.com/file/d/1Pc1IS4P1XSSK8nHykEmKMI62TRE2u2ME/view"},{"number":4,"url":"https://drive.google.com/file/d/1krlsytMsDMa6oeUJdvd_vrRj8rNN7OYu/view"},{"number":5,"url":"https://drive.google.com/file/d/1nsrF9TYEmwXzmAGSTlRqKD5BsyPcKzyN/view"},{"number":6,"url":"https://drive.google.com/file/d/1NRKr-sqdVuv-Mv1UpwowHOeJykwox_AN/view"},{"number":7,"url":"https://drive.google.com/file/d/1VxzDrXKB-OPibQAHlMZTrI9A2AJZxdXS/view"},{"number":8,"url":"https://drive.google.com/file/d/1RKbzpBoFa-TXaJ0ULmPkNrXropFSM2HB/view"},{"number":9,"url":"https://drive.google.com/file/d/1jdMorrNIUXC4lCnUKmbBblkLuOK2CnPc/view"},{"number":10,"url":"https://drive.google.com/file/d/1_jXKGMXE1iMRqXVMq-xslI1NOYUHG9n8/view"},{"number":11,"url":"https://drive.google.com/file/d/1oAm5hRpWPEW_Xz-jRuGuPWFM8lc-6qU/view"},{"number":12,"url":"https://drive.google.com/file/d/1SO-Irr557UIWxf_otvxJ3DXU5ijDhIlJ/view"},{"number":13,"url":"https://drive.google.com/file/d/1cMHBLHeZIExD7ycKJ2_cKoWDmY5oHupM/view"},{"number":14,"url":"https://drive.google.com/file/d/1eQhWkAF289v_6VI7SZ2agXJE-gr8rWeU/view"},{"number":15,"url":"https://drive.google.com/file/d/1PxEnaR4-pIjRAuU6eqY6h8bTK2j-CPiZ/view"},{"number":16,"url":"https://drive.google.com/file/d/1wtM1epoqmGLA1NEz6p_CowoVwUV-tdd3/view"},{"number":17,"url":"https://drive.google.com/file/d/1mviA7Ss3_WP06Cfi9qm0yLvcBDiMTTf_/view"},{"number":18,"url":"https://drive.google.com/file/d/1LFiA_fR4pJRt5VS7CVkT_KlYoRqnU7E9/view"},{"number":19,"url":"https://drive.google.com/file/d/1TGuJlLasdJ44Q0p23vQKpq4IjvjWkXds/view"},{"number":20,"url":"https://drive.google.com/file/d/1cWzGlGX3fLSGYKIb3w280cv6aHyI7ZHj/view"},{"number":21,"url":"https://drive.google.com/file/d/1TNmN3GcPtG5Nh8agqLLybWdlXWmV4YAI/view"},{"number":22,"url":"https://drive.google.com/file/d/1hGsLPV2HVo30uxZYvIkVoWf5VcvL-Zy6/view"},{"number":23,"url":"https://drive.google.com/file/d/1r0bYF72DZ_jLTIOZUPn0Uk-pxraVoy71/view"}];
var $=function(id){return document.getElementById(id)};
function notify(msg){var t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(notify.timer);notify.timer=setTimeout(function(){t.classList.remove("show")},2600)}
function parseM3U(raw){var out=[],meta=null;raw.split(/\r?\n/).forEach(function(line){line=line.trim();if(!line)return;if(line.indexOf("#EXTINF:")===0){var name=line.split(",").slice(1).join(",").trim()||"Untitled";var attr=function(key){var m=line.match(new RegExp(key+"=\"([^\"]*)\""));return m?m[1]:""};meta={name:name,group:attr("group-title")||"Other",logo:attr("tvg-logo"),id:attr("tvg-id")}}else if(line[0]!=="#"&&meta){out.push({name:meta.name,group:meta.group,url:line,logo:meta.logo,id:meta.id});meta=null}});return out}

function refreshAllChannels(){channels=playlistChannels.concat(providerChannels);category="All";renderCategories();renderChannels($(" search-input".trim()).value);updateSourceStatus()}
function updateSourceStatus(){var count=playlistSources.length+(providerCreds?1:0);$(" source-status".trim()).textContent=count?count+" SOURCE"+(count===1?"":"S"):"NO PLAYLIST";$(" source-status".trim()).classList.toggle("ready",count>0)}
function renderSources(){var box=$(" source-list".trim());if(!box)return;box.innerHTML="";if(!playlistSources.length){box.innerHTML='<p class="hint">No M3U sources added yet.</p>';return}playlistSources.forEach(function(source){var row=document.createElement("div");row.className="source-row";var info=document.createElement("div");info.className="source-info";var title=document.createElement("b");title.textContent=source.name;var meta=document.createElement("small");meta.textContent=source.channels.length+" channels · "+source.url;info.appendChild(title);info.appendChild(meta);var remove=document.createElement("button");remove.className="outline source-remove";remove.textContent="REMOVE";remove.addEventListener("click",function(){playlistSources=playlistSources.filter(function(s){return s.id!==source.id});rebuildPlaylistChannels();renderSources();refreshAllChannels();notify("Playlist removed.")});row.appendChild(info);row.appendChild(remove);box.appendChild(row)})}
function rebuildPlaylistChannels(){playlistChannels=[];playlistSources.forEach(function(source){source.channels.forEach(function(c){playlistChannels.push(c)})})}
function addPlaylistSource(name,url,entries){if(!entries.length)throw new Error("No playable entries were found in that playlist.");if(url&&playlistSources.some(function(s){return s.url===url}))throw new Error("That playlist is already added.");var id="src-"+Date.now()+"-"+Math.random().toString(36).slice(2,7);var tagged=entries.map(function(c){return Object.assign({},c,{sourceId:id,sourceName:name,group:c.group||"Other"})});playlistSources.push({id:id,name:name,url:url||"Local file",channels:tagged});rebuildPlaylistChannels();renderSources();refreshAllChannels();notify(entries.length+" channels added from "+name)}
async function loadPlaylistUrl(url,name){url=url.trim();if(!(url.indexOf("http://")===0||url.indexOf("https://")===0))throw new Error("Use a full http:// or https:// playlist URL.");var response=await fetch(url,{cache:"no-store"});if(!response.ok)throw new Error("Playlist returned HTTP "+response.status);var entries=parseM3U(await response.text());if(!entries.length)throw new Error("No M3U channels found. Check that the URL points directly to a playlist.");addPlaylistSource(name||"Playlist "+(playlistSources.length+1),url,entries)}

function renderCategories(){var groups=["All"].concat(Array.from(new Set(channels.map(function(c){return c.group}))).sort());var tabs=$("category-tabs");tabs.innerHTML="";groups.forEach(function(g){var b=document.createElement("button");b.textContent=g.toUpperCase();b.dataset.category=g;b.className=g===category?"selected":"";b.addEventListener("click",function(){category=g;renderCategories();renderChannels()});tabs.appendChild(b)})}
function renderChannels(query){var list=$("channel-list");list.innerHTML="";var filtered=channels.filter(function(c){return(category==="All"||c.group===category)&&(!query||(c.name+" "+c.group).toLowerCase().includes(query.toLowerCase()))});if(!filtered.length){list.innerHTML='<div class="empty-guide"><div class="empty-icon">▤</div><h3>'+(channels.length?"No matches":"Your guide is empty")+'</h3><p>'+(channels.length?"Try another search or category.":"Import an authorized M3U playlist to load your channels.")+'</p><button class="solid" id="list-import">IMPORT PLAYLIST</button></div>';var b=$("list-import");if(b)b.addEventListener("click",pickPlaylist);return}filtered.forEach(function(c,i){var b=document.createElement("button");b.className="channel-row"+(selected===c?" selected":"");b.innerHTML='<span class="channel-num"></span><span class="channel-logo"></span><span class="channel-meta"><span class="channel-name"></span><span class="channel-group"></span></span><span class="channel-type">PLAY</span>';b.querySelector(".channel-num").textContent=String(i+1).padStart(2,"0");b.querySelector(".channel-logo").textContent=(c.name.match(/[A-Za-z0-9]/)||["TV"])[0].toUpperCase();b.querySelector(".channel-name").textContent=c.name;b.querySelector(".channel-group").textContent=c.group;b.addEventListener("click",function(){playChannel(c)});list.appendChild(b)})}
function playChannel(c){selected=c;recentItem={name:c.name,kind:c.group||"Live TV",url:c.url,initial:(c.name.match(/[A-Za-z0-9]/)||["TV"])[0].toUpperCase()};currentUrl=c.url;$("video-player").src=c.url;$("video-player").load();$("player-placeholder").classList.add("hidden");$("now-title").textContent=c.name;$("now-subtitle").textContent=c.group+" · "+c.url.split("?")[0].split("/").pop();renderChannels($("search-input").value);var p=$("video-player").play();if(p&&p.catch)p.catch(function(){notify("Stream loaded. Press play if playback did not start.")})}
function pickPlaylist(){$("playlist-file").click()}
function apiUrl(action,extra){var c=providerCreds;if(!c)return "";var q="username="+encodeURIComponent(c.username)+"&password="+encodeURIComponent(c.password);if(action)q+="&action="+encodeURIComponent(action);if(extra)q+="&"+extra;return c.server.replace(/\/$/,"")+"/player_api.php?"+q}
async function apiGet(action,extra){var response=await fetch(apiUrl(action,extra),{cache:"no-store"});if(!response.ok)throw new Error("Provider returned HTTP "+response.status);return response.json()}
function addProviderMedia(items,kind){return (Array.isArray(items)?items:[]).map(function(x){var name=x.name||x.title||"Untitled";var id=x.stream_id||x.series_id||x.id;if(!id)return null;var ext=(x.container_extension||"mp4").replace(/[^a-z0-9]/gi,"")||"mp4";var url=kind==="Movie"?providerCreds.server.replace(/\/$/,"")+"/movie/"+encodeURIComponent(providerCreds.username)+"/"+encodeURIComponent(providerCreds.password)+"/"+id+"."+ext:kind==="Series"?providerCreds.server.replace(/\/$/,"")+"/series/"+encodeURIComponent(providerCreds.username)+"/"+encodeURIComponent(providerCreds.password)+"/"+id+"."+ext:"";return {id:"provider-"+kind+"-"+id,name:name,kind:kind,year:String(x.year||x.releaseDate||"").slice(0,4),initial:name.slice(0,2).toUpperCase(),tone:kind==="Anime"?"purple":kind==="Movie"?"blue":"gold",url:url,category_id:String(x.category_id||""),desc:x.plot||""}}).filter(Boolean)}
async function connectXtream(){
 var server=$("xtream-server").value.trim().replace(/\/$/,""),username=$("xtream-user").value.trim(),password=$("xtream-pass").value;
 if(!server||!username||!password){notify("Enter the server, username, and password.");return}
 if(!/^https?:\/\//i.test(server))server="https://"+server;
 providerCreds={server:server,username:username,password:password};
 $("xtream-connect").disabled=true;$("xtream-connect").textContent="CONNECTING…";
 try{
  var auth=await apiGet("", "");
  if(!auth||auth.user_info&&auth.user_info.auth===0)throw new Error("Login rejected. Check the details with your provider.");
  var results=await Promise.allSettled([apiGet("get_live_categories"),apiGet("get_vod_categories"),apiGet("get_series_categories"),apiGet("get_live_streams"),apiGet("get_vod_streams"),apiGet("get_series")]);
  function val(i){return results[i].status==="fulfilled"&&Array.isArray(results[i].value)?results[i].value:[]}
  providerCategories={live:val(0),vod:val(1),series:val(2)};
  providerChannels=val(3).map(function(x){return {name:x.name||"Live channel",group:(providerCategories.live.find(function(c){return String(c.category_id)===String(x.category_id)})||{}).category_name||"Live TV",url:providerCreds.server.replace(/\/$/,"")+"/live/"+encodeURIComponent(username)+"/"+encodeURIComponent(password)+"/"+x.stream_id+"."+(x.container_extension||"m3u8"),logo:x.stream_icon||"",id:String(x.stream_id),sourceName:"Xtream provider"}}).filter(function(x){return x.url});
  channels=playlistChannels.concat(providerChannels);
  var movies=addProviderMedia(val(4),"Movie"),series=addProviderMedia(val(5),"Series");
  var animeWords=/anime|animation|cartoon|jujutsu|kaisen|solo leveling/i;
  function classify(items,cats,kind){return items.map(function(m){var cat=(cats.find(function(c){return String(c.category_id)===m.category_id})||{}).category_name||"";m.kind=animeWords.test(m.name+" "+cat)?"Anime":kind;return m})}
  media=media.filter(function(m){return !m.id||!m.id.startsWith("provider-")});
  media=media.concat(classify(movies,providerCategories.vod,"Movie"),classify(series,providerCategories.series,"Series"));
  $("source-status").textContent="PROVIDER CONNECTED";$("source-status").classList.add("ready");
  $("xtream-status").textContent="Connected · "+channels.length+" live · "+movies.length+" movies · "+series.length+" series";
  $("xtream-disconnect").classList.remove("hidden");
  category="All";renderCategories();renderChannels();updateSourceStatus();notify("Provider connected. Content loaded.");showView("live");
 }catch(err){providerCreds=null;$("xtream-status").textContent="Connection failed: "+(err.message||"Could not reach provider. The server may block browser requests (CORS).");notify("Could not connect to provider.");}
 finally{$("xtream-connect").disabled=false;$("xtream-connect").textContent="CONNECT"}
}
function disconnectXtream(){providerCreds=null;providerChannels=[];channels=playlistChannels.slice();media=media.filter(function(m){return !m.id||!m.id.startsWith("provider-")});$("xtream-pass").value="";$("xtream-status").textContent="Disconnected. Credentials cleared from this session.";$("xtream-disconnect").classList.add("hidden");$("source-status").textContent="NO PLAYLIST";$("source-status").classList.remove("ready");renderCategories();renderChannels();updateSourceStatus();notify("Provider disconnected.")}
function showView(view){activeView=view;document.querySelectorAll(".rail-btn").forEach(function(b){b.classList.toggle("active",b.dataset.view===view)});$("home-view").classList.toggle("hidden",view!=="home");$("live-view").classList.toggle("hidden",view!=="live");$("library-view").classList.toggle("hidden",!["anime","movies","shows","favorites"].includes(view));$("settings-view").classList.toggle("hidden",view!=="settings");var names={home:"HOME",live:"LIVE TELEVISION",anime:"ANIME LIBRARY",movies:"MOVIE LIBRARY",shows:"TV SERIES",favorites:"SAVED MEDIA",settings:"SETTINGS"};$("view-title").textContent=names[view]||"STREAMX";if(view==="home")renderHome();var animePanel=$("anime-source-panel");if(animePanel)animePanel.classList.toggle("hidden",view!=="anime");var onePieceFeature=$("one-piece-feature");if(onePieceFeature)onePieceFeature.classList.toggle("hidden",view!=="anime");if(view!=="live"&&view!=="settings"&&view!=="home"){var info={anime:["ENGLISH DUB COLLECTION","Anime","English-dub catalog. Playback requires a source from a service you are authorized to use."],movies:["YOUR MOVIE LIBRARY","Movies","Connect a legitimate provider or add your own media source."],shows:["YOUR SERIES LIBRARY","TV Series","Connect a legitimate provider or add your own media source."],favorites:["YOUR SAVED TITLES","Favorites","Your saved titles will appear here."]}[view];$("library-kicker").textContent=info[0];$("library-title").textContent=info[1];$("library-desc").textContent=info[2];renderMedia()}window.scrollTo(0,0)}
function renderMedia(query){var grid=$("poster-grid");var episodePanel=$("episode-panel");if(episodePanel)episodePanel.classList.add("hidden");grid.classList.remove("hidden");grid.innerHTML="";var list=media.filter(function(m){return(activeView==="anime"?m.kind==="Anime":activeView==="movies"?m.kind==="Movie":activeView==="shows"?m.kind==="Series":true)&&(!query||(m.name+" "+m.kind).toLowerCase().includes(query.toLowerCase()))});if(activeView==="favorites")list=[];if(!list.length){grid.innerHTML='<div class="setting-block"><h2>Nothing in this section yet</h2><p>Catalog entries are not video files. Add a compatible, authorized source to make content playable.</p></div>';return}list.forEach(function(m){var b=document.createElement("button");b.className="poster";b.innerHTML='<div class="poster-art '+m.tone+'"><span class="poster-initial"></span></div><div class="poster-info"><b></b><small></small><span class="dub"></span><span class="rating"></span></div>';b.querySelector(".poster-initial").textContent=m.initial;b.querySelector("b").textContent=m.name;b.querySelector("small").textContent=m.kind+" · "+m.year;var dub=b.querySelector(".dub");if(m.audio){dub.textContent=m.audio}else{dub.remove()}var rating=b.querySelector(".rating");if(m.rating){rating.textContent=m.rating+" · "+(m.sourceName||"Provider")}else{rating.remove()}b.addEventListener("click",function(){if(m.id==="jjk"){openJjkEpisodes();return}if(m.id==="solo"){openSoloEpisodes();return}if(m.id==="one-piece"){openOnePieceGuide();return}if(m.id==="bleach"){openBleachGuide();return}if(m.providerUrl){window.open(m.providerUrl,"_blank","noopener,noreferrer");return}if(m.url){playChannel({name:m.name,group:m.kind,url:m.url});showView("live")}else notify(m.name+": waiting for a matching provider stream.")});grid.appendChild(b)})}

function openJjkEpisodes(){var grid=$("poster-grid"),panel=$("episode-panel"),viewer=$("drive-viewer"),list=$("episode-list");viewer.classList.add("hidden");grid.classList.add("hidden");panel.classList.remove("hidden");list.innerHTML="";jjkEpisodes.forEach(function(ep){var b=document.createElement("button");b.type="button";b.className="episode-link";var label=document.createElement("span");label.textContent="EPISODE "+String(ep.number).padStart(2,"0");var arrow=document.createElement("span");arrow.textContent="WATCH ▶";b.appendChild(label);b.appendChild(arrow);b.addEventListener("click",function(){openDriveEpisode(ep)});list.appendChild(b)})}

var bleachSeasons=[
{name:"The Substitute",range:"1–20",type:"MAIN + MIXED"},
{name:"Soul Society: The Entry",range:"21–41",type:"MAIN + MIXED"},
{name:"Soul Society: The Rescue",range:"42–63",type:"MAIN + MIXED"},
{name:"The Bount",range:"64–91",type:"FILLER"},
{name:"The Assault",range:"92–109",type:"FILLER"},
{name:"The Arrancar",range:"110–131",type:"MAIN + FILLER"},
{name:"Hueco Mundo Sneak Entry",range:"132–151",type:"MAIN + FILLER"},
{name:"The Fierce Fight",range:"152–167",type:"MAIN STORY"},
{name:"The New Captain Shūsuke Amagai",range:"168–189",type:"FILLER"},
{name:"Arrancar vs. Shinigami",range:"190–205",type:"MAIN + FILLER"},
{name:"The Past",range:"206–212",type:"MAIN + MIXED"},
{name:"Battle in Karakura",range:"213–229",type:"MAIN + FILLER"},
{name:"Zanpakutō: The Alternate Tale",range:"230–265",type:"FILLER"},
{name:"The Fall of the Espada",range:"266–316",type:"MAIN + FILLER"},
{name:"Gotei 13 Invading Army",range:"317–342",type:"FILLER"},
{name:"The Lost Agent",range:"343–366",type:"MAIN + MIXED"}
];
function openBleachGuide(){
 var grid=$("poster-grid"),panel=$("episode-panel"),viewer=$("drive-viewer"),list=$("episode-list");
 viewer.classList.add("hidden");grid.classList.add("hidden");panel.classList.remove("hidden");
 var one=$("onepiece-season-switcher");if(one)one.classList.add("hidden");
 var solo=$("solo-season-switcher");if(solo)solo.classList.add("hidden");
 panel.querySelector(".kicker").textContent="BLEACH · ENGLISH DUB GUIDE";
 panel.querySelector("h2").textContent="Choose an arc";
 list.innerHTML="";
 var intro=document.createElement("div");intro.className="bleach-guide-intro";
 var copy=document.createElement("p");copy.textContent="The original Bleach series has 366 episodes across 16 season groups. Thousand-Year Blood War is a separate sequel series.";
 var watch=document.createElement("a");watch.className="solid bleach-watch";watch.href="https://www.hulu.com/series/bleach-0c265948-3450-40ad-89b4-883af457f36d";watch.target="_blank";watch.rel="noopener noreferrer";watch.textContent="WATCH BLEACH ON HULU ↗";
 intro.appendChild(copy);intro.appendChild(watch);list.appendChild(intro);
 var rows=document.createElement("div");rows.className="bleach-arc-list";
 bleachSeasons.forEach(function(arc,i){
  var row=document.createElement("div");row.className="bleach-arc-row";
  var name=document.createElement("b");name.textContent="S"+String(i+1).padStart(2,"0")+" · "+arc.name;
  var range=document.createElement("span");range.textContent="EPISODES "+arc.range;
  var type=document.createElement("small");type.textContent=arc.type;
  row.appendChild(name);row.appendChild(range);row.appendChild(type);rows.appendChild(row);
 });
 list.appendChild(rows);
 var tybw=document.createElement("div");tybw.className="bleach-tybw";
 var tybwTitle=document.createElement("b");tybwTitle.textContent="BLEACH: THOUSAND-YEAR BLOOD WAR";
 var tybwCopy=document.createElement("p");tybwCopy.textContent="The sequel series, split into four parts. Its English dub is also available through Hulu in the US.";
 var tybwLink=document.createElement("a");tybwLink.href="https://www.hulu.com/series/0c265948-3450-40ad-89b4-883af457f36d";tybwLink.target="_blank";tybwLink.rel="noopener noreferrer";tybwLink.textContent="OPEN OFFICIAL SERIES PAGE ↗";
 tybw.appendChild(tybwTitle);tybw.appendChild(tybwCopy);tybw.appendChild(tybwLink);list.appendChild(tybw);
 window.scrollTo(0,0);
}

var onePieceSeasons=[
{name:"East Blue",range:"1–61",start:1,end:61,arcs:"Romance Dawn · Orange Town · Syrup Village · Baratie · Arlong Park · Loguetown"},
{name:"Arabasta",range:"62–135",start:62,end:135,arcs:"Reverse Mountain · Whisky Peak · Little Garden · Drum Island · Alabasta · Post-Alabasta"},
{name:"Sky Island",range:"136–206",start:136,end:206,arcs:"Goat Island · Ruluka Island · Jaya · Skypiea · G-8"},
{name:"Water 7",range:"207–325",start:207,end:325,arcs:"Long Ring Long Land · Water 7 · Enies Lobby · Post-Enies Lobby"},
{name:"Thriller Bark",range:"326–384",start:326,end:384,arcs:"Ice Hunter · Thriller Bark · Spa Island"},
{name:"Summit War",range:"385–516",start:385,end:516,arcs:"Sabaody Archipelago · Amazon Lily · Impel Down · Marineford · Post-War"},
{name:"Fish-Man Island",range:"517–574",start:517,end:574,arcs:"Return to Sabaody · Fish-Man Island"},
{name:"Punk Hazard",range:"575–625",start:575,end:625,arcs:"Z’s Ambition · Punk Hazard"},
{name:"Dressrosa",range:"626–746",start:626,end:746,arcs:"Caesar Retrieval · Dressrosa"},
{name:"Zou",range:"747–782",start:747,end:782,arcs:"Silver Mine · Zou"},
{name:"Whole Cake Island",range:"783–889",start:783,end:889,arcs:"Whole Cake Island · Levely"},
{name:"Wano",range:"890–1085",start:890,end:1085,arcs:"Wano Country"},
{name:"Final Saga",range:"1086–ongoing",start:1086,end:null,arcs:"Egghead · Elbaph"}
];
function renderOnePieceSeason(index){
 var panel=$("episode-panel"),list=$("episode-list"),switcher=$("onepiece-season-switcher"),s=onePieceSeasons[index];
 switcher.querySelectorAll("button").forEach(function(b){b.classList.toggle("active",Number(b.dataset.season)===index)});
 panel.querySelector(".kicker").textContent="ONE PIECE · ENGLISH DUB GUIDE";
 panel.querySelector("h2").textContent=s.name;
 list.innerHTML="";
 var first=s.start,last=s.end||1180;
 var summary=document.createElement("div");summary.className="onepiece-season-summary";
 var arc=document.createElement("p");arc.className="onepiece-arcs";arc.textContent=s.arcs;
 var count=document.createElement("b");count.textContent="EPISODES "+first+"–"+last;
 var note=document.createElement("small");note.textContent="Episode pages are listed individually. Open a page and choose one of its DUB servers; StreamX does not assume every server is available.";
 summary.appendChild(count);summary.appendChild(arc);summary.appendChild(note);list.appendChild(summary);
 var dubStatus=document.createElement("p");dubStatus.className="onepiece-dub-status";dubStatus.textContent="ENGLISH DUB · Each episode opens its AnimeWatch page. Select DUB (AniQore1 or AniQore2) there; do not select SUB.";list.appendChild(dubStatus);
 var links=document.createElement("div");links.className="onepiece-episode-grid";
 for(var n=first;n<=last;n++){
  var ep=document.createElement("a");ep.className="episode-link";
  ep.href="https://animes.watch/watch/one-piece-episode-"+n;
  ep.target="_blank";ep.rel="noopener noreferrer";
  var label=document.createElement("span");label.textContent="EPISODE "+String(n).padStart(4,"0");
  var action=document.createElement("span");action.textContent="OPEN DUB PAGE ↗";
  ep.appendChild(label);ep.appendChild(action);
  links.appendChild(ep);
 }
 list.appendChild(links);
}

function openOnePieceEpisode(number){
 var url="https://animes.watch/watch/one-piece-episode-"+number;
 var opened=window.open(url,"_blank");
 if(!opened){window.location.href=url;return}
 notify("Opened One Piece episode "+number+" on AnimeWatch. Choose a DUB server there; return to this tab for StreamX.")
}

function openOnePieceGuide(){
 var grid=$("poster-grid"),panel=$("episode-panel"),viewer=$("drive-viewer"),feature=$("one-piece-feature");
 if(feature)feature.classList.add("hidden");
 viewer.classList.add("hidden");grid.classList.add("hidden");panel.classList.remove("hidden");
 panel.querySelector(".kicker").textContent="ONE PIECE · EPISODE GUIDE";
 panel.querySelector("h2").textContent="Choose a season";
 var soloSwitch=$("solo-season-switcher");if(soloSwitch)soloSwitch.classList.add("hidden");
 var switcher=$("onepiece-season-switcher");
 if(!switcher){switcher=document.createElement("div");switcher.id="onepiece-season-switcher";switcher.className="season-switcher onepiece-season-switcher";onePieceSeasons.forEach(function(s,i){var b=document.createElement("button");b.type="button";b.className="season-button";b.dataset.season=String(i);b.textContent="S"+String(i+1).padStart(2,"0");b.title=s.name;b.addEventListener("click",function(){renderOnePieceSeason(i)});switcher.appendChild(b)});panel.querySelector(".episode-head").after(switcher)}
 switcher.classList.remove("hidden");renderOnePieceSeason(0);window.scrollTo(0,0);
}
function renderSoloEpisodes(season){var panel=$("episode-panel"),list=$("episode-list"),switcher=$("solo-season-switcher");panel.querySelector(".kicker").textContent="SOLO LEVELING · SEASON "+season;panel.querySelector("h2").textContent="Episodes";switcher.querySelectorAll("button").forEach(function(b){b.classList.toggle("active",b.dataset.season===String(season))});list.innerHTML="";var episodes=season===1?soloEpisodes:soloSeason2Episodes;episodes.forEach(function(ep){var b=document.createElement("button");b.type="button";b.className="episode-link";var label=document.createElement("span");label.textContent="EPISODE "+String(ep.number).padStart(2,"0");var arrow=document.createElement("span");arrow.textContent="OPEN ↗";b.appendChild(label);b.appendChild(arrow);b.addEventListener("click",function(){openSoloEpisode(ep,season)});list.appendChild(b)})}
function openSoloEpisodes(){var grid=$("poster-grid"),panel=$("episode-panel"),viewer=$("drive-viewer"),list=$("episode-list");viewer.classList.add("hidden");grid.classList.add("hidden");panel.classList.remove("hidden");var switcher=$("solo-season-switcher");if(!switcher){switcher=document.createElement("div");switcher.id="solo-season-switcher";switcher.className="season-switcher";[1,2].forEach(function(season){var b=document.createElement("button");b.type="button";b.className="season-button";b.dataset.season=String(season);b.textContent="SEASON "+season;b.addEventListener("click",function(){renderSoloEpisodes(season)});switcher.appendChild(b)});panel.querySelector(".episode-head").after(switcher)}renderSoloEpisodes(1)}
function openSoloEpisode(ep,season){var opened=window.open(ep.url,"_blank");if(!opened){window.location.href=ep.url;return}notify("Opened the original source page. Use its fullscreen control; return to this tab for StreamX.")}
function openDriveEpisode(ep){var panel=$("episode-panel"),viewer=$("drive-viewer"),frame=$("drive-frame"),title=$("drive-viewer-title"),fallback=$("drive-open-fallback");var match=ep.url.match(/\/file\/d\/([^/]+)/);if(!match){notify("This episode link is invalid.");return}var driveUrl="https://drive.google.com/file/d/"+match[1]+"/preview";panel.classList.add("hidden");viewer.classList.remove("hidden");viewer.classList.remove("solo-crop");title.textContent="Episode "+String(ep.number).padStart(2,"0");fallback.href=ep.url;fallback.textContent="Open in Google Drive ↗";viewer.querySelector(".drive-help").firstChild.textContent="If the video does not load, make sure the Google Drive file is shared with your account. ";frame.src=driveUrl;window.scrollTo(0,0)}
function closeDriveEpisode(){var frame=$("drive-frame");frame.src="about:blank";$("drive-viewer").classList.remove("solo-crop");$("drive-viewer").classList.add("hidden");$("episode-panel").classList.remove("hidden")}
var onePieceGuideButton=$("open-one-piece-guide");if(onePieceGuideButton)onePieceGuideButton.addEventListener("click",openOnePieceGuide);
$("episode-back").addEventListener("click",function(){var one=$("onepiece-season-switcher");if(one)one.classList.add("hidden");var solo=$("solo-season-switcher");if(solo)solo.classList.add("hidden");$("episode-panel").classList.add("hidden");$("drive-viewer").classList.add("hidden");$("poster-grid").classList.remove("hidden")});
$("viewer-back").addEventListener("click",closeDriveEpisode);
function renderHome(){
 var count=playlistSources.length+(providerCreds?1:0);
 $("home-source-count").textContent=count?count+" source"+(count===1?"":"s")+" connected":"No sources connected";
 var slot=$("home-resume-content");if(!slot)return;slot.innerHTML="";
 if(!recentItem){slot.innerHTML='<div class="resume-empty"><span>▶</span><div><b>Nothing playing yet</b><small>Choose a channel or title and it will show up here.</small></div></div>';return}
 var card=document.createElement("button");card.className="resume-card";
 var art=document.createElement("span");art.className="resume-art";art.textContent=recentItem.initial||"▶";
 var details=document.createElement("span");details.className="resume-details";
 var title=document.createElement("b");title.textContent=recentItem.name;
 var sub=document.createElement("small");sub.textContent=recentItem.kind+" · Recently selected";
 details.appendChild(title);details.appendChild(sub);var action=document.createElement("span");action.className="resume-play";action.textContent="▶";
 card.appendChild(art);card.appendChild(details);card.appendChild(action);
 card.addEventListener("click",function(){if(recentItem.url){playChannel({name:recentItem.name,group:recentItem.kind,url:recentItem.url});showView("live")}});
 slot.appendChild(card)
}
$("home-live").addEventListener("click",function(){showView("live")});
$("home-continue").addEventListener("click",function(){if(recentItem&&recentItem.url){playChannel({name:recentItem.name,group:recentItem.kind,url:recentItem.url});showView("live")}else{notify("Start watching something first.")}});
$("home-settings").addEventListener("click",function(){showView("settings")});
document.querySelectorAll("[data-home-view]").forEach(function(b){b.addEventListener("click",function(){showView(b.dataset.homeView)})});

$("xtream-connect").addEventListener("click",connectXtream);$("xtream-disconnect").addEventListener("click",disconnectXtream);

$(" playlist-file".trim()).addEventListener("change",function(e){var f=e.target.files&&e.target.files[0];if(!f)return;var r=new FileReader();r.onload=function(){try{addPlaylistSource(f.name,"",parseM3U(String(r.result||"")))}catch(err){notify(err.message)}};r.onerror=function(){notify("Could not read this playlist file.")};r.readAsText(f);e.target.value=""});
$(" playlist-add-url".trim()).addEventListener("click",async function(){var url=$(" playlist-url".trim()).value.trim();if(!url){notify("Paste a playlist URL first.");return}var b=$(" playlist-add-url".trim());b.disabled=true;b.textContent="LOADING…";try{await loadPlaylistUrl(url,$(" playlist-name".trim()).value.trim()||"Playlist "+(playlistSources.length+1));$(" playlist-url".trim()).value="";$(" playlist-name".trim()).value=""}catch(err){notify(err.message+" (Some hosts block browser access.)")}finally{b.disabled=false;b.textContent="ADD PLAYLIST"}});
document.querySelectorAll("[data-playlist-preset]").forEach(function(b){b.addEventListener("click",async function(){var url=b.dataset.url;if(playlistSources.some(function(s){return s.url===url})){notify("That playlist is already added.");return}b.disabled=true;var label=b.textContent;b.textContent="LOADING…";try{await loadPlaylistUrl(url,b.dataset.playlistPreset)}catch(err){notify(b.dataset.playlistPreset+": "+err.message+" (The host may block browser access.)")}finally{b.disabled=false;b.textContent=label}})});
$("empty-import").addEventListener("click",pickPlaylist);$("settings-import").addEventListener("click",pickPlaylist);$("add-media").addEventListener("click",pickPlaylist);
document.querySelectorAll(".rail-btn").forEach(function(b){b.addEventListener("click",function(){showView(b.dataset.view)})});
$("search-button").addEventListener("click",function(){$("search-wrap").classList.toggle("hidden");$("search-input").focus()});
$("search-input").addEventListener("input",function(e){if(activeView==="live")renderChannels(e.target.value);else renderMedia(e.target.value)});
document.addEventListener("keydown",function(e){if(e.key==="Escape"){$("search-wrap").classList.add("hidden")}});
renderCategories();renderChannels();showView("home");
})();