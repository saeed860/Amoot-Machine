import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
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
const url=v=>{const value=String(v??"").trim().replaceAll("&amp;","&");return /^https?:\/\//i.test(value)?value:"";};
const clipMeta=(value,max)=>{const text=clean(value);if(text.length<=max)return text;const clipped=text.slice(0,max+1),boundary=clipped.lastIndexOf(" ");return (boundary>=Math.floor(max*0.7)?clipped.slice(0,boundary):text.slice(0,max)).replace(/[،؛,:\s]+$/,"")+"…";};
const publicDescription=value=>{let text=clean(value).replace(/\s*\|\s*/g," | ");const chunks=text.split(" | ").map(x=>x.trim()).filter(Boolean);const kept=chunks.filter(x=>!/(?:\bverify\s+(?:exact|fitment|compatib)|\blisted\s+by\b|\baccording\s+to\b|\bsource\s*:?\s*|\bcatalog(?:ue)?\s+(?:page|p\.)\s*\d|\bSEBP\d|\bSENR\d|\bmedia\s+number\b|\bpage\s*\d+\b|\bconfidence\s*:?|\bverification\s+status\b)/i.test(x));text=kept.join("؛ ");text=text.replace(/\b(?:Listed|Sourced|Compiled)\s+(?:from|by)\s+[^.。]+[.。]?/gi,"").replace(/\s+/g," ").replace(/^[؛،\s]+|[؛،\s]+$/g,"");return text;};
const gallery=v=>Array.isArray(v)?[...new Set(v.map(url).filter(Boolean))]:[];
const imageAuditDir=join(root,"research","image-audit");
const parseCsvLine=line=>{
 const fields=[];let value="",quoted=false;
 for(let i=0;i<line.length;i++){
  const ch=line[i];
  if(ch==='"'&&quoted&&line[i+1]==='"'){value+='"';i++;}
  else if(ch==='"')quoted=!quoted;
  else if(ch===","&&!quoted){fields.push(value);value="";}
  else value+=ch;
 }
 fields.push(value);return fields;
};
const knownInvalidImageUrls=new Set();
const knownInvalidImageKeys=new Set();
const knownInvalidImageUrlsBySku=new Map();
const imageUrlKey=value=>{
 const src=url(value);if(!src)return "";
 try{const parsed=new URL(src);return parsed.protocol+"//"+parsed.hostname.toLowerCase()+decodeURIComponent(parsed.pathname).replace(/\/+$/,"");}
 catch{return src.split(/[?#]/,1)[0];}
};
const isKnownInvalidImage=value=>knownInvalidImageUrls.has(url(value))||knownInvalidImageKeys.has(imageUrlKey(value));
const previousHealth=await readFile(join(imageAuditDir,"remote-image-health.csv"),"utf8").catch(()=>"");
for(const line of previousHealth.split(/\r?\n/).slice(1)){
 if(!line)continue;
 const columns=parseCsvLine(line);
 if(columns[0]==="BROKEN"||columns[0]==="NOT_IMAGE"){
  const badUrls=[columns[5],columns[6]].map(url).filter(Boolean);
  for(const badUrl of badUrls){knownInvalidImageUrls.add(badUrl);knownInvalidImageKeys.add(imageUrlKey(badUrl));}
  const skus=String(columns[4]||"").split(/[;,|]/).map(value=>slug(value)).filter(Boolean);
  for(const sku of skus){
   const current=knownInvalidImageUrlsBySku.get(sku)||new Set();
   for(const badUrl of badUrls)current.add(badUrl);
   knownInvalidImageUrlsBySku.set(sku,current);
  }
 }
}
const map=new Map();
for(const p of products){
 const sku=clean(p.sku),desc=publicDescription(p.description),rawImg=url(p.imageUrl),img=isKnownInvalidImage(rawImg)?"":rawImg,imgs=gallery(p.imageGallery).filter(src=>!isKnownInvalidImage(src)),k=slug(sku),existing=map.get(k),safeExistingImage=existing?.imageUrl&&!isKnownInvalidImage(existing.imageUrl)?existing.imageUrl:"",safeExistingGallery=(existing?.imageGallery||[]).filter(src=>!isKnownInvalidImage(src));
 if(img&&!imgs.includes(img))imgs.unshift(img);
 if(sku&&clean(p.name)&&(clean(p.description).length>=120||(rawImg&&clean(p.machineModel).length>=2&&clean(p.brand).length>=2&&clean(p.category).length>=3))){
  map.set(k,{...existing,...p,sku,description:desc,imageUrl:img||safeExistingImage,imageGallery:[...new Set([...safeExistingGallery,...imgs])],kind:"PRODUCT"});
 }
}
for(const p of parts){
 const sku=clean(p.sku),desc=clean(p.description),rawImg=url(p.imageUrl),img=isKnownInvalidImage(rawImg)?"":rawImg,k=slug(sku),existing=map.get(k),safeExistingImage=existing?.imageUrl&&!isKnownInvalidImage(existing.imageUrl)?existing.imageUrl:"",safeExistingGallery=(existing?.imageGallery||[]).filter(src=>!isKnownInvalidImage(src));
 if(!sku||!clean(p.name)||p.verificationStatus!=="REFERENCE"||!(desc.length>=110||(clean(p.machineModel).length>0&&Object.keys(p.specifications??{}).length>=2)))continue;
 if(existing){
  const imageGallery=[...new Set([...safeExistingGallery,...(img?[img]:[])])];
  const existingModels=Array.isArray(existing.compatibleModels)?existing.compatibleModels:[];
  const partModels=Array.isArray(p.compatibleModels)?p.compatibleModels:[];
  map.set(k,{
   ...existing,
   description:clean(existing.description).length>=clean(p.description).length?existing.description:p.description,
   machineModel:existing.machineModel||p.machineModel||"",
   compatibleModels:[...new Set([...existingModels,...partModels])],
   specifications:{...(p.specifications||{}),...(existing.specifications||{})},
   imageUrl:safeExistingImage||img,
   imageGallery,
   sourceUrl:existing.sourceUrl||p.sourceUrl||"",
   sourceSerialNumber:existing.sourceSerialNumber||p.sourceSerialNumber||"",
   arrangementNumber:existing.arrangementNumber||p.arrangementNumber||"",
   sourceDocumentRef:existing.sourceDocumentRef||p.sourceDocumentRef||"",
   sourceAccessedAt:existing.sourceAccessedAt||p.sourceAccessedAt||"",
   applicationSourceUrl:existing.applicationSourceUrl||p.applicationSourceUrl||"",
   applicationEvidence:existing.applicationEvidence||p.applicationEvidence||"",
   technicalGroup:existing.technicalGroup||p.technicalGroup||null,
   verificationStatus:existing.verificationStatus||p.verificationStatus||""
  });
  continue;
 }
 map.set(k,{...p,sku,description:desc,imageUrl:img,imageGallery:img?[img]:[],kind:"PART_REFERENCE"});
}
// Collapse duplicate SEO identities where CAT- is only a source/brand prefix and the
// unprefixed Caterpillar record has the same brand and exact product name. Keep the
// legacy URL reachable with a canonical link to the primary SKU; database rows stay untouched.
const seoAliasPages=new Map();
const identityText=value=>clean(value).normalize("NFKC").toLocaleLowerCase("fa").replace(/[\s\p{P}\p{S}]+/gu," ").trim();
const identityBrand=value=>{const brand=clean(value).normalize("NFKC").toUpperCase().replace(/[^A-Z0-9]+/g,"");return brand==="CAT"||brand==="CATERPILLAR"?"CATERPILLAR":brand;};
for(const [key,alias] of [...map.entries()]){
 if(!key.startsWith("CAT-"))continue;
 const baseKey=key.slice(4),primary=map.get(baseKey);
 if(!primary)continue;
 const aliasBrand=identityBrand(alias.brand),primaryBrand=identityBrand(primary.brand);
 if(!aliasBrand||aliasBrand!==primaryBrand)continue;
 if(!identityText(alias.name)||identityText(alias.name)!==identityText(primary.name))continue;
 const aliasSku=alias.sku,canonicalSku=primary.sku;
 const aliasDescription=clean(alias.description),primaryDescription=clean(primary.description);
 map.set(baseKey,{
  ...alias,
  ...primary,
  sku:canonicalSku,
  name:primary.name,
  brand:primary.brand,
  category:primary.category||alias.category,
  machineModel:primary.machineModel||alias.machineModel,
  compatibleModels:(primary.compatibleModels?.length?primary.compatibleModels:alias.compatibleModels)||[],
  description:primaryDescription.length>=aliasDescription.length?primary.description:alias.description,
  imageUrl:primary.imageUrl||alias.imageUrl,
  imageGallery:[...new Set([...(primary.imageGallery||[]),...(alias.imageGallery||[])])],
  specifications:{...(alias.specifications||{}),...(primary.specifications||{})},
  sourceUrl:primary.sourceUrl||alias.sourceUrl||"",
  technicalGroup:primary.technicalGroup||alias.technicalGroup||null,
  kind:primary.kind==="PRODUCT"||alias.kind==="PRODUCT"?"PRODUCT":(primary.kind||alias.kind)
 });
 seoAliasPages.set(key,{aliasSku,canonicalSku});
 map.delete(key);
}
console.log("Duplicate CAT-prefixed SEO aliases consolidated: "+seoAliasPages.size);
// Retain previously published product pages when the current API snapshot omits or temporarily fails the strict eligibility filter.
const previousItemDir=join(root,"parts","items");
let retainedPreviousPages=0;
for(const file of await readdir(previousItemDir).catch(()=>[])){
 if(!file.endsWith(".html"))continue;
 const sku=file.slice(0,-5),key=slug(sku);
 if(!sku||map.has(key)||seoAliasPages.has(key))continue;
 const html=await readFile(join(previousItemDir,file),"utf8");
 const decode=v=>String(v??"").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&#x([0-9a-f]+);/gi,(_,n)=>String.fromCodePoint(parseInt(n,16))).replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n)));
 const title=decode((html.match(/<title>(.*?)<\/title>/i)||[])[1]||"");
 const heading=decode((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)||[])[1]||"").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();
 const name=heading.split(sku)[0].replace(/[()（）\s]+$/g,"").trim()||title.split(" | "+sku+" | آموت ماشین")[0].trim();
 const meta=decode((html.match(/<meta name="description" content="([^"]*)"/i)||[])[1]||"");
 const detail=decode((html.match(/<h2>شرح تخصصی و اطلاعات ثبت‌شده<\/h2>\s*<p>([\s\S]*?)<\/p>/i)||[])[1]||"");
 const description=detail||meta||name;
 const image=decode((html.match(/<img class="hero-img" src="([^"]+)"/i)||[])[1]||"");
 const gallery=[...html.matchAll(/<img src="([^"]+)"[^>]*>/gi)].map(x=>decode(x[1])).filter(x=>/^https?:\/\//i.test(x));
 const category=(meta.match(/گروه قطعه\s+([^؛.]+)/)||[])[1]||"قطعات صنعتی";
 const model=(meta.match(/مدل یا خانواده سازگار ثبت‌شده\s+([^؛.]+)/)||[])[1]||"";
 if(!name)continue;
 map.set(key,{sku,name,description,brand:/برند Caterpillar/i.test(meta)?"Caterpillar":"",category,machineModel:model,imageUrl:url(image),imageGallery:[...new Set(gallery)],kind:"PRODUCT",specifications:{}});
 retainedPreviousPages++;
}
console.log("Previously published product pages retained from the last catalog snapshot: "+retainedPreviousPages);
// Apply only exact-SKU images already verified against the official Caterpillar Parts Store.
const evidenceFiles=(await readdir(imageAuditDir).catch(()=>[])).filter(name=>/(?:verified-images|cat-filter-image-verified).*\.json$/i.test(name)).sort();
const officialEvidence=new Map();
for(const file of evidenceFiles){
 let evidence;
 try{evidence=JSON.parse(await readFile(join(imageAuditDir,file),"utf8"));}catch{continue;}
 for(const entry of evidence.verifiedImages||[]){
  const key=slug(entry.sku);
  const images=[...(Array.isArray(entry.imageUrls)?entry.imageUrls:[]),entry.imageUrl]
   .filter(src=>/^https:\/\/caterpillar\.scene7\.com\/is\/image\/Caterpillar\//i.test(String(src||"")));
  if(!key||!images.length||!/^https:\/\/parts\.cat\.com\//i.test(String(entry.sourceUrl||"")))continue;
  const targets=[key,...(key.startsWith("CAT-")?[key.slice(4)]:[])];
  for(const target of targets){
   const current=officialEvidence.get(target)||new Set();
   for(const src of images)current.add(src);
   officialEvidence.set(target,current);
  }
 }
}
let officialEvidenceApplied=0,officialEvidenceAssets=0;
for(const [key,imageSet] of officialEvidence){
 const item=map.get(key);
 if(!item||!imageSet.size)continue;
 const images=[...imageSet];
 item.imageUrl=images[0];
 item.imageGallery=images;
 item.officialCatImageVerified=true;
 officialEvidenceApplied++;
 officialEvidenceAssets+=images.length;
}
let removedKnownInvalidImageRefs=0;
for(const item of map.values()){
 const skuBadUrls=knownInvalidImageUrlsBySku.get(slug(item.sku))||new Set();
 const current=url(item.imageUrl);
 if(current&&(isKnownInvalidImage(current)||skuBadUrls.has(current))){item.imageUrl="";removedKnownInvalidImageRefs++;}
 const before=(item.imageGallery||[]).length;
 item.imageGallery=[...new Set((item.imageGallery||[]).map(url).filter(src=>src&&!isKnownInvalidImage(src)&&!skuBadUrls.has(src)))];
 removedKnownInvalidImageRefs+=before-item.imageGallery.length;
}
console.log("Known invalid image URLs loaded: "+knownInvalidImageUrls.size+"; product image references removed: "+removedKnownInvalidImageRefs);
const items=[...map.values()].sort((a,b)=>a.sku.localeCompare(b.sku,"en")), dir=join(root,"parts");
await rm(join(dir,"items"),{recursive:true,force:true});await rm(join(dir,"categories"),{recursive:true,force:true});
await rm(join(dir,"series"),{recursive:true,force:true});
await mkdir(join(dir,"items"),{recursive:true});await mkdir(join(dir,"categories"),{recursive:true});
await mkdir(join(dir,"series"),{recursive:true});
const shell=(title,desc,canonical,body,img)=>'<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><meta name="author" content="آموت ماشین"><title>'+esc(title)+'</title><meta name="description" content="'+esc(clipMeta(desc,155))+'"><meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="https://amootmachine.ir'+canonical+'"><meta property="og:type" content="website"><meta property="og:locale" content="fa_IR"><meta property="og:site_name" content="آموت ماشین"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(clipMeta(desc,200))+'"><meta property="og:url" content="https://amootmachine.ir'+canonical+'"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+esc(title)+'"><meta name="twitter:description" content="'+esc(clipMeta(desc,200))+'">'+(img?'<meta property="og:image" content="'+esc(img)+'"><meta name="twitter:image" content="'+esc(img)+'">': '')+'<link rel="icon" type="image/png" sizes="512x512" href="/assets/amoot-logo.png"><link rel="stylesheet" href="/style.css">' +(canonical.startsWith("/parts/categories/")||canonical.startsWith("/parts/series/")||canonical.startsWith("/parts/index")?'<link rel="stylesheet" href="/parts/catalog.css?v=20261205brand3">':'')+'<style>.seo-part{max-width:1050px;margin:38px auto 70px;padding:0 20px;line-height:2.1;color:#30383d}.seo-part h1{font-size:clamp(25px,4vw,36px);line-height:1.6}.seo-part h2{font-size:20px;margin-top:30px}.seo-part .muted{color:#68737a}.seo-part .hero-img{display:block;width:min(100%,480px);height:auto;aspect-ratio:4/3;min-height:220px;max-height:360px;object-fit:contain;margin:24px auto;border:1px solid #e6e9eb;border-radius:12px;padding:12px;background:white}.hero-image-wrap{margin:24px auto;max-width:520px}.hero-image-wrap .hero-img{margin:0 auto}.hero-image-wrap figcaption{margin:8px auto 0;color:#68737a;text-align:center;font-size:13px;line-height:1.9}.image-unavailable{margin:24px auto;padding:18px;border:1px dashed #d4dadd;border-radius:10px;background:#f8f9fa;color:#68737a;text-align:center;font-size:14px;line-height:2}.evidence-box{margin:26px 0;padding:18px;border:1px solid #e2e6e8;border-radius:10px;background:#fafbfb}.evidence-box h2{margin-top:0}.evidence-box a{font-weight:700;color:#725800}.seo-gallery{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:10px;max-width:720px;margin:16px auto 24px}.seo-gallery img{width:100%;height:112px;object-fit:contain;border:1px solid #e6e9eb;border-radius:9px;padding:8px;background:#fff}.seo-part .facts,.seo-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin:22px 0}.seo-part .fact,.seo-list a{padding:13px;border:1px solid #e2e6e8;border-radius:9px;background:#fff}.seo-list a{display:block;text-decoration:none;color:#252b30}.seo-list small{display:block;color:#667078;margin-top:5px}.seo-part .cta{display:inline-block;padding:12px 20px;border-radius:8px;background:#24292d;color:#fff;text-decoration:none;font-weight:700}.sku{direction:ltr;unicode-bidi:embed;font-weight:800}.site-footer{background:#202326;color:#fff;border-top:4px solid #ffc400;padding:22px 0;margin-top:44px}.site-footer a{color:#f2f4f5;text-decoration:underline;text-underline-offset:3px}.site-footer a:focus-visible{outline:3px solid #ffc400;outline-offset:3px}</style></head><body><header class="header"><div class="wrap header-main"><a class="brand" href="/"><span class="brand-mark" aria-hidden="true"><i></i></span><span class="brand-name">آموت ماشین<small>AMOOT MACHINE</small></span></a><nav class="main-nav"><a href="/">خانه</a><a href="/search.html">جستجوی قطعات</a><a href="/parts/index.html">کاتالوگ قطعات</a><a href="/guides/index.html">راهنمای فنی</a><a href="/about.html">درباره آموت ماشین</a></nav></div></header>'+body+'<footer class="site-footer"><div class="wrap"><p>آموت ماشین · تأمین قطعات ماشین‌آلات سنگین و تجهیزات صنعتی</p><p><a href="tel:+989355011994">0935 50 11 994</a></p><a href="/search.html">جستجوی پارت‌نامبر</a> · <a href="/guides/index.html">راهنمای فنی</a> · <a href="/about.html">درباره آموت ماشین</a></div></footer></body></html>';
const old=await readFile(join(root,"sitemap.xml"),"utf8").catch(()=>""), urls=new Set(),lastmodByUrl=new Map();
for(const m of old.matchAll(/<loc>(https:\/\/amootmachine\.ir[^<]+)<\/loc>/g)){const path=new URL(m[1]).pathname;if(path.startsWith("/parts/items/")||path.startsWith("/parts/categories/")||path.startsWith("/parts/series/")||/^\/parts\/index(?:-\d+)?\.html$/.test(path))continue;urls.add(m[1]);}
urls.add("https://amootmachine.ir/parts/index.html");
urls.add("https://amootmachine.ir/about.html");
const groups=new Map();
for(const p of items){const cat=clean(p.category||"سایر قطعات");if(!groups.has(cat))groups.set(cat,[]);groups.get(cat).push(p);}
// Keep every product connected to the exact paginated catalog page that lists it.
const catalogPageSize=200;
const catalogPageBySku=new Map(items.map((item,index)=>[item.sku,Math.floor(index/catalogPageSize)+1]));
const imageContainsSku=(src,sku)=>{const token=slug(sku).replaceAll("-","");if(token.length<4)return false;return String(src??"").toUpperCase().replace(/[^A-Z0-9]/g,"").includes(token);};
const approvedImageRefsForProduct=p=>[...new Set([p.imageUrl,...(p.imageGallery||[])].map(url).filter(Boolean))].filter(src=>p.officialCatImageVerified||imageContainsSku(src,p.sku));
let imageRefsExcludedForSkuMismatch=0;
for(const p of items){
 const id=slug(p.sku);if(!id)continue;
 const candidateImageRefs=[...new Set([p.imageUrl,...(p.imageGallery||[])].map(url).filter(Boolean))];
 const approvedImageRefs=approvedImageRefsForProduct(p);
 imageRefsExcludedForSkuMismatch+=candidateImageRefs.length-approvedImageRefs.length;
 const pageImageUrl=approvedImageRefs[0]||"";
 const pageGalleryImages=approvedImageRefs.filter(src=>src!==pageImageUrl);
 const canonical="/parts/items/"+id+".html";
 const brand=clean(p.brand),category=clean(p.category);
 const desc=publicDescription(p.description);
 let displayName=clean(p.name);
 for(const suffix of [" CAT "+p.sku," Caterpillar "+p.sku," "+p.sku])if(displayName.toLowerCase().endsWith(suffix.toLowerCase())){displayName=displayName.slice(0,-suffix.length).trim();break;}
 const model=clean(p.machineModel||(p.compatibleModels||[]).join("، "));
 const persianBrand=/^caterpillar$/i.test(brand)?"کاترپیلار":brand;
 const intro=["مشخصات کاتالوگی "+displayName,"شماره فنی "+p.sku,persianBrand?"برند "+persianBrand:"",category?"گروه قطعه "+category:"",model?"خانواده موتور "+model:"","برای بررسی قیمت، موجودی و تطبیق شماره سریال از آموت ماشین استعلام بگیرید"].filter(Boolean).join("؛ ")+".";
 // Keep the complete technical part name in the title. Search engines may
 // visually shorten long titles, but the source must never truncate a model,
 // specification, or parenthetical phrase in the middle.
 const title=[displayName,p.sku,"آموت ماشین"].filter(Boolean).join(" | ");
 const h1=[displayName,persianBrand?"برند "+persianBrand:"",model?"مدل "+model:"","شماره فنی "+p.sku].filter(Boolean).join(" | ");
 const specValue=v=>Array.isArray(v)?v.map(clean).filter(Boolean).join("، "):(v&&typeof v==="object"?"":clean(v));
 const specLabels={type:"نوع قطعه",part_type:"رده فنی",material:"جنس",dimensions:"ابعاد",weight:"وزن",length:"طول",width:"عرض",height:"ارتفاع",inner_diameter:"قطر داخلی",outer_diameter:"قطر خارجی",inside_diameter_in:"قطر داخلی (اینچ)",outside_diameter_in:"قطر خارجی (اینچ)",thickness_mm:"ضخامت (میلی‌متر)",thickness_in:"ضخامت (اینچ)",width_in:"عرض (اینچ)",length_in:"طول (اینچ)",hole_size_in:"اندازه سوراخ (اینچ)",thread_size:"اندازه رزوه",thread_pitch:"گام رزوه",thread_direction:"جهت رزوه",voltage:"ولتاژ",rated_voltage:"ولتاژ نامی",current:"جریان",resistance:"مقاومت الکتریکی",frequency:"فرکانس",phase:"تعداد فاز",power:"توان",flow_rate:"دبی",flow_direction:"جهت جریان",pressure:"فشار کاری",pressure_rating:"فشار نامی",temperature_range:"محدوده دمای کاری",engine_model:"مدل موتور",application:"کاربرد",position:"محل نصب",mounting_type:"نوع نصب",connector_type:"نوع کانکتور",electrical_connector:"اتصال الکتریکی",bearing_type:"نوع بلبرینگ/رولبرینگ",load_direction:"جهت بار",clearance:"لقی داخلی",cage_material:"جنس قفسه",seal_type:"نوع آب‌بندی",seal_material:"جنس آب‌بند",filter_micron:"درجه فیلتراسیون (میکرون)",micron_rating:"درجه میکرونی",filter_efficiency:"بازده فیلتراسیون",bypass_valve:"شیر بای‌پس",injection_type:"نوع تزریق سوخت",fuel_system:"سامانه سوخت‌رسانی",turbo_model:"مدل توربوشارژر",turbocharger_model:"مدل توربوشارژر",cooling_system:"سامانه خنک‌کاری",lubrication_system:"سامانه روانکاری",shaft_diameter:"قطر شفت",bore:"قطر سیلندر",stroke:"کورس پیستون",cylinder_count:"تعداد سیلندر",configuration:"آرایش سیلندرها",serial_range:"محدوده شماره سریال",source_serial_number:"بازه سریال مرجع",arrangement_number:"شماره آرایش (Arrangement)",manual_page:"صفحه سند فنی",technical_group:"گروه فنی",cat_part_title:"عنوان ثبت‌شده در Cat"};
 const rawSpecEntries=Object.entries(p.specifications&&typeof p.specifications==="object"?p.specifications:{}).map(([k,v])=>[clean(k),specValue(v)]).filter(([k,v])=>k&&v&&!/(?:^|[_\s-])(?:source(?:_evidence|_url|_review)?|cat_source(?:_reviewed_on|_review_status)?|confidence|verification_status|internal_notes|last_checked|evidence|description_status|compatibility_status|specification_scope|review_type|status|scope)(?:$|[_\s-])/i.test(k)).map(([k,v])=>[specLabels[k.toLowerCase()]||k.replace(/[_-]+/g," "),v]);
 const seenSpecEntries=new Set();
 const specEntries=rawSpecEntries.filter(([label,value])=>{const key=label.normalize("NFKC").toLocaleLowerCase("fa").replace(/[\s_-]+/g," ").trim();if(seenSpecEntries.has(key))return false;seenSpecEntries.add(key);return true;}).slice(0,12);
 const modelTokens=model.toUpperCase().split(/[^A-Z0-9]+/).filter(token=>token.length>1);
 const relatedItems=(groups.get(category)||[]).filter(x=>x.sku!==p.sku).map(item=>{
  const otherModel=clean(item.machineModel||(item.compatibleModels||[]).join(" ")).toUpperCase();
  let score=0;
  if(modelTokens.some(token=>otherModel.includes(token)))score+=5;
  if(p.technicalGroup&&item.technicalGroup&&clean(item.technicalGroup).toLowerCase()===clean(p.technicalGroup).toLowerCase())score+=3;
  if(brand&&clean(item.brand)===brand)score+=1;
  return {item,score};
 }).sort((a,b)=>b.score-a.score||a.item.sku.localeCompare(b.item.sku,"en")).slice(0,6).map(x=>x.item);
 const relatedHtml=relatedItems.length?'<h2>شماره‌فنی‌های مرتبط در همین گروه</h2><div class="seo-list">'+relatedItems.map(x=>'<a href="/parts/items/'+slug(x.sku)+'.html"><b>'+esc(x.name)+'</b><small>شماره فنی: '+esc(x.sku)+'</small></a>').join("")+'</div>':"";
 const modelSearch=[model,p.name,p.category].join(" ");
 const modelGuides=[
  [/\bC9\b/i,"/guides/cat-c9-engine-parts.html","C9"],
  [/\bC15\b/i,"/guides/cat-c15-engine-parts.html","C15"],
  [/\bC18\b/i,"/guides/cat-c18-engine-parts.html","C18"],
  [/\b3406C?\b/i,"/guides/cat-3406-engine-parts.html","3406"],
  [/\bG?3408\b/i,"/guides/cat-3408-engine-parts.html","3408"],
  [/\b3512(?:B|C)?\b/i,"/guides/cat-3512-engine-parts.html","3512"],
  [/\b3516(?:B|C|E)?\b/i,"/guides/cat-3516-engine-parts.html","3516"],
  [/marine|دریایی|generator set|generator engine|ژنراتور/i,"/guides/marine-industrial-engine-parts.html","دریایی و ژنراتوری"]
 ];
 const matchedGuide=modelGuides.find(([pattern])=>pattern.test(modelSearch));
 const modelGuideHtml=matchedGuide?'<p><a href="'+matchedGuide[1]+'">راهنمای تخصصی قطعات موتور '+matchedGuide[2]+' و تطبیق پارت‌نامبر</a></p>':"";
 const modelSeries=[
  [/\bC7(?:\.1)?\b/i,"/parts/series/c7.html","C7"],
  [/\bC9(?:\.3)?\b/i,"/parts/series/c9.html","C9"],
  [/\bC13\b/i,"/parts/series/c13.html","C13"],
  [/\bC15\b/i,"/parts/series/c15.html","C15"],
  [/\bC18\b/i,"/parts/series/c18.html","C18"],
  [/\bC27\b/i,"/parts/series/c27.html","C27"],
  [/\bC32\b/i,"/parts/series/c32.html","C32"],
  [/\b3406(?:B|C|E)?\b/i,"/parts/series/3406.html","3406"],
  [/\b3408(?:B|C|E)?\b/i,"/parts/series/3408.html","3408"],
  [/\b3412(?:C|E)?\b/i,"/parts/series/3412.html","3412"],
  [/\b3508(?:B|C)?\b/i,"/parts/series/3508.html","3508"],
  [/\b3512(?:B|C|E)?\b/i,"/parts/series/3512.html","3512"],
  [/\b3516(?:B|C|E)?\b/i,"/parts/series/3516.html","3516"],
  [/\b330[46](?:B)?\b/i,"/parts/series/3304-3306.html","3304 و 3306"],
  [/\b36(?:06|08|12|16)\b/i,"/parts/series/3600.html","3600"],
  [/\bC280-(?:6|8|12|16)\b/i,"/parts/series/c280.html","C280"],
  [/\bC175-16\b/i,"/parts/series/c175-16.html","C175-16"],
  [/\bC4\.4\b/i,"/parts/series/c4-4.html","C4.4"]
 ];
 const matchedSeries=modelSeries.find(([pattern])=>pattern.test(modelSearch));
 const modelSeriesHtml=matchedSeries?'<p><a href="'+matchedSeries[1]+'">مشاهده کاتالوگ قطعات خانواده موتور '+matchedSeries[2]+'</a></p>':"";
 const facts=[["شماره فنی",'<span class="sku">'+esc(p.sku)+'</span>'],["برند",esc(brand||"در حال بررسی")],["گروه قطعه",esc(category||"قطعات صنعتی")]];
 if(model)facts.push(["مدل یا خانواده موتور",esc(model)]);
 for(const [k,v] of specEntries)facts.push([esc(k),esc(v)]);
 facts.push(["وضعیت",p.kind==="PART_REFERENCE"?"مرجع کاتالوگی؛ کنترل سریال الزامی":(Number(p.stock)>0?"موجودی ثبت‌شده؛ تأیید هنگام سفارش":"استعلام موجودی و زمان تأمین")]);
 const galleryImages=pageGalleryImages;
 const galleryHtml=galleryImages.length?'<div class="seo-gallery" aria-label="گالری تصاویر '+esc(p.sku)+'">'+galleryImages.map((src,i)=>'<img src="'+esc(src)+'" alt="نمای '+(i+2)+' از قطعه '+esc(displayName)+'، شماره فنی '+esc(p.sku)+'" width="480" height="360" loading="lazy" decoding="async">').join("")+'</div>':"";
  const primaryImageHtml=pageImageUrl?'<figure class="hero-image-wrap"><img class="hero-img" src="'+esc(pageImageUrl)+'" alt="تصویر مرجع ثبت‌شده برای '+esc(displayName)+'، شماره فنی '+esc(p.sku)+'" width="480" height="360" loading="eager" fetchpriority="high" decoding="async"><figcaption>تصویر مرجع ثبت‌شده در کاتالوگ برای شماره فنی '+esc(p.sku)+'؛ تطبیق نهایی با پلاک و آرایش دستگاه الزامی است.</figcaption></figure>':'<div class="image-unavailable" role="note">تصویر اختصاصی و قابل استناد برای شماره فنی '+esc(p.sku)+' در داده فعلی ثبت نشده است؛ تصویر عمومی گروه قطعه جایگزین نشده است.</div>';
  const evidenceFields=[];
  if(p.sourceDocumentRef)evidenceFields.push(["شناسه سند",p.sourceDocumentRef]);
  if(p.sourceSerialNumber)evidenceFields.push(["بازه سریال ثبت‌شده در مرجع",p.sourceSerialNumber]);
  if(p.arrangementNumber)evidenceFields.push(["شماره آرایش (Arrangement)",p.arrangementNumber]);
  const evidenceUrl=url(p.applicationSourceUrl||p.sourceUrl);
  const evidenceHtml=(evidenceFields.length||p.applicationEvidence||evidenceUrl)?'<section class="evidence-box"><h2>مستندات فنی و محدوده تطبیق</h2>'+(evidenceFields.length?'<div class="facts">'+evidenceFields.map(([label,value])=>'<div class="fact"><b>'+esc(label)+'</b><div>'+esc(value)+'</div></div>').join("")+'</div>':'')+(p.applicationEvidence?'<p>'+esc(p.applicationEvidence)+'</p>':'')+(evidenceUrl?'<p><a href="'+esc(evidenceUrl)+'" target="_blank" rel="noopener noreferrer">مشاهده مرجع فنی ثبت‌شده ↗</a></p>':'')+'<p class="muted">این مستندات برای راهنمایی اولیه‌اند؛ تأیید سازگاری نهایی به شماره سریال و Arrangement واقعی موتور وابسته است.</p></section>':"";
 const schema=p.kind==="PRODUCT"?{"@context":"https://schema.org","@type":"Product",name:displayName,alternateName:h1,sku:p.sku,mpn:p.sku,category:category||undefined,brand:brand?{"@type":"Brand",name:brand}:undefined,description:(intro+" "+desc).slice(0,1500),image:(pageImageUrl?[pageImageUrl,...pageGalleryImages]:undefined),additionalProperty:specEntries.length?specEntries.map(([name,value])=>({"@type":"PropertyValue",name,value})):undefined}:{"@context":"https://schema.org","@type":"WebPage",name:title,url:"https://amootmachine.ir"+canonical,inLanguage:"fa-IR",about:{"@type":"Thing",name:clean(p.name),identifier:p.sku,description:desc.slice(0,1500)}};
 const catalogPage=catalogPageBySku.get(p.sku)||1;
 const catalogPageHref="/parts/index"+(catalogPage===1?"":"-"+catalogPage)+".html";
 const body='<main class="seo-part"><p><a href="/">خانه</a> ← <a href="/parts/index.html">کاتالوگ قطعات</a> ← <a href="'+catalogPageHref+'">فهرست شماره‌فنی‌ها، صفحه '+catalogPage+'</a> ← '+esc(p.sku)+'</p><h1>'+esc(h1)+'</h1><p class="muted">'+esc(displayName)+'</p><p class="muted">'+esc(intro)+'</p>'+primaryImageHtml+galleryHtml+'<div class="facts">'+facts.map(x=>'<div class="fact"><b>'+x[0]+'</b><div>'+x[1]+'</div></div>').join("")+'</div><h2>شرح تخصصی و اطلاعات ثبت‌شده</h2><p>'+esc(desc||intro)+'</p>'+(specEntries.length?'<h2>مشخصات فنی ثبت‌شده</h2><p>موارد زیر از اطلاعات موجود برای همین شماره فنی استخراج شده‌اند؛ در صورت نبود داده، مشخصه‌ای حدس زده نشده است.</p>':'')+evidenceHtml+'<h2>راهنمای تطبیق پیش از سفارش</h2><ul><li>شماره فنی کامل را با نوشته روی قطعه یا کاتالوگ همان سازنده تطبیق دهید.</li><li>مدل و شماره سریال موتور یا دستگاه را برای کنترل نسخه و پیکربندی ارائه کنید.</li><li>ابعاد، اتصالات و مشخصات فنی را فقط در صورت درج در اطلاعات این صفحه، با قطعه موجود مقایسه کنید.</li><li>جایگزینی با شماره فنی دیگر باید بر اساس مرجع سازنده تأیید شود؛ شباهت ظاهری به‌تنهایی کافی نیست.</li></ul><p class="muted">این صفحه مرجع شناسایی و استعلام است و به‌تنهایی تضمین‌کننده سازگاری، موجودی انبار یا قیمت قطعی نیست.</p>'+relatedHtml+'<h2>استعلام قیمت و تطبیق قطعه</h2><p>برای بررسی قیمت روز، موجودی، زمان تأمین و تطبیق دقیق شماره فنی '+esc(p.sku)+' درخواست استعلام ثبت کنید.</p><a class="cta" href="/search.html?q='+encodeURIComponent(p.sku)+'">استعلام این پارت‌نامبر</a><p><a href="/guides/index.html">مطالعه راهنماهای فنی آموت ماشین</a></p>'+modelGuideHtml+modelSeriesHtml+'</main><script type="application/ld+json">'+JSON.stringify([schema,{"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"خانه","item":"https://amootmachine.ir/"},{"@type":"ListItem","position":2,"name":"کاتالوگ قطعات","item":"https://amootmachine.ir/parts/index.html"},{"@type":"ListItem","position":3,"name":p.sku,"item":"https://amootmachine.ir"+canonical}]}]).replace(/</g,"\\u003c")+'</script>';
 await writeFile(join(dir,"items",id+".html"),shell(title,intro,canonical,body,pageImageUrl),"utf8");
 const productUrl="https://amootmachine.ir"+canonical;
 urls.add(productUrl);
 if(p.updatedAt){const updated=new Date(p.updatedAt);if(!Number.isNaN(updated.getTime()))lastmodByUrl.set(productUrl,updated.toISOString());}
}
console.log("Image references excluded because the URL did not identify the exact SKU and no official exact-SKU evidence existed: "+imageRefsExcludedForSkuMismatch);
// Keep legacy CAT-prefixed URLs reachable without making duplicate product pages indexable.
for(const [aliasKey,alias] of seoAliasPages){
 const aliasId=slug(alias.aliasSku),canonical="/parts/items/"+slug(alias.canonicalSku)+".html";
 const title="شماره ثبت‌شده "+alias.aliasSku+" | شماره فنی مرجع "+alias.canonicalSku+" | آموت ماشین";
 const aliasBody='<main class="seo-part"><p><a href="/">خانه</a> ← <a href="/parts/index.html">کاتالوگ قطعات</a></p><h1>'+esc(title)+'</h1><p>این شناسه با پیشوند منبع CAT در داده‌های قبلی ثبت شده است. برای مشاهده صفحه اصلی همان شماره فنی، از پیوند زیر استفاده کنید.</p><p><a href="'+canonical+'">مشاهده قطعه با شماره فنی '+esc(alias.canonicalSku)+'</a></p></main>';
 const aliasHtml='<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><link rel="canonical" href="https://amootmachine.ir'+canonical+'"><link rel="icon" type="image/png" sizes="512x512" href="/assets/amoot-logo.png"><link rel="stylesheet" href="/style.css"></head><body>'+aliasBody+'</body></html>';
 await writeFile(join(dir,"items",aliasId+".html"),aliasHtml,"utf8");
}
const seriesCards=[];
const seriesProfiles=[
 {id:"c9",pattern:/\bC9(?:\.3)?\b/i,name:"Caterpillar C9 و C9.3",description:"کاتالوگ قطعات موتورهای Caterpillar C9 و C9.3 شامل قطعات داخلی، سوخت‌رسانی، فیلتر و خنک‌کاری؛ جستجوی شماره فنی و تطبیق با سریال و آرایش موتور.",guide:"/guides/cat-c9-engine-parts.html"},
 {id:"c15",pattern:/\bC15(?:\.?)?\b/i,name:"Caterpillar C15",description:"کاتالوگ قطعات موتور Caterpillar C15 شامل اجزای داخلی، سوخت‌رسانی، فیلتر، توربو و خنک‌کاری؛ بررسی پارت‌نامبر و تطبیق قطعه با شماره سریال موتور.",guide:"/guides/cat-c15-engine-parts.html"},
 {id:"c18",pattern:/\bC18\b/i,name:"Caterpillar C18",description:"کاتالوگ قطعات موتور Caterpillar C18 برای کاربردهای صنعتی و ماشین‌آلات سنگین؛ بررسی شماره فنی، گروه قطعه و تطبیق با آرایش و شماره سریال موتور.",guide:"/guides/cat-c18-engine-parts.html"},
 {id:"3406",pattern:/\b3406(?:B|C|E)?\b/i,name:"Caterpillar 3406",description:"کاتالوگ قطعات موتور Caterpillar 3406 و نسخه‌های مرتبط؛ جستجوی پارت‌نامبر و بررسی قطعات داخلی، سوخت‌رسانی، روانکاری و خنک‌کاری با تطبیق سریال.",guide:"/guides/cat-3406-engine-parts.html"},
 {id:"3408",pattern:/\b3408(?:B|C|E)?\b/i,name:"Caterpillar 3408",description:"کاتالوگ قطعات موتور Caterpillar 3408 برای تجهیزات صنعتی و ماشین‌آلات سنگین؛ جستجوی شماره فنی و بررسی گروه قطعه و سازگاری با سریال موتور.",guide:"/guides/cat-3408-engine-parts.html"},
 {id:"3512",pattern:/\b3512(?:B|C|E)?\b/i,name:"Caterpillar 3512",description:"کاتالوگ قطعات موتور Caterpillar 3512 برای کاربردهای صنعتی، دریایی و ژنراتوری؛ بررسی شماره فنی و تطبیق قطعه با آرایش و شماره سریال موتور.",guide:"/guides/cat-3512-engine-parts.html"},
 {id:"3516",pattern:/\b3516(?:B|C|E)?\b/i,name:"Caterpillar 3516",description:"کاتالوگ قطعات موتور Caterpillar 3516 برای کاربردهای صنعتی، دریایی و ژنراتوری؛ جستجوی پارت‌نامبر و بررسی سازگاری قطعه با آرایش و سریال موتور.",guide:"/guides/cat-3516-engine-parts.html"},
 {id:"c7",pattern:/\bC7(?:\.1)?\b/i,name:"Caterpillar C7 و C7.1",description:"کاتالوگ قطعات موتورهای Caterpillar C7 و C7.1؛ بررسی قطعات داخلی، سوخت‌رسانی، خنک‌کاری، فیلتر و شماره فنی با تطبیق مدل و سریال موتور.",guide:"/guides/caterpillar-engine-parts.html"},
 {id:"c13",pattern:/\bC13\b/i,name:"Caterpillar C13",description:"کاتالوگ قطعات موتور Caterpillar C13 برای کاربردهای صنعتی، ژنراتوری و ماشین‌آلات سنگین؛ جستجوی پارت‌نامبر و تطبیق قطعه با آرایش و شماره سریال.",guide:"/guides/caterpillar-engine-parts.html"},
 {id:"c27",pattern:/\bC27\b/i,name:"Caterpillar C27",description:"کاتالوگ قطعات موتور Caterpillar C27؛ بررسی شماره فنی قطعات موتور، سوخت‌رسانی، خنک‌کاری و سامانه‌های جانبی بر اساس مدل و سریال.",guide:"/guides/marine-industrial-engine-parts.html"},
 {id:"c32",pattern:/\bC32\b/i,name:"Caterpillar C32",description:"کاتالوگ قطعات موتور Caterpillar C32 برای کاربردهای دریایی و ژنراتوری؛ بررسی پارت‌نامبر، آرایش موتور و شماره سریال پیش از استعلام.",guide:"/guides/marine-industrial-engine-parts.html"},
 {id:"3508",pattern:/\b3508(?:B|C)?\b/i,name:"Caterpillar 3508",description:"کاتالوگ قطعات موتور Caterpillar 3508 و نسخه‌های مرتبط؛ بررسی قطعات موتور، سوخت‌رسانی، روانکاری و خنک‌کاری با تطبیق شماره سریال و آرایش.",guide:"/guides/cat-3406-3408-3512-3516-parts.html"},
 {id:"3412",pattern:/\b3412(?:C|E)?\b/i,name:"Caterpillar 3412",description:"کاتالوگ قطعات موتور Caterpillar 3412 و نسخه‌های مرتبط؛ جستجوی شماره فنی و بررسی سازگاری قطعه با کاربرد صنعتی، دریایی یا ژنراتوری.",guide:"/guides/cat-3406-3408-3512-3516-parts.html"},
 {id:"3304-3306",pattern:/\b330[46](?:B)?\b/i,name:"Caterpillar 3304 و 3306",description:"کاتالوگ قطعات موتورهای Caterpillar 3304 و 3306؛ بررسی شماره فنی قطعات موتورهای صنعتی و ماشین‌آلات بر اساس مدل، آرایش و شماره سریال.",guide:"/guides/caterpillar-engine-parts.html"},
 {id:"3600",pattern:/\b36(?:06|08|12|16)\b/i,name:"Caterpillar 3606، 3608، 3612 و 3616",description:"کاتالوگ مراجع قطعات موتورهای Caterpillar سری 3600؛ جستجوی شماره فنی و تطبیق قطعات با مدل، آرایش و شماره سریال موتور.",guide:"/guides/marine-industrial-engine-parts.html"},
 {id:"c280",pattern:/\bC280-(?:6|8|12|16)\b/i,name:"Caterpillar C280",description:"کاتالوگ مراجع قطعات موتورهای Caterpillar C280-6، C280-8، C280-12 و C280-16؛ تطبیق شماره فنی با نسخه و شماره سریال موتور.",guide:"/guides/marine-industrial-engine-parts.html"},
 {id:"c175-16",pattern:/\bC175-16\b/i,name:"Caterpillar C175-16",description:"کاتالوگ مراجع قطعات موتور Caterpillar C175-16؛ بررسی شماره فنی، گروه قطعه و تطبیق با آرایش و شماره سریال موتور.",guide:"/guides/marine-industrial-engine-parts.html"},
 {id:"c4-4",pattern:/\bC4\.4\b/i,name:"Caterpillar C4.4",description:"کاتالوگ قطعات موتور Caterpillar C4.4؛ بررسی شماره فنی قطعات موتور صنعتی و دیزل‌ژنراتور و تطبیق با شناسه کامل موتور.",guide:"/guides/caterpillar-engine-parts.html"}
];
const explicitModels=p=>[p.machineModel,...(Array.isArray(p.compatibleModels)?p.compatibleModels:[])].map(v=>typeof v==="string"?v:(v&&typeof v==="object"?[v.model,v.name,v.code].filter(Boolean).join(" "):"")).join(" ");
const seriesPageSize=100;
const seriesTechnicalFocus={
 c9:["نوع کاربرد موتور را دقیق کنید: صنعتی، دریایی، ژنراتوری یا کاربرد تخصصی؛ اجزای خنک‌کاری و متعلقات نصب را از روی نسخه واقعی بررسی کنید.","در درخواست قطعات سوخت‌رسانی، کد قطعه و نوع سامانه تزریق را با شماره سریال و Arrangement تطبیق دهید.","برای توربو، افترکولر، پمپ آب و اویل‌پمپ، شماره مجموعه و اتصالات را از مرجع همان موتور کنترل کنید."],
 c15:["نسخه کامل موتور، استاندارد آلایندگی و ریتینگ را از پلاک/مدارک همان موتور ثبت کنید؛ مشخصات یک نسخه C15 به همه نسخه‌ها تعمیم‌پذیر نیست.","در قطعات سوخت‌رسانی و انژکتور، شماره فنی، نوع سیستم تزریق و نیاز احتمالی به کدینگ یا تست را کنترل کنید.","برای قطعات داخلی، شماره سریال، اندازه تعمیراتی و سابقه تعمیر اساسی را کنار پارت‌نامبر ارائه کنید."],
 c18:["ریتینگ، نسخه موتور و نوع کاربرد را جداگانه ثبت کنید؛ آرایش توربو و تجهیزات جانبی می‌تواند در نسخه‌های مختلف تفاوت داشته باشد.","در قطعات توربو و افترکولر، شماره مجموعه، پوسته، اتصالات روغن/هوا و نوع عملگر را با مستندات همان موتور تطبیق دهید.","برای ژنراتور، اطلاعات پکیج و آلترناتور را نیز در کنار شماره سریال موتور ارائه کنید."],
 "3406":["پسوند مدل و کاربرد موتور را مشخص کنید؛ نسخه‌های مختلف 3406 را صرفاً بر اساس نام پایه یکسان فرض نکنید.","برای قطعات سوخت‌رسانی، پمپ و انژکتور، کد کامل قطعه و محدوده سریال را بررسی کنید.","در قطعات داخلی مانند پیستون، رینگ و یاتاقان، اندازه استاندارد/تعمیراتی و سابقه تعمیر اهمیت دارد."],
 "3408":["مدل دیزل 3408 را از نسخه گازسوز G3408 تفکیک کنید؛ اجزای سوخت‌رسانی و کنترل این کاربردها قابل تعمیم به یکدیگر نیستند.","در کاربرد صنعتی یا دریایی، نوع خنک‌کاری، مسیر اگزوز و متعلقات نصب را از روی پلاک و آرایش واقعی مشخص کنید.","برای قطعات داخلی، شماره گروه قطعه، اندازه تعمیراتی و سمت/موقعیت نصب را ثبت کنید."],
 "3512":["پسوند مدل و کاربرد دریایی، صنعتی یا ژنراتوری را مشخص کنید؛ ریتینگ و تجهیزات پکیج بر انتخاب قطعات جانبی اثر می‌گذارند.","در مجموعه ژنراتور، مدل و شماره سریال موتور و آلترناتور و اطلاعات کوپلینگ/هوزینگ را جداگانه ثبت کنید.","برای یاتاقان، میل‌لنگ، پیستون و بوش، اندازه تعمیراتی و موقعیت بانک سیلندر باید با سند تعمیر تطبیق داده شود."],
 "3516":["نسخه کامل 3516 و پسوندهای آن را ثبت کنید؛ ریتینگ، کنترلر و تجهیزات جانبی را از یک نسخه به نسخه دیگر تعمیم ندهید.","برای موتور V16، بانک سیلندر، سمت نصب و موقعیت قطعه را در درخواست مشخص کنید.","در پکیج ژنراتور، مدل آلترناتور، فلایویل/هوزینگ، کوپلینگ و کنترلر را در کنار مشخصات موتور بررسی کنید."]
};
const seriesCategoryLinks={
 c9:["fuel","filters","turbo","cooling","engine-internals"],c15:["fuel","filters","turbo","cooling","engine-internals"],c18:["fuel","filters","turbo","cooling","engine-internals"],
 "3406":["fuel","filters","cooling","engine-internals","bearings"],"3408":["fuel","filters","turbo","cooling","engine-internals","bearings"],
 "3512":["fuel","filters","turbo","cooling","engine-internals","bearings","electrical"],"3516":["fuel","filters","turbo","cooling","engine-internals","bearings","electrical"]
};
const seriesCategoryTitles={bearings:"بلبرینگ و یاتاقان",filters:"فیلترها",fuel:"سوخت‌رسانی و انژکتور",turbo:"توربوشارژر و هوارسانی",cooling:"خنک‌کاری", "engine-internals":"قطعات داخلی موتور",electrical:"قطعات برقی و سنسورها"};
for(const profile of seriesProfiles){
 const list=items.filter(p=>profile.pattern.test(explicitModels(p)));
 if(list.length<5)continue;
 const pageCount=Math.ceil(list.length/seriesPageSize);
 for(let page=0;page<pageCount;page++){
  const pageItems=list.slice(page*seriesPageSize,(page+1)*seriesPageSize);
  const canonical="/parts/series/"+profile.id+(page?"-"+(page+1):"")+".html";
  const shortName=profile.name.replace(/^Caterpillar\s+/,"");
  const title=page===0?"قطعات موتور "+shortName+" | آموت ماشین":clipMeta("قطعات "+shortName,32)+" | صفحه "+(page+1)+" | آموت ماشین";
  const description=page===0?profile.description:clipMeta(profile.description,125)+" صفحه "+(page+1)+" از "+pageCount+".";
  const pagination=Array.from({length:pageCount},(_,i)=>'<a href="/parts/series/'+profile.id+(i?"-"+(i+1):"")+'.html"'+(i===page?' aria-current="page"':'')+'>'+(i+1)+'</a>').join(" ");
  const rangeStart=page*seriesPageSize+1,rangeEnd=page*seriesPageSize+pageItems.length;
  const focusItems=seriesTechnicalFocus[profile.id]||["مدل کامل، شماره سریال، Arrangement Number و نوع کاربرد را ثبت کنید.","برای هر قطعه، شماره فنی و موقعیت نصب را با کاتالوگ همان نسخه موتور تطبیق دهید.","جایگزینی قطعه فقط با مرجع معتبر و محدوده سریال تأیید شود."];
  const relatedCategoryIds=seriesCategoryLinks[profile.id]||["fuel","filters","engine-internals"];
  const relatedCategoryHtml='<h2>دسته‌های فنی مرتبط با این خانواده موتور</h2><div class="seo-list">'+relatedCategoryIds.map(id=>'<a href="/parts/categories/'+id+'.html"><b>'+esc(seriesCategoryTitles[id]||id)+'</b><small>مشاهده قطعات و شماره‌فنی‌های ثبت‌شده</small></a>').join("")+'</div>';
  const body='<main class="seo-part"><p><a href="/">خانه</a> ← <a href="/parts/index.html">کاتالوگ قطعات</a> ← '+esc(profile.name)+'</p><h1>قطعات موتور '+esc(profile.name)+' | کاتالوگ پارت‌نامبر'+(page?" – صفحه "+(page+1):"")+'</h1><p>'+esc(profile.description)+'</p><h2>راهنمای فنی و نکات اختصاصی شناسایی '+esc(profile.name)+'</h2><ul>'+focusItems.map(item=>'<li>'+esc(item)+'</li>').join("")+'</ul><p>اطلاعات این بخش برای هدایت بررسی فنی است؛ هیچ شماره قطعه‌ای صرفاً بر اساس شباهت مدل، نام یا تصویر به‌عنوان قطعه سازگار تأیید نمی‌شود.</p>'+relatedCategoryHtml+'<h2>شماره‌فنی‌های ثبت‌شده برای این خانواده موتور</h2><p>'+list.length+' مدخل دارای اشاره صریح به این مدل در داده‌های کاتالوگ آموت ماشین شناسایی شده است. این صفحه مدخل‌های '+rangeStart+' تا '+rangeEnd+' را نمایش می‌دهد؛ پیش از سفارش، هر پارت‌نامبر را با کاتالوگ سازنده و شناسه کامل موتور تطبیق دهید.</p><nav aria-label="صفحه‌بندی کاتالوگ سری موتور" style="display:flex;gap:10px;flex-wrap:wrap;margin:18px 0">'+pagination+'</nav><div class="seo-list">'+pageItems.map(p=>'<a href="/parts/items/'+slug(p.sku)+'.html"><b>'+esc(p.name)+'</b><small>شماره فنی: '+esc(p.sku)+' · '+esc(p.category||"قطعات موتور")+'</small></a>').join("")+'</div><nav aria-label="صفحه‌بندی کاتالوگ سری موتور" style="display:flex;gap:10px;flex-wrap:wrap;margin:18px 0">'+pagination+'</nav><h2>اطلاعات لازم برای استعلام</h2><ul><li>مدل کامل و شماره سریال موتور</li><li>Arrangement Number و نوع کاربرد تجهیز</li><li>شماره فنی قطعه و تعداد موردنیاز</li><li>تصویر پلاک موتور یا قطعه در صورت دسترسی</li></ul><p><a href="'+profile.guide+'">مطالعه راهنمای تخصصی '+esc(profile.name)+'</a> · <a href="/search.html">جستجوی شماره فنی در کاتالوگ</a></p><a class="cta" href="/search.html">استعلام قطعات '+esc(profile.name)+'</a></main><script type="application/ld+json">'+JSON.stringify({"@context":"https://schema.org","@type":"CollectionPage",name:title,description,url:"https://amootmachine.ir"+canonical,inLanguage:"fa-IR",breadcrumb:{"@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"خانه",item:"https://amootmachine.ir/"},{"@type":"ListItem",position:2,name:"کاتالوگ قطعات",item:"https://amootmachine.ir/parts/index.html"},{"@type":"ListItem",position:3,name:"قطعات موتور "+profile.name,item:"https://amootmachine.ir"+canonical}]},about:{"@type":"Thing",name:profile.name,description:profile.description},mainEntity:{"@type":"ItemList",numberOfItems:pageItems.length,itemListElement:pageItems.map((p,i)=>({"@type":"ListItem",position:page*seriesPageSize+i+1,name:clean(p.name),url:"https://amootmachine.ir/parts/items/"+slug(p.sku)+".html"}))}}).replace(/</g,"\\u003c")+'</script>';
  await writeFile(join(dir,"series",profile.id+(page?"-"+(page+1):"")+".html"),shell(title,description,canonical,body),"utf8");
  urls.add("https://amootmachine.ir"+canonical);
 }
 seriesCards.push('<a href="/parts/series/'+profile.id+'.html"><b>قطعات '+esc(profile.name)+'</b><small>'+list.length+' شماره فنی · '+pageCount+' صفحه</small></a>');
}
const categoryCards=[];
// Category profiles map products to one relevant landing page; dynamic technical-group pages cover remaining source groups with enough depth.
// Category coverage is verified in both directions against the low-inlink SKU cohort before this PR is ready.
const categoryProfiles=[
 {id:"bearings",patterns:[/bearing|rotating component|piston bearing|transmission planetary/i],title:"بلبرینگ و رولبرینگ صنعتی و ماشین‌آلات سنگین",description:"کاتالوگ بلبرینگ و رولبرینگ ماشین‌آلات سنگین و تجهیزات صنعتی؛ بررسی شماره فنی، ابعاد، نوع بار، لقی و آب‌بندی برای انتخاب و استعلام با تطبیق کاربرد.",intro:"بلبرینگ و رولبرینگ در مجموعه‌های دوار موتور، گیربکس، محور، پمپ و تجهیزات صنعتی نقش مستقیم در کنترل اصطکاک و حفظ موقعیت شفت دارند. انتخاب صرفاً بر اساس قطر داخلی و خارجی کافی نیست؛ نوع بار، سرعت، دمای کار، روش روانکاری و فضای نصب نیز باید با کد کامل سازنده تطبیق داده شود.",checks:["کد کامل حک‌شده روی رینگ و پسوندهای آن را ثبت کنید؛ پسوند می‌تواند نوع قفسه، آب‌بندی، لقی یا تلرانس را مشخص کند.","قطر داخلی، قطر خارجی و عرض را با ابزار اندازه‌گیری مناسب کنترل کنید؛ اندازه مشابه به‌تنهایی اثبات‌کننده جایگزینی نیست.","بار شعاعی و محوری، سرعت چرخش، دما، آلودگی و روش روانکاری را مشخص کنید.","پیش از سفارش، شماره سریال دستگاه و موقعیت نصب را با کاتالوگ سازنده تطبیق دهید."],guide:"/guides/industrial-bearings.html"},
 {id:"exhaust",patterns:[/exhaust|muffler|silencer|tailpipe|aftertreatment|particulate|diesel oxidation|selective catalytic|\b(?:DPF|DOC|SCR|DEF)\b|اگزوز|صدا.?خفه.?کن|کاتالیست|emission control/i],title:"قطعات سیستم اگزوز و کنترل آلایندگی موتور دیزل",description:"کاتالوگ قطعات اگزوز و سامانه کنترل آلایندگی موتور دیزل؛ بررسی شماره فنی و تطبیق با مدل و سریال موتور.",intro:"سامانه اگزوز و کنترل آلایندگی به نسخه موتور، استاندارد آلایندگی، آرایش نصب و کاربرد دریایی یا صنعتی وابسته است.",checks:["مدل کامل موتور، شماره سریال، Arrangement و استاندارد آلایندگی را ثبت کنید.","شماره فنی و محل نصب قطعه را با کاتالوگ همان نسخه موتور تطبیق دهید.","برای اجزای پس‌پالایش، نوع سامانه و مشخصات سنسورها و اتصالات را بررسی کنید."],guide:"/guides/caterpillar-engine-parts.html"},
 {id:"filters",patterns:[/filter|filtration/i],title:"فیلتر روغن، سوخت، هوا و هیدرولیک ماشین‌آلات",description:"کاتالوگ فیلتر روغن، سوخت، هوا و هیدرولیک ماشین‌آلات سنگین؛ جستجوی شماره فنی و بررسی ابعاد، رزوه، درجه فیلتراسیون و کاربرد فیلتر پیش از سفارش.",intro:"فیلتر مناسب باید با مدار و شرایط کاری تجهیز سازگار باشد. شباهت ظاهری یا یکسان بودن رزوه، برای جایگزینی کافی نیست؛ ظرفیت نگهداری آلودگی، افت فشار، شیر بای‌پس و مشخصات آب‌بندی نیز اهمیت دارند.",checks:["نوع سیال و محل نصب فیلتر را تعیین کنید: روغن موتور، سوخت، هوای ورودی یا روغن هیدرولیک.","شماره فنی کامل، ابعاد، رزوه و سطح آب‌بندی را با مرجع سازنده مقایسه کنید.","در فیلترهای حساس، درجه فیلتراسیون و افت فشار مجاز را بررسی کنید.","فاصله سرویس و شرایط محیطی مانند گردوغبار، آب و کیفیت سوخت را در انتخاب لحاظ کنید."],guide:"/guides/filters-maintenance-parts.html"},
 {id:"turbo",patterns:[/turbo|air intake|air inlet/i],title:"توربوشارژر و قطعات هوارسانی موتور دیزل",description:"کاتالوگ توربوشارژر و قطعات هوارسانی موتور دیزل؛ بررسی شماره فنی، پوسته، مجموعه مرکزی و کاربرد قطعه برای تطبیق با مدل و سریال موتور.",intro:"توربوشارژر بخشی از سامانه هوارسانی موتور است و انتخاب آن باید با مدل دقیق موتور، ریتینگ، آرایش نصب و شماره مجموعه تطبیق داده شود. توربوهای دارای ظاهر مشابه ممکن است از نظر پوسته، چرخ، عملگر یا کالیبراسیون متفاوت باشند.",checks:["شماره قطعه و پلاک سازنده توربو را از روی بدنه ثبت کنید.","مدل موتور، شماره سریال، Arrangement و کاربرد دریایی یا صنعتی را مشخص کنید.","جهت و موقعیت ورودی و خروجی، اتصالات روغن و خنک‌کاری و نوع عملگر را بررسی کنید.","علت خرابی قبلی مانند کمبود روغن، جسم خارجی یا نشتی هوا را پیش از نصب مجدد بررسی کنید."],guide:"/guides/caterpillar-engine-parts.html"},
 {id:"fuel",patterns:[/fuel|inject|pump.*fuel|rail/i],title:"قطعات سیستم سوخت‌رسانی و انژکتور موتور دیزل",description:"کاتالوگ قطعات سوخت‌رسانی موتور دیزل شامل انژکتور، پمپ، ریل و خطوط سوخت؛ بررسی شماره فنی و تطبیق با مدل، آرایش و شماره سریال موتور.",intro:"قطعات سوخت‌رسانی به فشار کاری، نوع سیستم تزریق، کالیبراسیون و نسخه موتور وابسته‌اند. انتخاب بر اساس نام عمومی قطعه یا شباهت کانکتور می‌تواند باعث عملکرد نامناسب یا آسیب به سامانه شود.",checks:["شماره فنی و کد سازنده قطعه را به‌صورت کامل ثبت کنید.","مدل، شماره سریال و Arrangement موتور را در اختیار تأمین‌کننده قرار دهید.","نوع سیستم تزریق و مشخصات فشار/اتصال را از مستندات همان موتور بررسی کنید.","برای انژکتور و پمپ، نیاز به کدینگ، تست یا تنظیم تخصصی را پیش از سفارش مشخص کنید."],guide:"/guides/caterpillar-engine-parts.html"},
 {id:"hydraulic",patterns:[/hydraulic|hydraulics/i],title:"قطعات هیدرولیک ماشین‌آلات راهسازی و معدنی",description:"کاتالوگ قطعات هیدرولیک ماشین‌آلات راهسازی و معدنی؛ بررسی پمپ، شیر، سیلندر، آب‌بند و شماره فنی برای انتخاب و استعلام متناسب با دستگاه.",intro:"عملکرد مدار هیدرولیک به هماهنگی فشار، دبی، جابه‌جایی، نوع کنترل و اتصالات وابسته است. قطعه‌ای با ظاهر مشابه ممکن است از نظر جهت چرخش، ظرفیت یا تنظیمات با مدار دستگاه سازگار نباشد.",checks:["مدل دستگاه، شماره سریال و موقعیت نصب قطعه را مشخص کنید.","پلاک و کد کامل پمپ یا شیر و اطلاعات سازنده را ثبت کنید.","فشار کاری، دبی، جابه‌جایی، جهت چرخش و نوع کنترل را از مستندات فنی استخراج کنید.","نوع و سایز پورت‌ها، شفت، فلنج و سیال توصیه‌شده را تطبیق دهید."],guide:"/guides/hydraulic-parts.html"},
 {id:"cooling",patterns:[/cooling|water pump|oil cooler|radiator/i],title:"قطعات سیستم خنک‌کاری موتور و ماشین‌آلات",description:"فهرست قطعات سیستم خنک‌کاری موتورهای دیزل و ماشین‌آلات سنگین؛ بررسی رادیاتور، واترپمپ، ترموستات و شماره فنی برای تطبیق با مدل و سریال دستگاه.",intro:"سیستم خنک‌کاری از چند جزء وابسته تشکیل شده و ظرفیت، مسیر جریان، اتصالات و نوع کاربرد موتور در انتخاب قطعه اهمیت دارد. تفاوت نسخه دریایی، ژنراتوری و صنعتی می‌تواند در مجموعه خنک‌کاری مؤثر باشد.",checks:["نوع موتور و کاربرد آن را مشخص کنید؛ دریایی، ژنراتوری یا صنعتی.","شماره فنی قطعه، آرایش اتصالات و جهت جریان را بررسی کنید.","برای واترپمپ، نوع محرک، فلنج و مشخصات پروانه را تطبیق دهید.","برای رادیاتور و خنک‌کن، ابعاد، ظرفیت و اتصالات را از مرجع همان تجهیز کنترل کنید."],guide:"/guides/marine-industrial-engine-parts.html"},
 {id:"engine-internals",patterns:[/engine|piston|cylinder|camshaft|crankshaft|valve train|gasket|seal|lubrication|overhaul/i],title:"قطعات داخلی موتور دیزل و کیت تعمیراتی",description:"کاتالوگ قطعات داخلی موتور دیزل شامل پیستون، رینگ، یاتاقان، سوپاپ و اجزای تعمیراتی؛ بررسی شماره فنی و تطبیق قطعه با مدل و سریال موتور.",intro:"قطعات داخلی موتور به نسخه ساخت، ابعاد تعمیراتی، شماره سریال و آرایش موتور وابستگی بالایی دارند. حتی در یک خانواده موتور، تفاوت‌های تولیدی و تعمیراتی می‌تواند شماره فنی یا اندازه قطعه را تغییر دهد.",checks:["مدل کامل موتور، شماره سریال و Arrangement را ثبت کنید.","شماره فنی و اندازه استاندارد یا تعمیراتی قطعه را از روی مستندات بررسی کنید.","برای قطعات جفت‌شونده، اندازه‌گیری میل‌لنگ، سیلندر و لقی‌ها را به تعمیرکار متخصص بسپارید.","اجزای کیت تعمیراتی را با فهرست قطعات همان موتور تطبیق دهید."],guide:"/guides/caterpillar-engine-parts.html"},
 {id:"gaskets-seals",patterns:[/gasket|seal|o-ring|oring|آب.?بند|اورینگ|sealing washer|bonded washer/i],title:"واشر، گسکت و آب‌بند ماشین‌آلات صنعتی",description:"کاتالوگ واشر، گسکت، اورینگ و آب‌بند ماشین‌آلات سنگین؛ بررسی جنس، ابعاد، پروفیل، شیار نصب و سازگاری با سیال و دمای کاری پیش از سفارش.",intro:"واشرها و آب‌بندها برای جلوگیری از نشت سیال، حفظ فشار و جداسازی مسیرهای روغن، سوخت، آب و هوا به‌کار می‌روند. انتخاب قطعه صرفاً بر اساس ظاهر یا قطر تقریبی کافی نیست؛ جنس، پروفیل، ابعاد شیار، فشار، دما و نوع سیال باید با محل نصب تطبیق داده شود.",checks:["شماره فنی کامل و محل نصب قطعه را از روی نقشه یا کاتالوگ ثبت کنید.","قطر داخلی و خارجی، ضخامت، مقطع و شکل شیار آب‌بندی را با قطعه قبلی مقایسه کنید.","سازگاری جنس آب‌بند با روغن، سوخت، خنک‌کننده، فشار و دمای کاری را بررسی کنید.","برای قطعات موتور، گیربکس و هیدرولیک، مدل و شماره سریال دستگاه را هنگام استعلام اعلام کنید."],guide:"/guides/gaskets-seals.html"},
 {id:"electrical",patterns:[/connector|receptacle|sensor|stator|rotor|solenoid|switch|wiring|harness|relay|alternator|starter|electrical|ampseal|کانکتور|سنسور|برقی|سوئیچ|دینام|استارت|رله|سیم.?کشی/i],title:"قطعات برقی و الکترونیکی ماشین‌آلات سنگین",description:"کاتالوگ سنسور، سوئیچ، سلونوئید، کانکتور، استاتور و قطعات برقی ماشین‌آلات سنگین؛ بررسی شماره فنی و مشخصات اتصال و ولتاژ.",intro:"قطعات برقی و الکترونیکی برای پایش، کنترل و راه‌اندازی موتور و ماشین‌آلات استفاده می‌شوند. سنسورها، سوئیچ‌ها، سلونوئیدها، کانکتورها، دسته‌سیم‌ها و اجزای شارژ یا استارت از نظر کاربرد و مشخصات یکسان نیستند؛ تطبیق باید با شماره فنی و اطلاعات دقیق دستگاه انجام شود.",checks:["نوع قطعه، شماره فنی و محل نصب را با نقشه یا کاتالوگ همان مدل تطبیق دهید.","برای سنسورها، نوع اندازه‌گیری، بازه فشار یا دما و مشخصات اتصال را بررسی کنید.","برای کانکتورها، تعداد و آرایش پین، کلیدگذاری، آب‌بندی و نوع بدنه را تطبیق دهید.","ولتاژ، نوع جریان و مشخصات عملگرهای برقی را از پلاک یا مستندات سازنده بررسی کنید.","مدل و شماره سریال دستگاه و کد مجموعه را هنگام استعلام اعلام کنید."],guide:"/guides/electrical-parts.html"},
 {id:"fasteners",patterns:[/screw|bolt|nut|stud|rivet|dowel|pin|washer|fastener|پیچ|مهره|پرچ|پین|خار/i],title:"پیچ، مهره و اتصالات ماشین‌آلات سنگین",description:"کاتالوگ پیچ، مهره، استادبولت، پین و واشر ماشین‌آلات سنگین؛ بررسی رزوه، گام، طول، گرید مقاومتی و محل نصب برای انتخاب و استعلام.",intro:"اتصالات رزوه‌ای و قطعات سخت‌افزاری در موتور، شاسی، گیربکس و تجهیزات جانبی نقش سازه‌ای و ایمنی دارند. انتخاب اتصال باید بر اساس ابعاد کامل، نوع رزوه، گرید مقاومتی، جنس، پوشش و محل نصب انجام شود؛ قطر و طول مشابه به‌تنهایی برای جایگزینی کافی نیست.",checks:["قطر اسمی، گام رزوه، طول و نوع رزوه متریک یا اینچی را ثبت کنید.","شکل سر پیچ، طول بخش بدون رزوه، نوع مهره و کلاس رزوه را با قطعه اصلی تطبیق دهید.","گرید مقاومتی، جنس و پوشش سطحی را از علامت قطعه یا مرجع سازنده بررسی کنید.","گشتاور بستن و روش قفل‌کردن را فقط از دستورالعمل سرویس همان مجموعه استخراج کنید.","مدل و شماره سریال دستگاه و محل دقیق نصب را هنگام استعلام اعلام کنید."],guide:"/guides/fasteners.html"},
 {id:"drivetrain",patterns:[/drivetrain|transmission|gearbox|torque converter/i],title:"قطعات گیربکس و سیستم انتقال قدرت",description:"کاتالوگ قطعات گیربکس و انتقال قدرت ماشین‌آلات سنگین؛ جستجوی پارت‌نامبر و بررسی دنده، کلاچ، شفت و اجزای انتقال نیرو پیش از ثبت استعلام.",intro:"قطعات انتقال قدرت باید با مدل دقیق گیربکس یا مجموعه انتقال، نسبت‌ها، نسخه ساخت و محل نصب مطابقت داشته باشند. یکسان بودن نام قطعه، تضمین‌کننده سازگاری با مجموعه نیست.",checks:["مدل و شماره سریال دستگاه و کد مجموعه گیربکس را ثبت کنید.","شماره فنی قطعه و شماره گروه/زیرمجموعه را با کاتالوگ تطبیق دهید.","تعداد دندانه، ابعاد، نسبت و موقعیت نصب را در صورت مرتبط بودن کنترل کنید.","پیش از سفارش، تفاوت نسخه‌ها و جایگزینی‌های تأییدشده را از مرجع معتبر بررسی کنید."],guide:"/guides/undercarriage-transmission-parts.html"},
 {id:"undercarriage",patterns:[/undercarriage|track roller|track|sprocket|idler/i],title:"قطعات زیربندی ماشین‌آلات زنجیری",description:"کاتالوگ قطعات زیربندی ماشین‌آلات زنجیری شامل زنجیر، رولیک، دنده اسپراکت و کفشک؛ بررسی شماره فنی و مشخصات دستگاه پیش از انتخاب و استعلام.",intro:"انتخاب قطعات زیربندی به مدل و وزن عملیاتی دستگاه، عرض کفشک، گام زنجیر، تعداد دندانه و طراحی مجموعه وابسته است. اندازه‌گیری و تطبیق شماره قطعه پیش از سفارش، احتمال خطای تأمین را کاهش می‌دهد.",checks:["مدل و شماره سریال دستگاه و نوع زیربندی را مشخص کنید.","گام زنجیر، عرض کفشک و مشخصات رولیک و آیدلر را کنترل کنید.","تعداد دندانه و پروفیل اسپراکت را با زنجیر نصب‌شده تطبیق دهید.","میزان سایش قطعات جفت‌شونده را در تصمیم تعویض هم‌زمان لحاظ کنید."],guide:"/guides/undercarriage-transmission-parts.html"},
 {id:"marine-engine",patterns:[/marine|دریایی|generator set|generator engine|ژنراتور/i],title:"قطعات موتورهای دریایی و ژنراتورهای صنعتی",description:"کاتالوگ قطعات موتورهای دریایی و ژنراتورهای صنعتی؛ بررسی شماره فنی، مدل موتور، آرایش، شماره سریال و کاربرد برای تطبیق و استعلام قطعات.",intro:"قطعات موتورهای دریایی و ژنراتورهای صنعتی ممکن است با نسخه‌های ماشین‌آلات زمینی تفاوت داشته باشند. سیستم خنک‌کاری، خطوط سیال، سوخت‌رسانی، روانکاری و تجهیزات جانبی باید با مدل، Arrangement و شماره سریال همان موتور تطبیق داده شوند.",checks:["مدل کامل موتور، شماره سریال و Arrangement Number را ثبت کنید.","کاربرد دریایی، ژنراتوری یا صنعتی و نوع سیستم خنک‌کاری را مشخص کنید.","شماره فنی و محل نصب قطعه را با کاتالوگ همان نسخه موتور تطبیق دهید.","جایگزینی قطعه را فقط با مرجع سازنده و اطلاعات سریال تأیید کنید."],guide:"/guides/marine-industrial-engine-parts.html"},

 {id:"air-systems",patterns:[/air compressor|compressed air|air control valve|pressure relief valve|compressor governor|سیستم هوای فشرده|کمپرسور هوا|شیرهای کنترل هوا|شیر اطمینان کمپرسور|رگولاتور کمپرسور|گاورنر کمپرسور/i],title:"قطعات سیستم هوای فشرده و کمپرسور",description:"کاتالوگ قطعات کمپرسور و مدار هوای فشرده ماشین‌آلات؛ بررسی شماره فنی، فشار کاری، اتصالات و کاربرد قطعه پیش از استعلام.",intro:"قطعات هوای فشرده و کمپرسور باید با مدل موتور یا ماشین، فشار کاری، نوع کنترل و اتصالات مدار تطبیق داده شوند.",checks:["مدل دستگاه و شماره سریال را ثبت کنید.","فشار کاری، نوع شیر یا رگولاتور و مشخصات اتصال را از مستندات سازنده بررسی کنید.","برای قطعات کمپرسور، شماره فنی و نسخه مجموعه را با کاتالوگ همان تجهیز تطبیق دهید."],guide:"/guides/caterpillar-engine-parts.html"},
 {id:"lubrication",patterns:[/lubrication|engine oil|oil pump|oil jet|suction screen|oil filler|oil sampling|oil base|oil base assembly|روغن.?کاری|روغن موتور|پمپ روغن|جت روغن|توری مکش پمپ روغن|شیر نمونه.?گیری روغن|درپوش پرکن روغن|درپوش محافظ روغن/i],title:"قطعات سیستم روغن‌کاری موتور و ماشین‌آلات",description:"کاتالوگ پمپ، شیر، صافی، خطوط و متعلقات روغن‌کاری موتور؛ تطبیق شماره فنی و محل نصب با مدل و شماره سریال دستگاه.",intro:"قطعات روغن‌کاری برای حفظ فشار و جریان روغن در موتور و مجموعه‌های مکانیکی به‌کار می‌روند. انتخاب باید با مدار، فشار، دبی و محل نصب قطعه مطابقت داشته باشد.",checks:["مدل موتور، شماره سریال و محل نصب قطعه را مشخص کنید.","شماره فنی پمپ، شیر، صافی یا خط روغن را با کاتالوگ همان نسخه تطبیق دهید.","برای قطعات کنترلی، فشار و مسیر جریان روغن را بررسی کنید."],guide:"/guides/caterpillar-engine-parts.html"},
 {id:"mounts-supports",patterns:[/mount|support|bracket|structure|seat support|panel base|پایه|تکیه.?گاه|براکت|سازه|ضربه.?گیر|پایه نگهدارنده|تیرک|کاور نگهدارنده|مجموعه نگهدارنده/i],title:"پایه‌ها، براکت‌ها و مجموعه‌های نگهدارنده",description:"فهرست پایه، براکت، تکیه‌گاه و قطعات سازه‌ای ماشین‌آلات؛ بررسی محل نصب، ابعاد و شماره فنی پیش از استعلام.",intro:"پایه‌ها و تکیه‌گاه‌ها از نظر ابعاد، نقاط اتصال، جنس و موقعیت نصب به مدل دستگاه و مجموعه وابسته‌اند. تطبیق ظاهری به‌تنهایی برای جایگزینی کافی نیست.",checks:["محل دقیق نصب و شماره گروه مجموعه را مشخص کنید.","ابعاد، فاصله سوراخ‌ها و نوع اتصال را با قطعه اصلی تطبیق دهید.","شماره سریال دستگاه و شماره فنی را هنگام استعلام اعلام کنید."],guide:"/guides/caterpillar-engine-parts.html"},
 {id:"cab-controls",patterns:[/cab|camera|display|cellular radio|instrument panel|seat|کابین|دوربین|نمایشگر|پنل ابزار|صندلی|رادیو/i],title:"قطعات کابین، نمایشگر و تجهیزات کنترلی",description:"کاتالوگ تجهیزات کابین، دوربین، نمایشگر و قطعات کنترلی ماشین‌آلات؛ بررسی شماره فنی و سازگاری با مدل و سریال دستگاه.",intro:"تجهیزات کابین و کنترل از نظر ولتاژ، رابط، نسخه نرم‌افزار، پایه نصب و مدل دستگاه تفاوت دارند؛ پیش از سفارش، شماره فنی و کاربرد دقیق را بررسی کنید.",checks:["مدل و شماره سریال دستگاه را ثبت کنید.","ولتاژ، نوع رابط و محل نصب قطعه را با مشخصات اصلی تطبیق دهید.","برای نمایشگر و تجهیزات ارتباطی، نسخه و سازگاری سامانه را بررسی کنید."],guide:"/guides/electrical-parts.html"},
 {id:"work-tools",minItems:5,patterns:[/attachment|auger|cutting edge|work tool|ابزار و متعلقات|اوگر|لبه برش|مته.?گردان|کوپلر لودر/i],title:"ابزار و متعلقات کاری ماشین‌آلات",description:"فهرست ابزارها و متعلقات کاری ماشین‌آلات شامل اوگر، کوپلر و لبه‌های برش؛ تطبیق شماره فنی با مدل دستگاه و نوع اتصال.",intro:"ابزارهای کاری باید با مدل ماشین، نوع اتصال، ظرفیت و کاربرد تجهیز سازگار باشند. شماره فنی و مشخصات نصب را پیش از استعلام بررسی کنید.",checks:["مدل دستگاه و نوع اتصال ابزار را مشخص کنید.","ابعاد، ظرفیت و رابط مکانیکی را با مشخصات سازنده تطبیق دهید.","شماره فنی کامل و کاربرد موردنظر را هنگام استعلام اعلام کنید."],guide:"/guides/caterpillar-engine-parts.html"},
 {id:"hoses-tubes",minItems:2,patterns:[/hose|tube|pipe|fitting|coupling|adapter|adaptor|شیلنگ|شلنگ|آداپتور|زانویی|کوپلینگ|رابط|لوله|اتصالات/i],title:"شیلنگ، لوله و اتصالات ماشین‌آلات",description:"کاتالوگ شیلنگ، لوله، رابط و اتصالات ماشین‌آلات سنگین؛ بررسی قطر، طول، جنس، فشار کاری، نوع رزوه و محل نصب برای تطبیق شماره فنی.",intro:"شیلنگ‌ها، لوله‌ها و اتصالات در مدارهای سوخت، روغن، خنک‌کاری، هوای فشرده و سامانه‌های جانبی کاربرد دارند. انتخاب قطعه باید با نوع سیال، فشار، دما، جنس، قطر و نوع اتصال متناسب باشد.",checks:["مدار و سیال عبوری را مشخص کنید؛ سوخت، روغن، آب خنک‌کننده یا هوا.","قطر داخلی و خارجی، طول، شعاع خم و جنس شیلنگ یا لوله را تطبیق دهید.","نوع اتصال، رزوه، فلنج، کوپلینگ و جهت نصب را با قطعه اصلی مقایسه کنید.","مدل و شماره سریال دستگاه و شماره فنی کامل را هنگام استعلام اعلام کنید."],guide:"/guides/caterpillar-engine-parts.html"},
];
const dynamicGroupCounts=new Map();
for(const item of items){
 const group=clean(item.category);
 if(!group||/^(?:قطعات موتور|سایر قطعات|other|unknown|n\/a)$/i.test(group))continue;
 dynamicGroupCounts.set(group,(dynamicGroupCounts.get(group)||0)+1);
}
for(const [group,count] of dynamicGroupCounts){
 if(count<8)continue;
 const id="group-"+categorySlug(group);
 if(categoryProfiles.some(profile=>profile.id===id))continue;
 categoryProfiles.push({id,sourceCategory:group,patterns:[],title:"قطعات "+group,description:"فهرست قطعات ثبت‌شده در گروه "+group+" از کاتالوگ آموت ماشین؛ بررسی شماره فنی و تطبیق با مدل و شماره سریال دستگاه پیش از استعلام.",intro:"این صفحه قطعاتی را نمایش می‌دهد که در داده‌های کاتالوگ سازنده در گروه "+group+" ثبت شده‌اند. گروه‌بندی منبع برای کشف و مرور قطعات است و به‌تنهایی تأیید سازگاری یا موجودی نیست.",checks:["شماره فنی کامل و نام قطعه را با کاتالوگ همان مدل تطبیق دهید.","مدل دستگاه، شماره سریال و محل نصب قطعه را هنگام استعلام اعلام کنید.","برای قطعات حساس، ابعاد و مشخصات فنی را با مستندات سازنده بررسی کنید."],guide:"/guides/caterpillar-engine-parts.html"});
}
const explicitCategoryOverrides = new Map([
 ["0R-9043","drivetrain"],
 ["106-0933","drivetrain"],
 ["109-6507","electrical"],
 ["150-8355","drivetrain"],
 ["163-9366","drivetrain"],
 ["276-2332","electrical"],
 ["308-9770","electrical"],
 ["308-9773","electrical"],
 ["313-8923","electrical"],
 ["8W-0212","drivetrain"],
 ["CAT-124-3176","cab-controls"],
 ["CAT-2A-6946","drivetrain"]
]);
const assigned=new Set(),categoryAudit=[],productCategoryLinks=new Map();
const categoryPageSize=100;
for(const profile of categoryProfiles){
 const list=items.filter(p=>{
  if(assigned.has(p.sku))return false;
  if(explicitCategoryOverrides.has(p.sku))return profile.id===explicitCategoryOverrides.get(p.sku);
  const name=clean(p.name),category=clean(p.category),both=name+" "+category;
  if(profile.sourceCategory)return category===profile.sourceCategory;
  if(profile.id==="bearings")return /^(?:SKF|TIMKEN)-/i.test(p.sku)||/bearing|یاتاقان|بلبرینگ|رولبرینگ/i.test(name)||(/bearing|یاتاقان|بلبرینگ|رولبرینگ/i.test(category)&&!/piston|cylinder pack/i.test(category));
  if(profile.id==="cooling")return /water pump|oil cooler|heat exchanger|radiator|thermostat|coolant|cooling fan|fan clutch|aftercooler|واترپمپ|پمپ آب|رادیاتور|ترموستات|خنک.?کن|مبدل حرارتی|کولر روغن|افترکولر|آفترکولر|رگولاتور دمای آب|کلاچ فن|شیر آب کولر|کولر آب|water cooler valve|cooling jet|cooling lines|خنک.?کاری|جت خنک|خطوط خنک/i.test(both)||/water pump|oil cooler|heat exchanger|radiator|thermostat|coolant system|cooling|fan clutch|aftercooler|خنک.?کن|سیستم خنک.?کاری|واترپمپ|پمپ آب|رادیاتور|ترموستات|مبدل حرارتی|کولر روغن|افترکولر|آفترکولر|رگولاتور دمای آب|fan clutches|کلاچ فن|شیر آب کولر|کولر آب|water cooler valve|cooling jet|cooling lines|خنک.?کاری|جت خنک|خطوط خنک/i.test(category);
  if(profile.id==="engine-internals"){
   // Keep oil-circuit parts in the dedicated lubrication landing page; this profile runs first.
   if(/lubrication|engine oil|oil pump|oil jet|suction screen|oil filler|oil sampling|oil base|روغن.?کاری|روغن موتور|پمپ روغن|جت روغن|توری مکش پمپ روغن|شیر نمونه.?گیری روغن|درپوش پرکن روغن|درپوش محافظ روغن/i.test(both))return false;
   if(/pilot control valve|control valve|hydraulic valve/i.test(name)&&!/camshaft/i.test(name))return false;
   return /piston|piston ring|cylinder liner|cylinder pack|camshaft|crankshaft|valve|breather|vent|lubrication|engine oil|oil base assembly|flywheel|timing gear|cylinder head|cylinder block|connecting rod|engine overhaul|engine upgrade|engine repair|basic engine|engine components|engine internal|engine plugs|cylinder & power pack|engine arrangement|engine complete|short block|long block|longblock|shortblock|لانگ.?بلاک|شورت.?بلاک|بلوک کوتاه|بلوک بلند|کیت طلایی اورهال|damper group|front gear|front housing|rear mechanism|accessory drive|rotating component|valve component|هواکش کارتل|هواکش موتور|هواکش درایو|پیستون|سیلندر|میل.?لنگ|میل.?بادامک|سوپاپ|رینگ موتور|روغن.?کاری|روغن موتور|نمونه.?گیری روغن|شیر نمونه.?گیری|پمپ روغن|پمپ روانکاری|روانکاری|جت روغن|oil sampling|oil filler|grease|بوش|bushing|کیت‌های اورهال موتور|کیت اورهال موتور|شاتون|سرسیلندر|بلوک موتور|چرخ.?دنده تایمینگ|فلایویل|موتور کامل|قطعات اساسی موتور|بدنه و پوسته موتور/i.test(both)||/piston|piston ring|cylinder liner|cylinder pack|camshaft|crankshaft|valve train|engine components|engine rotating component|engine internal|rotating component|breather|vent|lubrication|flywheel|timing gears|cylinder head|cylinder block|engine overhaul|engine upgrade|engine repair|basic engine|engine connecting rods|engine plugs|cylinder & power pack|engine arrangement|engine complete|short block|long block|damper|front gear|front housing|rear mechanism|accessory drive|valve component|سیستم تهویه موتور|سیستم روغن.?کاری|قطعات سیستم روغن.?کاری|کیت‌های اورهال موتور|قطعات اساسی موتور|شاتون و قطعات موتور|بدنه و پوسته موتور/i.test(category);
  }
    if(profile.id==="gaskets-seals"){
   const nameIsSealPart=/gasket|seal|o-ring|oring|آب.?بند|اورینگ|گسکت|کاسه.?نمد|بافر سیل|(?:sealing|bonded)\s+washer|واشر آب.?بندی/i.test(name);
   const categoryIsSealGroup=/gasket|o-ring|oring|seal kit|sealing kit|rectangular seals|other seals|\bseals\b|آب.?بند|اورینگ|گسکت/i.test(category)&&!/hardware|consumables/i.test(category);
   return nameIsSealPart||categoryIsSealGroup;
  }
  if(profile.id==="electrical"){
   if(/fastener|screw|bolt|nut|stud|rivet|dowel|washer|پیچ|مهره|پرچ|واشر/i.test(name))return false;
   return /\b(?:connector|receptacle|sensor|stator|rotor|solenoid|switch|wiring|harness|relay|alternator|starter|electrical|ampseal|controller|ecm|ecu|camera|display|radio|lighting|lamp|light|meter|monitor|actuator|instrument panel|control panel|operator station)\b|کانکتور|سنسور|برقی|سوئیچ|دینام|استارت|رله|سیم.?کشی|واحد کنترل|دسته.?سیم|ترمینال|نمایشگر|دوربین|سلونوئید|چراغ|نشانگر|عملگر|جعبه برق|جعبه کنترل|پنل ابزار/i.test(name)||/electrical|electronics|wiring|sensor|connector|harness|lighting|operator station|instrument panel|control panel|panel lights|قطعات برقی|اتصالات برقی|دسته.?سیم|ترمینال|نمایشگرها و کنترلرها|چراغ‌ها و نشانگرهای پنل|جعبه‌ها و محفظه‌های برقی|سیستم برق و شارژ|سیستم برق و استارت|برق و الکترونیک/i.test(category);
  }
    if(profile.id==="fasteners"){
   if(/connector|receptacle|sensor|stator|spindle|friction|pulley|solenoid|switch|wiring|electrical|gasket|seal|o-ring|oring|آب.?بند|اورینگ|sealing|bonded/i.test(name))return false;
   return /\b(?:screw|bolt|nut|stud|rivet|dowel|pin|washer|spring|retainer|retaining ring|snap ring|fastener|clip|clamp|spacer|plug)\b|retaining ring|snap ring|retaining|threaded plug|پیچ|مهره|پرچ|پین|خار|فنر|واشر|فاصله.?انداز|فاصله.?گذار|حلقه نگهدارنده|استاد|پلاگ|درپوش رزوه‌ای/i.test(name)||/hardware|fasteners|washers|spacers|retaining rings|engine fasteners|درپوش و اتصالات رزوه‌ای/i.test(category);
  }
  if(profile.id==="turbo")return /turbocharger|turbo assembly|turbo|توربوشارژ|توربو/i.test(name)||/turbocharger|turbo assembly|turbo group|turbocharger group/i.test(category);
    if(profile.id==="air-systems")return /air compressor|compressed air|air control valve|pressure relief valve|compressor governor|air conditioning|refrigerant compressor|air pressure regulator|pressure regulator|pneumatic|air intake|air lines component|air lines|سیستم هوای فشرده|کمپرسور هوا|شیرهای کنترل هوا|شیر اطمینان کمپرسور|رگولاتور کمپرسور|گاورنر کمپرسور|تهویه مطبوع|کولر گازی|واحد مراقبت هوا|رگولاتور فشار هوا|پنوماتیک|هوای ورودی|سیستم هوارسانی|قطعات سیستم هوای موتور|قطعات سیستم هوارسانی/i.test(both);
  if(profile.id==="lubrication")return /lubrication|engine oil|oil base(?: assembly)?|oil pump|oil jet|suction screen|oil filler|oil sampling|روغن.?کاری|روغن موتور|پمپ روغن|جت روغن|توری مکش پمپ روغن|شیر نمونه.?گیری روغن|درپوش پرکن روغن|درپوش محافظ روغن/i.test(both);
  if(profile.id==="mounts-supports")return /mount|support|bracket|structure|seat support|panel base|پایه|تکیه.?گاه|براکت|سازه|ضربه.?گیر|پایه نگهدارنده|تیرک|کاور نگهدارنده|مجموعه نگهدارنده/i.test(both);
  if(profile.id==="cab-controls")return /cab|camera|display|cellular radio|instrument panel|seat|کابین|دوربین|نمایشگر|پنل ابزار|صندلی|رادیو|driver safety system|safety system|label|decal|warning|safety|برچسب|پلاک|فیلم راهنما|درپوش دکمه پنل|قطعات پنل و کنترل|سامانه ایمنی راننده/i.test(both);
  if(profile.id==="work-tools")return /attachment|auger|cutting edge|work tool|service tool|timing tool|lifting|hoisting|installation tool|ground engaging tools|bucket tip|service equipment|equipment upgrades|workshop consumables|thread-locking compound|ابزار و متعلقات|اوگر|لبه برش|مته.?گردان|کوپلر لودر|grease gun|گریس.?پمپ|ابزار سرویس|ابزار تایمینگ|تجهیزات بلندکردن|تجهیزات نصب موتور|خدمات و تجهیزات سرویس|مصرفی کارگاهی/i.test(both);
if(profile.id==="fuel")return /injector|fuel pump|fuel filter|fuel rail|fuel line|fuel system|انژکتور|پمپ سوخت|سوخت.?رسانی|سیستم سوخت|fuel injection|fuel strainer|fuel tank strainer|نازل سوخت|منیفولد خطوط گاز|خطوط گاز|صافی مخزن سوخت|fuel & engine systems|fuel transfer pump|fuel priming pump|fuel separator|fuel lines|governor|throttle control|throttle rod|سوخت|خطوط سوخت|گاورنر|دریچه گاز|کنترل گاز|پمپ انتقال سوخت|پمپ پرایمینگ سوخت|کاسه جداکننده آب و سوخت/i.test(both);
  if(profile.id==="filters")return /filter|filtration|فیلتر|air cleaner|precleaner|prescreener|گروه هواکش|هواکش ورودی|پیش.?تمیزکن|جعبه هوای|مجموعه هواکش|گسکت هواکش|پیش.?پاک.?کن/i.test(both);
  if(profile.id==="hydraulic")return /hydraulic|هیدرولیک/i.test(both);
  if(profile.id==="drivetrain")return /transmission|gearbox|torque converter|final drive|planetary gear|cluster gear|drive chain|clutch|گیربکس|انتقال قدرت|مبدل گشتاور|چرخ.?دنده|دنده|شفت|کلاچ|فاینال.?درایو|differential|brake disc|friction disc|gear & case group|transfer gears|gear case|دیسک دیفرانسیل|دیسک اصطکاکی|ترمز/i.test(both);
  if(profile.id==="undercarriage")return /undercarriage|track roller|track chain|track shoe|sprocket|idler|drive chain|roller|زیربندی|رولیک|زنجیر|کفشک|اسپراکت|هرزگرد/i.test(both);
  return profile.patterns.some(rx=>rx.test(both));
 });
 if(list.length<(profile.minItems||8))continue;
 if(profile.id==="turbo"){const falsePositives=list.filter(p=>/injector|fuel pump|fuel filter|fuel rail|fuel line|نازل انژکتور|انژکتور|پمپ سوخت|exhaust|muffler|silencer|tailpipe|aftertreatment|diesel particulate|(?:^|[^A-Z])(?:DPF|DOC|SCR|DEF)(?:$|[^A-Z])|اگزوز|صدا.?خفه.?کن/i.test(clean(p.name)+" "+clean(p.category)));if(falsePositives.length)throw new Error("Turbo category contains fuel/exhaust-system false positives: "+falsePositives.slice(0,8).map(p=>p.sku).join(", "));}
 for(let i=0;i<list.length;i++){const p=list[i],categoryPage=Math.floor(i/categoryPageSize)+1,categoryCanonical="/parts/categories/"+profile.id+(categoryPage===1?"":"-"+categoryPage)+".html";assigned.add(p.sku);productCategoryLinks.set(p.sku,{id:profile.id,title:profile.title,canonical:categoryCanonical});}
 const pageCount=Math.ceil(list.length/categoryPageSize);
 categoryAudit.push({category:profile.id,items:list.length,pages:pageCount});
 for(let page=0;page<pageCount;page++){
  const pageItems=list.slice(page*categoryPageSize,(page+1)*categoryPageSize);
  const canonical="/parts/categories/"+profile.id+(page?"-"+(page+1):"")+".html";
  const title=page===0?profile.title+" | آموت ماشین":clipMeta(profile.title,30)+" | صفحه "+(page+1)+" | آموت ماشین";
  const description=page===0?profile.description:clipMeta(profile.description,125)+" صفحه "+(page+1)+" از "+pageCount+".";
  const rangeStart=page*categoryPageSize+1,rangeEnd=page*categoryPageSize+pageItems.length;
  const pagination=Array.from({length:pageCount},(_,i)=>'<a href="/parts/categories/'+profile.id+(i?"-"+(i+1):"")+'.html"'+(i===page?' aria-current="page"':'')+'>'+(i+1)+'</a>').join(" ");
  const body='<main class="seo-part"><p><a href="/">خانه</a> ← <a href="/parts/index.html">کاتالوگ قطعات</a></p><h1>'+esc(profile.title)+(page?" – صفحه "+(page+1):"")+'</h1><p>'+esc(profile.intro)+'</p><h2>معیارهای انتخاب و تطبیق</h2><ul>'+profile.checks.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul><h2>قطعات و شماره‌فنی‌های ثبت‌شده در کاتالوگ</h2><p>در این دسته '+list.length+' مدخل مرتبط از کاتالوگ فعلی آموت ماشین شناسایی شده است. این صفحه مدخل‌های '+rangeStart+' تا '+rangeEnd+' را نمایش می‌دهد؛ فهرست به معنی موجودی قطعی یا تأیید سازگاری همه نسخه‌ها نیست.</p><nav aria-label="صفحه‌بندی دسته قطعات" style="display:flex;gap:10px;flex-wrap:wrap;margin:18px 0">'+pagination+'</nav><div class="seo-list">'+pageItems.map(p=>'<a href="/parts/items/'+slug(p.sku)+'.html"><b>'+esc(p.name)+'</b><small>شماره فنی: '+esc(p.sku)+' · '+esc(p.brand||"برند ثبت‌نشده")+'</small></a>').join("")+'</div><nav aria-label="صفحه‌بندی دسته قطعات" style="display:flex;gap:10px;flex-wrap:wrap;margin:18px 0">'+pagination+'</nav><h2>راهنمای تکمیلی</h2><p><a href="'+profile.guide+'">مطالعه راهنمای تخصصی مرتبط</a> · <a href="/search.html">جستجوی شماره فنی در کاتالوگ زنده</a></p><h2>درخواست بررسی و استعلام</h2><p>برای بررسی قیمت روز، زمان تأمین و تطبیق قطعه، شماره فنی و اطلاعات کامل دستگاه را در درخواست خود درج کنید.</p><a class="cta" href="/search.html">جستجوی قطعه و ثبت استعلام</a></main><script type="application/ld+json">'+JSON.stringify([{"@context":"https://schema.org","@type":"CollectionPage",name:title,description,url:"https://amootmachine.ir"+canonical,inLanguage:"fa-IR",breadcrumb:{"@type":"BreadcrumbList",itemListElement:[{"@type":"ListItem",position:1,name:"خانه",item:"https://amootmachine.ir/"},{"@type":"ListItem",position:2,name:"کاتالوگ قطعات",item:"https://amootmachine.ir/parts/index.html"},{"@type":"ListItem",position:3,name:title,item:"https://amootmachine.ir"+canonical}]},mainEntity:{"@type":"ItemList",numberOfItems:pageItems.length,itemListElement:pageItems.map((p,i)=>({"@type":"ListItem",position:page*categoryPageSize+i+1,name:clean(p.name),url:"https://amootmachine.ir/parts/items/"+slug(p.sku)+".html"}))}}]).replace(/</g,"\\u003c")+'</script>';
  await writeFile(join(dir,"categories",profile.id+(page?"-"+(page+1):"")+".html"),shell(title,description,canonical,body),"utf8");
  urls.add("https://amootmachine.ir"+canonical);
 }
 categoryCards.push('<a href="/parts/categories/'+profile.id+'.html"><b>'+esc(profile.title)+'</b><small>'+list.length+' شماره فنی · '+pageCount+' صفحه</small></a>');
}
const missingExplicitCategoryOverrides=[...explicitCategoryOverrides].filter(([sku,id])=>productCategoryLinks.get(sku)?.id!==id);
if(missingExplicitCategoryOverrides.length)throw new Error("Explicit product category assignment failed: "+missingExplicitCategoryOverrides.map(([sku,id])=>sku+"=>"+id).join(", "));
// Emit SKU-level category assignment evidence for the CI coverage audit.
const categoryAuditDir=join(root,"research","seo-audit");
await mkdir(categoryAuditDir,{recursive:true});
const auditCsvCell=v=>'"'+String(v??"").replaceAll('"','""').replace(/[\r\n]+/g," ").trim()+'"';
const categoryAssignmentRows=[["sku","name","source_category","technical_group","brand","kind","assigned_category","assigned_category_title","product_url"]];
for(const p of items){
 const assignedCategory=productCategoryLinks.get(p.sku);
 categoryAssignmentRows.push([p.sku,p.name,p.category,p.technicalGroup,p.brand,p.kind,assignedCategory?.id||"",assignedCategory?.title||"","https://amootmachine.ir/parts/items/"+slug(p.sku)+".html"]);
}
await writeFile(join(categoryAuditDir,"category-assignment-audit.csv"),categoryAssignmentRows.map(row=>row.map(auditCsvCell).join(",")).join("\n")+"\n","utf8");
// Add a contextual category link from each classified product page to its relevant SEO landing page.
for(const [sku,categoryLink] of productCategoryLinks){
 const file=join(dir,"items",slug(sku)+".html");
 let html=await readFile(file,"utf8").catch(()=>"");
 const marker="</p><h1>";
 if(!html||!html.includes(marker))continue;
 const link='<p class="muted"><a href="'+categoryLink.canonical+'">مشاهده دسته تخصصی '+esc(categoryLink.title)+'</a></p>';
 html=html.replace(marker,"</p>"+link+"<h1>");
 await writeFile(file,html,"utf8");
}
const size=catalogPageSize,count=Math.max(1,Math.ceil(items.length/size));
for(let page=0;page<count;page++){
 const list=items.slice(page*size,(page+1)*size),canonical=page?"/parts/index-"+(page+1)+".html":"/parts/index.html";
 const links=list.map(p=>'<a href="/parts/items/'+slug(p.sku)+'.html"><b>'+esc(p.name)+'</b><small>شماره فنی: '+esc(p.sku)+' · '+esc(p.category||"قطعات صنعتی")+'</small></a>').join("");
 const nav=Array.from({length:count},(_,i)=>'<a href="/parts/index'+(i?"-"+(i+1):"")+'.html">'+(i+1)+'</a>').join(" ");
 const indexHeading=page?"فهرست شماره‌فنی‌های قطعات | صفحه "+(page+1):"کاتالوگ قطعات یدکی ماشین‌آلات سنگین و صنعتی آموت ماشین";
 const indexIntro='فهرست شماره‌فنی‌ها و محصولات واجد شرایط نمایه‌سازی. برای قیمت روز، موجودی و تطبیق نهایی باید استعلام انجام شود.';
 const indexHeader=page===0?'<p><a href="/">خانه</a> ← کاتالوگ قطعات</p><section class="catalog-page-head"><div class="catalog-eyebrow">AMOOT MACHINE · کاتالوگ تخصصی قطعات یدکی</div><h1>'+esc(indexHeading)+'</h1><p>'+esc(indexIntro)+'</p><div class="catalog-head-actions"><a class="primary" href="/search.html">جستجوی پارت‌نامبر <span aria-hidden="true">←</span></a><a href="/parts/index.html">همه دسته‌بندی‌ها</a></div></section>':'<p><a href="/">خانه</a> ← <a href="/parts/index.html">کاتالوگ قطعات</a></p><h1>'+esc(indexHeading)+'</h1><p>'+esc(indexIntro)+'</p>';
 const body='<main class="seo-part">'+indexHeader+'<h2>دسته‌بندی قطعات</h2><div class="seo-list">'+(page===0?categoryCards.join(""):'<p><a href="/parts/index.html">مشاهده دسته‌بندی‌های اصلی قطعات</a></p>')+'</div>'+(page===0&&seriesCards.length?'<h2>کاتالوگ بر اساس خانواده موتور کاترپیلار</h2><div class="seo-list">'+seriesCards.join("")+'</div>':"")+'<h2>فهرست شماره‌فنی‌ها</h2><div class="seo-list">'+links+'</div><nav style="display:flex;gap:12px;flex-wrap:wrap;margin-top:24px">'+nav+'</nav><p><a href="/search.html">جستجوی پارت‌نامبر در کاتالوگ زنده</a></p></main>';
 const indexTitle=page?"کاتالوگ قطعات ماشین‌آلات سنگین | صفحه "+(page+1)+" | آموت ماشین":"کاتالوگ قطعات یدکی ماشین‌آلات سنگین | آموت ماشین";
 const indexDescription=page?"فهرست شماره‌فنی‌های صفحه "+(page+1)+" از کاتالوگ قطعات ماشین‌آلات سنگین و صنعتی آموت ماشین؛ برای جستجوی دقیق از شماره فنی یا نام قطعه استفاده کنید.":"کاتالوگ قطعات یدکی ماشین‌آلات سنگین و موتورهای صنعتی؛ مرور دسته‌های تخصصی، خانواده‌های موتور و شماره‌فنی‌های ثبت‌شده و جستجوی قطعه در آموت ماشین.";
 const indexSchema={"@context":"https://schema.org","@type":"CollectionPage","name":indexTitle,"description":indexDescription,"url":"https://amootmachine.ir"+canonical,"inLanguage":"fa-IR","breadcrumb":{"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"خانه","item":"https://amootmachine.ir/"},{"@type":"ListItem","position":2,"name":"کاتالوگ قطعات","item":"https://amootmachine.ir/parts/index.html"},...(page?[{"@type":"ListItem","position":3,"name":"صفحه "+(page+1),"item":"https://amootmachine.ir"+canonical}]:[])]},"mainEntity":{"@type":"ItemList","numberOfItems":list.length,"itemListElement":list.slice(0,100).map((p,i)=>({"@type":"ListItem","position":i+1,"name":clean(p.name),"url":"https://amootmachine.ir/parts/items/"+slug(p.sku)+".html"}))}};
 const bodyWithSchema=body.replace("</main>",'</main><script type="application/ld+json">'+JSON.stringify(indexSchema).replace(/</g,"\\u003c")+'</script>');
 await writeFile(join(dir,page?"index-"+(page+1)+".html":"index.html"),shell(indexTitle,indexDescription,canonical,bodyWithSchema),"utf8");urls.add("https://amootmachine.ir"+canonical);
}
const xml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[...urls].sort().map(u=>'  <url><loc>'+u+'</loc>'+(lastmodByUrl.has(u)?'<lastmod>'+lastmodByUrl.get(u)+'</lastmod>':'')+'</url>').join("\n")+'\n</urlset>\n';
await writeFile(join(root,"sitemap.xml"),xml,"utf8");
const xmlEsc=v=>String(v??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&apos;");
// Keep image sitemap entries identical to images actually approved for each product page.
const imageUrls=items.map(p=>({...p,approvedImageRefs:approvedImageRefsForProduct(p)})).filter(p=>p.approvedImageRefs.length);
const imageSitemapAssets=imageUrls.reduce((total,p)=>total+p.approvedImageRefs.length,0);
const imageXml='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'+imageUrls.map(p=>{
 const images=p.approvedImageRefs;
 return '  <url><loc>https://amootmachine.ir/parts/items/'+slug(p.sku)+'.html</loc>'+images.map(src=>'<image:image><image:loc>'+xmlEsc(src)+'</image:loc><image:title>'+xmlEsc(p.name+' - '+p.sku)+'</image:title></image:image>').join('')+'</url>';
}).join("\n")+'\n</urlset>\n';
await writeFile(join(root,"sitemap-images.xml"),imageXml,"utf8");
const imagePriority=p=>{
 const t=clean(p.name)+" "+clean(p.category);
 if(/filter|filtration|فیلتر/i.test(t))return {priority:"P1",reason:"اولویت اصلی دسته فیلترها"};
 if(/bearing|یاتاقان|بلبرینگ|رولبرینگ|injector|fuel pump|turbocharger|turbo assembly|piston|cylinder liner|crankshaft|camshaft|انژکتور|پمپ سوخت|توربو|پیستون|میل.?لنگ/i.test(t))return {priority:"P1",reason:"قطعه کلیدی موتور یا سوخت‌رسانی"};
 if(/hydraulic|water pump|oil cooler|radiator|filter|transmission|gearbox|هیدرولیک|واترپمپ|رادیاتور|فیلتر|گیربکس/i.test(t))return {priority:"P2",reason:"قطعه سامانه عملیاتی یا سرویس"};
 return {priority:"P3",reason:"سایر قطعات؛ نیازمند بازبینی دسته"};
};
const missingImageItems=items.filter(p=>!approvedImageRefsForProduct(p).length).map(p=>({...p,rawImageUrlPresent:[p.imageUrl,...(p.imageGallery||[])].some(value=>Boolean(url(value))),unapprovedImageRefs:[...new Set([p.imageUrl,...(p.imageGallery||[])].map(url).filter(Boolean))].filter(src=>!approvedImageRefsForProduct(p).includes(src)),...imagePriority(p)})).sort((a,b)=>a.priority.localeCompare(b.priority)||a.sku.localeCompare(b.sku,"en"));
const csvCell=v=>'"'+String(v??"").replaceAll('"','""').replace(/[\r\n]+/g," ").trim()+'"';
const auditDir=join(root,"research","image-audit");await mkdir(auditDir,{recursive:true});
const auditHeader=["priority","priority_reason","sku","name","brand","category","model","kind","description","raw_image_url_present","unapproved_image_refs_count"];
const auditRows=[auditHeader,...missingImageItems.map(p=>[p.priority,p.reason,p.sku,p.name,p.brand,p.category,p.machineModel||(p.compatibleModels||[]).join(" / "),p.kind,clean(p.description).slice(0,420),p.rawImageUrlPresent,p.unapprovedImageRefs.length])];
await writeFile(join(auditDir,"missing-product-images.csv"),"\uFEFF"+auditRows.map(row=>row.map(csvCell).join(",")).join("\n")+"\n","utf8");
for(const priority of ["P1","P2","P3"]){
 const selected=missingImageItems.filter(p=>p.priority===priority);
 for(let offset=0;offset<selected.length;offset+=100){
  const batchNo=String(Math.floor(offset/100)+1).padStart(3,"0");
  const rows=[auditHeader,...selected.slice(offset,offset+100).map(p=>[p.priority,p.reason,p.sku,p.name,p.brand,p.category,p.machineModel||(p.compatibleModels||[]).join(" / "),p.kind,clean(p.description).slice(0,420),p.rawImageUrlPresent,p.unapprovedImageRefs.length])];
  await writeFile(join(auditDir,priority.toLowerCase()+"-batch-"+batchNo+".csv"),"\uFEFF"+rows.map(row=>row.map(csvCell).join(",")).join("\n")+"\n","utf8");
 }
}
const apiProductRowsWithRawImageUrl=products.filter(p=>Boolean(url(p.imageUrl))).length;
const approvedImagePages=items.filter(p=>approvedImageRefsForProduct(p).length).length;
const rawImageUrlPresentPages=items.filter(p=>[p.imageUrl,...(p.imageGallery||[])].some(value=>Boolean(url(value)))).length;
const catScene7ImageUrlCount=items.reduce((n,p)=>n+approvedImageRefsForProduct(p).filter(src=>/^https:\/\/caterpillar\.scene7\.com\/is\/image\/Caterpillar\//i.test(src)).length,0);
await writeFile(join(auditDir,"summary.json"),JSON.stringify({generatedAt:new Date().toISOString(),totalEligibleProductPages:items.length,withApprovedImage:approvedImagePages,withoutApprovedImage:items.length-approvedImagePages,approvedImageCoveragePercent:Number((approvedImagePages*100/items.length).toFixed(1)),rawImageUrlPresentPages,rawImageRefsRejectedForSkuMismatch:imageRefsExcludedForSkuMismatch,apiProductRows:products.length,apiProductRowsWithRawImageUrl,apiProductRawImageUrlCoveragePercent:Number((apiProductRowsWithRawImageUrl*100/products.length).toFixed(1)),catScene7ApprovedImageAssets:catScene7ImageUrlCount,officialCatEvidenceFiles:evidenceFiles.length,officialCatEvidenceSkus:officialEvidence.size,knownInvalidImageUrlsExcluded:knownInvalidImageUrls.size,officialCatEvidenceApplied:officialEvidenceApplied,officialCatEvidenceAssetsApplied:officialEvidenceAssets,priorityCounts:missingImageItems.reduce((a,p)=>(a[p.priority]=(a[p.priority]||0)+1,a),{}),note:"Approved coverage counts only exact-SKU URL matches or explicitly verified official Cat evidence. Raw URL presence is reported separately and is not proof of a matching product image."},null,2)+"\n","utf8");
console.log(JSON.stringify({apiProducts:products.length,apiReferenceParts:parts.length,publishedPages:items.length,productPagesWithApprovedImage:approvedImagePages,productPagesWithoutApprovedImage:items.length-approvedImagePages,approvedImageCoveragePercent:Number((approvedImagePages*100/items.length).toFixed(1)),rawImageUrlPresentPages,rawImageRefsRejectedForSkuMismatch:imageRefsExcludedForSkuMismatch,categoryPages:categoryCards.length,categoryBreakdown:categoryAudit,indexPages:count,sitemapUrls:urls.size,imageSitemapUrls:imageUrls.length,imageSitemapAssets},null,2));
