import { readFile, writeFile } from "node:fs/promises";

const config=await readFile("api-config.js","utf8");
const extract=n=>config.split(n)[1]?.match(/['"]([^'"]+)['"]/)?.[1];
const base=extract("AMOOT_API_BASE_URL"),key=extract("AMOOT_SUPABASE_ANON_KEY");
if(!base||!key)throw new Error("Missing public catalog API configuration");
const headers={apikey:key,authorization:"Bearer "+key};
const products=[];
for(let page=0;page<201;page++){
 const u=new URL(base+"/api/seo-catalog");u.searchParams.set("page",String(page));u.searchParams.set("pageSize","300");
 const r=await fetch(u,{headers,signal:AbortSignal.timeout(30000)});
 if(!r.ok)throw new Error("Catalog API HTTP "+r.status+" "+(await r.text()).slice(0,300));
 const d=await r.json();products.push(...(d.products||[]));
 if(!d.hasMore)break;
 if(page===200)throw new Error("Catalog pagination safety limit reached");
}
const norm=s=>String(s||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
const csv=s=>'"'+String(s??"").replaceAll('"','""').replace(/[\r\n]+/g," ").trim()+'"';
const unique=new Map(),other=[];
for(const p of products){
 if(p.imageUrl&&String(p.imageUrl).trim())continue;
 const brand=String(p.brand||"").trim();
 const sku=String(p.sku||"").trim();
 if(!sku)continue;
 if(!/^(CAT|CATERPILLAR|CAT REMAN)$/i.test(brand)){
  other.push({sku,brand,name:p.name||"",category:p.category||"",reason:"No image; source resolver required for this brand"});
  continue;
 }
 const k=norm(sku);
 if(!unique.has(k))unique.set(k,{sku,brand,name:p.name||"",category:p.category||""});
}
const rows=[["sku","locales","reason"],...([...unique.values()].sort((a,b)=>a.sku.localeCompare(b.sku,"en")).map(p=>[p.sku,"en;de;fr;es;it;ja","All-products image backlog; exact SKU lookup on official Caterpillar Parts Store required"]))];
await writeFile("research/image-audit/all-products-unresolved.csv","\uFEFF"+rows.map(r=>r.map(csv).join(",")).join("\n")+"\n","utf8");
await writeFile("research/image-audit/all-products-other-brands-unresolved.json",JSON.stringify({generatedAt:new Date().toISOString(),items:other},null,2)+"\n","utf8");
const summary={generatedAt:new Date().toISOString(),apiProductRows:products.length,uniqueMissingCatSkus:unique.size,otherBrandMissingRows:other.length,featuredMissing:products.filter(p=>p.isFeatured&&(!p.imageUrl||!String(p.imageUrl).trim())).length,firstBatch:[...unique.values()].slice(0,10).map(x=>x.sku)};
await writeFile("research/image-audit/all-products-queue-summary.json",JSON.stringify(summary,null,2)+"\n","utf8");
console.log(JSON.stringify(summary,null,2));
