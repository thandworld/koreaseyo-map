// places.json → index.html (Koreaseyo 지도 페이지, 한 장짜리) + koreaseyo-jan-2027.kml (구글 내 지도 가져오기용)
// 실행: node build.mjs
import fs from "node:fs";
const P = JSON.parse(fs.readFileSync("places.json", "utf8")).filter((p) => p.lat);
const CATS = {
  event: { label: "January events", color: "#E0457B" },
  free: { label: "Free", color: "#1B9E5A" },
  indoor: { label: "Indoor", color: "#1B1BD6" },
  museum: { label: "Exhibitions", color: "#B7791F" },
  travel: { label: "Airport", color: "#5A5D78" },
};
const esc = (s = "") => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const gmap = (p) => `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`;
const nmap = (p) => `https://map.naver.com/p/search/${encodeURIComponent(p.ko)}`;
const data = P.map((p) => ({ ...p, g: gmap(p), n: nmap(p) }));
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Koreaseyo · Seoul in January 2027 map</title>
<meta name="description" content="Every place from Koreaseyo's January 2027 posts on one map: winter events, free spots, indoor places and exhibitions in Seoul.">
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
<style>
 :root{--cobalt:#1B1BD6;--ink:#10123A;--paper:#F7F7F5;--sun:#FFE14D;--mute:#5A5D78}
 *{box-sizing:border-box;margin:0;padding:0} body{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;background:var(--paper);color:var(--ink)}
 header{padding:20px 18px 12px;background:var(--cobalt);color:#fff} header b{font-size:14px;opacity:.85;letter-spacing:.04em}
 h1{font-size:26px;line-height:1.15;margin-top:6px} h1 mark{background:var(--sun);color:var(--ink);padding:0 .15em}
 header p{font-size:14px;opacity:.9;margin-top:8px}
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
<header><b>KOREASEYO</b><h1>Seoul in January 2027:<br><mark>every place</mark> from our posts</h1>
<p>Tap a pin or a card. Open it in Google Maps or Naver Map (Naver works better for directions in Korea).</p></header>
<div class="chips" id="chips"></div>
<div id="map"></div>
<ul id="list"></ul>
<footer>Dates, hours and prices were checked against official sources in December 2026 and can change. Check before you go.<br>
Map data © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors · <a href="koreaseyo-jan-2027.kml">Download for Google My Maps (KML)</a> · Follow <a href="https://www.instagram.com/koreaseyo/">@koreaseyo</a></footer>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
const CATS=${JSON.stringify(CATS)};
const P=${JSON.stringify(data)};
const map=L.map("map",{scrollWheelZoom:false});
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"}).addTo(map);
const esc=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const markers={};let active=new Set(Object.keys(CATS));
P.forEach(p=>{const c=CATS[p.cat].color;
 markers[p.id]=L.circleMarker([p.lat,p.lng],{radius:9,color:"#fff",weight:2,fillColor:c,fillOpacity:1})
 .bindPopup("<b>"+esc(p.name)+"</b><br>"+esc(p.when||p.note)+"<br><a href='"+p.g+"' target='_blank'>Google Maps</a> · <a href='"+p.n+"' target='_blank'>Naver Map</a>");});
function render(){
 const list=document.getElementById("list");list.innerHTML="";const shown=[];
 P.forEach(p=>{const on=active.has(p.cat);on?markers[p.id].addTo(map):markers[p.id].remove();if(!on)return;shown.push([p.lat,p.lng]);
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
fs.writeFileSync("index.html", html);
const kml = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Koreaseyo · Seoul in January 2027</name>
${Object.entries(CATS).map(([k, c]) => `<Folder><name>${esc(c.label)}</name>${P.filter((p) => p.cat === k).map((p) => `<Placemark><name>${esc(p.name)}</name><description>${esc([p.ko, p.note, p.when, p.price].filter(Boolean).join(" · "))}</description><Point><coordinates>${p.lng},${p.lat},0</coordinates></Point></Placemark>`).join("")}</Folder>`).join("\n")}
</Document></kml>`;
fs.writeFileSync("koreaseyo-jan-2027.kml", kml);
console.log("ok", P.length, "places");
