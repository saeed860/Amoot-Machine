import { readFile, writeFile } from "node:fs/promises";

const arg=(name,fallback)=>{const x=process.argv.find(v=>v.startsWith(name+"="));return x?Number(x.slice(name.length+1)):fallback;};
const offset=Math.max(0,arg("--offset",0)),limit=Math.max(1,Math.min(100,arg("--limit",50)));
const input=(await readFile("research/image-audit/all-products-unresolved.csv","utf8")).replace(/^\uFEFF/,"");
const lines=input.trim().split(/\r?\n/);
const parse=line=>{const out=[];let s="",q=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'&&line[i+1]==='"'&&q){s+='"';i++;}else if(c==='"')q=!q;else if(c===","&&!q){out.push(s);s="";}else s+=c;}out.push(s);return out;};
const targets=lines.slice(1).map(parse).filter(r=>r[0]).map(r=>({sku:r[0],locales:(r[1]||"en").split(";"),reason:r[2]||""})).slice(offset,offset+limit);
const concurrency=4,timeoutMs=12000,queue=[];
for(const t of targets)for(const locale of t.locales)queue.push({...t,locale,urls:["https://parts.cat.com/"+locale+"/catcorp/product/"+encodeURIComponent(t.sku),"https://parts.cat.com/"+locale+"/catcorp/"+encodeURIComponent(t.sku)]});
let cursor=0;const results=[];
const norm=s=>String(s||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
function extract(html,sku){
 const found=new Map(),n=norm(sku);
 const re=/https?:\/\/caterpillar\.scene7\.com\/is\/image\/Caterpillar\/[A-Za-z0-9_.-]+(?:\?[A-Za-z0-9%&=._,-]+)?/gi;
 for(const m of html.matchAll(re)){
  const url=m[0].replaceAll("&amp;","&"),ctx=html.slice(Math.max(0,m.index-600),Math.min(html.length,m.index+600));
  if(norm(ctx).includes(n))found.set(url,{url,evidence:"Exact part number occurs near official Scene7 image reference"});
 }
 for(const m of html.matchAll(/<img\b[^>]*>/gi)){
  const tag=m[0],alt=(tag.match(/\b(?:alt|title|data-alt)\s*=\s*["']([^"']*)/i)||[])[1]||"";
  if(!norm(alt+" "+tag).includes(n))continue;
  const srcs=[...(tag.matchAll(/\b(?:src|data-src|data-original)\s*=\s*["']([^"']+)/gi))].map(x=>x[1]);
  for(const src of srcs)if(/^https?:\/\/caterpillar\.scene7\.com\/is\/image\/Caterpillar\//i.test(src))found.set(src,{url:src,evidence:"Image alt/title contains exact part number"});
 }
 return [...found.values()];
}
async function fetchOne(url){
 try{const r=await fetch(url,{redirect:"follow",headers:{"user-agent":"Mozilla/5.0 (compatible; AmootMachineImageAudit/1.0)","accept":"text/html,application/xhtml+xml"},signal:AbortSignal.timeout(timeoutMs)});const type=r.headers.get("content-type")||"",html=type.includes("text/html")?await r.text():"";return {status:r.status,finalUrl:r.url,contentType:type,html};}
 catch(e){return {status:0,finalUrl:"",contentType:"",html:"",error:String(e?.name||"Error")+": "+String(e?.message||e)};}
}
if (queue.length) {
 const probe=await fetchOne(queue[0].urls[0]);
 if (probe.status===403 || probe.status===429) {
  const name="all-products-image-candidates-"+String(offset).padStart(5,"0")+"-"+String(limit).padStart(3,"0")+".json";
  const report={generatedAt:new Date().toISOString(),offset,limit,requestedSkus:targets.length,attempts:1,summary:{},raw:[{sku:queue[0].sku,locale:queue[0].locale,requestedUrl:queue[0].urls[0],finalUrl:probe.finalUrl,httpStatus:probe.status,contentType:probe.contentType,assets:[],error:probe.error||"",reason:queue[0].reason}]};
  await writeFile(name,JSON.stringify(report,null,2)+"\n","utf8");
  console.log(JSON.stringify({generatedAt:report.generatedAt,offset,requestedSkus:targets.length,attempts:1,withCandidates:0,blocked:1,unattempted:targets.length,stoppedAtPreflight:true,httpStatus:probe.status,artifact:name},null,2));
  process.exit(0);
 }
}
async function worker(){while(true){const i=cursor++;if(i>=queue.length)return;const item=queue[i];for(const url of item.urls){const r=await fetchOne(url),assets=r.html?extract(r.html,item.sku):[];results.push({sku:item.sku,locale:item.locale,requestedUrl:url,finalUrl:r.finalUrl,httpStatus:r.status,contentType:r.contentType,assets,error:r.error||"",reason:item.reason});if(assets.length||r.status===403||r.status===429)break;}if((i+1)%10===0||i+1===queue.length)console.log("Part lookups: "+(i+1)+"/"+queue.length);}}
await Promise.all(Array.from({length:concurrency},()=>worker()));
const bySku={};for(const r of results)(bySku[r.sku]||=[]).push(r);
const summary=Object.fromEntries(Object.entries(bySku).map(([sku,rows])=>[sku,{attempts:rows.length,httpStatuses:rows.map(x=>x.httpStatus),exactScene7Assets:[...new Set(rows.flatMap(x=>x.assets.map(a=>a.url)))],blocked:rows.some(x=>x.httpStatus===403||x.httpStatus===429),reason:rows[0]?.reason||""}]));
const report={generatedAt:new Date().toISOString(),offset,limit,requestedSkus:targets.length,attempts:results.length,summary,raw:results};
const name="all-products-image-candidates-"+String(offset).padStart(5,"0")+"-"+String(limit).padStart(3,"0")+".json";
await writeFile(name,JSON.stringify(report,null,2)+"\n","utf8");
console.log(JSON.stringify({generatedAt:report.generatedAt,offset,requestedSkus:targets.length,attempts:results.length,withCandidates:Object.values(summary).filter(x=>x.exactScene7Assets.length).length,blocked:Object.values(summary).filter(x=>x.blocked).length,artifact:name},null,2));
