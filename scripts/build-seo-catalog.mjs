import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createHash } from "node:crypto";
const root=process.cwd(), config=await readFile(join(root,"api-config.js"),"utf8");
const extract=n=>config.split(n)[1]?.match(/['"]([^'"]+)['"]/)?.[1];
const base=extract("AMOOT_API_BASE_URL"), key=extract("AMOOT_SUPABASE_ANON_KEY");
if(!base||!key)throw new Error("Missing public catalog API configuration");
const headers={apikey:key,authorization:"Bearer "+key}, products=[], parts=[];
for(let page=0;page<201;page++){
 const u=new URL(base+"/api/seo-catalog");u.searchParams.set("page",String(page));u.searchParams.set("pageSize","300");
 const r=await fetch(u,{headers,signal:AbortSignal.timeout(30000)});
 if(!r.ok)throw new Error("SEO API HTTP "+r.status+" "+(await r.text()).slice(0,300));
 const d=await r.json();products.push(...(d.products||[]));parts.push(...(d.parts||[]));
 if(!d.hasMore)break;if(page===200)throw new Error("Pagination safety limit reached");
}
const clean=v=>String(v??"").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();
const esc=v=>String(v??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
const slug=v=>clean(v).toUpperCase().replace(/[^A-Z0-9]+/g,"-").replace(/^-|-$/g,"");
const categorySlug=v=>clean(v).normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu,"-").replace(/^-|-$/g,"")||"other";
const url=v=>/^https?:\/\//i.test(String(v??""))?String(v):"";
const date=new Date().toISOString().slice(0,10), map=new Map();
for(const p of products){const sku=clean(p.sku),desc=clean(p.description),img=url(p.imageUrl);if(sku&&clean(p.name)&&(desc.length>=120||(img&&clean(p.machineModel).length>=2&&clean(p.brand).length>=2&&clean(p.category).length>=3)))map.set(slug(sku),{...p,sku,description:desc,imageUrl:img,kind:"PRODUCT"});}
for(const p of parts){const sku=clean(p.sku),desc=clean(p.description),img=url(p.imageUrl);if(sku&&clean(p.name)&&p.verificationStatus==="REFERENCE"&&(desc.length>=110||(clean(p.machineModel).length>0&&Object.keys(p.specifications??{}).length>=2))&&!map.has(slug(sku)))map.set(slug(sku),{...p,sku,description:desc,imageUrl:img,kind:"PART_REFERENCE"});}
const items=[...map.values()].sort((a,b)=>a.sku.localeCompare(b.sku,"en")), dir=join(root,"parts");
await rm(join(dir,"items"),{recursive:true,force:true});await rm(join(dir,"categories"),{recursive:true,force:true});
await mkdir(join(dir,"items"),{recursive:true});await mkdir(join(dir,"categories"),{recursive:true});
const shell=(title,desc,canonical,body,img)=>'<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><meta name="description" content="'+esc(desc.slice(0,155))+'"><meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="https://amootmachine.ir'+canonical+'"><meta property="og:type" content="website"><meta property="og:locale" content="fa_IR"><meta property="og:site_name" content="آموت ماشین"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(desc.slice(0,200))+'"><meta property="og:url" content="https://amootmachine.ir'+canonical+'">'+(img?'<meta property="og:image" content="'+esc(img)+'">': '')+'<link rel="icon" href="/assets/logo.png"><link rel="stylesheet" href="/style.css"><style>.seo-part{max-width:1050px;margin:38px auto 70px;padding:0 20px;line-height:2.1;color:#30383d}.seo-part h1{font-size:clamp(25px,4vw,36px);line-height:1.6}.seo-part h2{font-size:20px;margin-top:30px}.seo-part .muted{color:#68737a}.seo-part .hero-img{display:block;max-width:min(100%,480px);max-height:360px;object-fit:contain;margin:24px auto;border:1px solid #e6e9eb;border-radius:12px;padding:12px;background:white}.seo-part .facts,.seo-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin:22px 0}.seo-part .fact,.seo-list a{padding:13px;border:1px solid #e2e6e8;border-radius:9px;background:#fff}.seo-list a{display:block;text-decoration:none;color:#252b30}.seo-list small{display:block;color:#667078;margin-top:5px}.seo-part .cta{display:inline-block;padding:12px 20px;border-radius:8px;background:#24292d;color:#fff;text-decoration:none;font-weight:700}.sku{direction:ltr;unicode-bidi:embed;font-weight:800}</style></head><body><header class="header"><div class="wrap header-main"><a class="brand" href="/"><span class="brand-mark"><img src="/assets/logo.png" alt="آموت ماشین"></span><span class="brand-name">آموت ماشین<small>AMOOT MACHINE</small></span></a><nav class="main-nav"><a href="/">خانه</a><a href="/search.html">جستجوی قطعات</a><a href="/parts/index.html">کاتالوگ قطعات</a><a href="/guides/index.html">راهنمای فنی</a></nav></div></header>'+body+'<footer class="site-footer"><div class="wrap"><p>آموت ماشین · تأمین قطعات ماشین‌آلات سنگین و تجهیزات صنعتی</p><p><a href="tel:+989900800893">099 008 008 93</a> · <a href="tel:+989120730331">0912 073 0331</a></p><a href="/search.html">جستجوی پارت‌نامبر</a> · <a href="/guides/index.html">راهنمای فنی</a></div></footer></body></html>';
const old=await readFile(join(root,"sitemap.xml"),"utf8").catch(()=>""), urls=new Set();
for(const m of old.matchAll(/<loc>(https:\/\/amootmachine\.ir[^<]+)<\/loc>/g)){const path=new URL(m[1]).pathname;if(path.startsWith("/parts/items/")||path.startsWith("/parts/categories/")||/^\/parts\/index(?:-\d+)?\.html$/.test(path))continue;urls.add(m[1]);}
urls.add("https://amootmachine.ir/parts/index.html");
const groups=new Map();
for(const p of items){
 const id=slug(p.sku);if(!id)continue;
 const canonical="/parts/items/"+id+".html",title=p.name+" | شماره فنی "+p.sku+" | آموت ماشین";
 const intro=(p.kind==="PRODUCT"?"اطلاعات کاتالوگی ":"مرجع کاتالوگی برای قطعه ")+p.name+" با شماره فنی "+p.sku+". بررسی مشخصات و ثبت درخواست استعلام از آموت ماشین.";
 const model=clean(p.machineModel||(p.compatibleModels||[]).join("، "));
 const modelSearch=[model,p.name,p.category].join(" ");
 const modelGuides=[
  [/\bC9\b/i,"/guides/cat-c9-engine-parts.html","C9"],
  [/\bC15\b/i,"/guides/cat-c15-engine-parts.html","C15"],
  [/\bC18\b/i,"/guides/cat-c18-engine-parts.html","C18"],
  [/\b3406C?\b/i,"/guides/cat-3406-engine-parts.html","3406"],
  [/\bG?3408\b/i,"/guides/cat-3408-engine-parts.html","3408"],
  [/\b3512(?:B|C)?\b/i,"/guides/cat-3512-engine-parts.html","3512"],
  [/\b3516(?:B|C|E)?\b/i,"/guides/cat-3516-engine-parts.html","3516"]
 ];
 const matchedGuide=modelGuides.find(([pattern])=>pattern.test(modelSearch));
 const modelGuideHtml=matchedGuide?'<p><a href="'+matchedGuide[1]+'">راهنمای تخصصی قطعات موتور '+matchedGuide[2]+' و تطبیق پارت‌نامبر</a></p>':"";
 const facts=[["شماره فنی",'<span class="sku">'+esc(p.sku)+'</span>'],["برند",esc(p.brand||"در حال بررسی")],["گروه قطعه",esc(p.category||"قطعات صنعتی")]];
 if(model)facts.push(["مدل یا خانواده موتور",esc(model)]);
 facts.push(["وضعیت",p.kind==="PART_REFERENCE"?"مرجع کاتالوگی؛ کنترل سریال الزامی":(Number(p.stock)>0?"موجودی ثبت‌شده؛ تأیید هنگام سفارش":"استعلام موجودی و زمان تأمین")]);
 const schema=p.kind==="PRODUCT"?{"@context":"https://schema.org","@type":"Product",name:clean(p.name),sku:p.sku,mpn:p.sku,brand:p.brand?{"@type":"Brand",name:p.brand}:undefined,description:p.description.slice(0,1500),image:p.imageUrl||undefined}:{"@context":"https://schema.org","@type":"WebPage",name:title,url:"https://amootmachine.ir"+canonical,inLanguage:"fa-IR",about:{"@type":"Thing",name:clean(p.name),identifier:p.sku,description:p.description.slice(0,1500)}};
 const body='<main class="seo-part"><p><a href="/">خانه</a> ← <a href="/parts/index.html">کاتالوگ قطعات</a> ← '+esc(p.sku)+'</p><h1>'+esc(p.name)+' <span class="sku">('+esc(p.sku)+')</span></h1><p class="muted">'+esc(intro)+'</p>'+(p.imageUrl?'<img class="hero-img" src="'+esc(p.imageUrl)+'" alt="'+esc(p.name)+'، شماره فنی '+esc(p.sku)+'" loading="eager" decoding="async">':'')+'<div class="facts">'+facts.map(x=>'<div class="fact"><b>'+x[0]+'</b><div>'+x[1]+'</div></div>').join("")+'</div><h2>شرح و اطلاعات فنی قطعه</h2><p>'+esc(p.description||intro)+'</p><p class="muted">تطبیق نهایی قطعه باید با شماره سریال موتور یا دستگاه و مشخصات پیکربندی بررسی شود. این صفحه به‌تنهایی تضمین سازگاری یا موجودی انبار نیست.</p><h2>استعلام قیمت و تطبیق قطعه</h2><p>برای بررسی موجودی، زمان تأمین، قیمت روز و تطبیق دقیق این شماره فنی درخواست استعلام ثبت کنید.</p><a class="cta" href="/search.html?q='+encodeURIComponent(p.sku)+'">استعلام این پارت‌نامبر</a><p><a href="/guides/index.html">مطالعه راهنماهای فنی آموت ماشین</a></p>'+modelGuideHtml+'</main><script type="application/ld+json">'+JSON.stringify([schema,{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"خانه","item":"https://amootmachine.ir/"},{"@type":"ListItem","position":2,"name":"کاتالوگ قطعات","item":"https://amootmachine.ir/parts/index.html"},{"@type":"ListItem","position":3,"name":p.sku,"item":"https://amootmachine.ir"+canonical}]}]).replace(/</g,"\\u003c")+'</script>';
 await writeFile(join(dir,"items",id+".html"),shell(title,intro,canonical,body,p.imageUrl),"utf8");
 urls.add("https://amootmachine.ir"+canonical);
 const cat=clean(p.category||"سایر قطعات");if(!groups.has(cat))groups.set(cat,[]);groups.get(cat).push(p);
}
const categoryCards=[];
for(const [cat,list] of groups){
 if(list.length<8||/^(component|other|miscellaneous?)$/i.test(cat))continue;
 const id=categorySlug(cat)+"-"+createHash("sha1").update(cat).digest("hex").slice(0,6),canonical="/parts/categories/"+id+".html";
 const body='<main class="seo-part"><p><a href="/">خانه</a> ← <a href="/parts/index.html">کاتالوگ قطعات</a></p><h1>قطعات '+esc(cat)+' | کاتالوگ آموت ماشین</h1><p>مرور شماره‌فنی‌ها و اطلاعات ثبت‌شده در گروه '+esc(cat)+'. سازگاری نهایی باید بر اساس شماره سریال و مشخصات دستگاه بررسی شود.</p><p>'+list.length+' مدخل واجد شرایط انتشار در این گروه</p><div class="seo-list">'+list.map(p=>'<a href="/parts/items/'+slug(p.sku)+'.html"><b>'+esc(p.name)+'</b><small>شماره فنی: '+esc(p.sku)+'</small></a>').join("")+'</div><p><a href="/search.html">جستجوی پیشرفته قطعات</a></p></main>';
 await writeFile(join(dir,"categories",id+".html"),shell("قطعات "+cat+" ماشین‌آلات سنگین | آموت ماشین","کاتالوگ "+cat+" و شماره‌فنی‌های ثبت‌شده؛ مشاهده مشخصات و استعلام از آموت ماشین.",canonical,body),"utf8");
 categoryCards.push('<a href="/parts/categories/'+id+'.html"><b>'+esc(cat)+'</b><small>'+list.length+' مدخل</small></a>');urls.add("https://amootmachine.ir"+canonical);
}
const size=200,count=Math.max(1,Math.ceil(items.length/size));
for(let page=0;page<count;page++){
 const list=items.slice(page*size,(page+1)*size),canonical=page?"/parts/index-"+(page+1)+".html":"/parts/index.html";
 const links=list.map(p=>'<a href="/parts/items/'+slug(p.sku)+'.html"><b>'+esc(p.name)+'</b><small>شماره فنی: '+esc(p.sku)+' · '+esc(p.category||"قطعات صنعتی")+'</small></a>').join("");
 const nav=Array.from({length:count},(_,i)=>'<a href="/parts/index'+(i?"-"+(i+1):"")+'.html">'+(i+1)+'</a>').join(" ");
 const body='<main class="seo-part"><h1>کاتالوگ قطعات یدکی ماشین‌آلات سنگین و صنعتی آموت ماشین</h1><p>فهرست شماره‌فنی‌ها و محصولات واجد شرایط نمایه‌سازی. برای قیمت روز، موجودی و تطبیق نهایی باید استعلام انجام شود.</p><h2>دسته‌بندی قطعات</h2><div class="seo-list">'+(page===0?categoryCards.join(""):'<p><a href="/parts/index.html">مشاهده دسته‌بندی‌های اصلی قطعات</a></p>')+'</div><h2>فهرست شماره‌فنی‌ها</h2><div class="seo-list">'+links+'</div><nav style="display:flex;gap:12px;flex-wrap:wrap;margin-top:24px">'+nav+'</nav><p><a href="/search.html">جستجوی پارت‌نامبر در کاتالوگ زنده</a></p></main>';
 await writeFile(join(dir,page?"index-"+(page+1)+".html":"index.html"),shell("کاتالوگ قطعات یدکی ماشین‌آلات سنگین | آموت ماشین","فهرست محصولات و شماره‌فنی‌های قطعات ماشین‌آلات سنگین و صنعتی.",canonical,body),"utf8");urls.add("https://amootmachine.ir"+canonical);
}
const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...urls].sort().map(u=>'  <url><loc>'+u+'</loc><lastmod>'+date+'</lastmod></url>').join("\n")+'\n</urlset>\n';
await writeFile(join(root,"sitemap.xml"),xml,"utf8");
console.log(JSON.stringify({apiProducts:products.length,apiReferenceParts:parts.length,publishedPages:items.length,categoryPages:categoryCards.length,indexPages:count,sitemapUrls:urls.size},null,2));
