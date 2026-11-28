(()=> {
 const apiBase=String(window.AMOOT_API_BASE_URL||"").replace(/\/$/,"");
 const anon=String(window.AMOOT_SUPABASE_ANON_KEY||"");
 const KEY="amoot_analytics_session_v1";
 const uuid=()=>crypto.randomUUID?crypto.randomUUID():"xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==="x"?r:(r&3|8)).toString(16)});
 let session=localStorage.getItem(KEY);
 if(!session||!/^[0-9a-f-]{36}$/i.test(session)){session=uuid();localStorage.setItem(KEY,session)}
 window.amootTrack=(eventType,data={})=>{
  if(!apiBase||!anon)return;
  const body={eventType,sessionId:session,pagePath:location.pathname,...data,metadata:{referrer:document.referrer||"",pageTitle:document.title||"",language:navigator.language||"",timezone:Intl.DateTimeFormat().resolvedOptions().timeZone||"",screen:screen.width+"x"+screen.height,viewport:innerWidth+"x"+innerHeight,platform:navigator.platform||""}};
  const token=localStorage.getItem("amoot_api_token_v1")||"";
  const headers={apikey:anon,"Content-Type":"application/json"};
  if(token)headers.Authorization="Bearer "+token;
  fetch(apiBase+"/api/analytics/events",{method:"POST",headers,body:JSON.stringify(body),keepalive:true}).catch(()=>{});
 };
 window.amootTrack("page_view");
})();