(()=>{"use strict";
const params=new URLSearchParams(location.search);
const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clean=v=>String(v??"").trim();
const norm=v=>clean(v).toUpperCase().replace(/[^A-Z0-9]/g,"");
const initialSku=clean(params.get("sku"));
const initialModel=clean(params.get("model"));
const initialSerial=clean(params.get("serial"));
let manifest=[],activeDiagram=null,activeScale=1,pan={x:0,y:0},drag=null,parts=[];
const assetAllowed=v=>typeof v==="string"&&/^\.\/assets\/diagrams\/amoot\/[A-Za-z0-9_./-]+\.(svg|png|jpe?g|webp)$/i.test(v)&&!v.split("/").includes("..");
const verified=d=>d&&d.assetType==="ORIGINAL_AMOOT"&&d.rights?.status==="AMOOT_CREATED"&&d.review?.status==="VERIFIED"&&Array.isArray(d.review?.evidenceRefs)&&d.review.evidenceRefs.length>0&&assetAllowed(d.asset)&&Array.isArray(d.parts)&&d.parts.length>0;
$("#diagramSku").textContent=initialSku||"همه قطعات";
$("#diagramModel").value=initialModel;
$("#diagramSerial").value=initialSerial;
$("#diagramPartNumber").value=initialSku;
$("#diagramSearchLink").href=initialSku?"./search.html?q="+encodeURIComponent(initialSku):"./search.html";
$("#diagramLookupForm").addEventListener("submit",e=>{e.preventDefault();const q=new URLSearchParams();const model=clean($("#diagramModel").value),serial=clean($("#diagramSerial").value),sku=clean($("#diagramPartNumber").value);if(model)q.set("model",model);if(serial)q.set("serial",serial);if(sku)q.set("sku",sku);location.search=q.toString();});
function empty(message){$("#diagramViewport").innerHTML='<div class="diagram-empty"><span class="diagram-empty-icon">⌕</span><h2>نقشه‌ای برای این مشخصات ثبت نشده است</h2><p>'+esc(message)+'</p><a class="btn dark" href="'+(initialSku?"./search.html?q="+encodeURIComponent(initialSku):"./search.html")+'">جستجوی شماره فنی</a></div>';$("#diagramViewerToolbar").hidden=true;$("#diagramPartsList").innerHTML='<p class="diagram-parts-empty">برای این مشخصات، فهرست قطعات قابل نمایش ثبت نشده است.</p>';$("#diagramPartsCount").textContent="۰ قطعه";activeDiagram=null;}
function modelMatches(d,model){return norm(d.model)===norm(model);}
function serialMatches(d,serial){const prefixes=Array.isArray(d.serialPrefixes)?d.serialPrefixes:[];return prefixes.some(p=>norm(serial).startsWith(norm(p)));}
function skuMatches(d,sku){return !sku||d.parts.some(p=>norm(p.partNumber)===norm(sku));}
function makeGroupButton(d){const b=document.createElement("button");b.type="button";b.className="diagram-group-card";b.innerHTML='<span class="diagram-group-mark">▦</span><span><b>'+esc(d.group||d.title||"مجموعه قطعات")+'</b><small>'+esc(d.title||"نقشه فنی")+' · '+d.parts.length.toLocaleString("fa-IR")+' قطعه</small></span><span class="diagram-group-arrow">‹</span>';b.addEventListener("click",()=>render(d));return b;}
function showGroups(){const model=clean($("#diagramModel").value),serial=clean($("#diagramSerial").value),sku=clean($("#diagramPartNumber").value);$("#diagramSku").textContent=sku||"همه قطعات";
if(!model||!serial){$("#diagramMatchSummary").textContent="وارد کردن مدل و شماره سریال برای تطبیق نقشه الزامی است.";$("#diagramGroupList").innerHTML='<p class="diagram-parts-empty">مدل و شماره سریال دستگاه را وارد کنید.</p>';$("#diagramGroupCount").textContent="۰ مجموعه";empty("برای جلوگیری از نمایش نقشه اشتباه، مدل و شماره سریال دقیق دستگاه لازم است.");return;}
const candidates=manifest.filter(d=>verified(d)&&modelMatches(d,model)&&skuMatches(d,sku));
const matches=candidates.filter(d=>serialMatches(d,serial));
$("#diagramGroupList").innerHTML="";
$("#diagramGroupCount").textContent=matches.length.toLocaleString("fa-IR")+" مجموعه";
$("#diagramMatchSummary").textContent=matches.length? "مجموعه‌های منطبق با مدل و پیشوند سریال واردشده":"برای این مدل و سریال، مجموعهٔ بازبینی‌شده‌ای پیدا نشد.";
if(matches.length){matches.forEach(d=>$("#diagramGroupList").appendChild(makeGroupButton(d)));return;}
$("#diagramGroupList").innerHTML='<p class="diagram-parts-empty">'+(candidates.length?"نقشه‌هایی برای این مدل وجود دارند، اما پیشوند سریال واردشده با آن‌ها تطبیق ندارد.":"هنوز نقشهٔ اختصاصی و بازبینی‌شده‌ای برای این مدل و شماره فنی ثبت نشده است.")+'</p>';
empty("در حال حاضر مجموعه‌ای با مدل، سریال و پارت‌نامبر واردشده که منبع و بازبینی فنی معتبر داشته باشد در آموت ثبت نشده است. نقشهٔ حدسی یا تصویر عمومی جایگزین نمی‌شود.");}
function applyTransform(){const stage=$(".diagram-svg-wrap");if(stage)stage.style.transform="translate("+pan.x+"px,"+pan.y+"px) scale("+activeScale+")";$("#diagramZoomReset").textContent=Math.round(activeScale*100).toLocaleString("fa-IR")+"٪";}
function selectPart(index){const p=parts[index];if(!p)return;$("#diagramPartsList").querySelectorAll(".diagram-part-row").forEach((el,i)=>el.classList.toggle("active",Number(el.dataset.index)===index));$("#diagramHotspots")?.querySelectorAll(".diagram-hotspot").forEach(el=>el.classList.toggle("active",Number(el.dataset.index)===index));let detail=$("#diagramPartDetails");if(detail)detail.remove();const box=document.createElement("div");box.id="diagramPartDetails";box.className="diagram-part-details";box.innerHTML='<b dir="ltr">'+esc(p.partNumber||"شماره ثبت نشده")+'</b><div>'+esc(p.label||"شرح قطعه ثبت نشده")+'</div><a href="./search.html?q='+encodeURIComponent(p.partNumber||"")+'">جستجوی این شماره فنی ↗</a>';$("#diagramPartsList").appendChild(box);}
function renderParts(){const filter=norm($("#diagramPartsFilter").value);const list=$("#diagramPartsList");list.innerHTML="";let visible=0;parts.forEach((p,i)=>{if(filter&&!norm(p.partNumber+" "+p.label).includes(filter))return;visible++;const row=document.createElement("button");row.type="button";row.className="diagram-part-row";row.dataset.index=String(i);row.innerHTML='<span class="diagram-part-index">'+esc(p.callout??i+1)+'</span><span><b dir="ltr">'+esc(p.partNumber||"—")+'</b><small>'+esc(p.label||"")+'</small></span>';row.addEventListener("click",()=>selectPart(i));list.appendChild(row);});
$("#diagramPartsCount").textContent=visible.toLocaleString("fa-IR")+" از "+parts.length.toLocaleString("fa-IR")+" قطعه";
if(!visible)list.innerHTML='<p class="diagram-parts-empty">قطعه‌ای با این عبارت پیدا نشد.</p>';}
function render(d){if(!verified(d))return;activeDiagram=d;parts=d.parts;activeScale=1;pan={x:0,y:0};$("#diagramActiveTitle").textContent=(d.group||d.title||"مجموعه قطعات")+" · "+d.model;$("#diagramViewerToolbar").hidden=false;
$("#diagramViewport").innerHTML='<div class="diagram-zoom-stage"><div class="diagram-svg-wrap"><img src="'+esc(d.asset)+'" alt="'+esc(d.title||"نقشه اختصاصی آموت")+'" draggable="false"><div id="diagramHotspots"></div></div></div>';
const hotspots=$("#diagramHotspots");parts.forEach((p,i)=>{const x=Number(p.x),y=Number(p.y);if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>100||y<0||y>100)return;const dot=document.createElement("button");dot.type="button";dot.className="diagram-hotspot";dot.dataset.index=String(i);dot.style.left=x+"%";dot.style.top=y+"%";dot.textContent=String(p.callout??i+1);dot.setAttribute("aria-label","قطعه "+(p.partNumber||"شماره "+(i+1)));dot.addEventListener("click",e=>{e.stopPropagation();selectPart(i);});hotspots.appendChild(dot);});
$("#diagramPartsFilter").value="";renderParts();applyTransform();}
$("#diagramPartsFilter").addEventListener("input",renderParts);
$("#diagramZoomIn").addEventListener("click",()=>{activeScale=Math.min(4,activeScale+.25);applyTransform();});
$("#diagramZoomOut").addEventListener("click",()=>{activeScale=Math.max(.5,activeScale-.25);applyTransform();});
$("#diagramZoomReset").addEventListener("click",()=>{activeScale=1;pan={x:0,y:0};applyTransform();});
$("#diagramViewport").addEventListener("wheel",e=>{if(!activeDiagram)return;e.preventDefault();activeScale=Math.max(.5,Math.min(4,activeScale+(e.deltaY<0?.1:-.1)));applyTransform();},{passive:false});
$("#diagramViewport").addEventListener("pointerdown",e=>{if(!activeDiagram||e.target.closest(".diagram-hotspot"))return;drag={x:e.clientX-pan.x,y:e.clientY-pan.y};$("#diagramViewport").setPointerCapture(e.pointerId);});
$("#diagramViewport").addEventListener("pointermove",e=>{if(!drag)return;pan={x:e.clientX-drag.x,y:e.clientY-drag.y};applyTransform();});
["pointerup","pointercancel","lostpointercapture"].forEach(n=>$("#diagramViewport").addEventListener(n,()=>{drag=null;}));
(async()=>{if(!initialModel||!initialSerial){empty("برای شروع، مدل و شماره سریال دستگاه را وارد کنید. پارت‌نامبر اختیاری است.");return;}try{const r=await fetch("./data/diagrams/index.json",{cache:"no-store"});if(!r.ok)throw new Error("manifest");const data=await r.json();manifest=Array.isArray(data.diagrams)?data.diagrams:[];showGroups();}catch(_){empty("دریافت فهرست نقشه‌های آموت ممکن نشد. لطفاً بعداً دوباره تلاش کنید.");}})();
})();