// places.json → index.html (Koreaseyo 지도 페이지, 한 장짜리) + koreaseyo-map.kml (구글 내 지도 가져오기용)
// 주소·이름은 고정, 페이지 안에서 달을 고른다 (처음엔 이번 달, 없으면 지난 달 중 가장 최근). 장소마다 month: "2027-01"
// end: "2027-01-01" 을 넣으면 그날(한국 시간)이 지나면 지도에서 숨긴다 (하루짜리 행사용)
// 실행: node build.mjs
import fs from "node:fs";
const P = JSON.parse(fs.readFileSync("places.json", "utf8")).filter((p) => p.lat);
const CATS = {
  event: { label: "Events", color: "#E0457B" },
  free: { label: "Free", color: "#1B9E5A" },
  indoor: { label: "Indoor", color: "#1B1BD6" },
  museum: { label: "Exhibitions", color: "#B7791F" },
  food: { label: "Food", color: "#E8590C" },
  sights: { label: "Sights", color: "#7048E8" },
  trip: { label: "Day trips", color: "#0B7285" },
  travel: { label: "Airport", color: "#5A5D78" },
};
const esc = (s = "") => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
// 지도 앱 버튼: 좌표가 아니라 등록된 장소 이름(place)으로 검색해야 장소 정보가 뜬다 (좌표만 넣으면 '핀 고정 위치'만 나옴)
const gmap = (p) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.gplace || p.place || p.ko)}`; // gplace: 구글에만 다른 이름이 필요할 때
// 네이버: 장소 이름 + 지도 중심(c=경도,위도)을 함께 넣어 근처 결과가 먼저 나오게
// nid: 네이버 장소 번호를 알면 검색 대신 그 장소를 바로 연다
const nmap = (p) => p.nid ? `https://map.naver.com/p/entry/place/${p.nid}` : `https://map.naver.com/p/search/${encodeURIComponent(p.place || p.ko)}?c=${p.lng},${p.lat},15,0,0,0,dh`;
const data = P.map((p) => ({ ...p, g: gmap(p), n: nmap(p) }));
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Koreaseyo Map · every place from our posts</title>
<meta name="description" content="Every place from Koreaseyo's posts on one map, month by month: events, free spots, food, palaces and day trips in Korea.">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
<style>
 :root{--cobalt:#1B1BD6;--ink:#10123A;--paper:#F7F7F5;--sun:#FFE14D;--mute:#5A5D78}
 *{box-sizing:border-box;margin:0;padding:0} body{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;background:var(--paper);color:var(--ink)}
 header{padding:20px 18px 12px;background:var(--cobalt);color:#fff} header b{font-size:14px;opacity:.85;letter-spacing:.04em}
 h1{font-size:26px;line-height:1.15;margin-top:6px} h1 mark{background:var(--sun);color:var(--ink);padding:0 .15em}
 header p{font-size:14px;opacity:.9;margin-top:8px}
 .months{display:flex;gap:8px;overflow-x:auto;padding:12px 14px 0;background:#fff} .mo{border:0;background:#f0f0f5;color:var(--ink);border-radius:10px;padding:8px 12px;font:inherit;font-weight:800;font-size:13px;white-space:nowrap;cursor:pointer} .mo.on{background:var(--ink);color:#fff}
 .chips{display:flex;gap:8px;overflow-x:auto;padding:12px 14px;background:#fff;position:sticky;top:0;z-index:1000;border-bottom:1px solid #e6e6ee}
 .chip{border:1.5px solid var(--c);color:var(--c);background:#fff;border-radius:999px;padding:7px 13px;font-weight:700;font-size:13px;white-space:nowrap;cursor:pointer}
 .chip.on{background:var(--c);color:#fff}
 #map{height:52vh;min-height:320px}
 ul{list-style:none;padding:10px 14px 40px} li{background:#fff;border-radius:14px;padding:14px;margin:10px 0;box-shadow:0 1px 3px rgba(16,18,58,.08)}
 .tag{display:inline-block;font-size:11px;font-weight:800;color:#fff;border-radius:6px;padding:3px 7px;margin-bottom:6px}
 li h3{font-size:17px} .ko{color:var(--mute);font-size:13px;margin-left:4px;font-weight:500}
 .note{font-size:14px;margin-top:6px;line-height:1.45} .meta{font-size:13px;color:var(--mute);margin-top:6px;line-height:1.5}
 .links{display:flex;gap:8px;margin-top:10px} .links a{flex:1;text-align:center;text-decoration:none;font-weight:700;font-size:13px;border-radius:10px;padding:9px 6px}
 .g{background:#e8f0fe;color:#1a56d6} .n{background:#e6f7ec;color:#03923e} .fly{background:#f0f0f5;color:var(--ink);border:0;cursor:pointer;font:inherit;font-weight:700;font-size:13px}
 footer{font-size:12px;color:var(--mute);padding:0 18px 30px;line-height:1.5} footer a{color:var(--cobalt)}
 .leaflet-popup-content{font-family:inherit;font-size:13px} .leaflet-popup-content b{font-size:14px}
</style></head><body>
<header><b>KOREASEYO MAP</b><h1><mark>Every place</mark><br>from our posts</h1>
<p>Tap a pin or a card. Open it in Google Maps or Naver Map (Naver works better for directions in Korea).</p></header>
<div class="months" id="months"></div><div class="chips" id="chips"></div>
<div id="map"></div>
<ul id="list"></ul>
<footer>Dates, hours and prices were checked against official sources in December 2026 and can change. Check before you go.<br>
Map data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors · <a href="koreaseyo-map.kml">Download for Google My Maps (KML)</a> · Follow <a href="https://www.instagram.com/koreaseyo/">@koreaseyo</a> · <a href="../">← All links</a></footer>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
const CATS=${JSON.stringify(CATS)};
const TODAY=new Date(Date.now()+9*36e5).toISOString().slice(0,10);
const P=${JSON.stringify(data)}.filter(p=>!p.end||TODAY<=p.end);
const map=L.map("map",{scrollWheelZoom:false});
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"}).addTo(map);
const esc=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const markers={};let active=new Set(Object.keys(CATS));
const MONTHS=[...new Set(P.map(p=>p.month))].sort();const NOW=TODAY.slice(0,7);
let month=MONTHS.includes(NOW)?NOW:(MONTHS.filter(m=>m<NOW).pop()||MONTHS[0]);
const mlabel=m=>new Date(m+"-01T00:00:00").toLocaleString("en-US",{month:"long",year:"numeric"});
const mbox=document.getElementById("months");
[...MONTHS].reverse().concat(["all"]).forEach(m=>{const b=document.createElement("button");b.className="mo"+(m===month?" on":"");b.textContent=m==="all"?"All months":mlabel(m);
 b.onclick=()=>{month=m;[...mbox.children].forEach(x=>x.classList.toggle("on",x===b));render();};mbox.appendChild(b);});
P.forEach(p=>{const c=CATS[p.cat].color;
 markers[p.id]=L.circleMarker([p.lat,p.lng],{radius:9,color:"#fff",weight:2,fillColor:c,fillOpacity:1})
 .bindPopup("<b>"+esc(p.name)+"</b><br>"+esc(p.when||p.note)+"<br><a href='"+p.g+"' target='_blank'>Google Maps</a> · <a href='"+p.n+"' target='_blank'>Naver Map</a>");});
function render(){
 const list=document.getElementById("list");list.innerHTML="";const shown=[];
 P.forEach(p=>{const on=active.has(p.cat)&&(month==="all"||p.month===month);on?markers[p.id].addTo(map):markers[p.id].remove();if(!on)return;shown.push([p.lat,p.lng]);
  const li=document.createElement("li");const c=CATS[p.cat];
  li.innerHTML="<span class='tag' style='background:"+c.color+"'>"+c.label+"</span><h3>"+esc(p.name)+"<span class='ko'>"+esc(p.ko)+"</span></h3>"+
   "<p class='note'>"+esc(p.note)+"</p><p class='meta'>"+[p.when,p.price].filter(Boolean).map(esc).join(" · ")+(p.post?"<br>From our post: "+esc(p.post):"")+"</p>"+
   "<div class='links'><a class='g' href='"+p.g+"' target='_blank'>Google Maps</a><a class='n' href='"+p.n+"' target='_blank'>Naver Map</a><button class='fly'>Show on map</button></div>";
  li.querySelector(".fly").onclick=()=>{map.setView([p.lat,p.lng],15);markers[p.id].openPopup();window.scrollTo({top:document.getElementById("map").offsetTop-60,behavior:"smooth"});};
  list.appendChild(li);});
 const seoul=shown.filter(([a,b])=>a<37.75&&a>37.4&&b>126.8);
 if(seoul.length)map.fitBounds(seoul,{padding:[24,24]});}
const chips=document.getElementById("chips");
Object.entries(CATS).forEach(([k,c])=>{if(!P.some(p=>p.cat===k))return;const b=document.createElement("button");b.className="chip on";b.style.setProperty("--c",c.color);b.textContent=c.label;
 b.onclick=()=>{active.has(k)?active.delete(k):active.add(k);b.classList.toggle("on");render();};chips.appendChild(b);});
render();
</script></body></html>`;
fs.mkdirSync("map", { recursive: true });
fs.writeFileSync("map/index.html", html);
const kml = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Koreaseyo Map</name>
${Object.entries(CATS).map(([k, c]) => `<Folder><name>${esc(c.label)}</name>${P.filter((p) => p.cat === k).map((p) => `<Placemark><name>${esc(p.name)}</name><description>${esc([p.ko, p.note, p.when, p.price].filter(Boolean).join(" · "))}</description><Point><coordinates>${p.lng},${p.lat},0</coordinates></Point></Placemark>`).join("")}</Folder>`).join("\n")}
</Document></kml>`;
fs.writeFileSync("map/koreaseyo-map.kml", kml);
fs.writeFileSync("index.html", hub());
console.log("ok", P.length, "places");

// ---------- 첫 화면: 링크 모음 (프로필 링크가 가리키는 곳) ----------
// 버튼을 늘릴 때는 LINKS에 한 줄 더한다
function hub() {
  const LINKS = [
    { label: "🗺️ Koreaseyo Map: every place we post", href: "map/", main: true },
    { label: "📸 Instagram @koreaseyo", href: "https://www.instagram.com/koreaseyo/" },
  ];
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Koreaseyo · Your local guide to Korea</title>
<meta name="description" content="Koreaseyo: what's on in Korea every month, tips Koreans actually use, and every place we post on one map.">
<meta property="og:title" content="Koreaseyo · Your local guide to Korea"><meta property="og:image" content="assets/koreaseyo-logo-320.png">
<link rel="icon" href="assets/koreaseyo-logo-320.png">
<style>
 *{box-sizing:border-box;margin:0;padding:0} body{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;background:#1B1BD6;color:#fff;min-height:100vh;display:flex;justify-content:center}
 main{width:100%;max-width:460px;padding:48px 20px;text-align:center}
 img{width:104px;height:104px;border-radius:50%;border:3px solid #fff}
 h1{font-size:24px;margin-top:14px} .bio{font-size:15px;line-height:1.5;opacity:.92;margin-top:8px}
 a.btn{display:block;margin-top:14px;padding:16px;border-radius:16px;background:#fff;color:#10123A;text-decoration:none;font-weight:800;font-size:16px}
 a.btn.main{background:#FFE14D}
 footer{font-size:12px;opacity:.7;margin-top:28px}
</style></head><body><main>
<img src="assets/koreaseyo-logo-320.png" alt="Koreaseyo logo">
<h1>Koreaseyo</h1>
<p class="bio">Your local guide to Korea 🇰🇷<br>What's on every month · Tips Koreans actually use</p>
${LINKS.map((l) => `<a class="btn${l.main ? " main" : ""}" href="${l.href}">${l.label}</a>`).join("\n")}
<footer>© Koreaseyo</footer>
</main></body></html>`;
}
