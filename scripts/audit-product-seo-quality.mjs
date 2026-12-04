import { readdir, readFile, mkdir, writeFile, access } from "node:fs/promises";
import { join, basename } from "node:path";

const root=process.cwd();
const dir=join(root,"parts","items");
const out=join(root,"research","seo-audit");
const files=(await readdir(dir)).filter(x=>x.endsWith(".html")).sort();
const rows=[];
const titles=new Map();
const internalPathChecks=new Map();
const sitemapText=await readFile(join(root,"sitemap.xml"),"utf8").catch(()=>"");
const sitemapUrls=new Set([...sitemapText.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]));
const descriptions=new Map();
const strip=s=>String(s??"").replace(/&(?:amp|lt|gt|quot|#39|nbsp);/g," ").replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();
const csv=v=>'"'+String(v??"").replaceAll('"','""').replace(/[\r\n]+/g," ").trim()+'"';
for(const file of files){
 const html=await readFile(join(dir,file),"utf8");
 const title=strip(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]||"");
 const description=strip(html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i)?.[1]||"");
 const canonical=html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i)?.[1]||"";
 const h1=strip(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1]||"");
 const specificDescription=strip(html.match(/<h2>شرح تخصصی و اطلاعات ثبت‌شده<\/h2>\s*<p>([\s\S]*?)<\/p>/i)?.[1]||"");
 const specificDescriptionWords=specificDescription.split(/\s+/).filter(Boolean).length;
 const factBlocks=[...html.matchAll(/<div class="fact"><b>([\s\S]*?)<\/b><div>([\s\S]*?)<\/div><\/div>/gi)].map(m=>[strip(m[1]),strip(m[2])]);
 const baseFactLabels=new Set(["شماره فنی","برند","گروه قطعه","وضعیت","مدل یا خانواده موتور"]);
 const technicalFactCount=factBlocks.filter(([label,value])=>!baseFactLabels.has(label)&&Boolean(value)).length;
 const hasModelFact=factBlocks.some(([label])=>/مدل|خانواده موتور/.test(label));
 const imageMatches=[...html.matchAll(/<img\b([^>]*)>/gi)];
 const hero=html.match(/<img\s+class=["']hero-img["']\s+src=["']([^"']+)["']/i)?.[1]||"";
 const schema=[...html.matchAll(/<script\s+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
 const body=html.replace(/<script\b[\s\S]*?<\/script>/gi," ").replace(/<style\b[\s\S]*?<\/style>/gi," ").replace(/<header\b[\s\S]*?<\/header>/gi," ").replace(/<footer\b[\s\S]*?<\/footer>/gi," ");
 const words=strip(body).split(/\s+/).filter(Boolean);
 const sku=basename(file,".html");
 const reasons=[];
 const robotsContent=html.match(/<meta\s+name=["']robots["']\s+content=["']([^"']*)/i)?.[1]||"";
 const aliasCanonical=sku.toUpperCase().startsWith("CAT-")&&canonical.toLowerCase().includes("/parts/items/"+sku.slice(4).toLowerCase()+".html");
 if(aliasCanonical){
  const baseFile=join(dir,sku.slice(4)+".html");
  const baseExists=await access(baseFile).then(()=>true).catch(()=>false);
  if(!baseExists)reasons.push("alias_canonical_target_missing");
  if(/noindex/i.test(robotsContent))reasons.push("alias_unnecessarily_noindex");
  if(sitemapUrls.has("https://amootmachine.ir/parts/items/"+sku+".html"))reasons.push("alias_in_sitemap");
  if(/"@type"\s*:\s*"Product"/.test(html))reasons.push("alias_has_product_schema");
  rows.push({sku,title, titleLength:title.length,descriptionLength:description.length,visibleWords:words.length,specificDescriptionWords:0,technicalFactCount:0,hasModelFact:false,hasH1:!!h1,hasCanonical:!!canonical,hasSchema:!!schema.length,hasProductSchema:false,hasReferenceSchema:false,productRichResultReady:false,hasPrimaryImage:false,imageCount:imageMatches.length,relatedProductLinks:0,hasCategoryLink:false,hasCatalogPageLink:false,hasEngineGuideLink:false,brokenInternalLinks:[],reasons,aliasPage:true});
  continue;
 }
 const forbiddenContactPatterns=[/099[\\s-]*008[\\s-]*008[\\s-]*93/,/0912[\\s-]*073[\\s-]*0331/];
 if(forbiddenContactPatterns.some(pattern=>pattern.test(html)))reasons.push("forbidden_contact_number");
 if(!/0935[\\s-]*50[\\s-]*11[\\s-]*994/.test(html))reasons.push("approved_contact_number_missing");
 const localLinks=[...html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>/gi)].map(m=>m[1]);
 const relatedProductLinks=localLinks.filter(href=>href.startsWith("/parts/items/")&&!href.endsWith("/"+file));
 const hasCategoryLink=localLinks.some(href=>href.startsWith("/parts/categories/"));
 const hasCatalogPageLink=localLinks.some(href=>/^\/parts\/index(?:-\d+)?\.html$/.test(href));
 const hasEngineGuideLink=localLinks.some(href=>href.startsWith("/guides/cat-")&&href.endsWith("-engine-parts.html"));
 const brokenInternalLinks=[];
 for(const href of localLinks){
  let target;
  try{
   const parsed=new URL(href,"https://amootmachine.ir");
   if(parsed.origin!=="https://amootmachine.ir")continue;
   let pathname=decodeURIComponent(parsed.pathname);
   if(pathname==="/")pathname="/index.html";
   target=join(root,pathname.replace(/^\/+/, ""));
  }catch{continue;}
  if(!internalPathChecks.has(target))internalPathChecks.set(target,access(target).then(()=>true).catch(()=>false));
  if(!await internalPathChecks.get(target))brokenInternalLinks.push(href);
 }
 if(brokenInternalLinks.length)reasons.push("broken_internal_link");
 if(!hasCatalogPageLink)reasons.push("missing_catalog_page_link");
 if(canonical&&!sitemapUrls.has(canonical))reasons.push("missing_from_sitemap");
 const factLabels=[...html.matchAll(/<div class="fact"><b>([\s\S]*?)<\/b>/gi)].map(m=>strip(m[1]).normalize("NFKC").toLocaleLowerCase("fa").replace(/[\s_-]+/g," ").trim()).filter(Boolean);
 if(new Set(factLabels).size!==factLabels.length)reasons.push("duplicate_spec_label");
 if(!title)reasons.push("missing_title");
 else {
  const productNameFromH1=h1.split("|")[0].trim();
  if(productNameFromH1&&!title.includes(productNameFromH1))reasons.push("title_missing_product_name");
  const normalizedTitleSku=title.toUpperCase().replace(/[^A-Z0-9]+/g,"-").replace(/^-|-$/g,"");
  const normalizedFileSku=sku.toUpperCase().replace(/[^A-Z0-9]+/g,"-").replace(/^-|-$/g,"");
  if(sku&&normalizedFileSku&&!normalizedTitleSku.includes(normalizedFileSku))reasons.push("title_missing_sku");
  const openParens=(title.match(/\(/g)||[]).length;
  const closeParens=(title.match(/\)/g)||[]).length;
  if(openParens!==closeParens)reasons.push("title_unbalanced_parentheses");
  if(/[.…]{1,3}$/.test(title))reasons.push("title_truncated");
 }
 if(!description)reasons.push("missing_meta_description");
 else if(description.length<100)reasons.push("short_meta_description");
 else if(description.length>160)reasons.push("long_meta_description");
 if(!h1)reasons.push("missing_h1");
 if(!canonical)reasons.push("missing_canonical");
 else if(canonical!=="https://amootmachine.ir/parts/items/"+file)reasons.push("canonical_mismatch");
 const parsedSchema=[];let schemaValid=true;
 for(const entry of schema){try{const parsed=JSON.parse(entry[1]);parsedSchema.push(...(Array.isArray(parsed)?parsed:[parsed]));}catch{schemaValid=false;}}
 const schemaTypes=parsedSchema.map(x=>x["@type"]);
 const hasProductSchema=parsedSchema.some(x=>x["@type"]==="Product");
 const hasReferenceSchema=parsedSchema.some(x=>x["@type"]==="WebPage"&&x.about?.["@type"]==="Thing"&&String(x.about.identifier||"").toUpperCase()===sku.toUpperCase());
 const productRichResultReady=parsedSchema.some(x=>x["@type"]==="Product"&&Boolean(x.offers||x.review||x.aggregateRating));
 if(!schema.length)reasons.push("missing_json_ld");
 else if(!schemaValid)reasons.push("invalid_json_ld");
 else if(!hasProductSchema&&!hasReferenceSchema)reasons.push("missing_catalog_item_schema");
 if(schema.length&&schemaValid&&!schemaTypes.includes("BreadcrumbList"))reasons.push("missing_breadcrumb_schema");
 if(/noindex/i.test(html.match(/<meta\s+name=["']robots["']\s+content=["']([^"']*)/i)?.[1]||""))reasons.push("product_noindex");
 if(!/<meta\s+property=["']og:title["']\s+content=/i.test(html))reasons.push("missing_og_title");
 if(!/<meta\s+property=["']og:description["']\s+content=/i.test(html))reasons.push("missing_og_description");
 if(!hero)reasons.push("missing_primary_image");
 if(imageMatches.some(m=>!/\balt=["'][^"']+["']/i.test(m[1])))reasons.push("image_missing_alt");
 if(words.length<100)reasons.push("thin_visible_content");
 if(!/[\u0600-\u06FF]/.test(title))reasons.push("title_not_persian");
 if(title){const list=titles.get(title)||[];list.push(sku);titles.set(title,list);}
 if(description){const list=descriptions.get(description)||[];list.push(sku);descriptions.set(description,list);}
 rows.push({sku,title,titleLength:title.length,descriptionLength:description.length,visibleWords:words.length,specificDescriptionWords,technicalFactCount,hasModelFact,hasH1:!!h1,hasCanonical:!!canonical,hasSchema:!!schema.length,hasProductSchema,hasReferenceSchema,productRichResultReady,hasPrimaryImage:!!hero,imageCount:imageMatches.length,relatedProductLinks:relatedProductLinks.length,hasCategoryLink,hasCatalogPageLink,hasEngineGuideLink,brokenInternalLinks,reasons});
}
for(const [title,skus] of titles)if(skus.length>1)for(const sku of skus){const row=rows.find(x=>x.sku===sku);if(row&&!row.reasons.includes("duplicate_title"))row.reasons.push("duplicate_title");}
for(const [description,skus] of descriptions)if(skus.length>1)for(const sku of skus){const row=rows.find(x=>x.sku===sku);if(row&&!row.reasons.includes("duplicate_meta_description"))row.reasons.push("duplicate_meta_description");}
const imageOnlyReasons=new Set(["missing_primary_image","image_missing_alt"]);
const issues=rows.filter(x=>x.reasons.some(reason=>!imageOnlyReasons.has(reason)));
const counts={};
for(const row of issues)for(const reason of row.reasons)if(!imageOnlyReasons.has(reason))counts[reason]=(counts[reason]||0)+1;
await mkdir(out,{recursive:true});
const headers=["sku","title","title_length","description_length","visible_words","has_h1","has_canonical","has_schema","has_primary_image","image_count","related_product_links","has_category_link","has_catalog_page_link","has_engine_guide_link","broken_internal_links","issues"];
const csvRows=[headers,...issues.map(x=>[x.sku,x.title,x.titleLength,x.descriptionLength,x.visibleWords,x.hasH1,x.hasCanonical,x.hasSchema,x.hasPrimaryImage,x.imageCount,x.relatedProductLinks,x.hasCategoryLink,x.hasCatalogPageLink,x.hasEngineGuideLink,x.brokenInternalLinks.join(" | "),x.reasons.filter(reason=>!imageOnlyReasons.has(reason)).join(";")])];
await writeFile(join(out,"product-page-quality-issues.csv"),"\uFEFF"+csvRows.map(r=>r.map(csv).join(",")).join("\n")+"\n","utf8");
const sitemapLastmodValues=[...sitemapText.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map(m=>m[1]);
const invalidSitemapLastmod=sitemapLastmodValues.filter(value=>Number.isNaN(Date.parse(value))).length;
const summary={generatedAt:new Date().toISOString(),totalProductPages:rows.filter(x=>!x.aliasPage).length,seoAliasPages:rows.filter(x=>x.aliasPage).length,seoAliasPagesCanonicalized:rows.filter(x=>x.aliasPage&&!x.reasons.length).length,seoAliasPagesWithIssues:rows.filter(x=>x.aliasPage&&x.reasons.length).length,sitemapLastmodUrls:sitemapLastmodValues.length,invalidSitemapLastmod,pagesWithAnyFlag:issues.length,cleanByChecks:rows.length-issues.length,issueCounts:counts,sampleIssues:issues.slice(0,20).map(x=>({sku:x.sku,title:x.title,reasons:x.reasons})),internalLinkAudit:{uniqueLocalTargetsChecked:internalPathChecks.size,brokenLocalLinks:rows.reduce((n,x)=>n+x.brokenInternalLinks.length,0),pagesWithRelatedProductLinks:rows.filter(x=>!x.aliasPage&&x.relatedProductLinks>0).length,pagesWithCategoryLinks:rows.filter(x=>!x.aliasPage&&x.hasCategoryLink).length,pagesWithCatalogPageLinks:rows.filter(x=>!x.aliasPage&&x.hasCatalogPageLink).length,productsMissingCatalogPageLinks:rows.filter(x=>!x.aliasPage&&!x.hasCatalogPageLink).length,pagesWithEngineGuideLinks:rows.filter(x=>!x.aliasPage&&x.hasEngineGuideLink).length,productsMissingFromSitemap:rows.filter(x=>!x.aliasPage&&x.reasons.includes("missing_from_sitemap")).length},schemaAudit:{productSchemaPages:rows.filter(x=>x.hasProductSchema).length,catalogReferenceSchemaPages:rows.filter(x=>x.hasReferenceSchema).length,productSchemaPagesWithSnippetSignal:rows.filter(x=>x.productRichResultReady).length,productSchemaPagesWithoutSnippetSignal:rows.filter(x=>x.hasProductSchema&&!x.productRichResultReady).length,note:"Google product snippets require at least one genuine Offer, Review, or AggregateRating; no prices, stock states, or ratings are fabricated to force eligibility."},contentDepthAudit:{productPagesWithSpecificDescription20Plus:rows.filter(x=>!x.aliasPage&&x.specificDescriptionWords>=20).length,productPagesWithSpecificDescriptionUnder8:rows.filter(x=>!x.aliasPage&&x.specificDescriptionWords<8).length,productPagesWithNoTechnicalFacts:rows.filter(x=>!x.aliasPage&&x.technicalFactCount===0).length,productPagesWithModelFact:rows.filter(x=>!x.aliasPage&&x.hasModelFact).length,productPagesWithoutPrimaryImage:rows.filter(x=>!x.aliasPage&&!x.hasPrimaryImage).length,note:"Diagnostic coverage only; short descriptions or missing specifications are enhancement priorities, not automatic reasons to remove or noindex a valid catalog URL."},imageChecksExcluded:true,limitations:"Automated HTML/content checks only. Image coverage and image validation are handled separately and excluded from SEO issue counts. This report does not establish factual correctness, search rankings, indexation, product fitment, price, or inventory."};
await writeFile(join(out,"summary.json"),JSON.stringify(summary,null,2)+"\n","utf8");
console.log(JSON.stringify(summary,null,2));
