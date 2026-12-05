(function(){
"use strict";
const $=id=>document.getElementById(id);
const apiBase=String(window.AMOOT_API_BASE_URL||"").replace(/\/$/,"");
const anon=String(window.AMOOT_SUPABASE_ANON_KEY||"");
const params=new URLSearchParams(location.search);
const norm=v=>String(v??"").trim().toUpperCase().replace(/[^A-Z0-9]/g,"");
const esc=v=>String(v??"").replace(/[&<>"\']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","\'":"&#39;"}[c]));
let groups=[],reviewItems=[],activeGroup=null,parts=[],scale=1,panX=0,panY=0,drag=null,activeIndex=-1,controller=null;
$("diagramSku").value=params.get("sku")||"";
$("diagramModel").value=params.get("model")||"";
$("diagramSerial").value=params.get("serial")||"";
const groupLabels={
 "COOLING SYSTEM":"سیستم خنک‌کاری",
 "LUBRICATION SYSTEM":"سیستم روغن‌کاری",
 "FUEL SYSTEM":"سیستم سوخت‌رسانی",
 "ELECTRICAL AND STARTING SYSTEM":"سیستم برق و استارت",
 "OPERATOR STATION / ELECTRICAL":"کابین و برق"
};
function groupLabel(value){const key=String(value||"").trim().toUpperCase();return groupLabels[key]||value||"سایر قطعات";}
function findOwnedDiagram(model,serial,sku){
 const catalog=Array.isArray(window.AMOOT_DIAGRAM_CATALOG)?window.AMOOT_DIAGRAM_CATALOG:[];
 const modelKey=norm(model),serialKey=norm(serial),skuKey=norm(sku);
 return catalog.find(entry=>{
  if(!entry||entry.assetType!=="ORIGINAL_AMOOT"||!["EXPLODED","SCHEMATIC"].includes(entry.diagramType)||entry.rights?.status!=="AMOOT_CREATED"||entry.review?.status!=="VERIFIED")return false;
  if(!Array.isArray(entry.review?.evidenceRefs)||!entry.review.evidenceRefs.some(x=>String(x||"").trim()))return false;
  if(!Array.isArray(entry.models)||!entry.models.some(x=>norm(x)===modelKey))return false;
  if(!Array.isArray(entry.serialPrefixes)||!entry.serialPrefixes.some(x=>{const p=norm(x);return p&&serialKey.startsWith(p);}))return false;
  if(typeof entry.imageUrl!=="string"||!/^assets\/owned-diagrams\/[A-Za-z0-9._/-]+\.(svg|png|jpe?g|webp)$/i.test(entry.imageUrl)||entry.imageUrl.includes(".."))return false;
  if(!Array.isArray(entry.parts)||!entry.parts.length)return false;
  const positions=new Set();
  for(const part of entry.parts){
   const x=Number(part?.x),y=Number(part?.y),position=String(part?.position||"").trim();
   if(!position||positions.has(position)||!String(part?.partNumber||"").trim()||!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>100||y<0||y>100)return false;
   positions.add(position);
  }
  return !skuKey||entry.parts.some(part=>norm(part.partNumber)===skuKey);
 });
}
function renderOwnedHotspots(stage){
 const host=stage||$("diagramCanvas").querySelector(".diagram-image-stage");
 if(!host)return;
 host.querySelectorAll(".diagram-hotspot").forEach(node=>node.remove());
 filteredParts().forEach(({part,index})=>{
  const button=document.createElement("button");button.type="button";button.className="diagram-hotspot";
  button.dataset.index=String(index);button.style.left=Number(part.x)+"%";button.style.top=Number(part.y)+"%";
  button.textContent=String(part.position);button.title=String(part.position)+" · "+String(part.name||part.partNumber);
  button.setAttribute("aria-label","موقعیت "+part.position+"، "+String(part.name||part.partNumber));
  button.addEventListener("click",()=>selectPart(index));host.append(button);
 });
}
function renderOwnedDiagram(entry,sku){
 const evidence=entry.review.evidenceRefs.filter(Boolean).join(" · ");
 parts=entry.parts.map(part=>({...part,sku:part.partNumber,name:part.name||"قطعه",verificationStatus:"AMOOT_VERIFIED",serialMatchType:"EXACT",sourceDocumentRef:evidence}));
 activeGroup={name:entry.group||entry.title,items:parts,ownedEntry:entry};groups=[activeGroup];
 activeIndex=-1;scale=1;panX=0;panY=0;renderGroups();renderReviewItems(0);
 $("diagramTitle").textContent=entry.title||"نقشه فنی آموت";
 const diagramTypeLabel=entry.diagramType==="SCHEMATIC"?"نقشه شماتیک":"نقشه انفجاری";
 $("diagramSubtitle").textContent=(entry.modelLabel||$("diagramModel").value.trim())+" · سریال "+$("diagramSerial").value.trim()+" · "+diagramTypeLabel+" اصیل آموت با بررسی فنی";
 $("diagramPartsFilter").disabled=false;$("diagramPartsFilter").value="";renderParts();
 $("diagramCanvas").replaceChildren();
 const stage=document.createElement("div");stage.className="diagram-image-stage";
 const img=document.createElement("img");img.src="./"+entry.imageUrl;img.alt=entry.title||"نقشه فنی اصیل آموت";img.draggable=false;
 img.addEventListener("error",()=>{stage.replaceChildren();const message=document.createElement("p");message.className="diagram-parts-empty";message.textContent="فایل نقشه ثبت‌شده در مخزن آموت پیدا نشد؛ این نقشه برای جلوگیری از نمایش ناقص متوقف شد.";stage.append(message);setStatus("فایل نقشه در دسترس نیست");});
 stage.append(img);renderOwnedHotspots(stage);$("diagramCanvas").append(stage);
 ["zoomIn","zoomOut","zoomReset"].forEach(id=>$(id).disabled=false);setZoom(1);
 setStatus("نقشه اصیل آموت · تأیید فنی");
 if(sku){const index=parts.findIndex(part=>norm(part.sku)===norm(sku));if(index>=0)selectPart(index);}
}
function statusLabel(item){
 const status=String(item.verificationStatus||"").toUpperCase();
 if(status==="OEM_VERIFIED")return "تأییدشده در مرجع OEM";
 if(status==="AMOOT_VERIFIED")return "تأیید فنی آموت";
 if(status==="REFERENCE")return "مرجع ثبت‌شده · نیازمند تأیید نهایی";
 if(status==="NEEDS_SERIAL_CHECK")return "نیازمند بررسی فنی";
 return "وضعیت تأییدنشده";
}
function serialLabel(item){
 const kind=String(item.serialMatchType||"").toUpperCase();
 return kind==="EXACT"?"تطبیق شماره دقیق":kind==="RANGE"?"داخل بازه سریال مرجع":"تطبیق سریال ثبت نشده";
}
function statusClass(item){
 const status=String(item.verificationStatus||"").toUpperCase();
 return status==="OEM_VERIFIED"||status==="AMOOT_VERIFIED"?"verified":status==="REFERENCE"?"reference":"pending";
}
function setStatus(value){$("diagramStatus").textContent=value;}
function resetViewer(){
 activeGroup=null;parts=[];activeIndex=-1;scale=1;panX=0;panY=0;
 $("diagramPartsFilter").value="";$("diagramPartsFilter").disabled=true;
 $("diagramPartsList").innerHTML='<div class="diagram-parts-empty">پس از انتخاب یک گروه، فهرست قطعات اینجا نمایش داده می‌شود.</div>';
 $("diagramPartsCount").textContent="۰ مورد";
 ["zoomIn","zoomOut","zoomReset"].forEach(id=>$(id).disabled=true);
 $("zoomReset").textContent="۱۰۰٪";
}
function showEmpty(title,message){
 resetViewer();
 $("diagramTitle").textContent=title;$("diagramSubtitle").textContent=message;
 $("diagramCanvas").innerHTML='<div class="diagram-empty"><span class="diagram-empty-icon">⌕</span><b>داده منطبق پیدا نشد</b><p>'+esc(message)+'</p><div class="diagram-empty-actions"><a class="btn dark" href="./search.html?mode=machine">استعلام فنی از آموت</a></div></div>';
}
function renderGroups(){
 const host=$("diagramMatches");host.replaceChildren();
 $("diagramMatchCount").textContent=groups.length.toLocaleString("fa-IR")+" گروه";
 $("diagramMatchSummary").textContent=groups.length?"گروه‌های دارای وضعیت مرجع قابل نمایش با مدل و سریال واردشده":"گروه منطبقِ قابل نمایش پیدا نشد.";
 if(!groups.length){const p=document.createElement("div");p.className="diagram-parts-empty";p.textContent="برای این شناسه، گروه فنیِ قابل نمایش پیدا نشد.";host.append(p);return;}
 groups.forEach((group,index)=>{
  const b=document.createElement("button");b.type="button";b.className="diagram-match-card";b.setAttribute("aria-pressed","false");
  const title=document.createElement("b");title.textContent=groupLabel(group.name);
  const verified=group.items.filter(x=>["OEM_VERIFIED","AMOOT_VERIFIED"].includes(String(x.verificationStatus||"").toUpperCase())).length;
  const meta=document.createElement("small");meta.textContent=group.items.length.toLocaleString("fa-IR")+" مدخل · "+verified.toLocaleString("fa-IR")+" تأیید فنی";
  const arrow=document.createElement("span");arrow.className="diagram-match-arrow";arrow.textContent="‹";b.append(title,meta,arrow);
  b.addEventListener("click",()=>group.ownedEntry?renderOwnedDiagram(group.ownedEntry):renderGroup(group,index));host.append(b);
 });
}
function renderReviewItems(count=reviewItems.length){
 const host=$("diagramReview");host.replaceChildren();
 if(!count){host.hidden=true;return;}
 host.hidden=false;
 const title=document.createElement("b");title.className="diagram-review-title";title.textContent="مراجع نیازمند بررسی فنی · "+Number(count).toLocaleString("fa-IR")+" مورد";
 const note=document.createElement("p");note.textContent="این رکوردها با شناسه واردشده هم‌پوشانی دارند، اما وضعیت منبع آن‌ها «نیازمند بررسی سریال» است؛ بنابراین در گروه‌های منطبق نمایش داده نمی‌شوند و نباید مبنای سفارش یا تأیید سازگاری قرار گیرند.";
 const list=document.createElement("div");list.className="diagram-review-list";
 reviewItems.slice(0,20).forEach(item=>{
  const row=document.createElement("div");row.className="diagram-review-item";
  const name=document.createElement("b");name.dir="auto";name.textContent=(item.sku||"شماره ثبت‌نشده")+" · "+(item.name||"شرح ثبت‌نشده");
  const meta=document.createElement("small");meta.textContent=[item.sourceSerialNumber?"بازه سریال مرجع: "+item.sourceSerialNumber:"",item.arrangementNumber?"Arrangement: "+item.arrangementNumber:"",item.sourceDocumentRef?"سند مرجع: "+item.sourceDocumentRef:""].filter(Boolean).join(" · ")||"اطلاعات سند و بازه سریال کامل نیست.";
  row.append(name,meta);list.append(row);
 });
 if(count>reviewItems.length){const more=document.createElement("small");more.className="diagram-review-more";more.textContent="نمایش "+reviewItems.length.toLocaleString("fa-IR")+" مورد نخست از "+Number(count).toLocaleString("fa-IR")+" مورد نیازمند بررسی.";list.append(more);}
 host.append(title,note,list);
}
async function search(){
 controller?.abort();controller=null;groups=[];reviewItems=[];renderGroups();renderReviewItems(0);
 const sku=norm($("diagramSku").value),model=$("diagramModel").value.trim(),serial=$("diagramSerial").value.trim();
 if(!model||!serial){showEmpty("مدل و شماره سریال لازم است","برای جستجو، مدل دستگاه/موتور و شماره سریال کامل را وارد کنید. پارت‌نامبر اختیاری است.");setStatus("اطلاعات ناقص");return;}
 const ownedDiagram=findOwnedDiagram(model,serial,sku);
 if(ownedDiagram){renderOwnedDiagram(ownedDiagram,sku);return;}
 if(!apiBase||!anon){showEmpty("اتصال کاتالوگ تنظیم نشده","تنظیمات اتصال امن کاتالوگ در دسترس نیست. از استعلام فنی آموت استفاده کنید.");setStatus("اتصال برقرار نیست");return;}
 const requestController=new AbortController();controller=requestController;resetViewer();
 $("diagramMatches").innerHTML='<div class="diagram-parts-empty">در حال دریافت گروه‌ها و قطعات منطبق…</div>';
 $("diagramMatchCount").textContent="…";$("diagramMatchSummary").textContent="در حال بررسی مدل و شماره سریال";
 $("diagramTitle").textContent="در حال جستجوی کاتالوگ";$("diagramSubtitle").textContent="در حال دریافت اطلاعات فنی ثبت‌شده.";
 $("diagramCanvas").innerHTML='<div class="diagram-empty"><span class="diagram-empty-icon">⌕</span><b>در حال جستجو…</b><p>اطلاعات مرجع با مدل و سریال واردشده تطبیق داده می‌شود.</p></div>';setStatus("در حال جستجو");
 try{
  const url=new URL(apiBase+"/api/machine-parts");
  url.searchParams.set("serialNumber",serial);url.searchParams.set("model",model);url.searchParams.set("page","0");url.searchParams.set("pageSize","200");
  let data=null,items=[],reviewRows=[];
  for(let page=0;page<5;page++){
   url.searchParams.set("page",String(page));
   const response=await fetch(url.toString(),{headers:{apikey:anon},signal:requestController.signal});
   const payload=await response.json();
   if(!response.ok)throw new Error(payload.error?.message||"دریافت اطلاعات فنی ناموفق بود.");
   data=payload;items.push(...(Array.isArray(payload.items)?payload.items:[]));
   if(page===0)reviewRows=Array.isArray(payload.reviewItems)?payload.reviewItems:[];
   if(!payload.hasMore)break;
  }
  if(requestController.signal.aborted)return;
  reviewItems=sku?reviewRows.filter(item=>norm(item.sku)===sku):reviewRows;
  if(sku)items=items.filter(item=>norm(item.sku)===sku);
  const reviewCount=sku?reviewItems.length:Number(data?.reviewCount??reviewItems.length);
  const grouped=new Map();
  items.forEach(item=>{
   const name=String(item.technicalGroup||item.category||"سایر قطعات").trim();
   if(!grouped.has(name))grouped.set(name,[]);
   grouped.get(name).push(item);
  });
  groups=[...grouped.entries()].map(([name,rows])=>({name,items:rows})).sort((a,b)=>b.items.length-a.items.length);
  renderGroups();renderReviewItems(reviewCount);
  const total=Number(data?.totalCount??items.length);
  if(!groups.length&&reviewCount>0){showEmpty("فقط مراجع نیازمند بررسی پیدا شد",""+reviewCount.toLocaleString("fa-IR")+" رکورد با این شناسه هم‌پوشانی دارد، اما وضعیت آن‌ها نیازمند بررسی سریال است؛ برای جلوگیری از تطبیق اشتباه در نقشه اصلی قرار نگرفته‌اند.");setStatus("نیازمند بررسی");return;}
  if(!groups.length){showEmpty("قطعه‌ای پیدا نشد",sku?"این پارت‌نامبر در نتایج قابل نمایشِ مدل و سریال واردشده وجود ندارد.":"در کاتالوگ فعلی قطعه‌ای با این ترکیب مدل و سریال ثبت نشده است.");setStatus("بدون نتیجه");return;}
  $("diagramTitle").textContent="گروه فنی را انتخاب کنید";
  $("diagramSubtitle").textContent=items.length.toLocaleString("fa-IR")+" مدخل مرجع قابل نمایش بازیابی شد؛ وضعیت هر مدخل جداگانه مشخص است."+(reviewCount?" "+reviewCount.toLocaleString("fa-IR")+" مرجع دیگر در بخش نیازمند بررسی نگه داشته شد.":"");
  $("diagramCanvas").innerHTML='<div class="diagram-empty"><span class="diagram-empty-icon">▦</span><b>'+groups.length.toLocaleString("fa-IR")+' گروه فنی پیدا شد</b><p>برای مشاهده شماره‌ها و اطلاعات هر قطعه، یکی از گروه‌های بالا را انتخاب کنید.</p></div>';
  setStatus(items.length.toLocaleString("fa-IR")+" قطعه مرجع");
  $("diagramMatchSummary").textContent=items.length.toLocaleString("fa-IR")+" مدخل مرجع قابل نمایش"+(reviewCount?" · "+reviewCount.toLocaleString("fa-IR")+" مورد نیازمند بررسی":"");
 }catch(error){
  if(error.name==="AbortError")return;
  groups=[];reviewItems=[];renderGroups();renderReviewItems(0);showEmpty("خطا در دریافت کاتالوگ",error.message||"ارتباط با کاتالوگ فنی برقرار نشد.");setStatus("خطای دریافت");
 }finally{if(controller===requestController)controller=null;}
}
function renderGroup(group,index){
 activeGroup=group;parts=group.items;activeIndex=-1;scale=1;panX=0;panY=0;
 $("diagramMatches").querySelectorAll(".diagram-match-card").forEach((b,i)=>{b.classList.toggle("active",i===index);b.setAttribute("aria-pressed",i===index?"true":"false");});
 $("diagramTitle").textContent=groupLabel(group.name);
 $("diagramSubtitle").textContent=$("diagramModel").value.trim()+" · سریال "+$("diagramSerial").value.trim()+" · "+parts.length.toLocaleString("fa-IR")+" مدخل مرجع";
 $("diagramPartsFilter").disabled=false;$("diagramPartsFilter").value="";renderParts();
 $("diagramCanvas").replaceChildren();
 const map=document.createElement("div");map.className="diagram-structure-map";
 const head=document.createElement("div");head.className="diagram-structure-head";
 const name=document.createElement("b");name.textContent=groupLabel(group.name);
 const count=document.createElement("span");count.textContent=parts.length.toLocaleString("fa-IR")+" قطعه";head.append(name,count);
 const note=document.createElement("p");note.className="diagram-structure-note";note.textContent="نمای ساختاری داده‌های کاتالوگ؛ چیدمان کارت‌ها محل فیزیکی قطعات، ارتباط مونتاژی یا ترتیب باز و بسته‌کردن را نشان نمی‌دهد.";
 const nodes=document.createElement("div");nodes.className="diagram-structure-nodes";nodes.id="diagramStructureNodes";
 map.append(head,note,nodes);$("diagramCanvas").append(map);renderMapNodes();
 ["zoomIn","zoomOut","zoomReset"].forEach(id=>$(id).disabled=false);setZoom(1);setStatus("نمای ساختاری · مرجع فنی");
}
function filteredParts(){
 const query=norm($("diagramPartsFilter").value);
 return parts.map((part,index)=>({part,index})).filter(({part})=>!query||norm([part.sku,part.name,part.sourceDocumentRef,part.arrangementNumber].join(" ")).includes(query));
}
function renderMapNodes(){
 const stage=$("diagramCanvas").querySelector(".diagram-image-stage");
 if(activeGroup?.ownedEntry){if(stage)renderOwnedHotspots(stage);return;}
 const host=$("diagramStructureNodes");
 if(!host)return;
 host.replaceChildren();
 filteredParts().forEach(({part,index})=>{
  const b=document.createElement("button");b.type="button";b.className="diagram-structure-node";b.dataset.index=String(index);
  const n=document.createElement("span");n.className="diagram-structure-node-index";n.textContent=String(index+1).padStart(2,"0");
  const body=document.createElement("span");body.className="diagram-structure-node-body";
  const sku=document.createElement("b");sku.dir="ltr";sku.textContent=part.sku||"شماره ثبت نشده";
  const label=document.createElement("small");label.textContent=part.name||"شرح ثبت نشده";
  const badge=document.createElement("em");badge.className="diagram-status-pill "+statusClass(part);badge.textContent=statusLabel(part);
  body.append(sku,label,badge);b.append(n,body);b.addEventListener("click",()=>selectPart(index));host.append(b);
 });
 if(!host.children.length){const p=document.createElement("p");p.className="diagram-parts-empty";p.textContent="قطعه‌ای با این عبارت پیدا نشد.";host.append(p);}
}
function renderParts(){
 const host=$("diagramPartsList");host.replaceChildren();
 filteredParts().forEach(({part,index})=>{
  const row=document.createElement("button");row.type="button";row.className="diagram-part-row";row.dataset.index=String(index);
  const number=document.createElement("span");number.className="diagram-part-number";number.textContent=String(index+1);
  const detail=document.createElement("span");detail.className="diagram-part-row-detail";
  const name=document.createElement("b");name.textContent=part.name||"قطعه";
  const sku=document.createElement("small");sku.dir="ltr";sku.textContent=part.sku||"شماره فنی ثبت نشده";
  const badge=document.createElement("em");badge.className="diagram-status-pill "+statusClass(part);badge.textContent=statusLabel(part);
  detail.append(name,sku,badge);row.append(number,detail);row.addEventListener("click",()=>selectPart(index));host.append(row);
 });
 $("diagramPartsCount").textContent=filteredParts().length.toLocaleString("fa-IR")+" از "+parts.length.toLocaleString("fa-IR")+" مورد";
 if(!filteredParts().length){const p=document.createElement("div");p.className="diagram-parts-empty";p.textContent="قطعه‌ای با این عبارت پیدا نشد.";host.append(p);}
}
function selectPart(index){
 const part=parts[index];if(!part)return;activeIndex=index;
 document.querySelectorAll(".diagram-part-row,.diagram-structure-node,.diagram-hotspot").forEach(el=>el.classList.toggle("active",Number(el.dataset.index)===index));
 let detail=$("diagramPartDetail");if(detail)detail.remove();
 detail=document.createElement("div");detail.id="diagramPartDetail";detail.className="diagram-part-detail";
 const title=document.createElement("b");title.textContent=part.name||"قطعه";
 const sku=document.createElement("strong");sku.dir="ltr";sku.textContent=part.sku||"—";
 const status=document.createElement("p");status.textContent=statusLabel(part)+" · "+serialLabel(part);
 const refs=document.createElement("p");refs.textContent=[part.sourceSerialNumber?"بازه سریال مرجع: "+part.sourceSerialNumber:"",part.arrangementNumber?"Arrangement: "+part.arrangementNumber:"",part.sourceDocumentRef?"سند مرجع: "+part.sourceDocumentRef:""].filter(Boolean).join(" · ")||"جزئیات مرجع تکمیلی ثبت نشده است.";
 const link=document.createElement("a");link.href="./search.html?q="+encodeURIComponent(part.sku||"");link.textContent="جستجوی این شماره فنی ↗";
 detail.append(title,sku,status,refs,link);
 const source=String(part.sourceUrl||"");if(/^https?:\/\//i.test(source)){const a=document.createElement("a");a.href=source;a.target="_blank";a.rel="noopener noreferrer";a.textContent="مشاهده منبع ثبت‌شده ↗";detail.append(a);}
 $("diagramPartsList").append(detail);
}
function setZoom(value){if(!activeGroup)return;scale=Math.max(.6,Math.min(3,value));applyTransform();}
function applyTransform(){const node=$("diagramCanvas").querySelector(".diagram-image-stage")||$("diagramStructureNodes");if(node)node.style.transform="translate("+panX+"px,"+panY+"px) scale("+scale+")";$("zoomReset").textContent=Math.round(scale*100).toLocaleString("fa-IR")+"٪";}
$("diagramSearch").addEventListener("click",search);
["diagramSku","diagramModel","diagramSerial"].forEach(id=>$(id).addEventListener("keydown",e=>{if(e.key==="Enter")search();}));
$("diagramPartsFilter").addEventListener("input",()=>{renderParts();renderMapNodes();});
$("zoomIn").addEventListener("click",()=>setZoom(scale+.2));$("zoomOut").addEventListener("click",()=>setZoom(scale-.2));$("zoomReset").addEventListener("click",()=>{panX=0;panY=0;setZoom(1);});
$("diagramCanvas").addEventListener("wheel",e=>{if(!activeGroup)return;e.preventDefault();setZoom(scale+(e.deltaY<0?.1:-.1));},{passive:false});
$("diagramCanvas").addEventListener("pointerdown",e=>{if(!activeGroup||e.target.closest("button"))return;drag={x:e.clientX-panX,y:e.clientY-panY};$("diagramCanvas").setPointerCapture(e.pointerId);});
$("diagramCanvas").addEventListener("pointermove",e=>{if(!drag)return;panX=e.clientX-drag.x;panY=e.clientY-drag.y;applyTransform();});
["pointerup","pointercancel","lostpointercapture"].forEach(name=>$("diagramCanvas").addEventListener(name,()=>{drag=null;}));
if(params.get("sku")||params.get("model")||params.get("serial"))search();
})();