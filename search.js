(()=> {
const $=s=>document.querySelector(s);
const apiBase=String(window.AMOOT_API_BASE_URL||"").replace(/\/$/,"");
const anon=String(window.AMOOT_SUPABASE_ANON_KEY||"");
const norm=v=>String(v??"").toUpperCase().replace(/[^A-Z0-9]/g,"");
const faNum=n=>Number(n||0).toLocaleString("fa-IR");
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let lastQuery="",currentPage=0,hasMore=false,isLoading=false,allRows=[],requestVersion=0,activeController=null,lastBatchQueries=[];
let plateOnlyMode=new URLSearchParams(location.search).get("mode")==="plate";
function prepareSearchOnly(){
  const batch=$(".batch-head"),batchPanel=$("#batchPanel"),filters=$(".filter-area");
  if(batch){batch.hidden=false;batch.style.display="flex";}
  if(batchPanel){batchPanel.hidden=true;batchPanel.style.display="none";}
  if(filters){filters.hidden=true;filters.style.display="none";}
  const label=document.querySelector('label[for="partQuery"]');
  if(label)label.textContent="پارت‌نامبر";
  const input=$("#partQuery");
  if(input){input.placeholder="مثلاً 119-2104 یا 1R-1808";input.setAttribute("aria-label","جستجو فقط با پارت‌نامبر");}
  const intro=document.querySelector(".search-intro p");
  if(intro)intro.textContent="شماره فنی را وارد کنید؛ جستجو هم‌زمان محصولات فعال و مراجع فنی کاتالوگ آموت را بررسی می‌کند.";
  const status=$("#searchStatus");
  if(status)status.hidden=true;
}
function card(p){
  const isProduct=p.kind==="PRODUCT";
  const verificationStatus=String(p.verificationStatus||"").toUpperCase();
  const statusLabel=isProduct?"محصول فروشگاه":verificationStatus==="NEEDS_SERIAL_CHECK"?"نیازمند بررسی شماره سریال":verificationStatus==="REFERENCE"?"مرجع فنی ثبت‌شده":"اطلاعات در حال تکمیل";
  const serialMatchType=String(p.serialMatchType||"").toUpperCase();
  const statusDescription=isProduct?"این پارت‌نامبر در فهرست محصولات فعال فروشگاه ثبت شده است.":serialMatchType==="EXACT"?"شماره سریال ورودی با شماره دقیق مرجع منطبق است؛ تأیید فنی نهایی همچنان لازم است.":serialMatchType==="RANGE"?"شماره سریال ورودی داخل بازه ثبت‌شده مرجع قرار دارد؛ این تطبیق به‌تنهایی تأیید سازگاری قطعه نیست.":verificationStatus==="NEEDS_SERIAL_CHECK"?"اطلاعات این مدخل نیازمند بررسی شماره سریال است؛ سازگاری دستگاه هنوز تأیید نشده است.":"این مدخل مرجع فنی کاتالوگ است و به‌تنهایی به معنی موجودی یا تأیید سازگاری نیست.";
  const imageMatchLevel=String(p.image_match_level||p.imageMatchLevel||"").toUpperCase();
  const imageBadge=imageMatchLevel==="FAMILY_REPRESENTATIVE"
    ?'<small class="image-evidence-badge" title="'+esc(p.image_source_note||p.imageSourceNote||"تصویر نمونه از خانواده محصول؛ عکس دقیق این پارت‌نامبر نیست.")+'">تصویر رسمی نمونه خانواده</small>'
    :imageMatchLevel==="VERIFIED_EXACT_SKU"
      ?'<small class="image-evidence-badge exact">تصویر تأییدشده پارت‌نامبر</small>':"";
  const image=p.imageUrl
    ?'<div class="part-image-wrap"><img class="part-image" src="'+esc(p.imageUrl)+'" alt="تصویر مرجع '+esc(p.sku)+'" loading="lazy" referrerpolicy="no-referrer">'+imageBadge+'</div>'
    :'<div class="part-image-placeholder">تصویر محصول<br>در دسترس نیست</div>';
  const modelList=p.compatibleModels||[];const models=modelList.length?modelList.slice(0,8).join("، ")+(modelList.length>8?" و "+faNum(modelList.length-8)+" مدل دیگر":""):(p.machineModel||"نیازمند بررسی سریال");
  const serialMatchLabel=serialMatchType==="EXACT"?"تطبیق دقیق شماره سریال":serialMatchType==="RANGE"?"شماره داخل بازه سریال مرجع":"";
  const applicationLabels={MARINE:"دریایی",LAND:"خشکی",BOTH:"دریایی و خشکی",UNVERIFIED:"نامشخص / تأییدنشده"};
  const applicationLabel=applicationLabels[String(p.applicationType||"").toUpperCase()]||"";
  const fitmentFields=
    (p.sourceSerialNumber?'<div><small>شماره / بازه سریال مرجع</small><b dir="ltr">'+esc(p.sourceSerialNumber)+'</b></div>':"")+
    (p.arrangementNumber?'<div><small>Arrangement مرجع</small><b dir="ltr">'+esc(p.arrangementNumber)+'</b></div>':"")+
    (serialMatchLabel?'<div><small>نتیجه تطبیق سریال</small><b>'+esc(serialMatchLabel)+'</b></div>':"")+
    (applicationLabel?'<div><small>کاربری ثبت‌شده</small><b>'+esc(applicationLabel)+'</b></div>':"");
  const applicationEvidence=String(p.applicationEvidence||"").trim();
  const applicationEvidenceLink=p.applicationSourceUrl?'<a href="'+esc(p.applicationSourceUrl)+'" target="_blank" rel="noopener noreferrer">مشاهده مدرک کاربری ↗</a>':"";
  const fitmentNote=applicationEvidence?'<div class="part-fitment-note"><b>یادداشت مدرک کاربری</b><p>'+esc(applicationEvidence.slice(0,700))+'</p>'+applicationEvidenceLink+'</div>':"";
  const specs=Object.entries(p.specifications||{})
    .filter(([k,v])=>v!=null&&!/^cat_/i.test(k)&&!/(source|status|reviewed|evidence|compatibility_status)/i.test(k))
    .map(([k,v])=>{
      const value=Array.isArray(v)?v.map(x=>typeof x==="object"?(x.part_number||"")+(x.quantity?" × "+x.quantity:""):String(x)).join("، "):typeof v==="object"?JSON.stringify(v):typeof v==="boolean"?(v?"بله":"خیر"):String(v);
      return '<div><small>'+esc(k.replace(/_/g," "))+'</small><b>'+esc(value)+'</b></div>';
    }).join("");
  const source=p.sourceUrl?'<a class="text-button" href="'+esc(p.sourceUrl)+'" target="_blank" rel="noopener noreferrer">مشاهده مرجع قطعه در Cat / منبع ثبت‌شده ↗</a>':"";
  const directDiagramModel=String(p.machineModel||"").trim();
  const singleCompatibleModel=Array.isArray(p.compatibleModels)&&p.compatibleModels.length===1?String(p.compatibleModels[0]||"").trim():"";
  const diagramModel=/^(C9|C15|C18|C32|3406|3408|3512|3516)(?:[A-Z0-9 -]{0,48})?$/i.test(directDiagramModel)?directDiagramModel:/^(C9|C15|C18|C32|3406|3408|3512|3516)(?:[A-Z0-9 -]{0,48})?$/i.test(singleCompatibleModel)?singleCompatibleModel:"";
  const catDiagramTools=/^(?:CAT|CATERPILLAR)$/i.test(String(p.brand||"Caterpillar").trim())&&/^[A-Z0-9]{1,4}-[A-Z0-9]{2,6}$/i.test(String(p.sku||"").trim())?'<div class="cat-diagram-tools"><a class="cat-diagram-link" href="./diagram-viewer.html?sku='+encodeURIComponent(String(p.sku).trim())+(diagramModel?'&model='+encodeURIComponent(diagramModel):'')+'">نمایش گروه‌ها و قطعات در آموت ↗</a><small>نمای ساختاری از داده‌های فنی ثبت‌شده؛ موقعیت فیزیکی قطعات را نشان نمی‌دهد. برای تطبیق، مدل و سریال را وارد کنید.</small></div>':"";
  const savedPartButton=p.sku?'<button type="button" class="text-button saved-part-button" data-save-part="'+esc(p.sku)+'" data-save-name="'+esc(p.name||"")+'" data-save-brand="'+esc(p.brand||"")+'" data-save-category="'+esc(p.technicalGroup||p.category||"")+'">افزودن به فهرست قطعات من</button>':"";
  const crossReferenceTools=p.sku?'<div class="cross-reference-tools"><button type="button" class="text-button cross-reference-toggle" data-crossref="'+esc(p.sku)+'">بررسی شماره‌های جایگزین <span>＋</span></button><div class="cross-reference-results" data-crossref-panel="'+esc(p.sku)+'" hidden></div></div>':"";
  return '<article class="part-detail-card catalog-reference-card"><div class="part-detail-top">'+image+
    '<div class="part-detail-title"><div class="part-brand">'+esc(p.brand||"Caterpillar")+' · '+(isProduct?"محصول فروشگاه":"کاتالوگ آموت")+'</div>'+
    '<h3>'+esc(p.name||"قطعه کاترپیلار")+'</h3><div class="part-number">PART NO: '+esc(p.sku||"—")+'</div>'+
    '<p>'+esc(p.description||(isProduct?"اطلاعات تکمیلی محصول در حال بررسی است.":"اطلاعات تکمیلی این پارت‌نامبر هنوز در کاتالوگ تکمیل نشده است."))+'</p></div></div>'+
    '<div class="part-spec-grid"><div><small>مدل‌ها / کاربردهای ثبت‌شده</small><b>'+esc(models)+'</b></div>'+
    '<div><small>گروه فنی</small><b>'+esc(p.technicalGroup||p.category||"ثبت نشده")+'</b></div>'+fitmentFields+specs+
    '<div><small>وضعیت</small><b>'+esc(statusLabel)+'</b></div></div>'+fitmentNote+
    '<div class="part-stock-check"><div><b>وضعیت کاتالوگ</b><p>'+esc(statusDescription)+'</p></div></div>'+
    (source?'<div class="catalog-source">'+source+'</div>':"")+(catDiagramTools?catDiagramTools:"")+(savedPartButton?'<div class="saved-part-action">'+savedPartButton+'</div>':"")+crossReferenceTools+'</article>';
}
function render(rows,append=false){
  const list=$("#resultsList");
  $("#resultCount").textContent=faNum(allRows.length)+" نتیجه";
  $("#resultsMeta").textContent=lastQuery?"پارت‌نامبر جستجوشده: "+lastQuery:"برای مشاهده نتایج، پارت‌نامبر را وارد کنید.";
  $("#loadMoreParts")?.remove();
  if(!append)list.innerHTML="";
  if(rows.length)list.insertAdjacentHTML("beforeend",rows.map(card).join(""));
  if(!allRows.length)list.innerHTML='<div class="search-empty">این پارت‌نامبر در کاتالوگ آموت پیدا نشد. هیچ محصولی ساخته یا به فروشگاه اضافه نشده است.</div>';
  if(hasMore)list.insertAdjacentHTML("beforeend",'<button id="loadMoreParts" class="btn dark" type="button" style="display:block;margin:20px auto">نمایش نتایج بیشتر</button>');
  list.querySelectorAll("img.part-image").forEach(img=>img.addEventListener("error",()=>{
    const fallback=document.createElement("div");fallback.className="part-image-placeholder";
    fallback.textContent="تصویر مرجع در دسترس نیست";img.replaceWith(fallback);
  },{once:true}));
}
async function fetchCatalogPage(page,append,version){
  if(isLoading)return;
  isLoading=true;
  const controller=new AbortController();activeController=controller;
  const button=$("#loadMoreParts");if(button){button.disabled=true;button.textContent="در حال دریافت...";}
  try{
    const url=new URL(apiBase+"/api/products");
    url.searchParams.set("q",lastQuery);url.searchParams.set("skuPrefix","true");
    url.searchParams.set("page",String(page));url.searchParams.set("pageSize","50");
    const response=await fetch(url,{headers:{apikey:anon},signal:controller.signal});
    const data=await response.json();
    if(version!==requestVersion)return;
    if(!response.ok)throw new Error(data.error?.message||"جستجوی کاتالوگ ناموفق بود.");
    const incoming=(data.items||[]).filter(p=>norm(p.sku).startsWith(norm(lastQuery)));
    const seen=new Set(allRows.map(p=>norm(p.sku)));
    const fresh=incoming.filter(p=>!seen.has(norm(p.sku)));
    allRows.push(...fresh);currentPage=page;hasMore=Boolean(data.hasMore);
    $("#searchStatus").hidden=true;render(fresh,append);
    window.amootTrack?.("part_number_search",{searchQuery:lastQuery,resultCount:allRows.length});
  }catch(error){
    if(version===requestVersion){
      $("#searchStatus").hidden=false;$("#searchStatus").textContent=error.message||"خطا در جستجوی کاتالوگ.";
      const retry=$("#loadMoreParts");if(retry){retry.disabled=false;retry.textContent="تلاش دوباره";}
    }
  }finally{if(version===requestVersion){isLoading=false;if(activeController===controller)activeController=null;}}
}
async function searchPartNumber(value){
  document.getElementById("batchQuoteForm")?.remove();
  const query=String(value||"").trim(),needle=norm(query);
  activeController?.abort();activeController=null;isLoading=false;
  lastQuery=query;requestVersion++;const version=requestVersion;
  currentPage=0;hasMore=false;allRows=[];
  if(needle.length<2){
    $("#searchStatus").hidden=false;$("#searchStatus").textContent="حداقل دو نویسه از پارت‌نامبر را وارد کنید.";
    $("#resultsList").innerHTML="";$("#resultCount").textContent="۰ نتیجه";return;
  }
  if(!apiBase){$("#searchStatus").hidden=false;$("#searchStatus").textContent="اتصال جستجوی کاتالوگ تنظیم نشده است.";return;}
  $("#searchStatus").hidden=false;$("#searchStatus").textContent="در حال جستجوی کاتالوگ پارت‌نامبرهای آموت...";
  $("#resultsList").innerHTML="";$("#resultCount").textContent="…";
  await fetchCatalogPage(0,false,version);
  if(version===requestVersion&&!allRows.length&&apiBase){
    try{
      const url=new URL(apiBase+"/api/cross-references");url.searchParams.set("partNumber",query);
      const response=await fetch(url,{headers:{apikey:anon}}),data=await response.json();
      if(response.ok&&Array.isArray(data.items)&&data.items.length){
        const items=data.items;
        const rows=items.map(item=>{
          const reverse=item.matchDirection==="ALTERNATE_TO_CAT";
          const status=String(item.verificationStatus||"").toUpperCase();
          const label=status==="VERIFIED"||status==="OEM_VERIFIED"?"تأییدشده":status==="REJECTED"?"ردشده":status==="UNVERIFIED_SOURCE_ROW"?"منبع ثبت‌شده · بررسی‌نشده":"نیازمند بررسی";
          const relation=reverse?"شماره واردشده در برند "+String(item.alternateBrand||"دیگر")+"؛ شماره متناظر کاترپیلار:":"ارجاع جایگزین برای کاترپیلار:";
          const brand=reverse?"Caterpillar":item.alternateBrand,part=reverse?item.catPartNumber:item.alternatePartNumber;
          const link=item.sourceUrl?'<a href="'+esc(item.sourceUrl)+'" target="_blank" rel="noopener noreferrer">منبع ↗</a>':"";
          return '<div class="cross-reference-item"><span class="cross-reference-direction">'+relation+'</span><b>'+esc(brand)+' · <span dir="ltr">'+esc(part)+'</span></b><small>'+esc(label)+' · '+esc(item.sourceName)+'</small>'+link+'</div>';
        }).join("");
        $("#resultsList").innerHTML='<article class="part-detail-card cross-reference-lookup-card"><div class="part-detail-title"><div class="part-brand">تطبیق شماره فنی · مراجع ثبت‌شده</div><h3>شماره جایگزین برای '+esc(query)+'</h3><div class="part-number" dir="ltr">'+esc(query)+'</div></div><div class="cross-reference-results"><p class="cross-reference-warning">شماره در کاتالوگ محصولات پیدا نشد؛ این مراجع از جدول تطبیق دوطرفه بازیابی شده‌اند. همه موارد ثبت‌شده در این مرحله نیازمند تأیید فنی هستند.</p><div class="cross-reference-list">'+rows+'</div></div></article>';
        $("#resultCount").textContent=faNum(items.length)+" مرجع تطبیق";
        $("#resultsMeta").textContent="جستجوی مستقیم شماره جایگزین در مراجع ثبت‌شده";
        $("#searchStatus").hidden=true;
      }
    }catch(error){/* Keep the original catalog empty state when cross-reference lookup is unavailable. */}
  }
}

async function searchBatch(){
  document.getElementById("batchQuoteForm")?.remove();
  if(!apiBase){$("#searchStatus").hidden=false;$("#searchStatus").textContent="اتصال جستجوی کاتالوگ تنظیم نشده است.";return;}
  const entries=$("#batchNumbers").value.split(/\r?\n/).flatMap(line=>line.split("\t").slice(0,1).flatMap(cell=>cell.split(/[;,؛]+/))).map(x=>x.trim()).filter(Boolean);
  const seen=new Set(),queries=entries.filter(q=>{const key=norm(q);if(key.length<2||seen.has(key))return false;seen.add(key);return true;});
  lastBatchQueries=queries.slice();
  if(!queries.length&&!plateOnlyMode){$("#searchStatus").hidden=false;$("#searchStatus").textContent="حداقل یک پارت‌نامبر وارد کنید یا از گزینه استعلام با پلاک استفاده کنید.";return;}
  if(queries.some(q=>q.length>60)){$("#searchStatus").hidden=false;$("#searchStatus").textContent="هر پارت‌نامبر باید حداکثر ۶۰ نویسه باشد؛ ورودی‌ها را بررسی کنید.";return;}
  if(queries.length>20){$("#searchStatus").hidden=false;$("#searchStatus").textContent="حداکثر ۲۰ پارت‌نامبر در هر نوبت مجاز است.";return;}
  const button=$("#batchSearch"),old=button.textContent;button.disabled=true;button.textContent="در حال بررسی…";
  $("#searchStatus").hidden=false;$("#searchStatus").textContent="در حال بررسی فهرست پارت‌نامبرها…";
  $("#resultsList").innerHTML="";$("#resultCount").textContent="…";
  const results=new Array(queries.length);let cursor=0,done=0;
  async function worker(){
    while(cursor<queries.length){
      const i=cursor++,query=queries[i];
      try{
        const url=new URL(apiBase+"/api/products");url.searchParams.set("q",query);url.searchParams.set("skuPrefix","true");url.searchParams.set("page","0");url.searchParams.set("pageSize","50");
        const response=await fetch(url,{headers:{apikey:anon}}),data=await response.json();
        if(!response.ok)throw new Error(data.error?.message||"جستجو ناموفق بود.");
        const rows=(data.items||[]).filter(p=>norm(p.sku).startsWith(norm(query)));
        results[i]={query,rows,hasMore:Boolean(data.hasMore)};
      }catch(error){results[i]={query,rows:[],error:error.message||"خطای نامشخص"};}
      done++;$("#searchStatus").textContent="بررسی گروهی: "+faNum(done)+" از "+faNum(queries.length);
    }
  }
  try{
    await Promise.all(Array.from({length:Math.min(3,queries.length)},()=>worker()));
    const total=results.reduce((n,x)=>n+x.rows.length,0);
    $("#resultCount").textContent=faNum(total)+" نتیجه";
    $("#resultsMeta").textContent=plateOnlyMode?"استعلام شناسایی قطعه با عکس پلاک دستگاه؛ بدون نیاز به پارت‌نامبر":faNum(queries.length)+" شماره بررسی شد · "+faNum(results.filter(x=>x.rows.length).length)+" شماره دارای نتیجه";
    $("#resultsList").innerHTML=plateOnlyMode?'<div class="search-empty">برای شناسایی قطعه، عکس واضح پلاک دستگاه را در فرم استعلام بارگذاری کنید.</div>':results.map(item=>{
      const heading='<div class="batch-result-heading"><b dir="ltr">'+esc(item.query)+'</b><span>'+ (item.error?"خطا":item.rows.length?faNum(item.rows.length)+" نتیجه":"بدون نتیجه")+'</span></div>';
      const note=item.error?'<div class="search-empty">'+esc(item.error)+'</div>':item.rows.length?item.rows.map(card).join(""):'<div class="search-empty">نتیجه‌ای پیدا نشد.</div>';
      const more=item.hasMore?'<p class="batch-more-note">برای این شماره بیش از ۵۰ نتیجه وجود دارد؛ جستجوی تکی را برای مشاهده ادامه باز کنید.</p>':"";
      return '<section class="batch-result-group">'+heading+note+more+'</section>';
    }).join("");
    $("#resultsList").querySelectorAll("img.part-image").forEach(img=>img.addEventListener("error",()=>{const f=document.createElement("div");f.className="part-image-placeholder";f.textContent="تصویر مرجع در دسترس نیست";img.replaceWith(f);},{once:true}));
    const quoteForm = document.createElement("form");
    quoteForm.id = "batchQuoteForm";
    quoteForm.className = "batch-quote-form"+(plateOnlyMode?" plate-quote-form":"");
    quoteForm.innerHTML = '<div class="batch-quote-head"><div><b>'+(plateOnlyMode?"ثبت استعلام با عکس پلاک دستگاه":"ثبت یک‌جای استعلام این فهرست")+'</b><p>'+(plateOnlyMode?"تصویر پلاک و مشخصات دستگاه برای شناسایی قطعه به واحد فنی ارسال می‌شود.":"شماره‌های بررسی‌شده همراه اطلاعات دستگاه برای واحد فروش ارسال می‌شوند.")+'</p></div><span>'+(plateOnlyMode?"استعلام پلاک":faNum(queries.length)+" پارت‌نامبر")+'</span></div>'+
      '<div class="batch-quote-grid">'+
      '<label>نام و نام خانوادگی<input name="name" required minlength="2" maxlength="100" autocomplete="name"></label>'+
      '<label>شماره تماس<input name="phone" required minlength="8" maxlength="20" inputmode="tel" autocomplete="tel"></label>'+
      '<label>مدل دستگاه / موتور (اختیاری)<input name="machineModel" maxlength="120" placeholder="مثلاً C18 یا 797F"></label>'+
      '<label>شماره سریال دستگاه (اختیاری)<input name="serialNumber" maxlength="120" dir="ltr" placeholder="Serial Number"></label>'+
      '<label>شماره Arrangement (اختیاری)<input name="arrangementNumber" maxlength="120" dir="ltr" placeholder="Arrangement Number"></label>'+
      '<label class="batch-quote-photo">'+(plateOnlyMode?"عکس پلاک دستگاه (الزامی)":"عکس پلاک یا قطعه (اختیاری)")+'<input name="attachment" type="file" accept="image/jpeg,image/png,image/webp" '+(plateOnlyMode?"required":"")+'><small>JPG، PNG یا WEBP · حداکثر ۵ مگابایت · فایل به‌صورت خصوصی نگهداری می‌شود.</small><button type="button" class="text-button" id="runPlateOcr">خواندن متن پلاک (OCR)</button><small id="plateOcrStatus" role="status" aria-live="polite"></small><textarea name="ocrText" id="plateOcrText" rows="3" maxlength="2000" placeholder="متن استخراج‌شده؛ قبل از ارسال بررسی و اصلاح کنید…" dir="auto"></textarea></label>'+
      '<label class="batch-quote-notes">توضیحات تکمیلی (اختیاری)<textarea name="notes" rows="3" maxlength="500" placeholder="تعداد موردنیاز یا توضیح فنی…"></textarea></label></div>'+
      '<div class="batch-quote-actions"><button class="btn yellow" type="submit">'+(plateOnlyMode?"ارسال استعلام با پلاک":"ارسال استعلام گروهی")+'</button><span id="batchQuoteFeedback" role="status" aria-live="polite"></span></div>';
    $("#resultsList").insertAdjacentElement("afterend",quoteForm);
    quoteForm.addEventListener("submit",async event=>{
      event.preventDefault();
      const submit=quoteForm.querySelector('button[type="submit"]'),feedback=$("#batchQuoteFeedback");
      const fd=new FormData(quoteForm),file=fd.get("attachment");
      if(plateOnlyMode&&(!(file instanceof File)||!file.size)){feedback.textContent="برای استعلام با پلاک، بارگذاری عکس الزامی است.";return;}
      if(file instanceof File&&file.size&& (file.size>5*1024*1024||!["image/jpeg","image/png","image/webp"].includes(file.type))){feedback.textContent="فایل باید JPG، PNG یا WEBP و حداکثر ۵ مگابایت باشد.";return;}
      const notes=String(fd.get("notes")||"").trim();
      const machineModel=String(fd.get("machineModel")||"").trim();
      const serial=String(fd.get("serialNumber")||"").trim();
      const arrangement=String(fd.get("arrangementNumber")||"").trim();
      const ocrText=String(fd.get("ocrText")||"").trim();
      const skuBlock=lastBatchQueries.map((q,i)=>(i+1)+". "+q).join("\n");
      fd.set("message",(skuBlock?"استعلام گروهی پارت‌نامبرها:\n"+skuBlock:"استعلام شناسایی قطعه با عکس پلاک دستگاه")+(machineModel?"\nمدل دستگاه/موتور: "+machineModel:"")+(serial?"\nشماره سریال دستگاه: "+serial:"")+(arrangement?"\nشماره Arrangement: "+arrangement:"")+(ocrText?"\nمتن OCR پلاک (نیازمند بازبینی):\n"+ocrText:"")+(notes?"\nتوضیحات: "+notes:""));
      submit.disabled=true;submit.textContent="در حال ارسال…";feedback.textContent="";
      try{
        const response=await fetch(apiBase+"/api/quotes",{method:"POST",headers:{apikey:anon},body:fd});
        const data=await response.json();
        if(!response.ok)throw new Error(data.error?.message||"ثبت استعلام انجام نشد.");
        feedback.textContent="استعلام با موفقیت ثبت شد · کد پیگیری: "+(data.quote?.quoteNumber||"ثبت شد");
        quoteForm.reset();
        window.amootTrack?.(plateOnlyMode?"plate_quote_submitted":"batch_quote_submitted",{queryCount:lastBatchQueries.length,hasAttachment:file instanceof File&&file.size>0});
      }catch(error){feedback.textContent=error.message||"خطا در ثبت استعلام.";}
      finally{submit.disabled=false;submit.textContent=plateOnlyMode?"ارسال استعلام با پلاک":"ارسال استعلام گروهی";}
    });
    $("#searchStatus").hidden=true;
    window.amootTrack?.("batch_part_number_search",{queryCount:queries.length,resultCount:total});
  }finally{button.disabled=false;button.textContent=old;}
}

function setBatchPanel(open){const panel=$("#batchPanel"),toggle=$("#batchToggle"),action=toggle.querySelector(".service-option-action");panel.hidden=!open;panel.style.display=open?"block":"none";toggle.setAttribute("aria-expanded",String(open));toggle.classList.toggle("is-open",open);if(action)action.innerHTML=open?'بستن فهرست <b aria-hidden="true">↑</b>':'ورود فهرست <b aria-hidden="true">←</b>';}
$("#batchToggle").addEventListener("click",()=>setBatchPanel($("#batchPanel").hidden));
$("#batchFile").addEventListener("change",async event=>{
  const file=event.target.files?.[0];if(!file)return;
  if(file.size>256*1024){$("#searchStatus").hidden=false;$("#searchStatus").textContent="حجم فایل فهرست باید حداکثر ۲۵۶ کیلوبایت باشد.";event.target.value="";return;}
  try{
    let lines=(await file.text()).split(/\r?\n/).map(line=>line.split(/[\t,;]/,1)[0].trim().replace(/^["']|["']$/g,"")).filter(Boolean);
    if(lines.length&&/^(part.?number|part.?no|sku|پارت.?نامبر|شماره.?فنی)$/i.test(lines[0]))lines.shift();
    $("#batchNumbers").value=lines.slice(0,20).join("\n");
    $("#searchStatus").hidden=false;
    $("#searchStatus").textContent=lines.length>20?"بیش از ۲۰ مورد در فایل بود؛ ۲۰ مورد اول بارگذاری شد.":"فهرست فایل بارگذاری شد؛ برای بررسی روی جستجوی گروهی بزنید.";
  }catch(error){$("#searchStatus").hidden=false;$("#searchStatus").textContent="خواندن فایل ناموفق بود.";}
});
async function runPlateOcr(){
  const input=document.querySelector('#batchQuoteForm input[name="attachment"]');
  const status=$("#plateOcrStatus"),output=$("#plateOcrText"),file=input?.files?.[0];
  if(!file){status.textContent="ابتدا عکس پلاک را انتخاب کنید.";return;}
  if(file.size>5*1024*1024||!["image/jpeg","image/png","image/webp"].includes(file.type)){status.textContent="فایل باید JPG، PNG یا WEBP و حداکثر ۵ مگابایت باشد.";return;}
  const button=$("#runPlateOcr");button.disabled=true;status.textContent="در حال آماده‌سازی OCR محلی…";
  let worker;
  try{
    if(!window.Tesseract) await new Promise((resolve,reject)=>{const script=document.createElement("script");script.src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";script.onload=resolve;script.onerror=()=>reject(new Error("بارگذاری موتور OCR ناموفق بود."));document.head.appendChild(script);});
    if(typeof window.Tesseract?.createWorker!=="function")throw new Error("نسخه موتور OCR پشتیبانی نمی‌شود؛ صفحه را تازه‌سازی کنید.");
    status.textContent="در حال آماده‌سازی مدل انگلیسی روی دستگاه شما…";
    worker=await window.Tesseract.createWorker("eng",1,{logger:m=>{if(m.status==="recognizing text")status.textContent="استخراج متن پلاک: "+Math.round((m.progress||0)*100)+"٪";}});
    const result=await worker.recognize(file);
    output.value=String(result.data?.text||"").trim().slice(0,2000);
    status.textContent=output.value?"متن استخراج شد. آن را بررسی و اصلاح کنید؛ OCR به‌تنهایی مدل یا سازگاری را تأیید نمی‌کند.":"متنی خوانا پیدا نشد؛ تصویر واضح‌تر یا ورود دستی را امتحان کنید.";
  }catch(error){status.textContent=error.message||"خواندن تصویر ناموفق بود.";}
  finally{if(worker){try{await worker.terminate();}catch(_){}}button.disabled=false;}
}
$("#batchSearch").addEventListener("click",searchBatch);
document.addEventListener("click",e=>{if(e.target?.id==="runPlateOcr")runPlateOcr();});
$("#partsSearchForm").addEventListener("submit",e=>{e.preventDefault();searchPartNumber($("#partQuery").value);});
$("#resultsList").addEventListener("click",async e=>{
  if(e.target?.id==="loadMoreParts"&&!isLoading){fetchCatalogPage(currentPage+1,true,requestVersion);return;}
  const saveTrigger=e.target.closest?.("[data-save-part]");
  if(saveTrigger){
    const sku=String(saveTrigger.getAttribute("data-save-part")||"").trim();
    if(!sku)return;
    try{
      const key="amoot:saved-parts:v1",stored=JSON.parse(localStorage.getItem(key)||"[]"),next=Array.isArray(stored)?stored:[];
      if(next.some(x=>norm(x.sku)===norm(sku))){saveTrigger.textContent="قبلاً ذخیره شده";saveTrigger.disabled=true;return;}
      next.unshift({sku,name:saveTrigger.getAttribute("data-save-name")||"",brand:saveTrigger.getAttribute("data-save-brand")||"",category:saveTrigger.getAttribute("data-save-category")||"",savedAt:new Date().toISOString()});
      localStorage.setItem(key,JSON.stringify(next.slice(0,500)));
      saveTrigger.textContent="به فهرست اضافه شد ✓";saveTrigger.disabled=true;
    }catch(_){saveTrigger.textContent="ذخیره در این مرورگر ممکن نیست";}
    return;
  }
  const trigger=e.target.closest?.("[data-crossref]");
  if(!trigger)return;
  const sku=trigger.getAttribute("data-crossref"),panel=trigger.parentElement.querySelector("[data-crossref-panel]");
  if(!panel)return;
  if(!panel.hidden){panel.hidden=true;trigger.querySelector("span").textContent="＋";return;}
  panel.hidden=false;trigger.querySelector("span").textContent="−";
  if(panel.dataset.loaded==="true")return;
  trigger.disabled=true;panel.innerHTML='<p class="cross-reference-loading">در حال بررسی مراجع شماره جایگزین…</p>';
  try{
    const url=new URL(apiBase+"/api/cross-references");url.searchParams.set("partNumber",sku);
    const response=await fetch(url,{headers:{apikey:anon}});
    const data=await response.json();
    if(!response.ok)throw new Error(data.error?.message||"دریافت شماره‌های جایگزین ناموفق بود.");
    const items=Array.isArray(data.items)?data.items:[];
    panel.dataset.loaded="true";
    if(!items.length){panel.innerHTML='<p>برای این پارت‌نامبر مرجع جایگزین ثبت نشده است.</p>';return;}
    panel.innerHTML='<p class="cross-reference-warning">این فهرست، ارجاع‌های ثبت‌شده در منابع را از هر دو جهت نشان می‌دهد. ثبت در منبع به‌تنهایی تأیید سازگاری فنی نیست.</p><div class="cross-reference-list">'+items.map(item=>{
      const status=String(item.verificationStatus||"").toUpperCase();
      const label=status==="VERIFIED"||status==="OEM_VERIFIED"?"تأییدشده":status==="REJECTED"?"ردشده":status==="UNVERIFIED_SOURCE_ROW"?"منبع ثبت‌شده · بررسی‌نشده":"نیازمند بررسی";
      const reverse=item.matchDirection==="ALTERNATE_TO_CAT";
      const relation=reverse?"شماره واردشده در برند "+String(item.alternateBrand||"دیگر")+"؛ مرجع کاترپیلار:":"ارجاع جایگزین برای کاترپیلار:";
      const part=reverse?item.catPartNumber:item.alternatePartNumber;
      const brand=reverse?"Caterpillar":item.alternateBrand;
      const link=item.sourceUrl?'<a href="'+esc(item.sourceUrl)+'" target="_blank" rel="noopener noreferrer">منبع ↗</a>':"";
      return '<div class="cross-reference-item"><span class="cross-reference-direction">'+relation+'</span><b>'+esc(brand)+' · <span dir="ltr">'+esc(part)+'</span></b><small>'+esc(label)+' · '+esc(item.sourceName)+'</small>'+link+'</div>';
    }).join("")+'</div>';
  }catch(error){panel.innerHTML='<p class="cross-reference-error">'+esc(error.message||"خطا در دریافت اطلاعات.")+'</p>';}
  finally{trigger.disabled=false;}
});
async function searchMachineIdentifiers(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const serialNumber = String(form.elements.serialNumber.value || "").trim();
  const arrangementNumber = String(form.elements.arrangementNumber.value || "").trim();
  const model = String(form.elements.machineModel.value || "").trim();
  const status = $("#searchStatus"), list = $("#resultsList"), button = form.querySelector('button[type="submit"]');
  if (!serialNumber && !arrangementNumber) {
    status.hidden = false; status.textContent = "شماره سریال یا Arrangement دستگاه را وارد کنید."; return;
  }
  button.disabled = true; button.textContent = "در حال جستجو…";
  status.hidden = false; status.textContent = "در حال جستجوی شماره یا بازه سریال در مراجع فنی آموت…";
  list.innerHTML = ""; $("#resultCount").textContent = "…";
  try {
    const url = new URL(apiBase + "/api/machine-parts");
    if (serialNumber) url.searchParams.set("serialNumber", serialNumber);
    if (arrangementNumber) url.searchParams.set("arrangementNumber", arrangementNumber);
    if (model) url.searchParams.set("model", model);
    const response = await fetch(url, { headers: { apikey: anon } });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || "جستجوی شناسه دستگاه ناموفق بود.");
    if (data.modelRequired) {
      const modelInput = form.elements.machineModel;
      modelInput.required = true;
      modelInput.placeholder = "مدل الزامی است؛ مثلاً C9";
      $("#resultCount").textContent = "انتخاب مدل";
      $("#resultsMeta").textContent = "این شماره سریال در مراجع فنی برای چند خانواده موتور ثبت شده است. برای جلوگیری از نمایش قطعات نامرتبط، ابتدا مدل دقیق دستگاه را مشخص کنید.";
      list.innerHTML = '<div class="search-empty machine-model-required"><b>مدل موتور را مشخص کنید</b><p></p></div>';
      const candidates = list.querySelector(".machine-model-required p");
      if (candidates) candidates.textContent = "مدل‌های ثبت‌شده در مرجع: " + (Array.isArray(data.candidateModels) ? data.candidateModels.join("، ") : "چند مدل");
      status.hidden = false;
      status.textContent = "برای ادامه جستجو، مدل دستگاه را وارد کنید.";
      modelInput.focus();
      return;
    }
    const rows = Array.isArray(data.items) ? data.items : [];
    $("#resultCount").textContent = faNum(rows.length) + " نتیجه";
    $("#resultsMeta").textContent = "جستجو بر اساس شناسه دقیق یا بازه سریال ثبت‌شده در مرجع فنی؛ بدون تأیید خودکار سازگاری قطعه.";
    list.innerHTML = rows.length
      ? rows.map(card).join("")
      : '<div class="search-empty">برای این شناسه، مرجع قطعه‌ای ثبت نشده است. می‌توانید از <a href="./search.html?mode=plate">استعلام با عکس پلاک</a> استفاده کنید.</div>';
    list.querySelectorAll("img.part-image").forEach(img => img.addEventListener("error", () => {
      const fallback = document.createElement("div"); fallback.className = "part-image-placeholder";
      fallback.textContent = "تصویر مرجع در دسترس نیست"; img.replaceWith(fallback);
    }, { once:true }));
    status.hidden = true;
    window.amootTrack?.("machine_identifier_search", { hasSerial:!!serialNumber, hasArrangement:!!arrangementNumber, resultCount:rows.length });
  } catch (error) {
    status.hidden = false; status.textContent = error.message || "خطا در جستجوی شناسه دستگاه.";
    list.innerHTML = "";
  } finally {
    button.disabled = false; button.textContent = "جستجوی شناسه دستگاه";
  }
}
function setupMachineSearch() {
  document.body.classList.add("machine-mode");
  const intro = document.querySelector(".search-intro");
  if (intro) {
    const title = intro.querySelector("h1"), copy = intro.querySelector("p");
    if (title) title.textContent = "جستجوی قطعه با شماره سریال دستگاه";
    if (copy) copy.textContent = "شماره سریال یا Arrangement درج‌شده روی پلاک موتور/دستگاه را وارد کنید. مراجع دارای شماره دقیق یا بازه سریال منطبق نمایش داده می‌شوند؛ این نتیجه تأیید سازگاری قطعه نیست.";
  }
  const form = document.createElement("form");
  form.id = "machineIdentifierForm";
  form.className = "machine-identifier-form";
  form.innerHTML = '<div class="machine-identifier-heading"><b>شناسه‌های درج‌شده روی پلاک</b><span>جستجوی دقیق و بازه‌ای، نه حدس سازگاری</span></div>' +
    '<div class="machine-identifier-grid">' +
    '<label>شماره سریال دستگاه<input name="serialNumber" maxlength="120" dir="ltr" placeholder="مثلاً REH10281"></label>' +
    '<label>شماره Arrangement<input name="arrangementNumber" maxlength="120" dir="ltr" placeholder="مثلاً 3930595"></label>' +
    '<label>مدل دستگاه / موتور (اختیاری)<input name="machineModel" maxlength="120" dir="ltr" placeholder="مثلاً C9"></label>' +
    '</div><div class="machine-identifier-actions"><button class="btn yellow" type="submit">جستجوی شناسه دستگاه</button><a href="./search.html?mode=plate">اگر شماره را نمی‌دانید، عکس پلاک را ارسال کنید</a></div>';
  const results = document.querySelector(".results-section");
  results?.insertAdjacentElement("beforebegin", form);
  form.addEventListener("submit", searchMachineIdentifiers);
  const params=new URLSearchParams(location.search);
  if(params.has("serialNumber")||params.has("arrangementNumber")||params.has("model")){
    form.elements.serialNumber.value=params.get("serialNumber")||"";
    form.elements.arrangementNumber.value=params.get("arrangementNumber")||"";
    form.elements.machineModel.value=params.get("model")||"";
    if(form.elements.serialNumber.value||form.elements.arrangementNumber.value)form.requestSubmit();
  }
}
const params=new URLSearchParams(location.search),initial=params.get("q"),mode=params.get("mode");
prepareSearchOnly();
if(mode==="bulk"){setBatchPanel(true);const savedParts=params.get("parts");if(savedParts)$("#batchNumbers").value=savedParts.split(/\r?\n/).slice(0,20).join("\n");$("#batchNumbers").focus();}
if(mode==="machine"){setupMachineSearch();}
if(mode==="plate"){plateOnlyMode=true;document.body.classList.add("plate-mode");const intro=document.querySelector(".search-intro");if(intro){const title=intro.querySelector("h1"),copy=intro.querySelector("p");if(title)title.textContent="استعلام فنی با عکس پلاک دستگاه";if(copy)copy.textContent="اگر شماره فنی قطعه را نمی‌دانید، عکس واضح پلاک دستگاه یا موتور را ارسال کنید. واحد فنی آموت اطلاعات را بررسی می‌کند و برای شناسایی قطعه راهنمایی‌تان خواهد کرد.";}searchBatch();}
if(initial){$("#partQuery").value=initial;searchPartNumber(initial);}
})();