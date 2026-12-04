(()=> {
const $=s=>document.querySelector(s);
const apiBase=String(window.AMOOT_API_BASE_URL||"").replace(/\/$/,"");
const anon=String(window.AMOOT_SUPABASE_ANON_KEY||"");
const norm=v=>String(v??"").toUpperCase().replace(/[^A-Z0-9]/g,"");
const faNum=n=>Number(n||0).toLocaleString("fa-IR");
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let lastQuery="",currentPage=0,hasMore=false,isLoading=false,allRows=[],requestVersion=0,activeController=null;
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
  const statusDescription=isProduct?"این پارت‌نامبر در فهرست محصولات فعال فروشگاه ثبت شده است.":verificationStatus==="NEEDS_SERIAL_CHECK"?"اطلاعات این مدخل نیازمند بررسی شماره سریال است؛ سازگاری دستگاه هنوز تأیید نشده است.":"این مدخل مرجع فنی کاتالوگ است و به‌تنهایی به معنی موجودی یا تأیید سازگاری نیست.";
  const image=p.imageUrl
    ?'<img class="part-image" src="'+esc(p.imageUrl)+'" alt="تصویر مرجع '+esc(p.sku)+'" loading="lazy" referrerpolicy="no-referrer">'
    :'<div class="part-image-placeholder">تصویر رسمی Cat<br>در دسترس نیست</div>';
  const modelList=p.compatibleModels||[];const models=modelList.length?modelList.slice(0,8).join("، ")+(modelList.length>8?" و "+faNum(modelList.length-8)+" مدل دیگر":""):(p.machineModel||"نیازمند بررسی سریال");
  const specs=Object.entries(p.specifications||{})
    .filter(([k,v])=>v!=null&&!/^cat_/i.test(k)&&!/(source|status|reviewed|evidence|compatibility_status)/i.test(k))
    .map(([k,v])=>{
      const value=Array.isArray(v)?v.map(x=>typeof x==="object"?(x.part_number||"")+(x.quantity?" × "+x.quantity:""):String(x)).join("، "):typeof v==="object"?JSON.stringify(v):typeof v==="boolean"?(v?"بله":"خیر"):String(v);
      return '<div><small>'+esc(k.replace(/_/g," "))+'</small><b>'+esc(value)+'</b></div>';
    }).join("");
  const source=p.sourceUrl?'<a class="text-button" href="'+esc(p.sourceUrl)+'" target="_blank" rel="noopener noreferrer">مشاهده منبع ثبت‌شده: '+esc(p.sourceName||"مرجع فنی")+' ↗</a>':"";
  const imageEvidence=p.imageUrl?'<small class="part-evidence-note">تصویر ثبت‌شده برای این مدخل؛ تطبیق تصویری با پارت‌نامبر هنوز مستقلاً تأیید نشده است.</small>':'<small class="part-evidence-note">تصویر منطبق و قابل‌استناد برای این پارت‌نامبر هنوز ثبت نشده است.</small>';
  const sourceEvidence=p.sourceName?'<small class="part-evidence-note">منبع مشخصات: '+esc(p.sourceName)+(p.sourceUrl?' · دارای پیوند مرجع':'')+'</small>':'<small class="part-evidence-note">منبع مستند مشخصات فنی در این رکورد ثبت نشده است.</small>';
  return '<article class="part-detail-card catalog-reference-card"><div class="part-detail-top">'+image+
    '<div class="part-detail-title"><div class="part-brand">'+esc(p.brand||"Caterpillar")+' · '+(isProduct?"محصول فروشگاه":"کاتالوگ آموت")+'</div>'+
    '<h3>'+esc(p.name||"قطعه کاترپیلار")+'</h3><div class="part-number">PART NO: '+esc(p.sku||"—")+'</div>'+
    '<p>'+esc(p.description||(isProduct?"اطلاعات تکمیلی محصول در حال بررسی است.":"اطلاعات تکمیلی این پارت‌نامبر هنوز در کاتالوگ تکمیل نشده است."))+'</p></div></div>'+
    '<div class="part-spec-grid"><div><small>مدل‌ها / کاربردهای ثبت‌شده</small><b>'+esc(models)+'</b></div>'+
    '<div><small>گروه فنی</small><b>'+esc(p.technicalGroup||p.category||"ثبت نشده")+'</b></div>'+specs+
    '<div><small>وضعیت</small><b>'+esc(statusLabel)+'</b></div></div>'+
    '<div class="part-stock-check"><div><b>وضعیت کاتالوگ</b><p>'+esc(statusDescription)+'</p>'+imageEvidence+sourceEvidence+'</div></div>'+
    (source?'<div class="catalog-source">'+source+'</div>':"")+
    '<div class="part-card-actions"><button type="button" class="btn dark quote-this-part" data-quote-sku="'+esc(p.sku||"")+'">استعلام این پارت‌نامبر</button></div></article>';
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
}

async function searchBatch(){
  if(!apiBase){$("#searchStatus").hidden=false;$("#searchStatus").textContent="اتصال جستجوی کاتالوگ تنظیم نشده است.";return;}
  const entries=$("#batchNumbers").value.split(/\r?\n/).flatMap(line=>line.split("\t").slice(0,1).flatMap(cell=>cell.split(/[;,؛]+/))).map(x=>x.trim()).filter(Boolean);
  const seen=new Set(),queries=entries.filter(q=>{const key=norm(q);if(key.length<2||seen.has(key))return false;seen.add(key);return true;});
  if(!queries.length){$("#searchStatus").hidden=false;$("#searchStatus").textContent="حداقل یک پارت‌نامبر معتبر وارد کنید.";return;}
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
    $("#resultsMeta").textContent=faNum(queries.length)+" شماره بررسی شد · "+faNum(results.filter(x=>x.rows.length).length)+" شماره دارای نتیجه";
    $("#resultsList").innerHTML=results.map(item=>{
      const heading='<div class="batch-result-heading"><b dir="ltr">'+esc(item.query)+'</b><span>'+ (item.error?"خطا":item.rows.length?faNum(item.rows.length)+" نتیجه":"بدون نتیجه")+'</span></div>';
      const note=item.error?'<div class="search-empty">'+esc(item.error)+'</div>':item.rows.length?item.rows.map(card).join(""):'<div class="search-empty">نتیجه‌ای پیدا نشد.</div>';
      const more=item.hasMore?'<p class="batch-more-note">برای این شماره بیش از ۵۰ نتیجه وجود دارد؛ جستجوی تکی را برای مشاهده ادامه باز کنید.</p>':"";
      return '<section class="batch-result-group">'+heading+note+more+'</section>';
    }).join("");
    $("#resultsList").querySelectorAll("img.part-image").forEach(img=>img.addEventListener("error",()=>{const f=document.createElement("div");f.className="part-image-placeholder";f.textContent="تصویر مرجع در دسترس نیست";img.replaceWith(f);},{once:true}));
    $("#searchStatus").hidden=true;
    window.amootTrack?.("batch_part_number_search",{queryCount:queries.length,resultCount:total});
  }finally{button.disabled=false;button.textContent=old;}
}

$("#batchToggle").addEventListener("click",()=>{const panel=$("#batchPanel"),open=panel.hidden;panel.hidden=!open;panel.style.display=open?"block":"none";$("#batchToggle").textContent=open?"− بستن ورود گروهی":"＋ ورود گروهی پارت‌نامبرها";});
$("#batchSearch").addEventListener("click",searchBatch);
$("#partsSearchForm").addEventListener("submit",e=>{e.preventDefault();searchPartNumber($("#partQuery").value);});
$("#resultsList").addEventListener("click",e=>{
  if(e.target?.id==="loadMoreParts"&&!isLoading){fetchCatalogPage(currentPage+1,true,requestVersion);return;}
  const quoteButton=e.target.closest?.(".quote-this-part");if(!quoteButton)return;
  const sku=quoteButton.dataset.quoteSku;if(!sku)return;
  $("#batchNumbers").value=sku;
  const panel=$("#batchPanel");if(panel){panel.hidden=false;panel.style.display="block";}
  const toggle=$("#batchToggle");if(toggle)toggle.textContent="− بستن ورود گروهی";
  const section=$("#batchQuoteSection");if(section){section.hidden=false;section.scrollIntoView({behavior:"smooth",block:"start"});}
});
const initial=new URLSearchParams(location.search).get("q");
prepareSearchOnly();
if(initial){$("#partQuery").value=initial;searchPartNumber(initial);}
})();