(()=> {
const $=s=>document.querySelector(s);
const apiBase=String(window.AMOOT_API_BASE_URL||"").replace(/\/$/,"");
const anon=String(window.AMOOT_SUPABASE_ANON_KEY||"");
const norm=v=>String(v??"").toUpperCase().replace(/[^A-Z0-9]/g,"");
const faNum=n=>Number(n||0).toLocaleString("fa-IR");
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let lastQuery="";
function prepareSearchOnly(){
  const batch=$(".batch-head"),batchPanel=$("#batchPanel"),filters=$(".filter-area");
  if(batch){batch.hidden=true;batch.style.display="none";}
  if(batchPanel){batchPanel.hidden=true;batchPanel.style.display="none";}
  if(filters){filters.hidden=true;filters.style.display="none";}
  const label=document.querySelector('label[for="partQuery"]');
  if(label)label.textContent="پارت‌نامبر کاترپیلار";
  const input=$("#partQuery");
  if(input){input.placeholder="مثلاً 119-2104 یا 1R-1808";input.setAttribute("aria-label","جستجو فقط با پارت‌نامبر");}
  const intro=document.querySelector(".search-intro p");
  if(intro)intro.textContent="شماره فنی قطعه را وارد کنید. جستجو فقط در کاتالوگ پارت‌نامبرهای آموت انجام می‌شود.";
  const status=$("#searchStatus");
  if(status)status.hidden=true;
}
function card(p){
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
  const source=p.sourceUrl?'<a class="text-button" href="'+esc(p.sourceUrl)+'" target="_blank" rel="noopener noreferrer">مشاهده مرجع قطعه در Cat / منبع ثبت‌شده ↗</a>':"";
  return '<article class="part-detail-card catalog-reference-card"><div class="part-detail-top">'+image+
    '<div class="part-detail-title"><div class="part-brand">'+esc(p.brand||"Caterpillar")+' · مرجع کاتالوگ آموت</div>'+
    '<h3>'+esc(p.name||"قطعه کاترپیلار")+'</h3><div class="part-number">PART NO: '+esc(p.sku||"—")+'</div>'+
    '<p>'+esc(p.description||"اطلاعات تکمیلی این پارت‌نامبر هنوز در کاتالوگ تکمیل نشده است.")+'</p></div></div>'+
    '<div class="part-spec-grid"><div><small>مدل‌ها / کاربردهای ثبت‌شده</small><b>'+esc(models)+'</b></div>'+
    '<div><small>گروه فنی</small><b>'+esc(p.technicalGroup||p.category||"ثبت نشده")+'</b></div>'+specs+
    '<div><small>وضعیت</small><b>مرجع کاتالوگ؛ هنوز محصول فروشگاه نیست</b></div></div>'+
    '<div class="part-stock-check"><div><b>وضعیت کاتالوگ</b><p>این نتیجه فقط یک مرجع فنی از کاتالوگ آموت است؛ به محصولات فروشگاه یا موجودی انبار اضافه نمی‌شود.</p></div></div>'+
    (source?'<div class="catalog-source">'+source+'</div>':"")+'</article>';
}
function render(rows){
  $("#resultCount").textContent=faNum(rows.length)+" نتیجه";
  $("#resultsMeta").textContent=lastQuery?"پارت‌نامبر جستجوشده: "+lastQuery:"برای مشاهده نتایج، پارت‌نامبر را وارد کنید.";
  if(rows.length){
    $("#resultsList").innerHTML=rows.map(card).join("");
    $("#resultsList").querySelectorAll("img.part-image").forEach(img=>img.addEventListener("error",()=>{
      const fallback=document.createElement("div");fallback.className="part-image-placeholder";
      fallback.textContent="تصویر مرجع در دسترس نیست";img.replaceWith(fallback);
    },{once:true}));
  }else{
    $("#resultsList").innerHTML='<div class="search-empty">این پارت‌نامبر در کاتالوگ آموت پیدا نشد. هیچ محصولی ساخته یا به فروشگاه اضافه نشده است.</div>';
  }
}
async function searchPartNumber(value){
  const query=String(value||"").trim(),needle=norm(query);
  lastQuery=query;
  if(needle.length<2){
    $("#searchStatus").hidden=false;$("#searchStatus").textContent="حداقل دو نویسه از پارت‌نامبر را وارد کنید.";
    $("#resultsList").innerHTML="";$("#resultCount").textContent="۰ نتیجه";return;
  }
  if(!apiBase){$("#searchStatus").hidden=false;$("#searchStatus").textContent="اتصال جستجوی کاتالوگ تنظیم نشده است.";return;}
  $("#searchStatus").hidden=false;$("#searchStatus").textContent="در حال جستجوی کاتالوگ پارت‌نامبرهای آموت...";
  $("#resultsList").innerHTML="";$("#resultCount").textContent="…";
  try{
    const url=new URL(apiBase+"/api/catalog/parts");url.searchParams.set("q",query);url.searchParams.set("includeImages","true");
    const response=await fetch(url,{headers:{apikey:anon}});
    const data=await response.json();
    if(!response.ok)throw new Error(data.error?.message||"جستجوی کاتالوگ ناموفق بود.");
    const rows=(data.items||[])
      .filter(p=>norm(p.sku).startsWith(needle))
      .sort((a,b)=>(norm(a.sku)===needle?-1:0)-(norm(b.sku)===needle?-1:0)||norm(a.sku).localeCompare(norm(b.sku)));
    const unique=[...new Map(rows.map(p=>[norm(p.sku),p])).values()];
    $("#searchStatus").hidden=true;render(unique);
    window.amootTrack?.("part_number_search",{searchQuery:query,resultCount:unique.length});
  }catch(error){
    $("#searchStatus").hidden=false;$("#searchStatus").textContent=error.message||"خطا در جستجوی کاتالوگ.";
    $("#resultsList").innerHTML="";$("#resultCount").textContent="۰ نتیجه";
  }
}
$("#partsSearchForm").addEventListener("submit",e=>{e.preventDefault();searchPartNumber($("#partQuery").value);});
const initial=new URLSearchParams(location.search).get("q");
prepareSearchOnly();
if(initial){$("#partQuery").value=initial;searchPartNumber(initial);}
})();