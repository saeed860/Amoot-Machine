import { readdir, readFile, mkdir, writeFile } from "node:fs/promises";
import { join, basename } from "node:path";

const root=process.cwd();
const itemDir=join(root,"parts","items");
const reportDir=join(root,"research","image-audit");
const arg=(name,fallback)=>{const item=process.argv.find(x=>x.startsWith(name+"="));return item?Number(item.slice(name.length+1)):fallback;};
const concurrency=Math.max(1,Math.min(48,arg("--concurrency",24)));
const timeoutMs=Math.max(1000,Math.min(30000,arg("--timeout",15000)));
const retries=Math.max(0,Math.min(4,arg("--retries",2)));
const files=(await readdir(itemDir)).filter(x=>x.endsWith(".html"));
const byUrl=new Map();
for(const file of files){
 const html=await readFile(join(itemDir,file),"utf8");
 const match=html.match(/<img\s+class="hero-img"\s+src="([^"]+)"/i);
 if(!match)continue;
 const imageUrl=match[1].replaceAll("&amp;","&");
 if(!/^https?:\/\//i.test(imageUrl))continue;
 const sku=basename(file,".html");
 if(!byUrl.has(imageUrl))byUrl.set(imageUrl,[]);
 byUrl.get(imageUrl).push(sku);
}
const urls=[...byUrl.keys()];
let cursor=0,completed=0;
const csv=v=>'"'+String(v??"").replaceAll('"','""').replace(/[\r\n]+/g," ").trim()+'"';
async function request(url,method){
 const browserHeaders={
  "User-Agent":"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  "Accept":"image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
  "Sec-Fetch-Dest":"image",
  "Sec-Fetch-Mode":"no-cors",
  "Sec-Fetch-Site":"cross-site"
 };
 const headers=method==="GET_RANGE"?{Range:"bytes=0-0"}:method==="GET_BROWSER"?browserHeaders:{};
 return fetch(url,{method:method==="GET_BROWSER"?"GET":method==="GET_RANGE"?"GET":"HEAD",redirect:"follow",headers,signal:AbortSignal.timeout(timeoutMs)});
}
async function checkOnce(url){
 let method="HEAD",response=null,error="";
 try{
  response=await request(url,"HEAD");
  let type=(response.headers.get("content-type")||"").toLowerCase();
  if(response.status===405||response.status===403||response.status===501||(response.ok&&!type.startsWith("image/"))){
   method="GET_RANGE";
   if(response.body)await response.body.cancel().catch(()=>{});
   response=await request(url,"GET");
   type=(response.headers.get("content-type")||"").toLowerCase();
  }
  if(method==="GET_RANGE"&&response.status===403){
   if(response.body)await response.body.cancel().catch(()=>{});
   method="GET_BROWSER";
   response=await request(url,method);
   type=(response.headers.get("content-type")||"").toLowerCase();
  }
  if((method==="GET_RANGE"||method==="GET_BROWSER")&&response.body)await response.body.cancel().catch(()=>{});
  const contentType=response.headers.get("content-type")||"";
  let result;
  if(response.ok&&contentType.toLowerCase().startsWith("image/"))result="OK";
  else if(response.status===403)result="BLOCKED";
  else if(response.status===404||response.status===410)result="BROKEN";
  else if(response.status===429||response.status>=500)result="TEMPORARY";
  else if(response.ok)result="NOT_IMAGE";
  else result="HTTP_ERROR";
  return {url,method,status:response.status,contentType,finalUrl:response.url,result,error};
 }catch(e){
  error=String(e?.name||"Error")+": "+String(e?.message||e);
  return {url,method,status:"",contentType:"",finalUrl:"",result:/timeout/i.test(error)?"TIMEOUT":"NETWORK_ERROR",error};
 }
}
async function check(url){
 let result;
 for(let attempt=0;attempt<=retries;attempt++){
  result=await checkOnce(url);
  if(!["TIMEOUT","NETWORK_ERROR","TEMPORARY"].includes(result.result)||attempt===retries)return result;
  await new Promise(resolve=>setTimeout(resolve,500*(attempt+1)));
 }
 return result;
}
const results=new Array(urls.length);
async function worker(){
 while(true){
  const i=cursor++;
  if(i>=urls.length)return;
  results[i]=await check(urls[i]);
  completed++;
  if(completed%100===0||completed===urls.length)console.log("Image URL health checks: "+completed+"/"+urls.length);
 }
}
await Promise.all(Array.from({length:Math.min(concurrency,urls.length)},()=>worker()));
const rows=[["result","http_status","method","content_type","product_skus","image_url","final_url","error"]];
for(const r of results){
 rows.push([r.result,r.status,r.method,r.contentType,(byUrl.get(r.url)||[]).join(" | "),r.url,r.finalUrl,r.error]);
}
await mkdir(reportDir,{recursive:true});
await writeFile(join(reportDir,"remote-image-health.csv"),"\uFEFF"+rows.map(row=>row.map(csv).join(",")).join("\n")+"\n","utf8");
const counts=results.reduce((a,r)=>(a[r.result]=(a[r.result]||0)+1,a),{});
const summary={generatedAt:new Date().toISOString(),productPagesScanned:files.length,productPagesWithImageUrl:[...byUrl.values()].reduce((n,x)=>n+x.length,0),uniqueImageUrls:urls.length,checkedUniqueImageUrls:results.length,concurrency,timeoutMs,resultCounts:counts,note:"HTTP/content-type availability only. This does not validate whether an image visually depicts the exact part, stock, price, condition, or machine fitment."};
await writeFile(join(reportDir,"remote-image-health-summary.json"),JSON.stringify(summary,null,2)+"\n","utf8");
console.log(JSON.stringify(summary,null,2));
