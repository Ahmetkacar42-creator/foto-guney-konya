"use strict";
const cfg=window.FOTO_GUNEY||{}, $=id=>document.getElementById(id);
const dateKey=(y,m,d)=>[y,String(m+1).padStart(2,"0"),String(d).padStart(2,"0")].join("-");
const todayParts=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Istanbul",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
const part=t=>Number(todayParts.find(p=>p.type===t).value);
const today=dateKey(part("year"),part("month")-1,part("day"));
const booked=new Set(Array.isArray(cfg.doluTarihler)?cfg.doluTarihler.filter(s=>/^\d{4}-\d{2}-\d{2}$/.test(s)):[]);
const monthFormat=new Intl.DateTimeFormat("tr-TR",{month:"long",year:"numeric",timeZone:"UTC"});
const fullDate=new Intl.DateTimeFormat("tr-TR",{day:"numeric",month:"long",year:"numeric",weekday:"long",timeZone:"UTC"});
let y=part("year"),m=part("month")-1,chosen="";
const validWa=/^\d{8,15}$/.test(cfg.whatsapp||"");
function link(msg){return "https://wa.me/"+cfg.whatsapp+"?text="+encodeURIComponent(msg)}
function render(){
 $("month").textContent=monthFormat.format(new Date(Date.UTC(y,m,1)));
 $("prev").disabled=y<part("year")||(y===part("year")&&m<=part("month")-1);
 $("next").disabled=y>=part("year")+2&&m===11;
 $("days").replaceChildren();
 const blanks=(new Date(Date.UTC(y,m,1)).getUTCDay()+6)%7;
 for(let i=0;i<blanks;i++){let cell=document.createElement("span");cell.className="day empty";$("days").append(cell)}
 const count=new Date(Date.UTC(y,m+1,0)).getUTCDate();
 for(let d=1;d<=count;d++){let key=dateKey(y,m,d),b=document.createElement("button");b.type="button";b.textContent=d;b.className="day";
 const past=key<today,busy=booked.has(key);
 b.disabled=past||busy;
 if(past)b.classList.add("past");else if(busy)b.classList.add("busy");else if(chosen===key)b.classList.add("selected");
 b.setAttribute("aria-label",fullDate.format(new Date(key+"T00:00:00Z"))+(past?", geçmiş":busy?", dolu":cfg.takvimGuncel?", müsait görünüyor":", müsaitlik teyidi gerekiyor"));b.setAttribute("aria-pressed",String(chosen===key));
 b.addEventListener("click",()=>{chosen=key;render();update()});$("days").append(b)}
}
function update(){
 $("selectedTitle").textContent=chosen?fullDate.format(new Date(chosen+"T00:00:00Z")):"Tarih seçin";
 $("dateStatus").textContent=!chosen?"Takvimden bir gün seçerek başlayın.":cfg.takvimGuncel?"Müsait görünüyor. Kesin randevu için WhatsApp'tan teyit alın.":"Tarih seçildi. Gerçek müsaitlik için WhatsApp'tan teyit alın.";
 $("waSubmit").disabled=!chosen||!validWa||booked.has(chosen)||chosen<today;
}
$("prev").addEventListener("click",()=>{if(--m<0){m=11;y--}render()});
$("next").addEventListener("click",()=>{if(++m>11){m=0;y++}render()});
$("availableLabel").textContent=cfg.takvimGuncel?"Müsait görünüyor":"Tarih sorulabilir";
$("calendarNotice").textContent=cfg.takvimGuncel?"Takvim bilgilendirme amaçlıdır. Dolu tarihler seçilemez.":"Takvim henüz stüdyo tarafından güncellenmedi. Dolu tarih ve müsaitlik bilgisi WhatsApp üzerinden teyit edilir.";
$("bookingForm").addEventListener("submit",e=>{e.preventDefault();if(!chosen||!validWa||booked.has(chosen)||chosen<today)return;
 const msg="Merhaba Foto Güney, "+fullDate.format(new Date(chosen+"T00:00:00Z"))+" tarihi için "+$("service").value+" hakkında bilgi almak istiyorum.\nSaat tercihi: "+$("time").value+($("name").value.trim()?"\nAdım: "+$("name").value.trim():"")+($("details").value.trim()?"\nNot: "+$("details").value.trim():"");
 window.location.href=link(msg)});
render();update();
const services=[["Düğün Fotoğrafçılığı","Düğün gününüzün unutulmaz kareleri."],["Düğün Paketleri","Fotoğraf, video ve klip seçenekleri."],["Dış Çekim","Doğal ışık ve özel mekânlarda portreler."],["Nişan Çekimi","Yeni başlangıçların zarif fotoğrafları."],["Kına Çekimi","Geleneklerinizin renkli anıları."],["Vesikalık Fotoğraf","Vesikalık, biyometrik ve vize fotoğrafları."],["Çerçeve Bölümü","Fotoğraflarınıza uygun çerçeve modelleri."],["Albüm Tasarımı","Sevdiğiniz karelerden kişisel albümler."],["Özel Fotoğraf Çekimleri","Aile, çocuk ve stüdyo portreleri."]];
for(const [title,desc] of services){const article=document.createElement("article");article.className="card service";const heading=document.createElement("h3");heading.textContent=title;const p=document.createElement("p");p.textContent=desc;const a=document.createElement("a");a.className="btn alt";a.href=validWa?link("Merhaba Foto Güney, "+title+" hakkında bilgi almak istiyorum."):"#iletisim";a.textContent="Bilgi Al";article.append(heading,p,a);$("services").append(article)}
$("address").textContent=cfg.adres||"Yazır, Selçuklu / Konya";
$("phone").textContent=cfg.telefon||"";
$("hours").textContent=cfg.calismaSaatleri||"";
if(cfg.telefon&&/^\+?\d{7,15}$/.test(cfg.telefon))$("call").href="tel:"+cfg.telefon;else $("call").hidden=true;
if(validWa){$("whatsapp").href=link("Merhaba Foto Güney, bilgi almak istiyorum.");$("quickWa").href=$("whatsapp").href}else {$("whatsapp").hidden=true;$("quickWa").textContent="İletişim"}
try{const u=new URL(cfg.instagram);if(u.protocol==="https:"&&["www.instagram.com","instagram.com"].includes(u.hostname)){$("instagram").href=u.href;$("instagram").hidden=false}}catch{}
$("menu").addEventListener("click",()=>{$("menu").setAttribute("aria-expanded",String($("nav").classList.toggle("open")))});
$("nav").querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{$("nav").classList.remove("open");$("menu").setAttribute("aria-expanded","false")}));
document.querySelectorAll("[data-photo]").forEach(b=>b.addEventListener("click",()=>{$("large").src=b.dataset.photo;$("large").alt=b.dataset.title;$("photoTitle").textContent=b.dataset.title+" · Temsili fotoğraf";$("lightbox").showModal()}));
$("close").addEventListener("click",()=>$("lightbox").close());
