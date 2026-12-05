(function(){
"use strict";
const $=id=>document.getElementById(id);
const registry=Array.isArray(window.AMOOT_DIAGRAM_CATALOG)?window.AMOOT_DIAGRAM_CATALOG:[];
const params=new URLSearchParams(location.search);
let matches=[],currentDiagram=null,scale=1,panX=0,panY=0,drag=null,activeIndex=-1,parts=[];
const norm=v=>String(v??"").trim().toUpperCase().replace(/[^A-Z0-9]/g,"");
const setStatus=v=>{$("diagramStatus").textContent=v;};
const assetAllowed=v=>typeof v==="string"&&/^\.\/assets\/diagrams\/amoot\/[A-Za-z0-9._/-]+\.(?:svg|png|jpe?g|webp)$/i.test(v)&&!v.split("/").includes("..")&&!/[?#]/.test(v);
function verified(d){
 return !!d&&d.assetType==="ORIGINAL_AMOOT"&&d.rights?.status==="AMOOT_CREATED"&&
  d.review?.status==="VERIFIED"&&Array.isArray(d.review.evidenceRefs)&&d.review.evidenceRefs.length>0&&
  Array.isArray(d.models)&&d.models.some(x=>norm(x))&&Array.isArray(d.serialPrefixes)&&d.serialPrefixes.some(x=>norm(x))&&
  assetAllowed(d.imageUrl)&&Array.isArray(d.parts)&&d.parts.length>0;
}
$("diagramSku").value=params.get("sku")||"";
$("diagramModel").value=params.get("model")||"";
$("diagramSerial").value=params.get("serial")||"";
function showEmpty(title,message){
 currentDiagram=null;parts=[];activeIndex=-1;
 $("diagramTitle").textContent=title;
 $("diagramSubtitle").textContent=message;
 $("diagramCanvas").innerHTML='<div class="diagram-empty"><span class="diagram-empty-icon">⌕</span><b>نقشه اختصاصی منطبق ثبت نشده است</b><p>در حال حاضر برای این مشخصات، نقشه‌ای با مالکیت آموت و بازبینی فنی ثبت نشده است. نقشه حدسی یا تصویر خارجی جایگزین نمی‌شود.</p><div class="diagram-empty-actions"><a class="btn dark" href="./search.html?mode=machine">استعلام فنی از آموت</a></div></div>';
 $("diagramPartsList").innerHTML='<div class="diagram-parts-empty">فهرست قطعات تا زمان ثبت نقشه معتبر در دسترس نیست.</div>';
 $("diagramPartsCount").textContent="۰ مورد";$("diagramPartsFilter").value="";$("diagramPartsFilter").disabled=true;
 ["zoomIn","zoomOut","zoomReset"].forEach(id=>$(id).disabled=true);$("zoomReset").textContent="۱۰۰٪";setStatus("نقشه ثبت نشده");
}
function findMatches(){
 currentDiagram=null;parts=[];activeIndex=-1;
 ["zoomIn","zoomOut","zoomReset"].forEach(id=>$(id).disabled=true);
 $("zoomReset").textContent="۱۰۰٪";$("diagramPartsFilter").value="";$("diagramPartsFilter").disabled=true;
 const sku=norm($("diagramSku").value),models=$("diagramModel").value.split(",").map(norm).filter(Boolean),serial=norm($("diagramSerial").value);
 if(!models.length||!serial){matches=[];renderMatches();showEmpty("مدل و شماره سریال لازم است","برای تطبیق دقیق، مدل موتور/دستگاه و شماره سریال کامل را وارد کنید. پارت‌نامبر اختیاری است.");setStatus("اطلاعات ناقص");return;}
 matches=registry.filter(d=>{
  if(!verified(d))return false;
  const modelOk=d.models.some(m=>models.includes(norm(m)));
  const serialOk=d.serialPrefixes.some(prefix=>{const p=norm(prefix);return p.length>0&&serial.startsWith(p);});
  const skuOk=!sku||(d.partNumbers||[]).some(x=>norm(x)===sku)||(d.parts||[]).some(p=>norm(p.partNumber)===sku);
  return modelOk&&serialOk&&skuOk;
 });
 renderMatches();
 if(!matches.length){showEmpty("نقشه‌ای پیدا نشد","هیچ نقشه اختصاصیِ بازبینی‌شده‌ای با مدل، سریال و پارت‌نامبر واردشده تطبیق نداشت.");return;}
 $("diagramTitle").textContent="یک مجموعه را انتخاب کنید";
 $("diagramSubtitle").textContent="فقط نقشه‌هایی نمایش داده می‌شوند که مالکیت آموت، شواهد فنی و تطبیق سریال آن‌ها ثبت شده باشد.";
 $("diagramCanvas").innerHTML='<div class="diagram-empty"><span class="diagram-empty-icon">▦</span><b>'+matches.length.toLocaleString("fa-IR")+' مجموعه منطبق پیدا شد</b><p>از فهرست مجموعه‌های فنی بالا، یکی را انتخاب کنید.</p></div>';
 $("diagramPartsList").innerHTML='<div class="diagram-parts-empty">پس از انتخاب مجموعه، فهرست قطعات اینجا نمایش داده می‌شود.</div>';
 $("diagramPartsCount").textContent="۰ مورد";$("diagramPartsFilter").disabled=true;["zoomIn","zoomOut","zoomReset"].forEach(id=>$(id).disabled=true);
 setStatus(matches.length.toLocaleString("fa-IR")+" مجموعه منطبق");
}
function renderMatches(){
 const host=$("diagramMatches");host.replaceChildren();
 $("diagramMatchCount").textContent=matches.length.toLocaleString("fa-IR")+" مجموعه";
 $("diagramMatchSummary").textContent=matches.length?"مجموعه‌های منطبق با مدل و پیشوند سریال واردشده":"برای این مشخصات مجموعه‌ای ثبت نشده است.";
 if(!matches.length){const p=document.createElement("div");p.className="diagram-parts-empty";p.textContent="نتیجه‌ای برای نمایش وجود ندارد.";host.append(p);return;}
 matches.forEach((d,index)=>{
  const b=document.createElement("button");b.type="button";b.className="diagram-match-card";b.setAttribute("aria-pressed","false");
  const title=document.createElement("b");title.textContent=d.title||d.group||"مجموعه قطعات";
  const meta=document.createElement("small");meta.textContent=[d.modelLabel||d.models.join(" / "),d.group,d.parts.length.toLocaleString("fa-IR")+" قطعه"].filter(Boolean).join(" · ");
  const arrow=document.createElement("span");arrow.className="diagram-match-arrow";arrow.textContent="‹";b.append(title,meta,arrow);
  b.addEventListener("click",()=>renderDiagram(d,index));host.append(b);
 });
}
function setZoom(value){if(!currentDiagram)return;scale=Math.max(.5,Math.min(4,value));applyTransform();}
function applyTransform(){const stage=$("diagramStage");if(stage)stage.style.transform="translate("+panX+"px,"+panY+"px) scale("+scale+")";$("zoomReset").textContent=Math.round(scale*100).toLocaleString("fa-IR")+"٪";}
function selectPart(index){
 if(!parts[index])return;activeIndex=index;
 $("diagramPartsList").querySelectorAll(".diagram-part-row").forEach((row,i)=>row.classList.toggle("active",i===index));
 $("diagramStage")?.querySelectorAll(".diagram-hotspot").forEach((mark,i)=>mark.classList.toggle("active",i===index));
}
function renderParts(){
 const query=norm($("diagramPartsFilter").value),host=$("diagramPartsList");host.replaceChildren();let shown=0;
 parts.forEach((part,index)=>{
  if(query&&!norm([part.partNumber,part.name,part.position].join(" ")).includes(query))return;
  shown++;const row=document.createElement("button");row.type="button";row.className="diagram-part-row";row.dataset.index=String(index);
  const number=document.createElement("span");number.className="diagram-part-number";number.textContent=String(part.position??index+1);
  const detail=document.createElement("span"),name=document.createElement("b"),sku=document.createElement("small");
  name.textContent=part.name||"قطعه";sku.textContent=part.partNumber||"شماره فنی ثبت نشده";detail.append(name,sku);row.append(number,detail);row.addEventListener("click",()=>selectPart(index));host.append(row);
 });
 $("diagramPartsCount").textContent=shown.toLocaleString("fa-IR")+" از "+parts.length.toLocaleString("fa-IR")+" مورد";
 if(!shown){const p=document.createElement("div");p.className="diagram-parts-empty";p.textContent="قطعه‌ای با این عبارت پیدا نشد.";host.append(p);}
}
function renderDiagram(d,index){
 if(!verified(d))return;currentDiagram=d;parts=d.parts;scale=1;panX=0;panY=0;activeIndex=-1;
 $("diagramMatches").querySelectorAll(".diagram-match-card").forEach((b,i)=>{b.classList.toggle("active",i===index);b.setAttribute("aria-pressed",i===index?"true":"false");});
 $("diagramTitle").textContent=d.title||d.group||"نقشه قطعات";
 $("diagramSubtitle").textContent=[d.modelLabel,d.serialLabel,d.group].filter(Boolean).join(" · ");
 const stage=document.createElement("div");stage.className="diagram-image-stage";stage.id="diagramStage";
 const image=document.createElement("img");image.src=d.imageUrl;image.alt="نقشه اختصاصی آموت "+String(d.title||"قطعات");image.draggable=false;
 image.addEventListener("error",()=>{showEmpty("فایل نقشه در دسترس نیست","فایل ثبت‌شده در مخزن نقشه‌های اختصاصی آموت پیدا نشد؛ برای جلوگیری از نمایش محتوای اشتباه، نقشه بارگذاری نشد.");});
 stage.append(image);
 d.parts.forEach((part,i)=>{
  const x=Number(part.x),y=Number(part.y);if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>100||y<0||y>100)return;
  const mark=document.createElement("button");mark.className="diagram-hotspot";mark.type="button";mark.textContent=String(part.position??i+1);mark.style.left=x+"%";mark.style.top=y+"%";mark.setAttribute("aria-label","قطعه شماره "+String(part.position??i+1));mark.addEventListener("click",e=>{e.stopPropagation();selectPart(i);});stage.append(mark);
 });
 $("diagramCanvas").replaceChildren(stage);$("diagramPartsFilter").disabled=false;$("diagramPartsFilter").value="";renderParts();
 ["zoomIn","zoomOut","zoomReset"].forEach(id=>$(id).disabled=false);setZoom(1);setStatus("نقشه اختصاصی بازبینی‌شده");
}
$("diagramSearch").addEventListener("click",findMatches);
["diagramSku","diagramModel","diagramSerial"].forEach(id=>$(id).addEventListener("keydown",e=>{if(e.key==="Enter")findMatches();}));
$("diagramPartsFilter").addEventListener("input",renderParts);
$("zoomIn").addEventListener("click",()=>setZoom(scale+.2));$("zoomOut").addEventListener("click",()=>setZoom(scale-.2));$("zoomReset").addEventListener("click",()=>{panX=0;panY=0;setZoom(1);});
$("diagramCanvas").addEventListener("wheel",e=>{if(!currentDiagram)return;e.preventDefault();setZoom(scale+(e.deltaY<0?.1:-.1));},{passive:false});
$("diagramCanvas").addEventListener("pointerdown",e=>{if(!currentDiagram||e.target.closest("button"))return;drag={x:e.clientX-panX,y:e.clientY-panY};$("diagramCanvas").setPointerCapture(e.pointerId);});
$("diagramCanvas").addEventListener("pointermove",e=>{if(!drag)return;panX=e.clientX-drag.x;panY=e.clientY-drag.y;applyTransform();});
["pointerup","pointercancel","lostpointercapture"].forEach(name=>$("diagramCanvas").addEventListener(name,()=>{drag=null;}));
if(params.get("sku")||params.get("model")||params.get("serial"))findMatches();
})();