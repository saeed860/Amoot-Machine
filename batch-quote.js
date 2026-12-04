(()=>{
 const $=s=>document.querySelector(s),base=String(window.AMOOT_API_BASE_URL||"").replace(/\/$/,""),key=String(window.AMOOT_SUPABASE_ANON_KEY||"");
 const open=$("#batchQuoteOpen"),section=$("#batchQuoteSection"),form=$("#batchQuoteForm");
 if(!open||!section||!form)return;
 open.addEventListener("click",()=>{section.hidden=false;section.scrollIntoView({behavior:"smooth",block:"start"});});
 form.addEventListener("submit",async event=>{
  event.preventDefault();
  const status=$("#batchQuoteStatus"),button=form.querySelector('button[type="submit"]');
  const textarea=$("#batchNumbers"),raw=String(textarea?.value||"");
  const numbers=raw.split(/\r?\n/).flatMap(line=>line.split(/[;,؛\t]+/)).map(x=>x.trim()).filter(Boolean);
  const unique=[...new Map(numbers.map(x=>[x.toUpperCase().replace(/[^A-Z0-9]/g,""),x])).values()].slice(0,20);
  if(!unique.length){status.textContent="ابتدا یک یا چند پارت‌نامبر را در بخش ورود گروهی وارد کنید.";return;}
  if(numbers.length>20){status.textContent="حداکثر ۲۰ پارت‌نامبر در هر درخواست پذیرفته می‌شود.";return;}
  const file=form.elements.attachment.files[0];
  if(file&&(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>8*1024*1024)){status.textContent="فقط تصویر JPG، PNG یا WebP تا حداکثر ۸ مگابایت پذیرفته می‌شود.";return;}
  if(!base){status.textContent="اتصال ثبت درخواست به سرور تنظیم نشده است.";return;}
  const data=new FormData(form);data.set("partNumbers",JSON.stringify(unique));
  data.set("message",String(data.get("message")||"").trim()||"درخواست بررسی و استعلام گروهی پارت‌نامبرهای پیوست‌شده.");
  const headers={};if(key)headers.apikey=key;
  const token=localStorage.getItem("amoot_api_token_v1");if(token)headers.Authorization="Bearer "+token;
  button.disabled=true;button.textContent="در حال ثبت درخواست…";status.textContent="در حال ارسال امن درخواست و تصویر پلاک…";
  try{
   const response=await fetch(base+"/api/quotes",{method:"POST",headers,body:data});
   const result=await response.json().catch(()=>({}));
   if(!response.ok)throw new Error(result.error?.message||"ثبت درخواست ناموفق بود.");
   status.textContent="درخواست "+(result.quote?.quoteNumber||"")+" با "+unique.length.toLocaleString("fa-IR")+" پارت‌نامبر ثبت شد.";
   form.reset();window.amootTrack?.("batch_quote_submitted",{partCount:unique.length,hasAttachment:Boolean(file)});
  }catch(error){status.textContent=error.message||"خطا در ثبت درخواست.";}
  finally{button.disabled=false;button.textContent="ثبت یک‌جای درخواست استعلام";}
 });
})();