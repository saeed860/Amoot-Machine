(function(){
"use strict";
const $=id=>document.getElementById(id);
const registry=Array.isArray(window.AMOOT_DIAGRAM_CATALOG)?window.AMOOT_DIAGRAM_CATALOG:[];
let scale=1,activePart=null,currentDiagram=null;
const params=new URLSearchParams(location.search);
$("diagramSku").value=params.get("sku")||"";
$("diagramModel").value=params.get("model")||"";
function norm(v){return String(v||"").trim().toUpperCase().replace(/[^A-Z0-9]/g,"");}
function setStatus(text){$("diagramStatus").textContent=text;}
function findDiagram(){
 const sku=norm($("diagramSku").value),model=norm($("diagramModel").value),serial=norm($("diagramSerial").value);
 return registry.find(d=>{
  const skuOk=!sku||(d.partNumbers||[]).some(x=>norm(x)===sku);
  const modelOk=!model||(d.models||[]).some(x=>norm(x)===model);
  const prefixOk=!d.serialPrefixes?.length||(serial&&d.serialPrefixes.some(x=>serial.startsWith(norm(x))));
  return skuOk&&modelOk&&prefixOk&&d.verified===true&&d.usageRightsConfirmed===true&&d.imageUrl;
 });
}
function renderDiagram(d){
 currentDiagram=d;scale=1;activePart=null;
 $("diagramTitle").textContent=d.title||"نقشه قطعات";
 $("diagramSubtitle").textContent=[d.modelLabel,d.serialLabel,d.sourceLabel].filter(Boolean).join(" · ");
 $("diagramCanvas").innerHTML='<div class="diagram-image-stage" id="diagramStage"><img src="'+String(d.imageUrl).replace(/&/g,"&amp;").replace(/"/g,"&quot;")+'" alt="نقشه فنی '+String(d.title||"قطعات").replace(/"/g,"")+'"></div>';
 const stage=$("diagramStage");
 stage.querySelector("img").addEventListener("error",()=>{ $("diagramCanvas").textContent="تصویر نقشه در دسترس نیست.";setStatus("خطای بارگذاری");});
 (d.parts||[]).forEach(part=>{
  if(Number.isFinite(part.x)&&Number.isFinite(part.y)){
   const mark=document.createElement("button");mark.className="diagram-hotspot";mark.type="button";mark.textContent=part.position;mark.style.left=part.x+"%";mark.style.top=part.y+"%";mark.setAttribute("aria-label","قطعه شماره "+part.position);mark.addEventListener("click",()=>selectPart(part.position));stage.append(mark);
  }
 });
 $("diagramPartsList").innerHTML="";
 (d.parts||[]).forEach(part=>{
  const row=document.createElement("button");row.type="button";row.className="diagram-part-row";row.dataset.position=part.position;
  const number=document.createElement("span");number.className="diagram-part-number";number.textContent=part.position;
  const detail=document.createElement("span");const name=document.createElement("b");name.textContent=part.name||"قطعه";const sku=document.createElement("small");sku.textContent=part.partNumber||"شماره فنی ثبت نشده";detail.append(name,sku);row.append(number,detail);row.addEventListener("click",()=>selectPart(part.position));$("diagramPartsList").append(row);
 });
 $("diagramPartsCount").textContent=(d.parts||[]).length+" مورد";
 ["zoomIn","zoomOut","zoomReset"].forEach(id=>$(id).disabled=false);
 setStatus("نقشه معتبر");
}
function selectPart(position){activePart=position;document.querySelectorAll(".diagram-part-row").forEach(row=>row.classList.toggle("active",row.dataset.position===String(position)));}
function search(){
 const d=findDiagram();
 if(d){renderDiagram(d);return;}
 currentDiagram=null;$("diagramTitle").textContent="نقشه‌ای پیدا نشد";$("diagramSubtitle").textContent="برای این ترکیب پارت‌نامبر، مدل و شماره سریال، نقشه معتبر و دارای مجوز در کاتالوگ آموت ثبت نشده است.";
 $("diagramCanvas").innerHTML='<div class="diagram-empty"><span class="diagram-empty-icon">⌕</span><b>نقشه معتبر در کاتالوگ آموت موجود نیست</b><p>اطلاعات جستجو ذخیره یا به‌عنوان سازگاری تأییدشده تلقی نمی‌شود. برای بررسی فنی، مدل و شماره سریال را از مسیر جستجوی شناسه دستگاه ارسال کنید.</p><a class="btn yellow" href="./search.html?mode=machine">رفتن به استعلام شماره سریال</a></div>';
 $("diagramPartsList").innerHTML='<div class="diagram-parts-empty">فهرست قطعات تا زمان ثبت نقشه معتبر در دسترس نیست.</div>';$("diagramPartsCount").textContent="۰ مورد";["zoomIn","zoomOut","zoomReset"].forEach(id=>$(id).disabled=true);setStatus("نقشه ثبت نشده");
}
$("diagramSearch").addEventListener("click",search);
$("zoomIn").addEventListener("click",()=>setZoom(scale+.15));
$("zoomOut").addEventListener("click",()=>setZoom(Math.max(.4,scale-.15)));
$("zoomReset").addEventListener("click",()=>setZoom(1));
function setZoom(value){if(!currentDiagram)return;scale=value;const stage=$("diagramStage");if(stage)stage.style.transform="scale("+scale+")";$("zoomReset").textContent=Math.round(scale*100)+"٪";}
$("diagramSerial").addEventListener("keydown",e=>{if(e.key==="Enter")search();});
if(params.get("sku"))search();
})();