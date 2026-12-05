/* Amoot Machine API bridge. Configure AMOOT_API_BASE_URL in api-config.js after deploying the API. */
(()=>{
 const base=String(window.AMOOT_API_BASE_URL||'').replace(/\/$/,'');
 const TOKEN_KEY='amoot_api_token_v1', USER_KEY='amoot_api_user_v1';
 const publicKey=String(window.AMOOT_SUPABASE_ANON_KEY||'');
 const escHtml=v=>String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const token=()=>localStorage.getItem(TOKEN_KEY)||'';
 const GOOGLE_SESSION_KEY='amoot_google_auth_v1';
 let googleClient=null,supabaseSdkPromise=null;
 const loadSupabaseSdk=()=>{
  if(window.supabase?.createClient)return Promise.resolve();
  if(!supabaseSdkPromise)supabaseSdkPromise=new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   let settled=false;
   const finish=(error)=>{if(settled)return;settled=true;clearTimeout(timer);error?reject(error):resolve()};
   const timer=setTimeout(()=>finish(new Error('بارگذاری سرویس ورود گوگل زمان‌بر شد؛ اتصال اینترنت را بررسی کنید.')),10000);
   script.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
   script.async=true;
   script.onload=()=>window.supabase?.createClient?finish():finish(new Error('کتابخانه ورود گوگل بارگذاری نشد.'));
   script.onerror=()=>finish(new Error('اتصال به کتابخانه ورود گوگل برقرار نشد.'));
   document.head.appendChild(script);
  }).catch(error=>{supabaseSdkPromise=null;throw error});
  return supabaseSdkPromise;
 };
 const getGoogleClient=async()=>{
  if(!publicKey)throw new Error('کلید عمومی Supabase تنظیم نشده است.');
  await loadSupabaseSdk();
  if(!googleClient)googleClient=window.supabase.createClient('https://mzcvmgxfcbspkyfqtjry.supabase.co',publicKey,{auth:{flowType:'pkce',autoRefreshToken:true,persistSession:true,detectSessionInUrl:false,storageKey:GOOGLE_SESSION_KEY}});
  return googleClient;
 };
 async function refreshGoogleApiToken(){
  if(!localStorage.getItem(GOOGLE_SESSION_KEY))return token();
  try{
   const client=await getGoogleClient();
   let result=await client.auth.getSession();
   if(result.error)throw result.error;
   let session=result.data?.session;
   if(!session?.refresh_token)throw new Error('نشست گوگل نیازمند ورود مجدد است.');
   if(!session.expires_at||session.expires_at*1000<Date.now()+90000){
    const refreshed=await client.auth.refreshSession({refresh_token:session.refresh_token});
    if(refreshed.error)throw refreshed.error;
    session=refreshed.data?.session;
   }
   if(!session?.access_token)throw new Error('تمدید نشست گوگل ناموفق بود.');
   localStorage.setItem(TOKEN_KEY,session.access_token);
   return session.access_token;
  }catch(error){
   console.warn('[Amoot auth] Google session refresh failed',error);
   throw new Error('نشست گوگل منقضی شده است؛ یک‌بار خارج شوید و دوباره با گوگل وارد شوید.');
  }
 }
 async function api(path,{method='GET',body,auth=true,headers={}}={}){
  if(!base)throw new Error('API_NOT_CONFIGURED');
  const payload=body?JSON.stringify(body):undefined;
  const send=async accessToken=>{
   const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),9000);
   try{return await fetch(base+path,{method,headers:{...(body?{'Content-Type':'application/json'}:{}),...(publicKey?{apikey:publicKey}:{}),...(auth&&accessToken?{Authorization:'Bearer '+accessToken}:{}),...headers},body:payload,signal:controller.signal})}
   finally{clearTimeout(timeout)}
  };
  let accessToken=auth?await refreshGoogleApiToken():token();
  let r=await send(accessToken);
  if(auth&&r.status===401&&localStorage.getItem(GOOGLE_SESSION_KEY)){
   accessToken=await refreshGoogleApiToken();
   r=await send(accessToken);
  }
  const data=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(data.error?.message||'خطا در ارتباط با سرور');
  return data;
 }
 window.amootApi=api;
 window.amootApiConfigured=()=>Boolean(base);
 // Keep authentication UI available even if the API endpoint is temporarily unconfigured.
 const legacyAccountDashboard=window.accountDashboard;
 window.accountDashboard=(tab='overview')=>{
  legacyAccountDashboard?.(tab);
  if(!base||!token()||!['overview','profile','addresses','quotes','security'].includes(tab))return;
  const host=document.querySelector('#customerContent');if(!host)return;
  if(tab==='overview')renderServerOverview(host);
  if(tab==='profile')renderServerProfile(host);
  if(tab==='addresses')renderServerAddresses(host);
  if(tab==='quotes')renderServerQuotes(host);
  if(tab==='security')renderServerSecurity(host);
 };
 async function renderServerProfile(host){
  host.innerHTML='<h3>اطلاعات شخصی</h3><div class="empty-state">در حال دریافت اطلاعات...</div>';
  try{
   const u=await api('/api/me'),p=u.profile||{};
   host.innerHTML='<h3>اطلاعات شخصی</h3><form id="serverProfileForm"><div class="form-grid">'+
    '<div class="field"><label>نام و نام خانوادگی</label><input name="displayName" value="'+escHtml(u.displayName)+'" required maxlength="100"></div>'+
    '<div class="field"><label>شناسه ورود</label><input value="'+escHtml(u.identifier)+'" disabled></div>'+
    '<div class="field"><label>نام شرکت</label><input name="company" value="'+escHtml(p.company)+'" maxlength="160"></div>'+
    '<div class="field"><label>کد ملی / شناسه ملی</label><input name="nationalId" value="'+escHtml(p.nationalId)+'" maxlength="20"></div>'+
    '<div class="field"><label>تلفن تماس</label><input name="phone" value="'+escHtml(p.phone)+'" maxlength="20"></div>'+
    '<div class="field"><label>تاریخ تولد</label><input name="birth" value="'+escHtml(p.birth)+'" placeholder="مثلاً ۱۳۷۰/۰۱/۰۱" maxlength="20"></div>'+
    '</div><button class="btn yellow" type="submit">ذخیره اطلاعات</button><p class="auth-foot" id="serverProfileMessage"></p></form>';
   host.querySelector('#serverProfileForm').onsubmit=async ev=>{ev.preventDefault();const b=ev.target.querySelector('button'),m=host.querySelector('#serverProfileMessage'),d=Object.fromEntries(new FormData(ev.target));b.disabled=true;m.textContent='در حال ذخیره...';try{const saved=await api('/api/me',{method:'PATCH',body:d});const local=window.currentUser?.();if(local){local.name=saved.displayName;local.profile=saved.profile;window.persistUser?.(local)}const apiUser=JSON.parse(localStorage.getItem(USER_KEY)||'{}');apiUser.displayName=saved.displayName;apiUser.profile=saved.profile;localStorage.setItem(USER_KEY,JSON.stringify(apiUser));m.textContent='اطلاعات با موفقیت در حساب شما ذخیره شد.';window.toast('پروفایل به‌روزرسانی شد.')}catch(err){m.textContent=err.message}finally{b.disabled=false}};
  }catch(err){host.innerHTML='<h3>اطلاعات شخصی</h3><div class="notice">'+escHtml(err.message)+'</div>'}
 }
 async function renderServerOverview(host){
  host.innerHTML='<h3>نمای کلی حساب</h3><div class="empty-state">در حال دریافت اطلاعات حساب...</div>';
  try{
   const [orders,quotes,addresses]=await Promise.all([api('/api/orders'),api('/api/quotes'),api('/api/addresses')]);
   const orderRows=orders.items||[],quoteRows=quotes.items||[],addressRows=addresses.items||[];
   host.innerHTML='<h3>نمای کلی حساب</h3><div class="customer-stats"><div><b>'+orderRows.length+'</b><small>سفارش ثبت‌شده</small></div><div><b>'+quoteRows.length+'</b><small>درخواست استعلام</small></div><div><b>'+addressRows.length+'</b><small>نشانی ذخیره‌شده</small></div></div><h4>دسترسی سریع</h4><div class="quick-links"><button onclick="accountDashboard(\'orders\')">پیگیری سفارش‌ها ←</button><button onclick="accountDashboard(\'quotes\')">پیگیری استعلام‌ها ←</button><button onclick="accountDashboard(\'profile\')">ویرایش اطلاعات شخصی ←</button><button onclick="accountDashboard(\'addresses\')">مدیریت نشانی‌ها ←</button><button onclick="accountDashboard(\'security\')">امنیت و تغییر رمز ←</button></div>';
  }catch(err){host.innerHTML='<h3>نمای کلی حساب</h3><div class="notice">'+escHtml(err.message)+'</div>'}
 }
 async function renderServerSecurity(host){
  host.innerHTML='<h3>امنیت حساب</h3><div class="notice">برای تغییر رمز، رمز فعلی دوباره بررسی می‌شود و رمز جدید در حساب سروری شما ثبت خواهد شد.</div><form id="serverPasswordForm"><div class="field"><label>رمز عبور فعلی</label><input name="currentPassword" type="password" autocomplete="current-password" required></div><div class="field"><label>رمز عبور جدید</label><input name="newPassword" type="password" minlength="10" maxlength="128" autocomplete="new-password" required></div><div class="field"><label>تکرار رمز جدید</label><input name="confirmPassword" type="password" minlength="10" maxlength="128" autocomplete="new-password" required></div><button class="btn yellow" type="submit">تغییر رمز عبور</button><p class="auth-foot" id="serverPasswordMessage"></p></form>';
  host.querySelector('#serverPasswordForm').onsubmit=async ev=>{
   ev.preventDefault();const form=ev.target,d=Object.fromEntries(new FormData(form)),button=form.querySelector('button'),message=host.querySelector('#serverPasswordMessage');
   if(d.newPassword!==d.confirmPassword){message.textContent='تکرار رمز جدید مطابقت ندارد.';return}
   button.disabled=true;message.textContent='در حال بررسی و تغییر رمز...';
   try{await api('/api/me/password',{method:'PATCH',body:{currentPassword:d.currentPassword,newPassword:d.newPassword}});form.reset();message.textContent='رمز عبور حساب شما با موفقیت تغییر کرد.';window.toast('رمز عبور تغییر کرد.')}
   catch(err){message.textContent=err.message}
   finally{button.disabled=false}
  };
 }
 async function renderServerQuotes(host){
  host.innerHTML='<h3>استعلام‌های من</h3><div class="empty-state">در حال دریافت درخواست‌ها...</div>';
  try{
   const data=await api('/api/quotes'),rows=data.items||[];
   host.innerHTML='<h3>استعلام‌های من ('+rows.length+')</h3>'+(rows.length?'<div class="customer-list">'+rows.map(q=>'<article><b>'+escHtml(q.quoteNumber)+' · '+escHtml(q.status)+'</b><small>'+new Date(q.createdAt).toLocaleString('fa-IR')+' · '+escHtml(q.phone)+'</small><small>'+escHtml(q.productSku||'بدون کد کالا')+' · '+escHtml(q.message)+'</small></article>').join('')+'</div>':'<div class="empty-state">هنوز درخواست استعلامی ثبت نکرده‌اید.</div>');
  }catch(err){host.innerHTML='<h3>استعلام‌های من</h3><div class="notice">'+escHtml(err.message)+'</div>'}
 }
 async function renderServerAddresses(host){
  host.innerHTML='<h3>نشانی‌های من</h3><div class="empty-state">در حال دریافت نشانی‌ها...</div>';
  try{
   const data=await api('/api/addresses'),rows=data.items||[];
   host.innerHTML='<h3>نشانی‌های من ('+rows.length+')</h3><form id="serverAddressForm"><div class="field"><label>عنوان نشانی</label><input name="title" placeholder="مثلاً دفتر مرکزی" required maxlength="80"></div>'+
    '<div class="form-grid"><div class="field"><label>نام تحویل‌گیرنده</label><input name="recipient" required maxlength="100"></div><div class="field"><label>شماره تماس</label><input name="phone" required maxlength="20"></div>'+
    '<div class="field"><label>استان</label><input name="province" required maxlength="80"></div><div class="field"><label>شهر</label><input name="city" required maxlength="80"></div><div class="field"><label>کد پستی</label><input name="postalCode" maxlength="20"></div></div>'+
    '<div class="field"><label>نشانی کامل</label><textarea name="addressLine" required maxlength="1000"></textarea></div><button class="btn yellow" type="submit">افزودن نشانی</button><p class="auth-foot" id="serverAddressMessage"></p></form>'+
    '<div class="customer-list">'+rows.map(a=>'<article><b>'+escHtml(a.title)+(a.isDefault?' · پیش‌فرض':'')+'</b><small>'+escHtml(a.province)+'، '+escHtml(a.city)+'، '+escHtml(a.addressLine)+'</small><small>'+escHtml(a.recipient)+' · '+escHtml(a.phone)+' · '+escHtml(a.postalCode||'')+'</small><button class="mini red" data-address-delete="'+escHtml(a.id)+'">حذف نشانی</button> '+(a.isDefault?'':'<button class="mini" data-address-default="'+escHtml(a.id)+'">انتخاب پیش‌فرض</button>')+'</article>').join('')+'</div>';
   host.querySelector('#serverAddressForm').onsubmit=async ev=>{ev.preventDefault();const b=ev.target.querySelector('button'),m=host.querySelector('#serverAddressMessage'),d=Object.fromEntries(new FormData(ev.target));b.disabled=true;m.textContent='در حال ذخیره...';try{await api('/api/addresses',{method:'POST',body:d});window.toast('نشانی در حساب شما ذخیره شد.');await renderServerAddresses(host)}catch(err){m.textContent=err.message;b.disabled=false}};
   host.querySelectorAll('[data-address-delete]').forEach(b=>b.onclick=async()=>{if(!confirm('این نشانی حذف شود؟'))return;b.disabled=true;try{await api('/api/addresses/'+encodeURIComponent(b.dataset.addressDelete),{method:'DELETE'});await renderServerAddresses(host)}catch(err){window.toast(err.message);b.disabled=false}});
   host.querySelectorAll('[data-address-default]').forEach(b=>b.onclick=async()=>{b.disabled=true;try{await api('/api/addresses/'+encodeURIComponent(b.dataset.addressDefault)+'/default',{method:'PATCH',body:{}});await renderServerAddresses(host)}catch(err){window.toast(err.message);b.disabled=false}});
  }catch(err){host.innerHTML='<h3>نشانی‌های من</h3><div class="notice">'+escHtml(err.message)+'</div>'}
 }
 const recoveryRedirect=()=>'https://saeed860.github.io/Amoot-Machine/?auth=reset';
 const authRequest=async(path,options={})=>{
  const response=await fetch('https://mzcvmgxfcbspkyfqtjry.supabase.co/auth/v1/'+path,{...options,headers:{apikey:publicKey,'Content-Type':'application/json',...(options.headers||{})}});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.msg||data.message||data.error_description||data.error||'درخواست احراز هویت ناموفق بود.');
  return data;
 };
 const showForgot=()=>{
  window.showModal('<div class="auth-box"><h2>بازیابی رمز عبور</h2><div class="notice">نشانی ایمیل ثبت‌شده در حساب را وارد کنید. لینک امن بازیابی برای شما ارسال می‌شود.</div><form id="apiForgotForm"><div class="field"><label>ایمیل حساب کاربری</label><input name="email" type="email" autocomplete="email" required maxlength="190" placeholder="name@example.com"></div><button class="btn yellow" type="submit" id="apiForgotSubmit">ارسال لینک بازیابی</button><p class="auth-foot" id="apiForgotMessage"></p></form><button class="text-action" type="button" onclick="openAuth(\'login\')">بازگشت به ورود</button></div>');
  const form=document.querySelector('#apiForgotForm');
  form.onsubmit=async e=>{e.preventDefault();const button=form.querySelector('button[type=submit]'),message=document.querySelector('#apiForgotMessage'),email=new FormData(form).get('email').trim().toLowerCase();button.disabled=true;message.textContent='در حال ارسال درخواست...';try{await authRequest('recover?redirect_to='+encodeURIComponent(recoveryRedirect()),{method:'POST',body:JSON.stringify({email})});message.textContent='اگر این ایمیل در آموت ثبت شده باشد، لینک بازیابی برای آن ارسال می‌شود. پوشه هرزنامه را نیز بررسی کنید.';form.reset()}catch(err){message.textContent=err.message;button.disabled=false}};
 };
 const showReset=accessToken=>{
  window.showModal('<div class="auth-box"><h2>تعیین رمز عبور جدید</h2><div class="notice">برای امنیت حساب، رمز جدید باید حداقل ۱۰ کاراکتر باشد.</div><form id="apiResetForm"><div class="field"><label>رمز عبور جدید</label><input name="password" type="password" minlength="10" maxlength="128" autocomplete="new-password" required></div><div class="field"><label>تکرار رمز عبور جدید</label><input name="confirm" type="password" minlength="10" maxlength="128" autocomplete="new-password" required></div><button class="btn yellow" type="submit">ذخیره رمز جدید</button><p class="auth-foot" id="apiResetMessage"></p></form></div>');
  const form=document.querySelector('#apiResetForm');
  form.onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(form)),button=form.querySelector('button'),message=document.querySelector('#apiResetMessage');if(d.password!==d.confirm){message.textContent='تکرار رمز عبور مطابقت ندارد.';return}button.disabled=true;message.textContent='در حال ذخیره رمز جدید...';try{const result=await authRequest('user',{method:'PUT',headers:{Authorization:'Bearer '+accessToken},body:JSON.stringify({password:d.password})});localStorage.removeItem(TOKEN_KEY);localStorage.removeItem(USER_KEY);history.replaceState(null,'',location.pathname+location.search);message.textContent='رمز عبور با موفقیت تغییر کرد. اکنون می‌توانید وارد شوید.';form.remove();const back=document.createElement('button');back.className='btn yellow';back.textContent='ورود به حساب';back.onclick=()=>window.openAuth('login');document.querySelector('#modalBody .auth-box').append(back)}catch(err){message.textContent=err.message;button.disabled=false}};
 };
 const googleRedirectUrl='https://saeed860.github.io/Amoot-Machine/?auth=google-callback';

 const completeGoogleCallback=async()=>{
  const params=new URLSearchParams(location.search);
  if(params.get('auth')!=='google-callback')return;
  let message=document.querySelector('#apiAuthMessage');
  if(params.has('error')){const description=params.get('error_description')||params.get('error');window.setTimeout(()=>{window.openAuth?.('login');const target=document.querySelector('#apiAuthMessage');if(target)target.textContent=description;else window.toast(description)},0);return;}
  try{
   const client=await getGoogleClient();
   let session=null;
   const code=params.get('code');
   if(code){
    const exchanged=await client.auth.exchangeCodeForSession(code);
    if(exchanged.error)throw exchanged.error;
    session=exchanged.data?.session||null;
   }else{
    const current=await client.auth.getSession();
    if(current.error)throw current.error;
    session=current.data?.session||null;
   }
   if(!session?.access_token)throw new Error('کد بازگشت از گوگل دریافت شد، اما نشست معتبر ساخته نشد. دوباره ورود با گوگل را انجام دهید.');
   if(message)message.textContent='ورود گوگل تأیید شد؛ در حال اتصال حساب آموت...';
   const response=await fetch(base+'/api/auth/google-session',{method:'POST',headers:{apikey:publicKey,'Content-Type':'application/json',Authorization:'Bearer '+session.access_token}});
   const result=await response.json().catch(()=>({}));
   if(!response.ok)throw new Error(result?.error?.message||'اتصال حساب گوگل به آموت ناموفق بود.');
   if(!result.token||!result.user?.id)throw new Error('پاسخ سرور آموت ناقص است؛ ورود تکمیل نشد.');
   localStorage.setItem(TOKEN_KEY,result.token);
   localStorage.setItem(USER_KEY,JSON.stringify(result.user));
   window.amootTrack?.("session_identified",{});
   const u={id:result.user.id,name:result.user.displayName||session.user?.user_metadata?.full_name||session.user?.email||'کاربر آموت',contact:result.user.identifier||session.user?.email||'',profile:result.user.profile||{},addresses:[],favorites:[],orders:[]};
   if(typeof window.persistUser==='function')window.persistUser(u);
   // Do not globally sign out here: it revokes the JWT that Amoot just saved for API requests.
   history.replaceState(null,'',location.pathname+location.hash);
   window.refreshAccountButton?.();
   window.toast('با حساب گوگل وارد شدید.');
   window.accountDashboard?.();
  }catch(err){
   console.error('[Google auth]',err);
   history.replaceState(null,'',location.pathname+location.hash);
   window.openAuth?.('login');
   message=document.querySelector('#apiAuthMessage');
   if(message)message.textContent=err.message||'ورود با گوگل ناموفق بود.';
   else window.toast(err.message||'ورود با گوگل ناموفق بود.');
  }
 };
 completeGoogleCallback();
 const legacyOpenAuth=window.openAuth;
 window.openAuth=mode=>{
  if(mode==='forgot'){showForgot();return}
  if(mode==='reset'){const params=new URLSearchParams(location.hash.slice(1)),token=params.get('access_token');if(params.get('type')!=='recovery'||!token){window.showModal('<div class="auth-box"><h2>لینک بازیابی معتبر نیست</h2><div class="notice">لینک بازیابی منقضی یا نامعتبر است. دوباره درخواست بازیابی رمز بدهید.</div><button class="btn yellow" onclick="openAuth(\'forgot\')">درخواست لینک جدید</button></div>');return}showReset(token);return}
  window.showModal('<div class="auth-box"><h2>حساب کاربری آموت ماشین</h2><div class="notice">ورود و ثبت‌نام از طریق سرور انجام می‌شود.</div><div class="auth-tabs"><button type="button" id="apiLoginTab" class="active">ورود</button><button type="button" id="apiRegisterTab">ثبت‌نام</button></div><form id="apiAuthForm"><div class="field" id="apiNameField" hidden><label>نام و نام خانوادگی</label><input name="displayName" minlength="2" maxlength="100"></div><div class="field"><label>شماره موبایل یا ایمیل</label><input name="identifier" required minlength="5" autocomplete="username"></div><div class="field"><label>رمز عبور</label><input name="password" type="password" required minlength="10" maxlength="128" autocomplete="current-password"></div><button type="button" class="text-action" onclick="openAuth(\'forgot\')">رمز عبورم را فراموش کرده‌ام</button><button class="btn yellow auth-submit" id="apiAuthSubmit">ورود</button><div class="google-auth-divider"><span>یا</span></div><button type="button" class="google-auth-button" id="apiGoogleAuth"><span class="google-g">G</span><span>ورود / ثبت‌نام با گوگل</span></button><p class="auth-foot" id="apiAuthMessage">رمز عبور باید حداقل ۱۰ کاراکتر باشد.</p></form></div>');
  let register=mode==='register';
  const form=document.querySelector('#apiAuthForm'),nameField=document.querySelector('#apiNameField'),submit=document.querySelector('#apiAuthSubmit'),message=document.querySelector('#apiAuthMessage');
  const googleButton=document.querySelector('#apiGoogleAuth');
  if(googleButton)googleButton.onclick=async()=>{
   googleButton.disabled=true;message.textContent='در حال انتقال امن به گوگل...';
   try{
    const client=await getGoogleClient();
    const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:googleRedirectUrl,scopes:'openid email profile',queryParams:{prompt:'select_account'}}});
    if(error)throw error;
   }catch(err){message.textContent=err.message||'شروع ورود گوگل ناموفق بود.';googleButton.disabled=false}
  };
  const setMode=v=>{register=v;nameField.hidden=!v;nameField.style.display=v?'flex':'none';nameField.querySelector('input').required=v;submit.textContent=v?'ایجاد حساب':'ورود';document.querySelector('#apiLoginTab').classList.toggle('active',!v);document.querySelector('#apiRegisterTab').classList.toggle('active',v)};
  document.querySelector('#apiLoginTab').onclick=()=>setMode(false);document.querySelector('#apiRegisterTab').onclick=()=>setMode(true);setMode(register);
  form.onsubmit=async e=>{e.preventDefault();submit.disabled=true;message.textContent='در حال ارتباط با سرور...';const d=Object.fromEntries(new FormData(form));try{
   const result=await api(register?'/api/auth/register':'/api/auth/login',{method:'POST',auth:false,body:register?d:{identifier:d.identifier,password:d.password}});
   localStorage.setItem(TOKEN_KEY,result.token);localStorage.setItem(USER_KEY,JSON.stringify(result.user));window.amootTrack?.("session_identified",{});
   const u={id:result.user.id,name:result.user.displayName,contact:result.user.identifier,profile:result.user.profile||{phone:/^\+?[0-9۰-۹]{8,}$/.test(result.user.identifier)?result.user.identifier:''},addresses:[],favorites:[],orders:[]};
   if(typeof window.persistUser==='function')window.persistUser(u);
   window.closeModal();window.refreshAccountButton?.();window.toast(register?'حساب با موفقیت ساخته شد.':'با موفقیت وارد شدید.');window.accountDashboard?.();
  }catch(err){message.textContent=err.message==='API_NOT_CONFIGURED'?'نشانی API تنظیم نشده است.':err.message;submit.disabled=false}
  };
 };

 const recoveryParams=new URLSearchParams(location.hash.slice(1));
 if(recoveryParams.get('type')==='recovery')window.openAuth('reset');

 const legacyOpenQuote=window.openQuote;
 window.openQuote=(name='')=>{legacyOpenQuote(name);const form=document.querySelector('#quoteForm');if(!form)return;form.onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(form));const button=form.querySelector('button[type=submit],button:not([type])');if(button)button.disabled=true;try{const result=await api('/api/quotes',{method:'POST',body:{name:d.name,phone:d.phone,message:d.details,productSku:(d.details.match(/کد کالا:\s*([^|]+)/)||[])[1]?.trim()}});window.closeModal();window.toast('درخواست استعلام با شماره '+result.quote.quoteNumber+' در سرور ثبت شد.')}catch(err){window.toast(err.message);if(button)button.disabled=false}}};


 window.openAdmin=()=>{
  window.showModal('<div class="auth-box"><h2>ورود مدیریت سروری</h2><div class="notice">دسترسی مدیریت با حساب ADMIN یا OPERATOR کنترل می‌شود.</div><form id="apiAdminLogin"><div class="field"><label>ایمیل یا شناسه مدیر</label><input name="identifier" required></div><div class="field"><label>رمز عبور</label><input name="password" type="password" required></div><button class="btn yellow">ورود امن</button></form></div>');
  document.querySelector('#apiAdminLogin').onsubmit=async e=>{e.preventDefault();const f=e.target,b=f.querySelector('button'),d=Object.fromEntries(new FormData(f));b.disabled=true;try{const result=await api('/api/auth/login',{method:'POST',auth:false,body:d});if(!['ADMIN','OPERATOR'].includes(result.user.role))throw new Error('این حساب دسترسی مدیریت ندارد.');localStorage.setItem(TOKEN_KEY,result.token);localStorage.setItem(USER_KEY,JSON.stringify(result.user));await renderAdminOrders()}catch(err){window.toast(err.message);b.disabled=false}};
 };
 const orderStatusNext = status => ({PENDING:['CONFIRMED','CANCELLED'],CONFIRMED:['PROCESSING','CANCELLED'],PROCESSING:['SHIPPED','CANCELLED'],SHIPPED:['DELIVERED'],DELIVERED:[],CANCELLED:[]}[status]||[]);
 const orderStatusLabel = status => ({PENDING:'در انتظار',CONFIRMED:'تأیید شده',PROCESSING:'در حال پردازش',SHIPPED:'ارسال شده',DELIVERED:'تحویل شده',CANCELLED:'لغو شده'}[status]||status);
 const orderStatusOptions = status => [status,...orderStatusNext(status)].map(s=>'<option value="'+s+'">'+orderStatusLabel(s)+'</option>').join('');
  async function renderAdminOrders(){try{const data=await api('/api/admin/orders');window.showModal('<div class="admin-head"><div><div class="eyebrow">AMOOT MACHINE · SECURE ADMIN</div><h3>مدیریت سفارش‌ها ('+data.items.length+')</h3></div><button class="mini red" onclick="logoutAccount()">خروج</button></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0"><button class="btn yellow" onclick="window.renderAdminProducts()">مدیریت کالاها / Excel</button><button class="btn dark" onclick="window.renderAdminCustomers()">مدیریت کاربران</button><button class="btn dark" onclick="window.renderAdminQuotes()">مدیریت استعلام‌ها</button><button class="btn dark" onclick="window.renderAdminInventoryMovements()">گردش موجودی انبار</button></div><div class="table-wrap"><table><thead><tr><th>شماره سفارش</th><th>مشتری</th><th>مبلغ (ریال)</th><th>وضعیت</th><th>شرکت حمل</th><th>شماره رهگیری</th><th>عملیات</th></tr></thead><tbody>'+data.items.map(o=>'<tr><td dir="ltr">'+escHtml(o.orderNumber)+'</td><td>'+escHtml(o.user.displayName||'')+'<br>'+escHtml(o.user.identifier||'')+'</td><td>'+Number(o.totalIrr).toLocaleString('fa-IR')+'</td><td>'+escHtml(o.status)+'</td><td><input aria-label="شرکت حمل" placeholder="شرکت حمل" maxlength="100" data-carrier="'+escHtml(o.orderNumber)+'" value="'+escHtml(o.shippingCarrier||'')+'" style="width:110px"></td><td><input aria-label="شماره رهگیری" placeholder="شماره رهگیری" maxlength="100" data-tracking="'+escHtml(o.orderNumber)+'" value="'+escHtml(o.trackingNumber||'')+'" style="width:130px"></td><td><select data-status="'+escHtml(o.orderNumber)+'">'+orderStatusOptions(o.status)+'</select><button class="mini" data-save-status="'+o.orderNumber+'">ثبت وضعیت</button><button class="mini" data-save-shipping="'+escHtml(o.orderNumber)+'">ثبت رهگیری</button></td></tr>').join('')+'</tbody></table></div>');if(JSON.parse(localStorage.getItem(USER_KEY)||'{}').role!=='ADMIN'){document.querySelectorAll('button[onclick="window.renderAdminProducts()"],button[onclick="window.renderAdminCustomers()"],button[onclick="window.renderAdminInventoryMovements()"]').forEach(b=>b.remove())}document.querySelectorAll('[data-status]').forEach(x=>x.value=data.items.find(o=>o.orderNumber===x.dataset.status)?.status||'PENDING');document.querySelectorAll('[data-save-status]').forEach(b=>b.onclick=async()=>{try{const id=b.dataset.saveStatus,status=document.querySelector('[data-status="'+id+'"]').value;await api('/api/admin/orders/'+encodeURIComponent(id)+'/status',{method:'PATCH',body:{status}});window.toast('وضعیت سفارش به‌روزرسانی شد.');await renderAdminOrders()}catch(e){window.toast(e.message)}});document.querySelectorAll('[data-save-shipping]').forEach(b=>b.onclick=async()=>{try{const id=b.dataset.saveShipping,carrier=document.querySelector('[data-carrier="'+id+'"]').value.trim(),trackingNumber=document.querySelector('[data-tracking="'+id+'"]').value.trim();await api('/api/admin/orders/'+encodeURIComponent(id)+'/shipping',{method:'PATCH',body:{carrier,trackingNumber}});window.toast('اطلاعات رهگیری ذخیره شد.');await renderAdminOrders()}catch(e){window.toast(e.message)}})}catch(e){window.toast(e.message)}}

 window.renderAdminOrders=renderAdminOrders;

 window.renderAdminInventoryMovements=async()=>{
  try{
   const data=await api('/api/admin/inventory/movements');
   const labels={IN:'ورود',OUT:'خروج',ADJUSTMENT:'اصلاح موجودی',ORDER:'ثبت سفارش',CANCELLATION:'لغو سفارش'};
   const rows=data.items||[];
   window.showModal('<div class="admin-head"><div><div class="eyebrow">AMOOT MACHINE · INVENTORY LEDGER</div><h3>دفتر گردش موجودی ('+rows.length+')</h3><small>آخرین ۳۰۰ تغییر ثبت‌شده · فقط خواندنی</small></div><button class="mini" onclick="window.renderAdminOrders()">بازگشت</button></div>'+
    (rows.length?'<div class="table-wrap"><table><thead><tr><th>تاریخ</th><th>کد کالا</th><th>نام کالا</th><th>نوع گردش</th><th>تغییر</th><th>قبل</th><th>بعد</th><th>مرجع</th></tr></thead><tbody>'+rows.map(m=>'<tr><td>'+new Date(m.createdAt).toLocaleString('fa-IR')+'</td><td dir="ltr">'+escHtml(m.sku)+'</td><td>'+escHtml(m.productName)+'</td><td>'+labels[m.movementType]+'</td><td dir="ltr">'+(m.quantityDelta>0?'+':'')+m.quantityDelta+'</td><td>'+m.stockBefore+'</td><td>'+m.stockAfter+'</td><td dir="ltr">'+escHtml(m.reference||'—')+'</td></tr>').join('')+'</tbody></table></div>':'<div class="notice">هنوز تغییری در موجودی ثبت نشده است. از این پس تغییر موجودی کالاها، سفارش‌ها و لغو سفارش‌ها در این دفتر ثبت می‌شود.</div>'));
  }catch(err){window.toast(err.message)}
 };

 window.renderAdminCustomers=async()=>{
  try{
   const data=await api('/api/admin/customers');
   window.showModal('<div class="admin-head"><div><div class="eyebrow">AMOOT MACHINE · CUSTOMERS</div><h3>مدیریت کاربران ('+data.items.length+')</h3></div><button class="mini" onclick="window.renderAdminOrders()">بازگشت</button></div><div class="table-wrap"><table><thead><tr><th>نام</th><th>شناسه</th><th>تاریخ عضویت</th><th>وضعیت</th><th>عملیات</th></tr></thead><tbody>'+data.items.map(u=>'<tr><td>'+escHtml(u.displayName)+'</td><td>'+escHtml(u.identifier)+'</td><td>'+new Date(u.createdAt).toLocaleDateString('fa-IR')+'</td><td>'+(u.isActive?'فعال':'مسدود')+'</td><td><button class="mini" data-user-active="'+u.id+'" data-active="'+(!u.isActive)+'">'+(u.isActive?'مسدود کردن':'فعال‌سازی')+'</button></td></tr>').join('')+'</tbody></table></div>');
   document.querySelectorAll('[data-user-active]').forEach(b=>b.onclick=async()=>{try{await api('/api/admin/customers/'+b.dataset.userActive+'/active',{method:'PATCH',body:{isActive:b.dataset.active==='true'}});window.toast('وضعیت کاربر تغییر کرد.');await window.renderAdminCustomers()}catch(err){window.toast(err.message)}});
  }catch(err){window.toast(err.message)}
 };
 window.renderAdminQuotes=async()=>{
  try{
   const data=await api('/api/admin/quotes');
   const items=data.items||[];
   const detail=(label,value)=>value?'<div class="quote-meta-item"><small>'+label+'</small><b>'+escHtml(value)+'</b></div>':'';
   const parseBatchParts=message=>{
    const block=String(message||'').match(/استعلام گروهی پارت‌نامبرها:\s*([\s\S]*?)(?=\n(?:مدل دستگاه\/موتور:|شماره سریال دستگاه:|شماره Arrangement:|متن OCR پلاک|توضیحات:)|$)/);
    if(!block)return [];
    return block[1].split(/\r?\n/).map(line=>line.replace(/^\s*\d+\.\s*/,'').trim()).filter(Boolean).slice(0,20);
   };
   window.showModal('<div class="admin-head"><div><div class="eyebrow">AMOOT MACHINE · QUOTES</div><h3>مدیریت استعلام‌ها ('+items.length+')</h3><small>اطلاعات دستگاه، شماره‌های شناسایی و متن OCR برای بررسی اپراتور</small></div><button class="mini" onclick="window.renderAdminOrders()">بازگشت</button></div><div class="table-wrap"><table class="quote-admin-table"><colgroup><col style="width:9%"><col style="width:15%"><col style="width:17%"><col style="width:35%"><col style="width:10%"><col style="width:14%"></colgroup><thead><tr><th>شماره</th><th>مشتری / تماس</th><th>پارت‌نامبرهای درخواست</th><th>مشخصات درخواست و دستگاه</th><th>وضعیت</th><th>عملیات</th></tr></thead><tbody>'+items.map(q=>{
    const synthetic=String(q.quoteNumber||'').includes('TEST')||String(q.name||'').includes('ساختگی')||String(q.message||'').includes('ساختگی');
    const rawMessage=String(q.message||'');
    const parts=parseBatchParts(rawMessage);
    const message=rawMessage
     .replace(/(?:^|\n)استعلام گروهی پارت‌نامبرها:\s*[\s\S]*?(?=\n(?:مدل دستگاه\/موتور:|شماره سریال دستگاه:|شماره Arrangement:|متن OCR پلاک|توضیحات:)|$)/,'')
     .replace(/(?:^|\n)(?:مدل دستگاه\/موتور:|شماره سریال دستگاه:|شماره Arrangement:)[^\n]*/g,'')
     .replace(/(?:^|\n)متن OCR پلاک(?: \(نیازمند بازبینی\))?:[\s\S]*?(?=\nتوضیحات:|$)/,'')
     .trim();
    const partCell=parts.length?'<ol class="quote-part-list">'+parts.map(part=>'<li dir="ltr">'+escHtml(part)+'</li>').join('')+'</ol>':escHtml(q.productSku||'—');
    const details='<div class="quote-machine-meta">'+detail('مدل دستگاه',q.machineModel)+detail('شماره سریال',q.serialNumber)+detail('Arrangement',q.arrangementNumber)+detail('متن استخراج‌شده OCR',q.plateOcrText)+'</div>';
    const attachment=q.attachmentUrl?'<p><a href="'+escHtml(q.attachmentUrl)+'" target="_blank" rel="noopener noreferrer">مشاهده عکس پلاک (لینک موقت)</a></p>':'';
    return '<tr'+(synthetic?' class="quote-synthetic-row"':'')+'><td dir="ltr">'+escHtml(q.quoteNumber)+(synthetic?'<br><span class="quote-synthetic-tag">آزمون ساختگی</span>':'')+'</td><td>'+escHtml(q.name)+'<br>'+escHtml(q.phone)+'</td><td>'+partCell+'</td><td><div>'+escHtml(message)+'</div>'+details+attachment+'</td><td>'+escHtml(q.status)+'</td><td><select data-quote-status="'+escHtml(q.quoteNumber)+'"><option value="NEW">جدید</option><option value="CONTACTED">پیگیری شد</option><option value="CLOSED">بسته شد</option></select><button class="mini" data-quote-save="'+escHtml(q.quoteNumber)+'">ثبت</button></td></tr>';
   }).join('')+'</tbody></table></div><style>.quote-machine-meta{display:grid;grid-template-columns:repeat(2,minmax(130px,1fr));gap:7px;margin-top:9px}.quote-meta-item{padding:7px 9px;border:1px solid var(--line,#ddd);border-radius:8px;min-width:0}.quote-meta-item small{display:block;color:var(--muted,#777);font-size:11px}.quote-meta-item b{display:block;overflow-wrap:anywhere;font-size:12px}.modal-card .quote-admin-table{table-layout:fixed;width:100%;max-width:100%}.modal-card .quote-admin-table th{font-weight:800;line-height:1.6;padding:10px 9px}.modal-card .quote-admin-table td{vertical-align:top}.modal-card .quote-admin-table td,.modal-card .quote-admin-table th{min-width:0;white-space:normal;overflow-wrap:anywhere}.quote-part-list{margin:0;padding:0 0 0 20px;display:grid;grid-template-columns:repeat(2,minmax(88px,1fr));gap:4px 12px;direction:ltr;text-align:left;font:700 12px ui-monospace,monospace}.quote-part-list li{overflow-wrap:anywhere;padding:3px 0}.quote-synthetic-row{background:rgba(230,170,30,.07)}.quote-synthetic-tag{display:inline-block;margin-top:5px;padding:3px 7px;border-radius:5px;background:#f2d98e;color:#543d08;font-size:10px;font-weight:700}@media(max-width:700px){.quote-machine-meta{grid-template-columns:1fr}.quote-part-list{grid-template-columns:1fr}}</style>');
   document.querySelectorAll('[data-quote-status]').forEach(x=>x.value=items.find(q=>q.quoteNumber===x.dataset.quoteStatus)?.status||'NEW');
   document.querySelectorAll('[data-quote-save]').forEach(b=>b.onclick=async()=>{try{const id=b.dataset.quoteSave,status=document.querySelector('[data-quote-status="'+id+'"]').value;await api('/api/admin/quotes/'+encodeURIComponent(id)+'/status',{method:'PATCH',body:{status}});window.toast('وضعیت استعلام ذخیره شد.')}catch(err){window.toast(err.message)}});
  }catch(err){window.toast(err.message)}
 };

 function openProductEditor(p){
  if(!p)return;
  window.showModal('<div class="auth-box"><h3>ویرایش کالا · '+escHtml(p.sku)+'</h3><form id="amootProductEdit"><div class="form-grid">'+
   '<div class="field"><label>نام کالا</label><input name="name" required maxlength="180" value="'+escHtml(p.name)+'"></div>'+
   '<div class="field"><label>برند</label><input name="brand" maxlength="100" value="'+escHtml(p.brand||'')+'"></div>'+
   '<div class="field"><label>دسته‌بندی</label><input name="category" required maxlength="100" value="'+escHtml(p.category)+'"></div>'+
   '<div class="field"><label>مدل دستگاه</label><input name="machineModel" maxlength="120" value="'+escHtml(p.machineModel||'')+'"></div>'+
   '<div class="field"><label>قیمت (ریال؛ خالی = استعلام)</label><input name="priceIrr" inputmode="numeric" value="'+escHtml(p.priceIrr||'')+'"></div>'+
   '<div class="field"><label>موجودی انبار</label><input name="stock" type="number" min="0" max="10000000" step="1" required value="'+Number(p.stock||0)+'"></div>'+
   '<div class="field"><label>نشانی تصویر</label><input name="imageUrl" maxlength="1000" value="'+escHtml(p.imageUrl||'')+'"></div>'+
   '<label class="auth-consent" style="grid-column:1/-1"><input type="checkbox" name="isFeatured" '+(p.isFeatured?'checked':'')+'> نمایش این محصول در صفحه اول</label>'+
   '<div class="field" style="grid-column:1/-1"><label>توضیحات</label><textarea name="description" maxlength="2000">'+escHtml(p.description||'')+'</textarea></div>'+
   '</div><button class="btn yellow" type="submit">ذخیره تغییرات</button><p class="auth-foot" id="amootProductEditMessage"></p></form></div>');
  document.querySelector('#amootProductEdit').onsubmit=async e=>{
   e.preventDefault();const form=e.currentTarget,button=form.querySelector('button[type=submit]'),message=document.querySelector('#amootProductEditMessage'),d=Object.fromEntries(new FormData(form));
   d.stock=Number(d.stock);d.priceIrr=d.priceIrr.trim();d.isFeatured=form.querySelector('[name="isFeatured"]').checked;
   if(d.priceIrr!==''&&!/^\\d+$/.test(d.priceIrr)){message.textContent='قیمت باید عدد صحیح ریالی باشد.';return}
   button.disabled=true;message.textContent='در حال ذخیره...';
   try{await api('/api/admin/products/'+encodeURIComponent(p.sku),{method:'PATCH',body:d});window.toast('اطلاعات کالا و موجودی ذخیره شد.');await window.renderAdminProducts()}
   catch(err){message.textContent=err.message;button.disabled=false}
  };
 }

 window.renderAdminReceipts=async()=>{
  try{
   const data=await api('/api/admin/inventory/receipts');
   window.showModal('<div class="admin-head"><div><div class="eyebrow">AMOOT MACHINE · WAREHOUSE</div><h3>رسید ورود کالا به انبار</h3><small>ثبت رسید به‌صورت تراکنشی موجودی و دفتر گردش را هم‌زمان به‌روزرسانی می‌کند.</small></div><button class="mini" onclick="window.renderAdminProducts()">بازگشت</button></div>'+
    '<form id="amootReceiptForm"><div class="form-grid"><div class="field"><label>تأمین‌کننده</label><input name="supplier" maxlength="160" placeholder="نام فروشنده / تأمین‌کننده"></div><div class="field"><label>شماره فاکتور یا سند</label><input name="documentNumber" maxlength="100"></div></div>'+
    '<div class="field"><label>اقلام رسید (هر خط: کد کالا, تعداد)</label><textarea name="lines" rows="6" required placeholder="CAT-FILTER-001, 12&#10;KOM-ROLLER-02, 4"></textarea></div>'+
    '<div class="field"><label>توضیحات</label><input name="note" maxlength="1000"></div><button class="btn yellow" type="submit">ثبت رسید و افزایش موجودی</button><p id="amootReceiptMessage" class="auth-foot"></p></form>'+
    '<h4>۱۰۰ رسید اخیر</h4>'+(data.items.length?'<div class="customer-list">'+data.items.map(r=>'<article><b>'+escHtml(r.receiptNumber)+' · '+escHtml(r.supplier||'بدون نام تأمین‌کننده')+'</b><small>'+new Date(r.createdAt).toLocaleString('fa-IR')+' · سند: '+escHtml(r.documentNumber||'—')+'</small><small>'+r.items.map(i=>escHtml(i.sku)+' × '+Number(i.quantity).toLocaleString('fa-IR')).join('، ')+'</small></article>').join('')+'</div>':'<div class="empty-state">هنوز رسیدی ثبت نشده است.</div>'));
   document.querySelector('#amootReceiptForm').onsubmit=async e=>{
    e.preventDefault();const form=e.currentTarget,button=form.querySelector('button[type=submit]'),msg=document.querySelector('#amootReceiptMessage'),d=Object.fromEntries(new FormData(form));
    const items=d.lines.split(/\\r?\\n/).map(line=>line.trim()).filter(Boolean).map(line=>{const parts=line.split(/[;,\\t]/).map(x=>x.trim());return {sku:parts[0],quantity:Number(parts[1])}});
    if(!items.length||items.some(x=>!x.sku||!Number.isInteger(x.quantity)||x.quantity<1)){msg.textContent='فرمت اقلام معتبر نیست؛ هر خط باید به شکل SKU, تعداد باشد.';return}
    button.disabled=true;msg.textContent='در حال ثبت رسید و به‌روزرسانی موجودی...';
    try{const result=await api('/api/admin/inventory/receipts',{method:'POST',body:{supplier:d.supplier,documentNumber:d.documentNumber,note:d.note,items}});window.toast('رسید '+result.receiptNumber+' ثبت شد؛ موجودی و دفتر گردش به‌روزرسانی شدند.');await window.renderAdminReceipts()}
    catch(err){msg.textContent=err.message;button.disabled=false}
   };
  }catch(err){window.toast(err.message)}
 };

 window.renderAdminLowStock=async()=>{
  try{
   const thresholdRaw=prompt('حد هشدار موجودی را به تعداد عددی وارد کنید:','5');
   if(thresholdRaw===null)return;
   const threshold=Number(thresholdRaw);
   if(!Number.isInteger(threshold)||threshold<0||threshold>1000000){window.toast('حد هشدار باید عدد صحیح نامنفی باشد.');return}
   const data=await api('/api/admin/inventory/low-stock?threshold='+encodeURIComponent(threshold));
   const rows=data.items||[];
   window.showModal('<div class="admin-head"><div><div class="eyebrow">AMOOT MACHINE · INVENTORY ALERT</div><h3>گزارش کمبود موجودی</h3><small>حد هشدار: '+threshold.toLocaleString('fa-IR')+' عدد · '+rows.length.toLocaleString('fa-IR')+' کالا</small></div><button class="mini" onclick="window.renderAdminProducts()">بازگشت</button></div>'+
    (rows.length?'<div class="table-wrap"><table><thead><tr><th>کد کالا</th><th>نام کالا</th><th>برند</th><th>دسته‌بندی</th><th>موجودی</th></tr></thead><tbody>'+rows.map(p=>'<tr><td dir="ltr">'+escHtml(p.sku)+'</td><td>'+escHtml(p.name)+'</td><td>'+escHtml(p.brand||'—')+'</td><td>'+escHtml(p.category)+'</td><td><strong style="color:'+(Number(p.stock)===0?'#b42318':'#9a6700')+'">'+Number(p.stock).toLocaleString('fa-IR')+'</strong></td></tr>').join('')+'</tbody></table></div>':'<div class="empty-state">در حال حاضر کالای فعالی با موجودی کمتر یا مساوی حد هشدار وجود ندارد.</div>'));
  }catch(err){window.toast(err.message)}
 };

 window.renderAdminProducts=async()=>{
  try{
   const data=await api('/api/admin/products');
   window.showModal('<div class="admin-head"><div><div class="eyebrow">AMOOT MACHINE · CATALOG</div><h3>مدیریت کالاها ('+data.items.length+')</h3></div><button class="mini" onclick="window.renderAdminOrders()">بازگشت به سفارش‌ها</button></div><div class="notice">فایل Excel با ستون‌های SKU، Name، Category، PriceIrr، Stock، Brand، MachineModel، Description، ImageUrl و Status قابل ورود است. کالاهای دارای SKU تکراری به‌روزرسانی می‌شوند.</div><div class="notice"><b>کاتالوگ پارت‌نامبر Caterpillar:</b> فایل جداگانه با ستون‌های PartNumber، Name، EngineModels، TechnicalGroup، SourceName و SourceUrl را وارد کنید. این رکوردها موجودی فروشگاهی محسوب نمی‌شوند و فقط برای جست‌وجو و استعلام هستند.</div><div class="field"><label>فایل پارت‌نامبر Caterpillar (Excel/CSV)</label><input id="amootPartCatalogFile" type="file" accept=".xlsx,.xls,.csv"></div><button class="btn dark" id="amootImportPartCatalog" type="button">ورود پارت‌نامبرها به کاتالوگ</button><p id="amootPartImportMessage" class="auth-foot">حداکثر ۵۰۰ ردیف در هر بار؛ منبع هر ردیف الزامی است.</p><div class="notice"><b>ورود شواهد K-Part:</b> داده‌های این بخش فقط مرجع اولیه‌اند و به کاتالوگ قطعات تأییدشده یا موجودی فروشگاه منتقل نمی‌شوند. مدل و پیشوند سریال برای هر ردیف الزامی است.</div><div class="field"><label>فایل شواهد K-Part (Excel/CSV)</label><input id="amootKpartFile" type="file" accept=".xlsx,.xls,.csv"></div><button class="btn dark" id="amootImportKpart" type="button">ثبت مراجع K-Part</button><p id="amootKpartMessage" class="auth-foot">ستون‌ها: PartNumber، Name، ModelName، SerialPrefix، GroupName، DiagramRef، Quantity، SourceUrl، SourceNote.</p><div class="field"><label>انتخاب فایل Excel یا CSV</label><input id="amootProductFile" type="file" accept=".xlsx,.xls,.csv"></div><button class="btn yellow" id="amootImportProducts">ورود گروهی کالاها</button><button class="btn dark" type="button" onclick="window.renderAdminLowStock()">گزارش کمبود موجودی</button><button class="btn dark" type="button" onclick="window.renderAdminReceipts()">ثبت رسید ورود کالا</button><p id="amootImportMessage" class="auth-foot">حداکثر ۵۰۰ ردیف در هر بار.</p><div class="table-wrap" style="margin-top:16px"><table><thead><tr><th>کد کالا</th><th>نام</th><th>دسته</th><th>قیمت (ریال)</th><th>موجودی</th><th>صفحه اول</th><th>وضعیت</th></tr></thead><tbody>'+data.items.map(p=>'<tr><td dir="ltr">'+escHtml(p.sku)+'</td><td>'+escHtml(p.name)+'</td><td>'+escHtml(p.category)+'</td><td>'+ (p.priceIrr?Number(p.priceIrr).toLocaleString('fa-IR'):'استعلام')+'</td><td>'+Number(p.stock).toLocaleString('fa-IR')+'</td><td><input type="checkbox" data-product-featured="'+escHtml(p.sku)+'" '+(p.isFeatured?'checked':'')+' aria-label="نمایش '+escHtml(p.name)+' در صفحه اول"></td><td><select data-product-status="'+escHtml(p.sku)+'"><option value="ACTIVE">فعال</option><option value="INACTIVE">غیرفعال</option><option value="ARCHIVED">بایگانی</option></select><button class="mini" data-product-edit="'+escHtml(p.sku)+'" type="button">ویرایش</button></td></tr>').join('')+'</tbody></table></div>');
   document.querySelectorAll('[data-product-featured]').forEach(x=>{x.onchange=async()=>{const next=x.checked;x.disabled=true;try{await api('/api/admin/products/'+encodeURIComponent(x.dataset.productFeatured)+'/featured',{method:'PATCH',body:{isFeatured:next}});window.toast(next?'محصول به صفحه اول اضافه شد.':'محصول از صفحه اول برداشته شد.')}catch(err){x.checked=!next;window.toast(err.message)}finally{x.disabled=false}}});
   document.querySelectorAll('[data-product-status]').forEach(x=>{const p=data.items.find(v=>v.sku===x.dataset.productStatus);x.value=p?.status||'ACTIVE';x.onchange=async()=>{try{await api('/api/admin/products/'+encodeURIComponent(x.dataset.productStatus)+'/status',{method:'PATCH',body:{status:x.value}});window.toast('وضعیت کالا ذخیره شد.')}catch(err){window.toast(err.message)}}});
   document.querySelectorAll('[data-product-edit]').forEach(b=>b.onclick=()=>openProductEditor(data.items.find(p=>p.sku===b.dataset.productEdit)));

   document.querySelector('#amootImportProducts').onclick=async()=>{
    const file=document.querySelector('#amootProductFile').files[0],msg=document.querySelector('#amootImportMessage'),btn=document.querySelector('#amootImportProducts');
    if(!file){msg.textContent='ابتدا فایل را انتخاب کنید.';return}
    btn.disabled=true;msg.textContent='در حال خواندن فایل...';
    try{
     if(!window.XLSX){await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';s.onload=resolve;s.onerror=reject;document.head.appendChild(s)})}
     const bytes=await file.arrayBuffer(),book=window.XLSX.read(bytes,{type:'array'}),sheet=book.Sheets[book.SheetNames[0]],raw=window.XLSX.utils.sheet_to_json(sheet,{defval:''});
     const alias={sku:['sku','کد کالا','کد'],name:['name','نام کالا','نام'],brand:['brand','برند'],category:['category','دسته','دسته بندی','دسته‌بندی'],machineModel:['machinemodel','machine_model','مدل دستگاه'],description:['description','توضیحات'],imageUrl:['imageurl','image_url','آدرس تصویر'],priceIrr:['priceirr','price_irr','قیمت ریال','قیمت'],stock:['stock','موجودی'],status:['status','وضعیت'],isFeatured:['isfeatured','نمایش در صفحه اول','صفحه اول']};
     const norm=s=>String(s??'').trim().toLowerCase().replace(/[ _-]/g,'');
     const items=raw.map(row=>{const keys=Object.keys(row),o={};for(const [field,names] of Object.entries(alias)){const k=keys.find(x=>names.map(norm).includes(norm(x)));o[field]=k===undefined?'':row[k]}return o}).filter(x=>x.sku||x.name);
     if(!items.length)throw new Error('ردیف معتبر پیدا نشد؛ نام ستون‌ها را بررسی کنید.');
     const result=await api('/api/admin/products/import',{method:'POST',body:{items}});
     msg.textContent=result.imported+' کالا با موفقیت ثبت/به‌روزرسانی شد.';window.toast('ورود کالاها انجام شد.');await window.renderAdminProducts();
    }catch(err){msg.textContent=err.message;btn.disabled=false}
   };
   document.querySelector('#amootImportPartCatalog').onclick=async()=>{
    const file=document.querySelector('#amootPartCatalogFile').files[0],msg=document.querySelector('#amootPartImportMessage'),btn=document.querySelector('#amootImportPartCatalog');
    if(!file){msg.textContent='ابتدا فایل پارت‌نامبر را انتخاب کنید.';return}
    btn.disabled=true;msg.textContent='در حال خواندن کاتالوگ...';
    try{
     if(!window.XLSX){await new Promise((resolve,reject)=>{const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';sc.onload=resolve;sc.onerror=reject;document.head.appendChild(sc)})}
     const book=window.XLSX.read(await file.arrayBuffer(),{type:'array'}),sheet=book.Sheets[book.SheetNames[0]],raw=window.XLSX.utils.sheet_to_json(sheet,{defval:''});
     const aliases={partNumber:['partnumber','part_number','part no','partno','شماره قطعه','پارت نامبر'],name:['name','part name','نام قطعه','شرح'],engineModels:['enginemodels','engine_models','engine model','مدل موتور'],technicalGroup:['technicalgroup','technical_group','group','گروه فنی'],description:['description','توضیحات'],sourceName:['sourcename','source_name','source','منبع'],sourceUrl:['sourceurl','source_url','url','آدرس منبع'],sourceNote:['sourcenote','source_note','یادداشت منبع'],verificationStatus:['verificationstatus','verification_status','وضعیت تأیید']};
     const norm=x=>String(x??'').trim().toLowerCase().replace(/[ _-]/g,'');
     const items=raw.map(row=>{const keys=Object.keys(row),o={};for(const [field,names] of Object.entries(aliases)){const k=keys.find(x=>names.map(norm).includes(norm(x)));o[field]=k===undefined?'':row[k]}return o}).filter(x=>x.partNumber&&x.name);
     if(!items.length)throw new Error('هیچ ردیف معتبری پیدا نشد؛ ستون‌های فایل را بررسی کنید.');
     const result=await api('/api/admin/parts/import',{method:'POST',body:{items}});
     msg.textContent=result.imported+' پارت‌نامبر ثبت یا به‌روزرسانی شد.';window.toast('کاتالوگ پارت‌نامبر وارد شد.');
    }catch(err){msg.textContent=err.message;btn.disabled=false}
   };
   document.querySelector('#amootImportKpart').onclick=async()=>{
    const file=document.querySelector('#amootKpartFile').files[0],msg=document.querySelector('#amootKpartMessage'),btn=document.querySelector('#amootImportKpart');
    if(!file){msg.textContent='ابتدا فایل شواهد K-Part را انتخاب کنید.';return}
    btn.disabled=true;msg.textContent='در حال بررسی و ثبت شواهد...';
    try{
     if(!window.XLSX){await new Promise((resolve,reject)=>{const sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';sc.onload=resolve;sc.onerror=reject;document.head.appendChild(sc)})}
     const book=window.XLSX.read(await file.arrayBuffer(),{type:'array'}),sheet=book.Sheets[book.SheetNames[0]],raw=window.XLSX.utils.sheet_to_json(sheet,{defval:''});
     const aliases={partNumber:['partnumber','part_number','part no','شماره قطعه','پارت نامبر'],name:['name','part name','نام قطعه','شرح'],modelName:['modelname','model_name','model','مدل دستگاه'],serialPrefix:['serialprefix','serial_prefix','prefix','پیشوند سریال'],groupName:['groupname','group_name','group','گروه قطعه'],diagramRef:['diagramref','diagram_ref','diagram','شماره شکل'],quantity:['quantity','qty','تعداد'],sourceUrl:['sourceurl','source_url','url','آدرس منبع'],sourceNote:['sourcenote','source_note','یادداشت منبع']};
     const norm=x=>String(x??'').trim().toLowerCase().replace(/[ _-]/g,'');
     const items=raw.map(row=>{const keys=Object.keys(row),o={};for(const [field,names] of Object.entries(aliases)){const k=keys.find(x=>names.map(norm).includes(norm(x)));o[field]=k===undefined?'':row[k]}return o}).filter(x=>x.partNumber&&x.name);
     if(!items.length)throw new Error('ردیف معتبر پیدا نشد؛ ستون‌های فایل را بررسی کنید.');
     const result=await api('/api/admin/kpart/import',{method:'POST',body:{items}});
     msg.textContent=result.imported+' مرجع K-Part ثبت شد؛ وضعیت همه ردیف‌ها CANDIDATE است.';window.toast('مراجع K-Part ثبت شد.');btn.disabled=false;
    }catch(err){msg.textContent=err.message;btn.disabled=false}
   };
  }catch(err){window.toast(err.message)}
 };

 const oldLogout=window.logoutAccount;
 window.logoutAccount=()=>{localStorage.removeItem(TOKEN_KEY);localStorage.removeItem(USER_KEY);oldLogout?.()};
 const oldLoadProducts=window.loadProducts;
 window.loadProducts=async()=>{try{
  const params=new URLSearchParams(),q=document.querySelector('#search')?.value||'',category=document.querySelector('.cat.active')?.dataset.cat||document.querySelector('#quickCategory')?.value||'',brand=document.querySelector('#brandFilter')?.value||'',model=document.querySelector('#modelFilter')?.value||'';
  if(q)params.set('q',q);if(category)params.set('category',category);if(brand)params.set('brand',brand);if(model)params.set('model',model);
  const [data,featuredData]=await Promise.all([api('/api/products?'+params.toString(),{auth:false}),api('/api/featured-products',{auth:false})]);
  const featuredRows=Array.isArray(featuredData.items)?featuredData.items:[];
  const rows=[...new Map([...(Array.isArray(data.items)?data.items:[]),...featuredRows].map(p=>[String(p.id||p.sku),p])).values()];
  const offRoadPriceRows=[["1930980","2-SECTION GEAR PUMP",3015,4974.75,"NEW · last one at time of listing","eBay · Machinery Parts Trading","https://www.ebay.com/itm/298336824272","Independent seller listing · NEW · seller rating 99.4%","USD"],["5582101","CIRCLE DRIVE PINION",2220,3663,"In Stock · 90 units at time of listing","3GEN Export","https://3genexport.com/part/caterpillar/5582101/","Independent seller listing · New OEM-quality replacement","USD"],["2S4078","SEAL O-RING",1.06,1.75,"NEW · available at time of listing","Highway & Heavy Parts","https://highwayandheavyparts.com/product/2s4078-caterpillar-seal-o-ring/","Independent seller listing · NEW","USD"],["7X7700","FUEL CAP ASSEMBLY",16.35,26.98,"NEW AFTERMARKET · stock in Texas/Florida at time of listing","Aftermarket Supply","https://aftermarket.supply/caterpillar/7x7700","Independent seller listing · NEW AFTERMARKET","USD"],["1727767","WATER PUMP GP",187.27,309,"NEW AFTERMARKET · stock in Florida/Texas at time of listing","Aftermarket Supply","https://aftermarket.supply/caterpillar/1727767","Independent seller listing · NEW AFTERMARKET","USD"],["1J6472","INTERNAL RETAINING RING",13.99,23.08,"NEW AFTERMARKET · SOLD OUT at source","Reliable Aftermarket Parts","https://www.reliableaftermarketparts.com/products/1j6472-snap-ring-fits-cat-d5h-xl-d5h-lgp","Independent seller listing · NEW AFTERMARKET · sold out","USD"],["1P3703","RECTANGULAR SEAL",2.19,3.61,"Available 617 at time of listing","Allegheny York","https://www.alleghenyyork.com/wps/portal/c/seal-components/","Independent seller listing · replacement nitrile D-ring","USD"],["4P2942","CAMSHAFT KIT",407.08,671.68,"Typically ships same to next business day","Woodline Parts","https://www.woodlineparts.com/products/pai-391905-caterpillar-4p2942-camshaft-kit-3306-1n4407-5s3972-9y1222","Independent seller listing · NEW aftermarket PAI kit","USD"],["2J3506","NUT",0.42,0.69,"NEW · stock check required","AMT Equipment Parts","https://www.amtequipmentparts.com/hardware-parts/nuts/2j3506-nut-caterpillar-style/","Independent seller listing · NEW AFTERMARKET","USD"],["9R7710","FRAME ASSEMBLY",1514.85,2499.5,"In Stock at time of listing","Heavy Duty Pros","https://www.heavydutypros.com/caterpillar-frame-assembly-9r7710.aspx","Independent seller listing · CTP aftermarket","USD"],["8T4139","BOLT",0.38,0.63,"NEW AFTERMARKET · stock in Florida/Texas at time of listing","Aftermarket Express","https://aftermarket.express/caterpillar/8t4139","Independent seller listing · NEW AFTERMARKET","USD"],["4J0520","O-RING",0.68,1.12,"listed price; availability recheck","AGKits","https://www.agkits.com/caterpillar-seal-o-ring-4j0520.aspx","Independent seller listing · Reliance replacement","USD"],["5J4773","PLOW BOLT",1.34,2.21,"NEW · stock check required","AMT Equipment Parts","https://www.amtequipmentparts.com/hardware-parts/bolts/5j4773-t146934-plow-bolt-caterpillar-style/","Independent seller listing · NEW AFTERMARKET","USD"],["5P8245","WASHER HARD",0.11,0.18,"NEW AFTERMARKET · stock in Florida/Texas at time of listing","Aftermarket Express","https://aftermarket.express/caterpillar/5p8245","Independent seller listing · NEW AFTERMARKET","USD"],["6G5533","RING GEAR",442.67,730.41,"NEW AFTERMARKET · stock in Florida at time of listing","Aftermarket Supply","https://aftermarket.supply/caterpillar/6G5533","Independent seller listing · NEW AFTERMARKET","USD"],["8N7005","FUEL NOZZLE INJECTOR",61.73,101.85,"High Stock · GBP 47.34 ex VAT converted at 1.3040 USD/GBP","KMP Brand","https://storeuk.kmpbrand.com/products/fuel-nozzle-injector-8n7005-caterpillar.html","Independent seller listing · NEW AFTERMARKET","USD"],["9H0846","SEAL O-RING",4.34,7.16,"NEW AFTERMARKET · stock in Florida at time of listing","Aftermarket Supply","https://aftermarket.supply/caterpillar/9h0846","Independent seller listing · NEW AFTERMARKET","USD"],["1340467","FUEL INJECTION PUMP",2547,4202.55,"Our Price listing; availability recheck","Heavy Duty Pros","https://www.heavydutypros.com/caterpillar-3126b-1aj-engine-parts.aspx","Independent seller listing · condition not specified","USD"],["5K9090","O-RING",1.36,2.24,"In Stock · Special Order Part","FinditParts","https://www.finditparts.com/products/1779406/caterpillar-5k9090","Independent seller listing · Original OEM special order","USD"],["6V8398","O-RING",0.73,1.2,"In Stock at time of listing","FinditParts","https://www.finditparts.com/products/1980825/caterpillar-6v8398","Independent seller listing · condition not specified","USD"],["6V9746","O-RING",0.14,0.23,"NEW AFTERMARKET · stock in Texas at time of listing","Aftermarket Supply","https://aftermarket.supply/caterpillar/6V9746","Independent seller listing · NEW AFTERMARKET","USD"],["7W1713","OIL COOLER CORE",1186,1956.9,"NEW AFTERMARKET · stock in Florida/Texas at time of listing","Aftermarket Express","https://aftermarket.express/caterpillar/7w1713","Independent seller listing · NEW AFTERMARKET","USD"],["5P8248","FLAT WASHER",2.39,3.94,"Ships in 2 business days · sold in multiples of 4","Zoro","https://www.zoro.com/caterpillar-replacement-flatwasher-5p8248/i/G922740913/","Independent seller listing · replacement part","USD"],
 ["8T3282","HARD WASHER",0.19,0.31,"NEW · stock check required","AMT Equipment Parts","https://www.amtequipmentparts.com/hardware-parts/washers/8t3282-washer-hard/","Independent seller listing · NEW AFTERMARKET","USD"],["8T4123","WASHER-ZC",0.42,0.69,"listed price; availability recheck","AMT Equipment Parts","https://www.amtequipmentparts.com/hardware-parts/washers/8t4123-washer/","Independent seller listing · NEW AFTERMARKET","USD"],["8T4223","HARD WASHER",0.26,0.43,"listed price; availability recheck","AMT Equipment Parts","https://www.amtequipmentparts.com/hardware-parts/washers/8t4223-washer-hard/","Independent seller listing · NEW AFTERMARKET","USD"],["8T4896","WASHER HARD",0.08,0.13,"NEW AFTERMARKET · stock in Texas/Florida at time of listing","Aftermarket Supply","https://aftermarket.supply/caterpillar/8t4896","Independent seller listing · NEW AFTERMARKET","USD"],["9G7641","SWITCH GROUP WITH KEY",8.42,13.89,"NEW AFTERMARKET · stock in Florida at time of listing","Aftermarket Supply","https://aftermarket.supply/caterpillar/9g7641","Independent seller listing · NEW AFTERMARKET","USD"],["9G9175","FINAL DRIVE CARRIER",776.64,1281.46,"NEW · stock check required","AMT Equipment Parts","https://www.amtequipmentparts.com/power-train/carriers/","Independent seller listing · aftermarket replacement","USD"],
 ["7H3607","HEX NUT",0.49,0.81,"NEW · stock check required","AMT Equipment Parts","https://www.amtequipmentparts.com/hardware-parts/nuts/7h3607-nut/","Independent seller listing · NEW AFTERMARKET","USD"],["8J6155","HYDRAULIC PUMP GROUP",5189.64,8562.91,"NEW · stock check required","AMT Equipment Parts","https://www.amtequipmentparts.com/hydraulic-system/hydraulic-pumps/8j6155-pump-group/","Independent seller listing · NEW AFTERMARKET","USD"],["7M8485","O-RING",0.1,0.17,"In Stock at time of listing","FinditParts","https://www.finditparts.com/products/6648632/caterpillar-replacement-7m8485","Independent seller listing · replacement part","USD"],["7K9205","LINK PIN SEAL",3.36,5.54,"SOLD OUT at source","Heavy Duty Pros","https://www.heavydutypros.com/newcat-engine-parts.aspx?page=23","Independent seller listing · condition not specified · sold out","USD"],["7N0718","SWITCH ASSEMBLY",25.85,42.65,"listed price; availability recheck","AGKits","https://www.agkits.com/caterpillar-switch-assembly-7n0718.aspx","Independent seller listing · CTP replacement","USD"],["7W2326","OIL FILTER ASSEMBLY",7.83,12.92,"NEW · stock check required","AMT Equipment Parts","https://www.amtequipmentparts.com/filters/oil-fuel-filters/7w2326-oil-filter-assy/","Independent seller listing · CTP aftermarket","USD"],["8M4432","O-RING",7.49,12.36,"In Stock at time of listing","FinditParts","https://www.finditparts.com/products/2034627/caterpillar-8m4432","Independent seller listing · condition not specified","USD"],
 ["6I1346","ENGINE OIL PUMP",367.27,606,"In Stock at time of listing","AGKits","https://www.agkits.com/caterpillar-3300-new-oil-pump-6i1346.aspx","Independent seller listing · CTP NEW replacement","USD"],["6V8397","O-RING",0.73,1.2,"In Stock at time of listing","FinditParts","https://www.finditparts.com/products/983401/caterpillar-6v8397","Independent seller listing · condition not specified","USD"],["5P5678","ENGINE RIBBON SEAL",13.49,22.26,"In Stock at time of listing","FinditParts","https://www.finditparts.com/products/983260/caterpillar-5p5678","Independent seller listing · Original OEM special order","USD"],["5P1076","WASHER",1.17,1.93,"In Stock at time of listing","FinditParts","https://www.finditparts.com/products/1780435/caterpillar-5p1076","Independent seller listing · condition not specified","USD"],["5P8250","WASHER",0.63,1.04,"NEW · stock check required","AMT Equipment Parts","https://www.amtequipmentparts.com/hardware-parts/washers/5p8250-washer-1/","Independent seller listing · NEW AFTERMARKET","USD"],
 ["5M2894","WASHER",0.74,1.22,"In Stock · Special Order Part","FinditParts","https://www.finditparts.com/products/983240/caterpillar-5m2894","Independent seller listing · Original OEM special order","USD"],["3S9643","SEAL-THERMOSTAT",15.49,25.56,"In Stock at time of listing","FinditParts","https://www.finditparts.com/products/983106/caterpillar-3s9643","Independent seller listing · Original OEM special order","USD"],["5F3106","SEAL O-RING",0.41,0.68,"NEW · stock check required","AMT Equipment Parts","https://www.amtequipmentparts.com/seals-gaskets/5f3106-seal-o-ring/","Independent seller listing · NEW AFTERMARKET","USD"],["3T1446","TRANSMISSION PUMP",1716,2831.4,"NEW AFTERMARKET · stock in Florida at time of listing","G&T Engine Parts","https://gtengineparts.com/caterpillar/3t1446","Independent seller listing · NEW AFTERMARKET","USD"],["3K9770","HEX NUT",2.59,4.27,"NEW · stock check required","AMT Equipment Parts","https://www.amtequipmentparts.com/hardware-parts/nuts/3k9770-nut-hex-caterpillar-style/","Independent seller listing · NEW AFTERMARKET","USD"],["5H6734","O-RING",0.34,0.56,"In Stock at time of listing","FinditParts","https://www.finditparts.com/products/6642438/caterpillar-replacement-5h6734","Independent seller listing · replacement part","USD"],
 ["1R0749","FUEL FILTER",78.53,129.57,"listed price; EUR 71.95 converted at 1.0915 USD/EUR","FilterFinder","https://www.filterfinder.eu.com/products/1r0749","Independent seller listing · Caterpillar-branded listing","USD"],
 ["3520211","WATER PUMP",249.43,411.56,"NEW AFTERMARKET · in stock at time of listing","Aftermarket Express","https://aftermarket.express/caterpillar/3520211","Independent seller listing · NEW AFTERMARKET","USD"],["2M9780","O-RING",1.28,2.11,"۳۳ available at time of listing","STS Diesel","https://stsdiesel.com/2m9780/","Independent seller listing · condition not specified","USD"],["1R1808","ENGINE OIL FILTER",36.99,61.03,"In stock at time of listing","FinditParts","https://www.finditparts.com/products/982616/caterpillar-1r1808","Independent seller listing · condition not specified","USD"],["2N2766","LOCK NUT",6.69,11.04,"listed price; availability recheck","Peterbilt Parts","https://peterbiltparts.com/products/caterpillar-inc-lock-nut-2n2766","Independent seller listing · condition not specified","USD"],
 ["2385080","O-RING",8.99,14.83,"In stock at time of listing","FinditParts","https://www.finditparts.com/products/2034258/caterpillar-2385080","Independent seller listing · condition not specified","USD"],["3608960","FUEL FILTER ELEMENT",38.57,63.64,"In stock · GBP 29.58 ex VAT converted at 1.3040 USD/GBP","Blueperry","https://www.blueperry.co.uk/products/caterpillar-fuel-filter-element-3608960","Independent seller listing · genuine Caterpillar","USD"],
 ["2S5926","TRACK ADJUSTER RELIEF VALVE",8.03,13.25,"listed price; availability recheck","Heavy Duty Pros","https://www.heavydutypros.com/caterpillar-track-adjuster-relief-valve-2s5926.aspx","Independent seller listing · CTP aftermarket","USD"],["4J0522","O-RING",1.02,1.68,"In stock at time of listing","FinditParts","https://www.finditparts.com/products/1773724/caterpillar-4j0522","Independent seller listing · condition not specified","USD"],["4J0524","O-RING",0.23,0.38,"In stock at time of listing","FinditParts","https://www.finditparts.com/products/6640558/caterpillar-replacement-4j0524","Independent seller listing · replacement part","USD"],["4J5267","O-RING",0.71,1.17,"listed price; availability recheck","Heavy Duty Pros","https://www.heavydutypros.com/newcat-engine-parts.aspx?page=65","Independent seller listing · condition not specified","USD"],["4W5405","OIL COOLER CORE",1942.98,3205.92,"NEW · stock check required","AGKits","https://www.agkits.com/caterpillar-oil-cooler-new-4w5405.aspx","Independent seller listing · CTP replacement","USD"],
 ["3J7354","SEAL O-RING",0.06,0.1,"NEW · stock check required","AMT Equipment Parts","https://www.amtequipmentparts.com/seals-gaskets/3j7354-seal-o-ring/","Independent seller listing · NEW AFTERMARKET","USD"],["3B8489","GREASE FITTING",0.3,0.5,"NEW AFTERMARKET · in stock at time of listing","Aftermarket Supply","https://aftermarket.supply/caterpillar/3B8489","Independent seller listing · NEW AFTERMARKET","USD"],["2N2765","EXHAUST MANIFOLD BOLT",5.54,9.14,"In stock at time of listing","AGKits","https://www.agkits.com/caterpillar-bolt-2n2765.aspx","Independent seller listing · Reliance replacement","USD"],["3D2824","O-RING",1.44,2.38,"In stock at time of listing","FinditParts","https://www.finditparts.com/products/983077/caterpillar-3d2824","Independent seller listing · OEM special-order listing","USD"],["2J3507","NUT",1.14,1.88,"NEW · stock check required","AMT Equipment Parts","https://www.amtequipmentparts.com/hardware-parts/nuts/2j3507-nut-1-caterpillar-style/","Independent seller listing · NEW AFTERMARKET","USD"],
 ["1R0750","FUEL FILTER ASSEMBLY",15.99,26.38,"NEW · stock check required","AMT Equipment Parts","https://www.amtequipmentparts.com/filters/oil-fuel-filters/1r0750-fuel-filter-assy/","Independent seller listing · CTP aftermarket filter","USD"],["1R0762","FUEL FILTER",34.87,57.54,"listed price; availability recheck","Peterbilt Parts","https://peterbiltparts.com/products/caterpillar-inc-filter-a-fue-1r0762","Independent seller listing · condition not specified","USD"],["1R0739","OIL FILTER",28.3,46.7,"GBP 21.70 converted at 1.3040 USD/GBP · shipment shown","FilterFinder","https://www.filterfinder.co.uk/products/1r0739","Independent seller listing · genuine Caterpillar listing","USD"],["1S6595","GASKET",0.45,0.74,"NEW · stock check required","AMT Equipment Parts","https://www.amtequipmentparts.com/seals-gaskets/1s6595-gasket/","Independent seller listing · NEW AFTERMARKET","USD"],["1S4295","TURBO GASKET",2.43,4.01,"High Stock · GBP 1.86 ex VAT converted at 1.3040 USD/GBP","KMP Brand","https://storeuk.kmpbrand.com/products/gasket-turbo-1s4295-caterpillar.html","Independent seller listing · NEW AFTERMARKET","USD"],["1P3704","RECTANGULAR SEAL",0.41,0.68,"In stock at time of listing","FinditParts","https://www.finditparts.com/products/6634626/caterpillar-replacement-1p3704","Independent seller listing · replacement part","USD"],
 ["6031668","WATER PUMP",491.36,810.74,"NEW AFTERMARKET · in stock at time of listing","Aftermarket Supply","https://aftermarket.supply/caterpillar/6031668","Independent seller listing · NEW AFTERMARKET","USD"],["1H9696","O-RING",0.17,0.28,"In stock at time of listing","FinditParts","https://www.finditparts.com/products/6634188/caterpillar-replacement-1h9696","Independent seller listing · replacement part","USD"],["1P0436","GASKET",4.19,6.91,"۱۰ available at time of listing","Maxim Inc.","https://www.maximinc.com/part-101277-gasket-1p0436","Independent seller listing · condition not specified","USD"],["1G8878","HYDRAULIC FILTER",36.1,59.57,"Low Stock · GBP 27.68 ex VAT converted at 1.3040 USD/GBP","KMP Brand","https://storeuk.kmpbrand.com/products/filter-hydraulic-1g8878-caterpillar.html","Independent seller listing · NEW AFTERMARKET","USD"],
 ["1375541","FUEL PRIMING PUMP",40.49,66.81,"In stock at time of listing","FinditParts","https://www.finditparts.com/products/6632593/caterpillar-replacement-1375541","Independent seller listing · replacement part","USD"],["2477133","THERMOSTAT & GASKET KIT",131.7,217.31,"SOLD OUT at source","Reliable Aftermarket Parts","https://www.reliableaftermarketparts.co.uk/products/2477133-gskts-kit","Independent seller listing · NEW AFTERMARKET · GBP 101.00 × 1.3040 USD/GBP","USD"],["2485513","REGULATOR-TE",103.99,171.58,"In stock at time of listing","FinditParts","https://www.finditparts.com/products/982866/caterpillar-2485513","Independent seller listing · condition not specified","USD"],["2566453","SENSOR TEMPERATURE",47.99,79.18,"In stock at time of listing","FinditParts","https://www.finditparts.com/products/1867781/caterpillar-2566453","Independent seller listing · condition not specified","USD"],["3181181","SENSOR GP-SPEED",59.53,98.22,"Low Stock · GBP 45.65 ex VAT converted at 1.3040 USD/GBP","KMP Brand","https://storeuk.kmpbrand.com/products/sensor-gp-speed-318-1181-caterpillar.html","Independent seller listing · NEW AFTERMARKET","USD"],["3261644","FUEL WATER SEPARATOR",27.3,45.05,"NEW · stock check required","AMT Equipment Parts","https://www.amtequipmentparts.com/filters/oil-fuel-filters/3261644-fuel-water-separator/","Independent seller listing · NEW AFTERMARKET","USD"],["3497059","LOCKING FUEL CAP",24.57,40.54,"NEW · stock check required","AMT Equipment Parts","https://www.amtequipmentparts.com/miscellaneous-components/3497059-caterpillar-locking-fuel-cap/","Independent seller listing · NEW AFTERMARKET","USD"],
 ["1004095","CARTRIDGE GP-TURBO",759.97,1253.95,"NEW AFTERMARKET · SOLD OUT at source","Reliable Aftermarket Parts","https://www.reliableaftermarketparts.com/products/1004095-cartridge-fits-caterpillar-models","Independent seller listing · NEW AFTERMARKET · sold out","USD"],["1299452","GASKET",5.7,9.41,"listed price; availability recheck","Peterbilt Parts","https://peterbiltparts.com/products/caterpillar-inc-gasket-1299452","Independent seller listing · condition not specified","USD"],["1425868","SEAL GP-CSHF",26.68,44.02,"NEW AFTERMARKET · in stock at time of listing","Aftermarket Supply","https://aftermarket.supply/caterpillar/1425868","Independent seller listing · NEW AFTERMARKET","USD"],["3752647","FUEL PUMP GROUP",3135.51,5173.59,"NEW · stock check required","AMT Equipment Parts","https://www.amtequipmentparts.com/fuel-injection-system/3752647-fuel-pump-group/","Independent seller listing · NEW AFTERMARKET","USD"],["3793436","CORE AS-OIL COOLER",736.14,1214.63,"NEW AFTERMARKET · in stock at time of listing","Aftermarket Express","https://aftermarket.express/caterpillar/3793436","Independent seller listing · NEW AFTERMARKET","USD"],
 ["1661494","LIP SEAL",8.73,14.4,"listed price; stock check required","Heavy Duty Pros","https://www.heavydutypros.com/newcat-engine-parts.aspx?page=23","Independent seller listing · condition not specified","USD"],["1661495","LIP SEAL",11.35,18.73,"listed price; stock check required","Heavy Duty Pros","https://www.heavydutypros.com/newcat-engine-parts.aspx?page=23","Independent seller listing · condition not specified","USD"],["1898777","PUMP GP-G",1079.49,1781.16,"In stock at time of listing","FinditParts","https://www.finditparts.com/products/2091852/caterpillar-1898777","Independent seller listing · condition not specified","USD"],["2147568","SEAL O-RING",0.28,0.46,"NEW","AMT Equipment Parts","https://www.amtequipmentparts.com/seals-gaskets/o-ring-seals/2147568-seal-o-ring/","Independent seller listing · NEW AFTERMARKET","USD"],["1632478","SEAL",5.49,9.06,"In stock at time of listing","FinditParts","https://www.finditparts.com/products/1751157/caterpillar-1632478","Independent seller listing · OEM special-order listing","USD"],["1908609","GREASE FILL VALVE",13.87,22.89,"listed; stock check required","AGKits","https://www.agkits.com/caterpillar-grease-fill-valve-1908609.aspx","Independent seller listing · CTP replacement part","USD"],
 ["1061792","STUD TAPER",0.76,1.25,"NEW AFTERMARKET","AMT Equipment Parts","https://www.amtequipmentparts.com/hardware-parts/bolts/1061792-stud-taperlock/","Independent seller listing · NEW AFTERMARKET","USD"],["1052508","PUMP AS",155.99,257.38,"NEW · price shown; availability recheck","Custom Truck One Source","https://www.customtruck.com/parts/hydraulics/hydraulic-pumps/pump/1052508","Independent seller listing · condition not specified","USD"],["1118010","REGULATOR",21.87,36.09,"NEW AFTERMARKET","AMT Equipment Parts","https://www.amtequipmentparts.com/cooling-system/thermostat-water-pump-regulator/1118010-regulator/","Independent seller listing · NEW","USD"],["1331403","PUMP GP-GE",2480.97,4093.6,"NEW AFTERMARKET","AMT Equipment Parts","https://www.amtequipmentparts.com/hydraulic-system/1331403-pump-group-transmission/","Independent seller listing · NEW","USD"],["1362462","HYDRAULIC TRACK ADJUSTMENT",754.19,1244.41,"listed price · availability recheck","Heavy Duty Pros","https://www.heavydutypros.com/newcat-engine-parts.aspx?page=103","Independent seller listing · condition not specified","USD"],["1425867","SEAL GP-CSHA",113.49,187.26,"In stock at time of listing","FinditParts","https://www.finditparts.com/products/982343/caterpillar-1425867","Independent seller listing · condition not specified","USD"],["1090077","SEAL O RING",3.12,5.15,"NEW AFTERMARKET · in stock at time of listing","Aftermarket Supply","https://aftermarket.supply/caterpillar/1090077","Independent seller listing · NEW AFTERMARKET","USD"],
 ["9W7095","CONE",1729.80,2854.17,"۴ New Aftermarket"],
 ["9W9310","PUMP G",5553.66,9163.54,"۷ New Aftermarket؛ ۱ Call For Pricing؛ ۱ Used"],
 ["9T7468","PUMP G",7846.35,12946.48,"۴ New Aftermarket؛ ۱ New Genuine Surplus"],
 ["9T8346","PUMP GP",7334.72,12102.29,"۴ New Genuine Surplus؛ ۵ New Aftermarket؛ ۱ Call For Pricing"],
 ["9U9558","BEARING",1262.23,2082.68,"۱۳۰ New Aftermarket؛ ۱ New Genuine Surplus"],
 ["9V0206","CYLINDER G",1401.13,2311.86,"۷۰ New Aftermarket"],
 ["9W1723","PUMP G",5555.73,9166.95,"در موجودی دقیق فروشنده یافت نشد؛ قیمت OEM List موجود است"],
 ["9P7390","DISC A",203.79,336.25,"۲٬۱۲۸ New Aftermarket؛ ۴ Used"],
 ["9P8517","CASE",8750.17,14437.78,"۲ New Aftermarket"],
 ["9S8752","NUT-PC",0.33,0.54,"۷ New Genuine Surplus؛ ۱۳٬۱۳۸ New Aftermarket"],
 ["9T5977","MOTOR G",1717.26,2833.48,"در موجودی دقیق فروشنده یافت نشد؛ قیمت OEM List موجود است"],
 ["9G9180","HUB",5315.48,8770.54,"۶۲ New Aftermarket"],
 ["9M1974","WASHER-PC",0.37,0.61,"۲۱٬۵۸۰ New Aftermarket؛ ۱۱ New Genuine Surplus"],
 ["9P6912","PIN",1809.98,2986.47,"۳۸ New Aftermarket"],
 ["8W1751","BRACKET A",2711.44,4473.88,"۱۰۱ New Aftermarket"],
 ["8X0573","PIN",1530.42,2525.19,"۶۵ New Aftermarket؛ ۱ New Genuine Surplus؛ ۱ Call For Pricing؛ ۱ Used"],
 ["8Y6671","GUARD AS",2410.53,3977.37,"۲۰ New Aftermarket"],
 ["9G8638","GEAR",1848.44,3049.93,"۱ New Aftermarket - Less Than Perfect؛ ۱۲۸ New Aftermarket"],
 ["8R7036","SPIDER G",1887.40,3114.21,"۳ New Genuine Surplus؛ ۵۱ New Aftermarket؛ ۱ Used"],
 ["6V5839","WASHER",0.54,0.89,"۲۴٬۷۹۰ New Genuine Surplus؛ ۶٬۳۵۱ New Aftermarket"],
 ["3W6551","SHAFT",1398.87,2308.14,"۳۴ New Aftermarket"],
 ["3W7515","CYLINDER A",1796.91,2964.90,"۲۰ New Aftermarket"],
 ["3K0360","SEAL",1.52,2.51,"۱۳۱ New Genuine Surplus؛ ۷۰٬۰۳۶ New Aftermarket"],
 ["1N3574","CYL BLK G",12127.61,20010.56,"۱۰ New Aftermarket"],
 ["2512552","PIN AS",1496.02,2468.43,"۱۱ New Aftermarket"],
 ["1979322","LINER",225.80,372.57,"۶۰ New Aftermarket؛ ۵ Used"],
 ["1981508","PUMP GP-EO 2",2644.35,4363.18,"۲۰ New Aftermarket"],
 ["1995525","LINK AS.-TRA",15021.33,24785.19,"۶ New Aftermarket"],
 ["2248809","RIM AS.",2953.23,4872.83,"۹ New Aftermarket"],
 ["1678130","DAMPER AS",1550.96,2559.08,"۶ New Aftermarket؛ ۹ Used"],
 ["8T4133","NUT-ZC",0.47,0.78,"۸٬۵۷۱ New Genuine Surplus؛ ۲٬۷۲۹ New Aftermarket؛ ۲ Used"],
 ["8T4224","WASHER-ZC",0.47,0.78,"۲۵۳٬۸۷۴ New Genuine Surplus؛ ۵٬۲۶۷ New Aftermarket"],
 ["8S7717","MANIFOLD",1309.89,2161.32,"۳۲ New Aftermarket"],
 ["8T4121","WASHER-ZC",0.65,1.07,"۵۰٬۲۸۰ New Genuine Surplus؛ ۱۶٬۴۶۸ New Aftermarket"],
 ["8T4122","WASHER-ZC",1.63,2.69,"۵ New Genuine Surplus؛ ۱۰٬۵۰۰ New Aftermarket"],
 ["8J6730","PUMP GRP",11304.21,18651.95,"۸ New Aftermarket"],
 ["8N1187","HEAD A 3306",3614.55,5964.01,"۲۴ New Genuine Surplus؛ ۲۷ New Aftermarket؛ ۲۹ New Aftermarket Loaded"],
 ["8N1188","CYL HEAD GRP",3549.08,5855.98,"۵۷ New Aftermarket؛ ۲۷ New Aftermarket Loaded"],
 ["8N6796","HEAD GRP S",4100.27,6765.45,"۳ New Genuine Surplus؛ ۴۲ New Aftermarket؛ ۱ New Genuine - Less Than Perfect؛ ۵۱ New Aftermarket Loaded"],
 ["8E2900","SHAFT PI",34744.49,57328.41,"۱ New Aftermarket؛ ۱ Rebuilt"],
 ["8E6709","PUMP G",3944.38,6508.23,"۱۳ New Aftermarket"],
 ["8E6758","CONNECTO",2153.05,3552.53,"۶۴ New Aftermarket؛ ۱ New Genuine Surplus؛ ۱ Used"],
 ["8E7569","CASE",7710.61,12722.51,"۱۳ New Aftermarket"],
 ["8J0498","PUMP G",10276.60,16956.39,"۳ New Aftermarket"],
 ["7W5455","CORE A",5203.16,8585.21,"۳ New Aftermarket"],
 ["7Y1508","MUFFLER",1307.39,2157.19,"۲ New Aftermarket؛ ۲ Used"],
 ["8E2748","HUB",2512.16,4145.06,"۶۳ New Aftermarket"],
 ["8E2837","SHAFT",21634.29,35696.58,"۳۰ New Aftermarket؛ ۱ Call For Pricing"],
 ["7W0491","CORE A",3942.88,6505.75,"۱۰ New Aftermarket؛ ۲ Used"],
 ["7W2203","HEAD GP",7264.89,11987.07,"۱۹ New Aftermarket"],
 ["7W2243","HEAD A 3412",4467.26,7370.98,"۱ New Aftermarket - Less Than Perfect؛ ۱۲ New Aftermarket"],
 ["7T2732","PUMP G",5019.32,8281.88,"۲ New Aftermarket"],
 ["7T5417","BOGIE A",10914.13,18008.31,"۸ New Aftermarket؛ ۱ Rebuilt؛ ۱۳ Used"],
 ["7T8001","SPINDLE",5806.31,9580.41,"۱۳ New Aftermarket"],
 ["7V8702","CYLINDER G",2717.52,4483.91,"۲۳ New Aftermarket"],
 ["7W0443","MOUNT A",1347.86,2223.97,"۲ New Aftermarket؛ ۱ Used"],
 ["7N3486","MANIFOLD",1693.33,2793.99,"۸۴ New Aftermarket"],
 ["7N4651","TURBO G",1602.10,2643.47,"۱۷۴ New Aftermarket؛ ۱ Rebuilt"],
 ["7N7748","TURBO G",1802.98,2974.92,"۱۰ New Aftermarket"],
 ["7S7400","PUMP G",4177.28,6892.51,"۲۲ New Aftermarket؛ ۱ Call For Pricing"],
 ["7T2731","PUMP G",4401.49,7262.46,"۱۴ New Aftermarket"],
 ["7N0110","CORE AS-OC",1433.99,2366.08,"۳۹ New Aftermarket؛ ۱ Call For Pricing؛ ۵ Used"],
 ["7N0165","CORE A OIL C",1465.33,2417.79,"۲۷۶ New Aftermarket؛ ۴ Used"],
 ["7C3039","CORE AS",1882.01,3105.32,"۱۹۹ New Aftermarket؛ ۳ Used"],
 ["7C3372","MOTOR G",4875.64,8044.81,"۹ New Aftermarket"],
 ["7E7739","COMPRESSOR G",2277.15,3757.30,"۱۳ New Aftermarket"],
 ["7G1958","SLEEVE WEA",3059.27,5047.80,"۴۹ New Aftermarket"],
 ["6W9744","SEAT G-BAS",6872.34,11339.36,"موجودی دقیق فروشنده یافت نشد؛ قیمت OEM List موجود است"],
 ["6Y6712","PUMP G",1690.84,2789.89,"۱ New Aftermarket"],
 ["6Y8764","PUMP",3116.60,5142.39,"۱۷ New Aftermarket"],
 ["7C0145","CORE A",2333.73,3850.65,"۱۲۴ New Aftermarket"],
 ["7C1772","PUMP GP",2540.99,4192.63,"۵ New Aftermarket"],
 ["6V0444","BEARING A",1722.82,2842.65,"۱۰۳ New Aftermarket"],
 ["6N1030","PUMP G OIL",2203.67,3636.06,"۲۱ New Aftermarket؛ ۶ Call For Pricing"],
 ["6N7960","CARTRIDGE",2653.42,4378.14,"۱۶ New Aftermarket"],
 ["6N9294","ALTERNATOR G",1396.18,2303.70,"۳۹ New Aftermarket"],
 ["6T6147","PUMP GP",6242.88,10300.75,"۱۱ New Aftermarket"],
 ["6E5024","CYLIND",4776.07,7880.52,"۱۵ New Aftermarket؛ ۱ Call For Pricing؛ ۱ Rebuilt"],
 ["6E6477","CARTRIDG",2702.88,4459.75,"۲۶ New Aftermarket"],
 ["6N0957","CORE A RAD",5385.94,8886.80,"موجودی دقیق فروشنده یافت نشد؛ قیمت OEM List موجود است"],
 ["5P8247","WASHER-PC",1.30,2.15,"۲۹ New Genuine Surplus؛ ۴۹٬۴۶۹ New Aftermarket"],
 ["6E3524","PUMP G",2965.13,4892.46,"۲۸ New Aftermarket"],
 ["5N5692","ALTERNATOR G",1435.95,2369.32,"۱ New Genuine Surplus؛ ۷۳ New Aftermarket"],
 ["5P0505","CONE BEARI",1583.19,2612.26,"۳۶ New Aftermarket؛ ۳ New Genuine Surplus؛ ۳ Used"],
 ["5P1949","CUP",1567.77,2586.82,"۱ New Genuine Surplus؛ ۵۰ New Aftermarket"],
 ["5G9660","GUARD A",2350.27,3877.95,"۴۴ New Aftermarket"],
 ["4W5056","CORE G",2596.16,4283.66,"۲ New Aftermarket"],
 ["4W5477","PUMP G",1571.25,2592.56,"۴۵ New Aftermarket"],
 ["4W9822","CORE G",3340.44,5511.73,"۳۲ New Aftermarket؛ ۳ Used"],
 ["4P5638","PUMP GP",6064.01,10005.62,"۱۹ New Aftermarket"],
 ["4P8730","TURBO GP",4832.30,7973.30,"۲۱ New Aftermarket"],
 ["4P9075","INJECTOR",1956.81,3228.74,"۱۹ New Aftermarket"],
 ["4W0255","SPIDER A",3478.88,5740.15,"۲۷ New Aftermarket؛ ۲ Used"],
 ["4W4980","CORE GRP",4964.11,8190.78,"۵۰ New Aftermarket؛ ۱ Call For Pricing"],
 ["4N1101","PUMP G",2344.74,3868.82,"۲۱ New Aftermarket"],
 ["4N6765","HEAD A D343",11313.40,18667.11,"۱۲ New Aftermarket؛ ۶ New Aftermarket Loaded"],
 ["4N7692","CRANKSHAFT A",7929.57,13083.79,"۱ New Genuine Surplus؛ ۴۳ New Aftermarket"],
 ["4N7693","CRANKSHAFT A",8857.60,14615.04,"۴۸ New Aftermarket"],
 ["4J7533","SEAL O RING",1.07,1.77,"۱۴٬۹۴۸ New Aftermarket"],
 ["3P1465","SPRING",2682.21,4425.65,"۴۷ New Aftermarket"],
 ["3P7958","PUMP GRPGE",2224.78,3670.89,"۱۰ New Aftermarket"],
 ["3T7897","PUMP G",3377.90,5573.54,"۲ New Aftermarket"],
 ["3T8098","PUMP G",5510.47,9092.28,"۱۰ New Aftermarket"],
 ["3W6144","HUB",5172.78,8535.09,"۴ New Aftermarket"],
 ["3E7577","ALTERNATOR G",1555.23,2566.13,"۶۴ New Aftermarket؛ ۱ Core؛ ۱ Call For Pricing؛ ۱ Used"],
 ["3G4768","PUMP G",2547.12,4202.75,"۴۱ New Aftermarket"],
 ["3G5868","PUMP G",3653.77,6028.72,"۲۱ New Aftermarket؛ ۱ Call For Pricing"],
 ["3J1907","SEAL",1.36,2.24,"۸۰ New Genuine Surplus؛ ۱۱۶٬۸۳۴ New Aftermarket"],
 ["2W4088","CRANKSHAFT",15732.62,25958.82,"۴ New Aftermarket"],
 ["2W6587","CORE A",4746.20,7831.23,"۲۳ New Aftermarket؛ ۳ Call For Pricing"],
 ["2W6593","CORE A",4687.99,7735.18,"۱۳ New Aftermarket؛ ۱ Call For Pricing"],
 ["2W9978","CORE AS.",1853.59,3058.42,"۷۹ New Aftermarket؛ ۱ Call For Pricing؛ ۲ Used"],
 ["20R4179","INJ GP FUE",2621.29,4325.13,"۱۱ New Genuine Surplus"],
 ["20R8575","HEAD AS-CO",1997.66,3296.14,"۳ New Aftermarket؛ ۲ Call For Pricing"],
 ["2A4429","LOCK",1.09,1.80,"۲۵ New Genuine Surplus؛ ۸۷٬۹۸۰ New Aftermarket"],
 ["1W4879","CORE A",4374.74,7218.32,"۲۰ New Aftermarket"],
 ["1W5009","CRANKSHAFT",14277.77,23558.32,"۷ New Aftermarket؛ ۱ Rebuilt"],
 ["1W6473","COMPRESSOR G",2769.87,4570.29,"۷۲ New Aftermarket"],
 ["1W9771","CRANKSHAFT",5486.85,9053.30,"۷ New Aftermarket"],
 ["20R0849","INJ GP FUE",1350.50,2228.33,"۲ New Aftermarket؛ ۱ Call For Pricing"],
 ["1U5470","PRESSURE G",1941.52,3203.51,"۲ New Aftermarket"],
 ["1U8846","GASKET MAKER",20.64,34.06,"۹۰۸ New Aftermarket"],
 ["1R1807","FILTER A",23.87,39.39,"۱٬۱۲۶ New Aftermarket؛ ۳ New Genuine Surplus"],
 ["1J6740","BEARING",1290.76,2129.75,"۴۲ New Aftermarket"],
 ["1R0716","FILTER A",33.33,54.99,"۳۹۸ New Aftermarket؛ ۳ New Genuine Surplus"],
 ["6255917","SUSP GP-PE",14819.55,24452.26,"۵۱ New Aftermarket"],
 ["0S1585","BOLT-PC",1.30,2.15,"۲۰٬۹۴۵ New Aftermarket"],
 ["5845631","DISPLAY GP",2811.57,4639.09,"۳ New Genuine Surplus"],
 ["5912386","PUMP GP-DEF",1800.62,2971.02,"۱ Call For Pricing"],
 ["6072611","CONTROL GP",4139.63,6830.39,"۱ New Genuine Surplus"],
 ["6187079","HEAD GP-CY",3018.52,4980.56,"در موجودی دقیق فروشنده یافت نشد؛ قیمت OEM List موجود است"],
 ["4793060","ACTUATOR A",2294.37,3785.71,"۱۶۶ New Aftermarket"],
 ["4897195","RECOIL GP-",6338.09,10457.85,"موجودی Off Road ندارد؛ قیمت OEM List عمومی"],
 ["5133691","CYL GP-019",31689.70,52288.01,"۳ New Aftermarket"],
 ["5613002","ALTERNATOR",1853.44,3058.18,"۲ New Aftermarket"],
 ["4621014","CONT GP-XM",1413.76,2332.70,"۵۵ New Aftermarket"],
 ["4621016","CONT GP-XM",1413.76,2332.70,"۹۶ New Aftermarket"],
 ["4656884","PUMP AS",3059.65,5048.42,"موجودی Off Road ندارد؛ قیمت OEM List عمومی"],
 ["4685119","CRANKSHAFT",13329.12,21993.05,"۱۹ New Aftermarket"],
 ["4583867","SHAFT-CIRC",1574.50,2597.93,"۶۲ New Aftermarket"],
 ["4592220","CONT GP",4196.43,6924.11,"۲ New Genuine Surplus"],
 ["4452672","PUMP GP-GR",6403.84,10566.34,"۵ New Aftermarket"],
 ["4481988","CYL GP-102",4844.51,7993.44,"در موجودی دقیق فروشنده یافت نشد؛ قیمت OEM List موجود است"],
 ["4505243","SHAFT",1912.84,3156.19,"۳۶ New Aftermarket"],
 ["4506182","GEAR-WORM",2706.30,4465.40,"۱۸ New Aftermarket"],
 ["4529831","CONT GP-XM",1411.93,2329.68,"۲۲ New Aftermarket"],
 ["4302593","CRANKSHAFT",10175.90,16790.24,"۲۰ New Aftermarket"],
 ["4333677","HEAD AS-CO",2853.76,4708.70,"۱ New Genuine Surplus"],
 ["4401616","COMPRESSOR",6132.57,10118.74,"۴ New Aftermarket"],
 ["4410038","PIN AS",2576.12,4250.60,"۳۳ New Aftermarket"],
 ["4414771","BAR GP-EQU",13469.04,22223.92,"۱ New Aftermarket"],
 ["4210049","CAMSHAFT",3404.52,5617.46,"۸ New Aftermarket"],
 ["4210071","CAMSHAFT",3404.52,5617.46,"۱۰ New Aftermarket"],
 ["4211808","PUMP GP-PS",12716.62,20982.42,"۶ New Aftermarket"],
 ["4232091","SEAL GP DU",1967.74,3246.77,"۵ New Aftermarket"],
 ["4243629","PUMP GP-AU",3002.52,4954.16,"۱۴ New Aftermarket"],
 ["3968375","HEAD GP-CY",10112.23,16685.18,"۱۵ New Aftermarket"],
 ["4152432","SENSOR GP-",1239.63,2045.39,"۱۰ New Genuine Surplus؛ ۴۳ New Aftermarket"],
 ["4152433","SENSOR GP-",1239.63,2045.39,"۹ New Aftermarket"],
 ["4160610","PUMP GP-WA",2385.74,3936.47,"۹ New Aftermarket"],
 ["4170582","CYLINDER G",4499.69,7424.49,"۶ New Aftermarket؛ ۱ New Genuine Surplus"],
 ["3850937","COMPRESSOR",3213.32,5301.98,"۱ New Genuine Surplus؛ ۱۹ New Aftermarket"],
 ["3874367","CORE AS",1664.64,2746.66,"۵۲ New Aftermarket"],
 ["3900788","MOTOR GP-E",1602.33,2643.84,"۴ New Aftermarket"],
 ["3909923","SPINDLE",6072.65,10019.87,"۳ New Aftermarket"],
 ["3920206","INJECTOR G",2687.53,4434.42,"۱۰ New Aftermarket"],
 ["3808698","TURBO GP-B",8290.21,13678.85,"۸ New Aftermarket"],
 ["3816555","ROD AS",2419.05,3991.43,"۳۵ New Aftermarket"],
 ["3826529","YOKE AS",2394.91,3951.60,"۱۸ New Aftermarket"],
 ["3836807","GEAR SET",13452.41,22196.48,"۳۱ New Aftermarket"],
 ["3849908","CRANKSHAFT",15890.18,26218.80,"۳ New Aftermarket"],
 ["3751722","CYL GP-017",25575.94,42200.30,"در موجودی دقیق فروشنده یافت نشد؛ قیمت OEM List موجود است"],
 ["3789567","DRIVE GP-F",29597.06,48835.15,"۶ New Aftermarket"],
 ["3793504","CYL GP-090",4422.84,7297.69,"در موجودی دقیق فروشنده یافت نشد؛ قیمت OEM List موجود است"],
 ["3628488","CYL GP-021",45378.13,74873.91,"۲ New Aftermarket"],
 ["3634457","KIT-SEAL",2276.79,3756.70,"۳۹ New Aftermarket"],
 ["3654920","SEAL GP DU",2067.70,3411.71,"۳۳ New Aftermarket"],
 ["3654922","SEAL GP-DU",1919.84,3167.74,"۴۸ New Aftermarket"],
 ["3741605","PUMP GP-GE",4853.13,8007.66,"۲۷ New Aftermarket"],
 ["3579784","CYL GP-016",19381.46,31979.41,"۱ New Aftermarket"],
 ["3579794","ROD AS",7385.26,12185.68,"۹ New Aftermarket"],
 ["3584920","TURBO GP-B",3220.48,5313.79,"۲۵ New Aftermarket"],
 ["3590936","HEAD GP-CY",10112.23,16685.18,"۵ New Aftermarket"],
 ["3522077","PUMP GP-WA",1446.64,2386.96,"۷۱ New Aftermarket"],
 ["3530611","DRIVE GP-F",22695.19,37447.06,"۱ New Aftermarket؛ ۱ Rebuilt"],
 ["3545671","MOTOR GP-E",1655.23,2731.13,"در موجودی دقیق فروشنده یافت نشد؛ قیمت OEM List موجود است"],
 ["3577398","HEAD AS-CY",6793.35,11209.03,"در موجودی دقیق فروشنده یافت نشد؛ قیمت OEM List موجود است"],
 ["3579766","CYLINDER G",15290.64,25229.56,"۶ New Aftermarket؛ ۱ Call For Pricing"],
 ["3520203","PUMP GP-WATE",1539.62,2540.37,"۴۵۲ New Aftermarket؛ ۱ New Genuine Surplus"],
 ["3520205","PUMP AS-WA",1272.37,2099.41,"۱۰۳ New Aftermarket"],
 ["3520206","PUMP G",1378.17,2273.98,"۱ New Genuine Surplus؛ ۲۳۹ New Aftermarket"],
 ["3520209","PUMP GP-WA",2372.96,3915.38,"۱۴۴ New Aftermarket"],
 ["3496530","MOTOR GP E",1866.93,3080.43,"۵ New Aftermarket"],
 ["3500666","PUMP GP-PI",4138.31,6828.21,"۵۰ New Aftermarket"],
 ["3520200","PUMP GP-WA",1893.94,3125.00,"۱۱۱ New Aftermarket؛ ۲ Call For Pricing"],
 ["3520202","PUMP GP-WA",1829.02,3017.88,"۷۸ New Aftermarket؛ ۱ New Genuine Surplus"],
 ["3412814","CYL GP-SEA",10834.17,17876.38,"در موجودی دقیق فروشنده یافت نشد؛ قیمت OEM List موجود است"],
 ["3418543","SEAL GP",1236.57,2040.34,"۱ New Genuine Surplus؛ ۶۹ New Aftermarket"],
 ["3434268","WHEEL AS",1448.87,2390.64,"۱۷ New Aftermarket"],
 ["3442149","HEAD GP-CY",6270.10,10345.67,"۴ New Aftermarket"],
 ["3477109","CAMSHAFT A",2505.91,4134.75,"۱ New Aftermarket"],
 ["3368670","HUB AS.",8099.28,13363.81,"۳۲ New Aftermarket"],
 ["3383454","MOTOR GP-E",1714.16,2828.36,"۱۲۰ New Aftermarket"],
 ["3383456","MOTOR GP-E",1714.16,2828.36,"۳۹ New Aftermarket"],
 ["3410597","FRAME AS",5266.66,8689.99,"۱ New Aftermarket"],
 ["3412182","CYL GP-SEA",13147.50,21693.38,"۱ New Aftermarket"],
 ["3348389","CRANKSHAFT",8521.82,14061.00,"۱۵۰ New Aftermarket؛ ۱ Used"],
 ["3356220","HEAD GP-CY",2886.52,4762.76,"۲ New Genuine Surplus؛ ۱ New Aftermarket"],
 ["3356352","SUSPENSION",60580.91,99958.50,"۲ New Aftermarket؛ ۱ New Genuine Surplus؛ ۲ Call For Pricing"],
 ["3362213","PUMP GP-WA",1748.81,2885.54,"۸ New Aftermarket"],
 ["3365750","DRIVE GP-F",44524.81,73465.94,"۶ New Aftermarket؛ ۱ Rebuilt"],
 ["3320045","TURBO GP-B",5257.97,8675.65,"۷ New Aftermarket؛ ۱ Call For Pricing"],
 ["3320046","TURBO GP-B",5257.97,8675.65,"۲ New Aftermarket؛ ۱ Call For Pricing"],
 ["3327297","CAMSHAFT",2467.04,4070.62,"۵۰ New Aftermarket"],
 ["3327298","CAMSHAFT",2467.04,4070.62,"۵۴ New Aftermarket؛ ۱ Used"],
 ["3331184","ALTERNATOR",1535.35,2533.33,"۸ New Aftermarket"],
 ["3231170","IDLER GP-T",2382.20,3930.63,"در موجودی دقیق فروشنده یافت نشد؛ قیمت OEM List موجود است"],
 ["3238674","GEAR-WORM",2103.74,3471.17,"۶۱ New Aftermarket"],
 ["3240532","PUMP GP-FU",3965.16,6542.51,"در موجودی دقیق فروشنده یافت نشد؛ قیمت OEM List موجود است"],
 ["3161079","FRAME AS",3168.26,5227.63,"۵۱ New Aftermarket"],
 ["3167251","ALTERNATOR",1674.51,2762.94,"۲۴ New Aftermarket؛ ۸ Call For Pricing"],
 ["3172440","HEAD GP-CY",2815.49,4645.56,"۱۱ New Aftermarket؛ ۱ New Genuine Surplus؛ ۱۲ New Genuine - Less Than Perfect"],
 ["3178021","PUMP GP FU",3945.46,6510.01,"۱۰ New Aftermarket"],
 ["3178766","BEARING -",75.33,124.29,"۵٬۳۲۵ New Aftermarket؛ ۱ New Genuine Surplus؛ ۱۷ Call For Pricing"],
 ["3144126","SEAL GP-DU",1436.31,2369.91,"۱۴ New Aftermarket"],
 ["3144128","SEAL GP-DU",1338.45,2208.44,"۲۳ New Aftermarket"],
 ["3144130","SEAL GP-DU",2646.78,4367.19,"۷۱ New Aftermarket"],
 ["3145005","PISTON AS",1711.01,2823.17,"۳۶۶ New Aftermarket"],
 ["3147755","REGULATOR",2919.33,4816.89,"در موجودی دقیق فروشنده یافت نشد؛ قیمت OEM List موجود است"],
 ["3073993","CONT GP-HA",2836.28,4679.86,"۲۳ New Aftermarket"],
 ["3109354","CONTROL GP",1368.74,2258.42,"۱۱ New Aftermarket"],
 ["3119541","PUMP GP-2P",35559.89,58673.82,"۴ New Aftermarket"],
 ["3133997","CRANKSHAFT",9435.97,15569.35,"۴۰ New Aftermarket"],
 ["3137770","PUMP GP-F XF",1370.34,2261.06,"۲۸ New Genuine Surplus؛ ۱۱۶ New Aftermarket؛ ۱ Used"],
 ["3050324","COMPRESSOR",1377.77,2273.32,"۴۶ New Aftermarket"],
 ["3050325","COMPRESSOR",1377.77,2273.32,"۱ New Genuine Surplus؛ ۱۸۳ New Aftermarket"],
 ["3050617","HEAD GP-CY",8064.47,13306.38,"۴۵ New Aftermarket"],
 ["3058141","BLOCK GP-C",8677.41,14317.73,"۱ New Aftermarket"],
 ["3073063","PUMP GP-PS",4076.87,6726.84,"۹ New Aftermarket"],
 ["2979275","SPRING GP-",7321.76,12080.90,"در موجودی دقیق فروشنده یافت نشد؛ قیمت OEM List موجود است"],
 ["2979546","SEAL GP DU",1842.18,3039.60,"۴ New Genuine Surplus"],
 ["2995204","PISTON AS",1685.66,2781.34,"۲۵۴ New Aftermarket؛ ۱۴ Used"],
 ["2995344","YOKE",3600.43,5940.71,"۳ New Aftermarket"],
 ["2995840","CONT GP-XM",1345.02,2219.28,"۲ New Aftermarket"],
 ["2929964","PUMP GP",4842.40,7989.96,"۲۶ New Aftermarket؛ ۱ Call For Pricing؛ ۱ Used"],
 ["2935712","CYL GP-065",1468.07,2422.32,"۲۷ New Aftermarket"],
 ["2976876","KIT-GASKET",2354.18,3884.40,"۱۱ New Aftermarket"],
 ["2979150","ADJUST GP",2432.63,4013.84,"۵۳ New Aftermarket"],
 ["2979151","ADJUST GP",2576.21,4250.75,"۵۶ New Aftermarket؛ ۲ Used"],
 ["2807864","MOTOR GP P",5545.01,9149.27,"۲ New Aftermarket"],
 ["2818491","BAR GP-EQU",12878.29,21249.18,"در موجودی دقیق فروشنده یافت نشد؛ قیمت OEM List موجود است"],
 ["2818870","KIT-GASKET",2279.40,3761.01,"۳۴ New Aftermarket"],
 ["2850852","TRUNNION",1294.11,2135.28,"۵۷ New Aftermarket؛ ۲ New Genuine Surplus؛ ۱ Call For Pricing؛ ۳ Used"],
 ["2892131","CONE SPL T",1763.56,2909.87,"۴ New Aftermarket"],
 ["2721889","ALTERNATOR",1772.15,2924.05,"۲۰ New Aftermarket"],
 ["2726955","PUMP GP-2P",18866.71,31130.07,"۹ New Aftermarket"],
 ["2730178","GEAR SIDE",3287.38,5424.18,"۱ New Genuine Surplus؛ ۱۱ New Aftermarket"],
 ["2776918","ACTUATOR",1310.51,2162.34,"۲۳ New Aftermarket"],
 ["2807374","PUMP GP-WA",1748.81,2885.54,"۳۵۳ New Aftermarket"],
 ["2612208","CONTROL GP",1442.07,2379.42,"۱۳۳ New Aftermarket"],
 ["2635055","HEAD GP BA",10115.35,16690.33,"۱۵ New Aftermarket؛ ۱ Used"],
 ["2652299","DRIVE GP-F",31464.31,51916.11,"۲ New Aftermarket؛ ۱ Call For Pricing؛ ۵ Rebuilt"],
 ["2672755","PUMP GP-PS",5007.90,8263.04,"در موجودی دقیق فروشنده یافت نشد؛ قیمت OEM List موجود است"],
 ["2701763","PUMP GP-GE",4973.36,8206.04,"۵ New Aftermarket"],
 ["2602160","MONITOR GP",3277.02,5407.08,"۴ New Aftermarket"],
 ["2602289","LINK AS-BR",3483.97,5748.55,"۳۱ New Aftermarket"],
 ["2606642","SPINDLE",5730.57,9455.44,"۴ New Aftermarket"],
 ["2606650","DRIVE GP-F",30180.50,49797.83,"۲ New Aftermarket؛ ۵ Rebuilt"],
 ["2606655","DRIVE GP-F",29770.37,49121.11,"۳ New Aftermarket؛ ۱ Rebuilt"],
 ["2525165","TURBO GP-B",3171.01,5232.17,"۴۴ New Aftermarket"],
 ["2527086","MOUNTING AS-",6611.33,10908.69,"۳ New Aftermarket"],
 ["2531752","PLATE-THRU",51.40,84.81,"۲۱۸ New Aftermarket"],
 ["2543025","LINK AS-BR",5827.84,9615.94,"۵ New Aftermarket؛ ۱ Used"],
 ["2507700","TURBO GP-B",4293.96,7085.03,"۲۸ New Aftermarket"],
 ["2512557","PIN",1605.88,2649.70,"۱۴ New Genuine Surplus؛ ۳۲ New Aftermarket؛ ۲ Used"],
 ["2512652","LINK AS-BR",7430.08,12259.63,"۱۵ New Aftermarket"],
 ["2518266","ACCUMULATO",1251.91,2065.65,"۲ New Genuine Surplus؛ ۸ New Aftermarket"],
 ["2490059","COUPLING",7008.33,11563.74,"در موجودی دقیق فروشنده یافت نشد؛ قیمت OEM List موجود است"],
 ["2490313","ALTERNATOR",1853.44,3058.18,"۲۶ New Aftermarket"],
 ["2500841","TURBO GP-B",3677.13,6067.26,"۶۷ New Aftermarket؛ ۱ New Genuine Surplus"],
 ["2436650","CIRCLE AS",26574.93,43848.63,"در موجودی دقیق فروشنده یافت نشد؛ قیمت OEM List موجود است"],
 ["2443114","VALVE GP-M",336.20,554.73,"۴۷۹ New Aftermarket؛ ۱ New Genuine Surplus؛ ۳ Used"],
 ["2443304","PUMP GP-GR",5877.99,9698.68,"۵ New Aftermarket؛ ۱ Used"],
 ["2475212","MOTOR AS-G",1849.63,3051.89,"۴۲ New Aftermarket"],
 ["2475232","MOTOR AS-G",1582.20,2610.63,"۳۹ New Aftermarket"],
 ["2394322","SPRING G",6971.47,11502.93,"۲۷ New Aftermarket؛ ۲ Used"],
 ["2399988","TURBO GP-B",5536.98,9136.02,"۴۰ New Aftermarket"],
 ["2418686","PUMP GP",1929.16,3183.11,"۷ New Aftermarket"],
 ["2420673","CAMSHAFT A",2102.96,3469.88,"۹ New Aftermarket"],
 ["2357133","ALTERNATOR",1506.03,2484.95,"۵۸ New Aftermarket؛ ۱ New Aftermarket - Less Than Perfect"],
 ["2357636","PIN AS",1977.13,3262.26,"۱۳۷ New Aftermarket؛ ۲ New Genuine Surplus"],
 ["2357642","PIN AS",1607.57,2652.49,"۱۹ New Aftermarket"],
 ["2371962","MOTOR GP-E",1638.98,2704.32,"۸ New Aftermarket"],
 ["2373655","CONT GP",2109.08,3479.98,"۲ New Genuine Surplus"],
 ["2270844","CYL GP-010",7543.33,12446.49,"۱ New Aftermarket"],
 ["2307132","PUMP GP-GR",3719.50,6137.18,"۱۵ New Aftermarket"],
 ["2335220","PUMP GP-BE",1633.01,2694.47,"۳۲۱ New Aftermarket؛ ۲ Used"],
 ["2356501","PUMP GP-GR",1396.47,2304.18,"۱۳۰ New Aftermarket؛ ۱ Used"],
 ["2356823","CYL GP-011",6076.84,10026.79,"۱ Rebuilt"],
 ["2237962","CORE AS.",1853.84,3058.84,"۲۶۸ New Aftermarket"],
 ["2239250","HEAD GP-CY",10065.28,16607.71,"۶۴ New Aftermarket"],
 ["2244122","FRAME AS",14832.96,24474.38,"۱ New Aftermarket"],
 ["2267683","ALTERNATOR",1563.04,2579.02,"۲۹ New Genuine Surplus؛ ۴۴ New Aftermarket"],
 ["2226926","BAR GP-EQU",12873.57,21241.39,"۸ New Aftermarket؛ ۱ Rebuilt"],
 ["2229219","SPINDLE",7014.40,11573.76,"۹ New Aftermarket"],
 ["2231608","PUMP GP-BE",1656.37,2733.01,"۶۸ New Aftermarket؛ ۱ Used"],
 ["2237263","HEAD AS",6842.03,11289.35,"۳۴ New Aftermarket؛ ۸ New Aftermarket Loaded"],
 ["2237468","CAMSHAFT A",3209.05,5294.93,"۴۳ New Aftermarket؛ ۱ Call For Pricing"],
 ["2195847","HEAD GP-CY",5000.52,8250.86,"۱۹ New Aftermarket؛ ۱ Used"],
 ["2223676","BAR GP",24587.40,40569.21,"۱۰ New Aftermarket"],
 ["2225152","KIT-REBUIL",1314.13,2168.31,"۱۵ New Aftermarket"],
 ["2225153","KIT-REBUIL",1271.42,2097.84,"۵۲ New Aftermarket"],
 ["2120403","CONT GP-XMSN",1509.33,2490.39,"۱۲ New Aftermarket"],
 ["2125024","CONE",1791.15,2955.40,"۱ New Genuine Surplus؛ ۳۵ New Aftermarket"],
 ["2128177","PUMP GP-WA",2281.11,3763.83,"۷۲ New Aftermarket؛ ۴ Call For Pricing"],
 ["2135268","MOTOR G",3660.01,6039.02,"۲ New Aftermarket؛ ۳ Call For Pricing"],
 ["2145097","STEERING CYL",1247.99,2059.18,"۶ New Aftermarket"],
 ["2065889","A/C CONDEN",1487.33,2454.09,"۲۵ New Aftermarket"],
 ["2071517","MOTOR G",1519.79,2507.65,"۹۷ New Aftermarket"],
 ["2071556","MOTOR GP-ELE",1552.19,2561.11,"۴۵ New Aftermarket؛ ۱ Used"],
 ["2071560","MOTOR G",1485.78,2451.54,"۷۰ New Aftermarket"],
 ["2114987","MOUNT-SUSP",1517.33,2503.59,"۳۲ New Aftermarket؛ ۲ New Genuine Surplus؛ ۶ Used"],
 ["2024304","IDLER G TRAC",1629.25,2688.26,"۷ New Aftermarket"],
 ["2044995","PUMP GP-GR",2699.69,4454.49,"۸ New Aftermarket"],
 ["2045462","TURBO GP-B",10778.43,17784.41,"۱۱ New Aftermarket"],
 ["2061556","HEAD GP-CY",3033.42,5005.14,"۲۲ New Aftermarket؛ ۱۲ Call For Pricing"],
 ["2065214","SHAFT",27588.46,45520.96,"۳ New Aftermarket"],
 ["1941252","SPRING GP-",10101.24,16667.05,"۱۶ New Aftermarket"],
 ["1956617","PUMP GP-ME",1989.45,3282.59,"۳ New Aftermarket"],
 ["1967795","BRG AS SPL",10764.70,17761.76,"۶ New Aftermarket"],
 ["1978820","ALTERNATOR",1563.04,2579.02,"۶۴ New Aftermarket؛ ۱ Used"],
 ["1873523","CORE AS",3123.08,5153.08,"۲۱ New Aftermarket؛ ۱ Used"],
 ["1879090","PUMP GP-PS-B",2163.16,3569.21,"۲۳ New Aftermarket؛ ۱ Used"],
 ["1883865","TC GP-W/TDR",10015.50,16525.58,"۷ New Aftermarket"],
 ["1888697","BEARING",1846.96,3047.48,"۳۹۹ New Aftermarket؛ ۴ New Genuine Surplus"],
 ["1795922","TURBO GP-BAS",5433.02,8964.48,"۵ New Aftermarket"],
 ["1835296","HEAD GP-CY",10065.28,16607.71,"۲۵۴ New Aftermarket"],
 ["1851016","RADIATOR G",2307.84,3807.94,"۲ New Aftermarket"],
 ["1855294","ALTERNATOR G",1515.46,2500.51,"۶۵ New Aftermarket؛ ۱ New Genuine Surplus"],
 ["1857593","DRIVE GP-FIN",56113.50,92587.28,"۲ New Aftermarket"],
 ["1727766","PUMP GP-WT",1603.90,2646.44,"۲۸۰ New Aftermarket"],
 ["1738612","CYLINDER G",20144.33,33238.14,"۲ New Aftermarket"],
 ["1774651","BAR GP",17513.33,28896.99,"۱۳ New Aftermarket"],
 ["1779953","ALTERNATOR G",1559.51,2573.19,"۲ New Aftermarket؛ ۱ New Genuine Surplus"],
 ["1643692","SENSOR GP-",1248.73,2060.40,"۴ New Genuine Surplus؛ ۶۹ New Aftermarket؛ ۲ Used"],
 ["1658633","CYL GP-0121-",10825.16,17861.51,"در موجودی دقیق فروشنده یافت نشد؛ قیمت OEM List موجود است"],
 ["1592950","SEAT GP-SU",3506.56,5785.82,"۲ New Aftermarket"],
 ["1614110","PUMP GP-EO",2644.35,4363.18,"۶۶ New Aftermarket؛ ۱ Call For Pricing"],
 ["1614111","PUMP GP-EO",2372.23,3914.18,"۷۳ New Aftermarket؛ ۱ New Genuine Surplus؛ ۱ Call For Pricing؛ ۱ Used"],
 ["1614113","PUMP GP-EO",2203.67,3636.06,"۲۳۷ New Aftermarket؛ ۳ Call For Pricing؛ ۱ Used"],
 ["1616634","PUMP GP-PS",5522.61,9112.31,"۶ New Aftermarket"],
 ["1494915","COMPR GP-B",2884.96,4760.18,"۲۶ New Aftermarket"],
 ["1507585","PUMP GP-GR",1951.11,3219.33,"۱۱ New Aftermarket"],
 ["1515911","MANIFOLD A",3953.28,6522.91,"در صفحه عمومی موجودی دقیق یافت نشد"],
 ["1519385","MONITOR GP",3804.27,6277.05,"۹ New Aftermarket؛ ۱ Used"],
 ["1539624","PUMP GP-PS",7781.23,12839.03,"۲ New Aftermarket"],
 ["1417916","CARTRIDGE",2045.66,3375.34,"۱۰ New Aftermarket"],
 ["1440725","ROD AS",2372.57,3914.74,"۱۳۹ New Aftermarket؛ ۱۲ Used"],
 ["1484644","DRIVE GP",19197.19,31675.36,"۱۳ New Aftermarket"],
 ["1003259","PUMP G",4813.76,7942.70,"۲۰ New Aftermarket"],
 ["1005047","ALTERNATOR",695.99,1148.38,"۱ New Genuine Surplus؛ ۱۲ New Aftermarket؛ ۱ Used"],
 ["1007408","CAMSHAFT A",2672.77,4410.07,"۱۰۷ New Aftermarket؛ ۱ Used"],
 ["1041752","PUMP GP",7334.72,12102.29,"۲۷ New Aftermarket؛ ۱ Used"],
 ["1052140","PUMP GP-PS&V",5555.22,9166.11,"۲ New Aftermarket"],
 ["1053196","MOTOR GRP",1493.77,2464.72,"۳ New Aftermarket"],
 ["1053635","PUMP GP",5890.11,9718.68,"۸ New Aftermarket؛ ۵ Used"],
 ["1069872","PUMP GP",6064.01,10005.62,"۵ New Aftermarket"],
 ["1075007","JOINT G-SL",4231.67,6982.26,"۷ New Aftermarket"],
 ["1080850","SHAFT A.",4424.66,7300.69,"۶ New Aftermarket"],
 ["1115059","CORE AS AF",5231.66,8632.24,"۹ New Aftermarket"],
 ["1116841","PUMP GP",4449.49,7341.66,"۱۵ New Aftermarket؛ ۱ Call For Pricing"],
 ["1118181","CYL GP-LIF",13335.42,22003.44,"۳ New Aftermarket؛ ۲ Call For Pricing"],
 ["1125060","BRACKET AS",2364.74,3901.82,"۲۵ New Aftermarket"],
 ["1150637","PUMP",2138.30,3528.20,"۱۱۵ New Aftermarket"],
 ["1154517","CORE A",2137.94,3527.60,"۲ Used"],
 ["1159899","PUMP GP",3457.60,5705.04,"۱۷ New Aftermarket"],
 ["1166562","CORE AS-O.",3078.09,5078.85,"۴۵ New Aftermarket؛ ۱ Used"],
 ["1167885","PAN OIL",2383.69,3933.09,"۲۷ New Aftermarket؛ ۱ Used"],
 ["116-1980","Engine Oil Pump Group",2024.61,3340.61,"۱۵ New Aftermarket؛ ۲ Call For Pricing"],
 ["1168046","BEARING AS",1878.87,3100.14,"۲ New Aftermarket"],
 ["1197698","PUMP G-PS",5671.73,9358.35,"۲ New Aftermarket"],
 ["1245142","CORE A",4125.50,6807.08,"۱۶ New Aftermarket؛ ۳ Call For Pricing؛ ۱ Used"],
 ["1253537","IDLER GP",6223.83,10269.32,"۱ Call For Pricing؛ ۱ Used"],
 ["1275537","CORE AS",2910.79,4802.80,"۹۴ New Aftermarket"],
 ["1291908","CYL GP",8259.50,13628.18,"۲ New Aftermarket"],
 ["1330125","CORE AS",1919.65,3167.42,"۳۹۵ New Aftermarket؛ ۱ Used"],
 ["1331149","PUMP GP",3537.49,5836.86,"۳۲ New Aftermarket"],
 ["1342679","BOGIE AS",11540.01,19041.02,"۳۰ New Aftermarket؛ ۱ Used"],
 ["1342680","BOGIE AS-R",12007.96,19813.13,"۲۸ New Aftermarket"],
 ["1362422","SEE 2394321",2176.47,3591.18,"۱ New Genuine Surplus؛ ۲ Call For Pricing؛ ۳ Used"],
 ["1363965","PUMP GP",1624.27,2680.05,"۶ New Aftermarket؛ ۳ Call For Pricing؛ ۲ Used"],
 ["1392383","PUMP GP",7312.88,12066.25,"۵ New Aftermarket"],
 ["1409699","BAR GP-EQU",17930.99,29586.13,"۱۷ New Aftermarket"],
 ["1414109","CORE A",5631.82,9292.50,"۵۰ New Aftermarket؛ ۲ Call For Pricing"],
 ["5J1193","Bearing",91.15,150.40,"۱۶۲ New Aftermarket"],
 ["5P1948","Cone",2557.93,4220.58,"۱۲ New Aftermarket؛ ۱ New Genuine Surplus؛ ۴ Used"],
 ["2807856","Motor GP-P",5081.35,8384.23,"۷ New Aftermarket"],
 ["2V7390","Shim Pack",60.12,99.20,"۲۸ New Genuine Surplus؛ ۲۰ New Aftermarket"],
 ["1R0751","Filter AS",25.46,42.01,"۳۶۵ New Aftermarket"],
 ["2681900","Pump GP F",943.36,1556.54,"۲ Used"],
 ["8H9789","Bearing",39.16,64.61,"۶۷۰ New Genuine Surplus؛ ۱٬۴۸۴ New Aftermarket"],
 ["6R4385","Wheel A",1430.22,2359.86,"موجودی دقیق شماره یافت نشد"],
 ["2P0220","Gasket",6.67,11.01,"موجودی دقیق شماره یافت نشد؛ گزینه جایگزین جداست"],
 ["0816876","Bolt-PC",27.35,45.13,"موجودی دقیق شماره یافت نشد"],
 ["4619930","Gear-Ring",2145.59,3540.22,"۵۴ New Aftermarket"],
 ["1886126","Gasket",1.18,1.95,"۴۷ New Genuine Surplus؛ ۲٬۳۲۰ New Aftermarket"]
];
  const mapped=rows.map(p=>({id:(()=>{let h=2166136261;for(const ch of String(p.sku||p.id)){h=Math.imul(h^ch.charCodeAt(0),16777619)}return h>>>0})(),serverId:p.id,kind:p.kind||'PRODUCT',sourceUrl:p.sourceUrl||'',sku:p.sku,name:p.name,brand:p.brand||'',category:p.category,technicalGroup:p.technicalGroup||p.category||'',machine_model:p.machineModel||'',description:p.description||'',imageGallery:Array.isArray(p.imageGallery)?p.imageGallery:[],applicationType:p.applicationType||'UNVERIFIED',applicationEvidence:p.applicationEvidence||'',applicationSourceUrl:p.applicationSourceUrl||'',isFeatured:p.isFeatured===true,price:p.priceIrr===null?0:Number(p.priceIrr)/10,price_irr:p.priceIrr,priceUsd:p.priceUsd==null?null:Number(p.priceUsd),priceReference:p.priceUsd==null?null:{source:'Amoot USD price',basis:'Final Amoot USD selling price',amootAmount:Number(p.priceUsd),amootCurrency:'USD',factor:1.65,observedAt:'2026-11-24'},stock:p.stock,image:(typeof p.imageUrl==='string'&&(p.imageUrl.startsWith('https://')||p.imageUrl.startsWith('http://')||p.imageUrl.startsWith('data:image/')||p.imageUrl.startsWith('./assets/')||p.imageUrl.startsWith('/assets/')))?(p.imageUrl.startsWith('/assets/')?'.'+p.imageUrl:p.imageUrl):''}));
  const supplierPriceRows=[
   {sku:'CAT-151-7737',source:'L&S Engineers',sourceUrl:'https://www.lsengineers.co.uk/air-filter-for-cat-c15-3412c-de400sgc-engines-replaces-oem-no-151-7737.html',basis:'New genuine OEM · GBP 57.20 ex VAT',amount:57.20,currency:'GBP',amootAmount:123.07,amootCurrency:'USD',fxToUsd:1.304,fxDate:'2026-11-24',sourceAmountUsd:74.59,availability:'Back-order'},
   {sku:'CAT-136-3742',source:'KMP Brand',sourceUrl:'https://storeuk.kmpbrand.com/products/filter-136-3742-caterpillar.html',basis:'New aftermarket · GBP 0.84 ex VAT',amount:0.84,currency:'GBP',amootAmount:1.81,amootCurrency:'USD',fxToUsd:1.304,fxDate:'2026-11-24',sourceAmountUsd:1.10,availability:'Low stock'},
   {sku:'CDQ2B32-25DZ',source:'SMC Pneumatics',sourceUrl:'https://www.smcpneumatics.com/CDQ2B32-25DZ.html',basis:'New · USD 45.00',amount:45,currency:'USD',amootAmount:74.25,amootCurrency:'USD',fxToUsd:1,fxDate:'2026-11-24',sourceAmountUsd:45,availability:'107 available to ship'},
   {sku:'SY5120-5LZ-01N',source:'Motion',sourceUrl:'https://www.motion.com/products/sku/09776092',basis:'New · USD 54.36',amount:54.36,currency:'USD',amootAmount:89.69,amootCurrency:'USD',fxToUsd:1,fxDate:'2026-11-24',sourceAmountUsd:54.36,availability:'Factory order / in stock'},
   {sku:'D1VW001CNJW',source:'RS Components',sourceUrl:'https://uk.rs-online.com/web/p/hydraulic-directional-control-valves/1346967',basis:'New · GBP 303.92 ex VAT',amount:303.92,currency:'GBP',amootAmount:653.91,amootCurrency:'USD',fxToUsd:1.304,fxDate:'2026-11-24',sourceAmountUsd:396.31,availability:'In stock'},
   {sku:'CAT-1R-0749',source:'FilterFinder',sourceUrl:'https://www.filterfinder.eu.com/products/1r0749',basis:'Caterpillar-branded listing · EUR 71.95',amount:71.95,currency:'EUR',amootAmount:129.57,amootCurrency:'USD',fxToUsd:1.0915,fxDate:'2026-11-24',sourceAmountUsd:78.53,availability:'Availability recheck'},
   {sku:'CAT-1R-1808',source:'FinditParts',sourceUrl:'https://www.finditparts.com/products/982616/caterpillar-1r1808',basis:'Seller listing · USD 36.99 · condition not specified',amount:36.99,currency:'USD',amootAmount:61.03,amootCurrency:'USD',fxToUsd:1,fxDate:'2026-11-24',sourceAmountUsd:36.99,availability:'In stock at time of listing'},
   {sku:'6J-2680',source:'Aftermarket Express',sourceUrl:'https://aftermarket.express/caterpillar/6j2680',basis:'New aftermarket · USD 0.36',amount:0.36,currency:'USD',amootAmount:0.59,amootCurrency:'USD',fxToUsd:1,fxDate:'2026-11-24',sourceAmountUsd:0.36,availability:'Texas stock shown at observation'},
   {sku:'CAT-199-8436',source:'Reliable Aftermarket Parts',sourceUrl:'https://www.reliableaftermarketparts.com/products/1998436-terminal-kit-fits-caterpillar-models',basis:'New aftermarket · USD 77.49',amount:77.49,currency:'USD',amootAmount:127.86,amootCurrency:'USD',fxToUsd:1,fxDate:'2026-11-24',sourceAmountUsd:77.49,availability:'Sold out at source observation'},
   {sku:'CAT-189-0202',source:'Novi Group',sourceUrl:'https://novi.com.tr/caterpillar-189-0202',basis:'Genuine Caterpillar · USD 125.10',amount:125.10,currency:'USD',amootAmount:206.42,amootCurrency:'USD',fxToUsd:1,fxDate:'2026-11-24',sourceAmountUsd:125.10,availability:'Contact for availability'},
   {sku:'CAT-142-1340',source:'Novi Group',sourceUrl:'https://novi.com.tr/caterpillar-142-1340',basis:'Genuine Caterpillar · USD 208.62',amount:208.62,currency:'USD',amootAmount:344.22,amootCurrency:'USD',fxToUsd:1,fxDate:'2026-11-24',sourceAmountUsd:208.62,availability:'Contact for availability'},
   {sku:'3N-4622',source:'Hydraulic Express',sourceUrl:'https://shop.hydraulicexpress.com/3n4622-hose-a-caterpillar-new-replacement/',basis:'New replacement hose · USD 17.95',amount:17.95,currency:'USD',amootAmount:29.62,amootCurrency:'USD',fxToUsd:1,fxDate:'2026-11-24',sourceAmountUsd:17.95,availability:'Made to order'},
   {sku:'CAT-0S-1571',source:'Aftermarket Supply',sourceUrl:'https://aftermarket.supply/caterpillar/0S1571',basis:'New OEM offer · USD 0.48',amount:0.48,currency:'USD',amootAmount:0.79,amootCurrency:'USD',fxToUsd:1,fxDate:'2026-11-24',sourceAmountUsd:0.48,availability:'Wisconsin offer; verify stock'},
   {sku:'CAT-4N-0015',source:'Precise Filters',sourceUrl:'https://www.precise-filters.com/en/products/caterpillar-4n-0015-air-filter',basis:'Aftermarket replacement · USD 12.94 per piece · MOQ 100',amount:12.94,currency:'USD',amootAmount:21.35,amootCurrency:'USD',fxToUsd:1,fxDate:'2026-11-24',sourceAmountUsd:12.94,availability:'15-day lead time; MOQ 100'},
   {sku:'CAT-513-4490',source:'Motortec',sourceUrl:'https://motortecpower.com/product/fuel-water-separator-513-4490/',basis:'Caterpillar-branded listing · EUR 97.97 incl. VAT',amount:97.97,currency:'EUR',amootAmount:176.37,amootCurrency:'USD',fxToUsd:1.091,fxDate:'2026-11-24',sourceAmountUsd:106.89,availability:'Same-day dispatch if in stock; stock check required'},
   {sku:'CAT-9M-2342',source:'Sadler Powertrain',sourceUrl:'https://sadlerpowertrain.com/products/9m2342-cat-fuel-filter-screen.html',basis:'CAT OEM · USD 16.20',amount:16.20,currency:'USD',amootAmount:26.73,amootCurrency:'USD',fxToUsd:1,fxDate:'2026-11-24',sourceAmountUsd:16.20,availability:'18 available to ship at observation'},
   {sku:'CAT-423-8521',source:'Baumashop24',sourceUrl:'https://www.baumashop24.com/products/caterpillar-4238521',basis:'Original Caterpillar · EUR 94.16',amount:94.16,currency:'EUR',amootAmount:169.50,amootCurrency:'USD',fxToUsd:1.091,fxDate:'2026-11-24',sourceAmountUsd:102.73,availability:'Not available at observation'},
   {sku:'131-5453',source:'Novi Group',sourceUrl:'https://novi.com.tr/caterpillar-131-5453',basis:'Genuine Caterpillar · USD 5,458.53',amount:5458.53,currency:'USD',amootAmount:9006.57,amootCurrency:'USD',fxToUsd:1,fxDate:'2026-11-24',sourceAmountUsd:5458.53,availability:'Contact for availability'},
   {sku:'CAT-7W-5313',source:'FinditParts',sourceUrl:'https://www.finditparts.com/products/1957973/caterpillar-7w5313',basis:'Caterpillar · USD 90.49',amount:90.49,currency:'USD',amootAmount:149.31,amootCurrency:'USD',fxToUsd:1,fxDate:'2026-11-24',sourceAmountUsd:90.49,availability:'Limited availability at source'},
   {sku:'CAT-8H-7202',source:'Pete Truck Parts',sourceUrl:'https://petetruckparts.com/product/case-as-fuel-filter-8h7202/',basis:'Caterpillar case assembly listing · USD 88.91',amount:88.91,currency:'USD',amootAmount:146.70,amootCurrency:'USD',fxToUsd:1,fxDate:'2026-11-24',sourceAmountUsd:88.91,availability:'2 left at source observation'},
   {sku:'CAT-6N-6071',source:'FinditParts',sourceUrl:'https://www.finditparts.com/t/190/manufacturer/caterpillar/categories/air-and-fuel-delivery/filters/engine-air-filter/',basis:'Caterpillar · USD 90.49',amount:90.49,currency:'USD',amootAmount:149.31,amootCurrency:'USD',fxToUsd:1,fxDate:'2026-11-24',sourceAmountUsd:90.49,availability:'In stock at source observation'},
   {sku:'CAT-7N-7807',source:'Propel Parts',sourceUrl:'https://propelparts.us/caterpillar-equipment-terminal-kit-7n7807.html',basis:'New aftermarket replacement · USD 6.86',amount:6.86,currency:'USD',amootAmount:11.32,amootCurrency:'USD',fxToUsd:1,fxDate:'2026-11-24',sourceAmountUsd:6.86,availability:'In stock; ships today at source observation'},
   {sku:'0T-0320',source:'Alibaba supplier listing',sourceUrl:'https://www.alibaba.com/countrysearch/CN/caterpillar-3208.html',basis:'Aftermarket replacement bolt · USD 1.00–1.20; upper bound used',amount:1.20,currency:'USD',amootAmount:1.98,amootCurrency:'USD',fxToUsd:1,fxDate:'2026-11-24',sourceAmountUsd:1.20,availability:'MOQ 1; supplier stock claim'},
   {sku:'CAT-7W-0009',source:'Aftermarket Express',sourceUrl:'https://aftermarket.express/caterpillar/7w0009',basis:'New aftermarket · USD 1,955.00; OEM list benchmark USD 4,118.78',amount:1955,currency:'USD',amootAmount:3225.75,amootCurrency:'USD',fxToUsd:1,fxDate:'2026-11-24',sourceAmountUsd:1955,availability:'Seller shows Florida stock; reconfirm before order'},
   {sku:'CAT-5N-4504',source:'Aftermarket Express',sourceUrl:'https://aftermarket.express/caterpillar/5n4504',basis:'New aftermarket · USD 264.52; OEM list benchmark USD 331.63',amount:264.52,currency:'USD',amootAmount:436.46,amootCurrency:'USD',fxToUsd:1,fxDate:'2026-11-24',sourceAmountUsd:264.52,availability:'Seller shows Florida stock; reconfirm before order'},
   {sku:'CAT-8T-6765',source:'Heavy Duty Pros',sourceUrl:'https://www.heavydutypros.com/caterpillar-3126-6jk-engine-parts-engine-parts.aspx',basis:'Seller-listed replacement · USD 1.05; OEM authenticity not verified',amount:1.05,currency:'USD',amootAmount:1.73,amootCurrency:'USD',fxToUsd:1,fxDate:'2026-11-24',sourceAmountUsd:1.05,availability:'Listing price; reconfirm before order'},
   {sku:'CAT-4N-1114',source:'PartSell',sourceUrl:'https://partsell.ru/catalog/4n-1114',basis:'Seller listing · RUB 3,969; condition not specified; converted at 0.01218 USD/RUB',amount:3969,currency:'RUB',amootAmount:79.76,amootCurrency:'USD',fxToUsd:0.01218,fxDate:'2026-11-24',sourceAmountUsd:48.34,availability:'Seller listed 6 units; reconfirm stock and condition'},
   {sku:'CAT-1L-9049',source:'WSTPARTS',sourceUrl:'https://www.wstparts.cn/caterpillar-3512-parts/',basis:'Seller catalog listing · CNY 25.01; condition and stock not specified; converted at 0.15005552 USD/CNY',amount:25.01,currency:'CNY',amootAmount:6.19,amootCurrency:'USD',fxToUsd:0.15005552,fxDate:'2026-11-24',sourceAmountUsd:3.75,availability:'Catalog price; confirm exact condition and availability'},
   {sku:'CAT-260-3406',source:'eBay · discountdepot',sourceUrl:'https://www.ebay.com/shop/g3516?_nkw=g3516',basis:'Seller listing · USD 44.99 · New / Open Box; authenticity not independently verified; shipping USD 9.99 extra',amount:44.99,currency:'USD',amootAmount:74.23,amootCurrency:'USD',fxToUsd:1,fxDate:'2026-11-24',sourceAmountUsd:44.99,availability:'Seller 99.9% positive; reconfirm item and stock'}
  ];
  const supplierMapped=mapped.map(p=>{const r=supplierPriceRows.find(x=>x.sku.toUpperCase()===String(p.sku||'').toUpperCase());return r?{...p,priceReference:{source:r.source,sourceUrl:r.sourceUrl,basis:r.basis,amount:r.amount,currency:r.currency,amootAmount:r.amootAmount,amootCurrency:'USD',fxToUsd:r.fxToUsd,fxDate:r.fxDate,sourceAmountUsd:r.sourceAmountUsd,factor:1.65,availability:r.availability,observedAt:'2026-11-24'}}:p});

  const offRoadCatalogText = `
813967|(see details)
1003259|PUMP G
1004095|CARTRIDG
1005047|ALTERNATOR
1007408|CAMSHAFT A
1041752|PUMP GP
1052140|PUMP GP-PS&V
1052508|PUMP AS
1053196|MOTOR GRP
1053635|PUMP GP
1061792|STUD TAPER
1069872|PUMP GP
1075007|JOINT G-SL
1080850|SHAFT A.
1090077|SEAL O RIN
1115059|CORE AS AF
1116841|PUMP GP
1118010|REGULATOR
1118181|CYL GP-LIF
1125060|BRACKET AS
1150637|PUMP
1154517|CORE A
1159899|PUMP GP
1161980|PUMP GP-EN
1166562|CORE AS-O.
1167885|PAN OIL
1168046|BEARING AS
1197698|PUMP G-PS
1245142|CORE A
1253537|IDLER GP
1275537|CORE AS
1291908|CYL GP
1299452|GASKET EXH.
1330125|CORE AS
1331149|PUMP GP
1331403|PUMP GP-GE
1340467|(see details)
1342679|BOGIE AS
1342680|BOGIE AS-R
1362422|SEE 2394321
1362462|(see details)
1363965|PUMP GP
1375541|PUMP AS
1392383|PUMP GP
1409699|BAR GP-EQU
1414109|CORE A
1417916|CARTRIDGE
1425867|SEAL GP-CSHA
1425868|(see details)
1440725|ROD AS
1484644|DRIVE GP
1494915|COMPR GP-B
1507585|PUMP GP-GR
1515911|MANIFOLD A
1519385|MONITOR GP
1539624|PUMP GP-PS
1592950|SEAT GP-SU
1614110|PUMP GP-EO
1614111|PUMP GP-EO
1614113|PUMP GP-EO
1616634|PUMP GP-PS
1632478|SEAL-VALVE
1643692|SENSOR GP-
1658633|CYL GP-0121-
1661494|SEAL
1661495|SEAL-LIP TYP
1678130|DAMPER AS
1727766|PUMP GP-WT
1727767|PUMP
1738612|CYLINDER G
1774651|BAR GP
1779953|ALTERNATOR G
1795922|TURBO GP-BAS
1835296|HEAD GP-CY
1851016|RADIATOR G
1855294|ALTERNATOR G
1857593|DRIVE GP-FIN
1873523|CORE AS
1879090|PUMP GP-PS-B
1883865|TC GP-W/TDR
1888697|BEARING
1898777|(see details)
1908609|VALVE FILL
1930980|PUMP GP FR
1941252|SPRING GP-
1956617|PUMP GP-ME
1967795|BRG AS SPL
1978820|ALTERNATOR
1979322|LINER
1981508|PUMP GP-EO 2
1995525|LINK AS.-TRA
2024304|IDLER G TRAC
2044995|PUMP GP-GR
2045462|TURBO GP-B
2061556|HEAD GP-CY
2065214|SHAFT
2065889|A/C CONDEN
2071517|MOTOR G
2071556|MOTOR GP-ELE
2071560|MOTOR G
2114987|MOUNT-SUSP
2120403|CONT GP-XMSN
2125024|CONE
2128177|PUMP GP-WA
2135268|MOTOR G
2145097|STEERING CYL
2147568|SEAL-O RIN
2195847|HEAD GP-CY
2223676|BAR GP
2225152|KIT-REBUIL
2225153|KIT-REBUIL
2226926|BAR GP-EQU
2229219|SPINDLE
2231608|PUMP GP-BE
2237263|HEAD AS
2237468|CAMSHAFT A
2237962|CORE AS.
2239250|HEAD GP-CY
2244122|FRAME AS
2248809|RIM AS.
2267683|ALTERNATOR
2270844|CYL GP-010
2307132|PUMP GP-GR
2335220|PUMP GP-BE
2356501|PUMP GP-GR
2356823|CYL GP-011
2357133|ALTERNATOR
2357636|PIN AS
2357642|PIN AS
2371962|MOTOR GP-E
2373655|CONT GP
2385080|SEAL-O-RIN
2394322|SPRING G
2399988|TURBO GP-B
2418686|PUMP GP
2420673|CAMSHAFT A
2436650|CIRCLE AS
2443114|VALVE GP-M
2443304|PUMP GP-GR
2475212|MOTOR AS-G
2475232|MOTOR AS-G
2477133|REGULATOR-
2485513|REGULATOR-
2490059|COUPLING
2490313|ALTERNATOR
2500841|TURBO GP-B
2507700|TURBO GP-B
2512552|PIN AS
2512557|PIN
2512652|LINK AS-BR
2518266|ACCUMULATO
2525165|TURBO GP-B
2527086|MOUNTING AS-
2531752|PLATE-THRU
2543025|LINK AS-BR
2566453|SENSOR GP-
2602160|MONITOR GP
2602289|LINK AS-BR
2606642|SPINDLE
2606650|DRIVE GP-F
2606655|DRIVE GP-F
2612208|CONTROL GP
2635055|HEAD GP BA
2652299|DRIVE GP-F
2672755|PUMP GP-PS
2701763|PUMP GP-GE
2721889|ALTERNATOR
2726955|PUMP GP-2P
2730178|GEAR SIDE
2776918|ACTUATOR
2807374|PUMP GP-WA
2807856|MOTOR GP-P
2807864|MOTOR GP P
2818491|BAR GP-EQU
2818870|KIT-GASKET
2850852|TRUNNION
2892131|CONE SPL T
2929964|PUMP GP
2935712|CYL GP-065
2976876|KIT-GASKET
2979150|ADJUST GP
2979151|ADJUST GP
2979275|SPRING GP-
2979546|SEAL GP DU
2995204|PISTON AS
2995344|YOKE
2995840|CONT GP-XM
3050324|COMPRESSOR
3050325|COMPRESSOR
3050617|HEAD GP-CY
3058141|BLOCK GP-C
3073063|PUMP GP-PS
3073993|CONT GP-HA
3109354|CONTROL GP
3119541|PUMP GP-2P
3133997|CRANKSHAFT
3137770|PUMP GP-F XF
3144126|SEAL GP-DU
3144128|SEAL GP-DU
3144130|SEAL GP-DU
3145005|PISTON AS
3147755|REGULATOR
3161079|FRAME AS
3167251|ALTERNATOR
3172440|HEAD GP-CY
3178021|PUMP GP FU
3178766|BEARING -
3181181|SENSOR GP
3231170|IDLER GP-T
3238674|GEAR-WORM
3240532|PUMP GP-FU
3261644|FILTER AS
3320045|TURBO GP-B
3320046|TURBO GP-B
3327297|CAMSHAFT
3327298|CAMSHAFT
3331184|ALTERNATOR
3348389|CRANKSHAFT
3356220|HEAD GP-CY
3356352|SUSPENSION
3362213|PUMP GP-WA
3365750|DRIVE GP-F
3368670|HUB AS.
3383454|MOTOR GP-E
3383456|MOTOR GP-E
3410597|FRAME AS
3412182|CYL GP-SEA
3412814|CYL GP-SEA
3418543|SEAL GP
3434268|WHEEL AS
3442149|HEAD GP-CY
3477109|CAMSHAFT A
3496530|MOTOR GP E
3497059|CAP AS-FUE
3500666|PUMP GP-PI
3520200|PUMP GP-WA
3520202|PUMP GP-WA
3520203|PUMP GP-WATE
3520205|PUMP AS-WA
3520206|PUMP G
3520209|PUMP GP-WA
3520211|PUMP GP-WA
3522077|PUMP GP-WA
3530611|DRIVE GP-F
3545671|MOTOR GP-E
3577398|HEAD AS-CY
3579766|CYLINDER G
3579784|CYL GP-016
3579794|ROD AS
3584920|TURBO GP-B
3590936|HEAD GP-CY
3608960|ELEMENT FU
3628488|CYL GP-021
3634457|KIT-SEAL
3654920|SEAL GP DU
3654922|SEAL GP-DU
3741605|PUMP GP-GE
3751722|CYL GP-017
3752647|PUMP GP-FU
3789567|DRIVE GP-F
3793436|CORE AS-OC
3793504|CYL GP-090
3808698|TURBO GP-B
3816555|ROD AS
3826529|YOKE AS
3836807|GEAR SET
3849908|CRANKSHAFT
3850937|COMPRESSOR
3874367|CORE AS
3900788|MOTOR GP-E
3909923|SPINDLE
3920206|INJECTOR G
3968375|HEAD GP-CY
4152432|SENSOR GP-
4152433|SENSOR GP-
4160610|PUMP GP-WA
4170582|CYLINDER G
4210049|CAMSHAFT
4210071|CAMSHAFT
4211808|PUMP GP-PS
4232091|SEAL GP DU
4243629|PUMP GP-AU
4302593|CRANKSHAFT
4333677|HEAD AS-CO
4401616|COMPRESSOR
4410038|PIN AS
4414771|BAR GP-EQU
4452672|PUMP GP-GR
4481988|CYL GP-102
4505243|SHAFT
4506182|GEAR-WORM
4529831|CONT GP-XM
4583867|SHAFT-CIRC
4592220|CONT GP
4619930|GEAR-RING
4621014|CONT GP-XM
4621016|CONT GP-XM
4656884|PUMP AS
4685119|CRANKSHAFT
4793060|ACTUATOR A
4897195|RECOIL GP-
5133691|CYL GP-019
5582101|PINION
5613002|ALTERNATOR
5845631|DISPLAY GP
5912386|PUMP GP-DEF
6031668|PUMP GP-WA
6072611|CONTROL GP
6187079|HEAD GP-CY
6255917|SUSP GP-PE
0S1585|BOLT-PC
1G8878|FILTER
1H9696|RING
1J6472|RING
1J6740|BEARING
1N3574|CYL BLK G
1P0436|GASKET
1P3703|SEAL
1P3704|SEAL
1R0716|FILTER A
1R0739|FILTER AS
1R0749|FILTER
1R0750|FILTER
1R0751|FILTER AS
1R0762|FILTER A-F
1R1807|FILTER A
1R1808|FILTER A
1S4295|GASKET
1S6595|GASKET
1U5470|PRESSURE G
1U8846|GASKET MAKER
1W4879|CORE A
1W5009|CRANKSHAFT
1W6473|COMPRESSOR G
1W9771|CRANKSHAFT
20R0849|INJ GP FUE
20R4179|INJ GP FUE
20R8575|HEAD AS-CO
2A4429|LOCK
2J3506|NUT-PC
2J3507|NUT-PC
2M9780|SEAL O RING
2N2765|BOLT
2N2766|LOCK NUT
2S4078|SEAL
2S5926|VALVE
2W4088|CRANKSHAFT
2W6587|CORE A
2W6593|CORE A
2W9978|CORE AS.
3B8489|FITTING
3D2824|SEAL O RING
3E7577|ALTERNATOR G
3G4768|PUMP G
3G5868|PUMP G
3J1907|SEAL
3J7354|SEAL O RING
3K0360|SEAL
3K9770|NUT-PC
3P1465|SPRING
3P7958|PUMP GRPGE
3S9643|SEAL
3T1446|(see details)
3T7897|PUMP G
3T8098|PUMP G
3W6144|HUB
3W6551|SHAFT
3W7515|CYLINDER A
4J0520|SEAL O RING
4J0522|SEAL-O-RING
4J0524|SEAL-O-RING
4J5267|SEAL-O-RING
4J7533|SEAL O RING
4N1101|PUMP G
4N6765|HEAD A D343
4N7692|CRANKSHAFT A
4N7693|CRANKSHAFT A
4P2942|CAMSHAFT KIT
4P5638|PUMP GP
4P8730|TURBO GP
4P9075|INJECTOR
4W0255|SPIDER A
4W4980|CORE GRP
4W5056|CORE G
4W5405|CORE GRP
4W5477|PUMP G
4W9822|CORE G
5F3106|SEAL-O-RING
5G9660|GUARD A
5H6734|SEAL O RING
5J4773|BOLT
5K9090|SEAL O RING
5M2894|WASHER-PC
5N5692|ALTERNATOR G
5P0505|CONE BEARI
5P1076|WASHER
5P1948|CONE
5P1949|CUP
5P5678|M SEAL STK
5P8245|WASHER-PC
5P8247|WASHER-PC
5P8248|WASHER-PC
5P8250|WASHER-PC
6E3524|PUMP G
6E5024|CYLIND
6E6477|CARTRIDG
6G5533|(see details)
6I1346|PUMP G
6N0957|CORE A RAD
6N1030|PUMP G OIL
6N7960|CARTRIDGE
6N9294|ALTERNATOR G
6R4385|WHEEL A
6T6147|PUMP GP
6V0444|BEARING A
6V5839|WASHER
6V8397|SEAL
6V8398|SEAL O RING
6V9746|SEAL O RING
6W9744|SEAT G-BAS
6Y6712|PUMP G
6Y8764|PUMP
7C0145|CORE A
7C1772|PUMP GP
7C3039|CORE AS
7C3372|MOTOR G
7E7739|COMPRESSOR G
7G1958|SLEEVE WEA
7H3607|NUT
7K9205|SEAL
7M8485|SEAL
7N0110|CORE AS-OC
7N0165|CORE A OIL C
7N0718|SWITCH A
7N3486|MANIFOLD
7N4651|TURBO G
7N7748|TURBO G
7S7400|PUMP G
7T2731|PUMP G
7T2732|PUMP G
7T5417|BOGIE A
7T8001|SPINDLE
7V8702|CYLINDER G
7W0443|MOUNT A
7W0491|CORE A
7W1713|CORE GP
7W2203|HEAD GP
7W2243|HEAD A 3412
7W2326|FILTER A
7W5455|CORE A
7X7700|CAP AS-FUE
7Y1508|MUFFLER
8E2748|HUB
8E2837|SHAFT
8E2900|SHAFT PI
8E6709|PUMP G
8E6758|CONNECTO
8E7569|CASE
8H9789|BEARING
8J0498|PUMP G
8J6155|(see details)
8J6730|PUMP GRP
8M4432|SEAL O RING
8N1187|HEAD A 3306
8N1188|CYL HEAD GRP
8N6796|HEAD GRP S
8N7005|NOZZLE A
8R7036|SPIDER G
8S7717|MANIFOLD
8T3282|WASHER-PC
8T4121|WASHER-ZC
8T4122|WASHER-ZC
8T4123|WASHER-ZC
8T4133|NUT-ZC
8T4139|BOLT-ZC
8T4223|WASHER-ZC
8T4224|WASHER-ZC
8T4896|WASHER-ZC
8W1751|BRACKET A
8X0573|PIN
8Y6671|GUARD AS
9G7641|SWITCH G
9G8638|GEAR
9G9175|CARRIER
9G9180|HUB
9H0846|SEAL O RING
9M1974|WASHER-PC
9P6912|PIN
9P7390|DISC A
9P8517|CASE
9R7710|(see details)
9S8752|NUT-PC
9T5977|MOTOR G
9T7468|PUMP G
9T8346|PUMP GP
9U9558|BEARING
9V0206|CYLINDER G
9W1723|PUMP G
9W7095|CONE
9W9310|PUMP G
`;
  const offRoadCatalogRows=offRoadCatalogText.trim().split('\n').map(line=>{const [sku,...name]=line.split('|');return {sku:sku.trim(),description:name.join('|').trim()}}).filter(x=>x.sku&&x.description);
  const classifyOffRoadPart=(d)=>{
   const x=String(d).toUpperCase();
   if(/FILTER|ELEMENT FU/.test(x))return ['فیلترها','سیستم فیلتراسیون و قطعات فیلتر','./assets/product-filter.jpg'];
   if(/GASKET|SEAL|RING/.test(x))return ['قطعات آب‌بندی','واشر، اورینگ و کاسه‌نمد','./assets/cat-engine.jpg'];
   if(/WASHER|BOLT|NUT|STUD|FITTING|SPRING/.test(x))return ['اتصالات و یراق‌آلات','پیچ، مهره، واشر و اتصالات','./assets/cat-loader.jpg'];
   if(/ALTERNATOR|SENSOR|SWITCH|MONITOR|DISPLAY|REGULATOR|MOTOR GP-ELE|A.C CONDEN/.test(x))return ['قطعات برقی','استارت، دینام و کنترل الکترونیکی','./assets/product-alternator.jpg'];
   if(/BOGIE|IDLER|WHEEL|RIM|SPINDLE|DRIVE GP|BAR GP|FRAME|SUSP|HUB|GUARD|CARRIER|RECOIL|TRACK/.test(x))return ['قطعات زیربندی','چرخ، رولیک، شاسی و انتقال قدرت','./assets/product-roller.jpg'];
   if(/VALVE|PUMP|MANIFOLD|CYL|ACTUATOR|ACCUMULATO|PRESSURE|CONTROL|STEERING|CARTRIDG/.test(x))return ['قطعات هیدرولیک','پمپ، شیر، سیلندر و کنترل','./assets/cat-hydraulic.jpg'];
   if(/TURBO|CAMSHAFT|CRANKSHAFT|HEAD|INJECTOR|INJ GP|LINER|PISTON|CYLINDER|COMPRESSOR|RADIATOR|MUFFLER|MOTOR|CORE|PAN OIL/.test(x))return ['قطعات موتور','موتور، توربو، سرسیلندر و سوخت‌رسانی','./assets/cat-engine.jpg'];
   if(/BEARING|CONE|GEAR|SHAFT|PINION|COUPLING|GEAR SET|PIN AS|PIN$/.test(x))return ['قطعات انتقال قدرت','بلبرینگ، دنده و اجزای انتقال نیرو','./assets/product-pump.jpg'];
   return ['قطعات عمومی','قطعات عمومی ماشین‌آلات کاترپیلار','./assets/cat-loader.jpg'];
  };

  const priceReferences=offRoadPriceRows.map((r,i)=>({id:9100000+i,kind:'PRODUCT',sourceUrl:'https://offroadeq.com/parts/'+r[0].replace(/-/g,''),sku:r[0],name:r[1]+' · '+r[0],brand:'Caterpillar',category:'قطعات کاترپیلار',technicalGroup:'قطعات موتور و ماشین‌آلات',machine_model:'نیازمند تطبیق سریال و آرایش',description:r[4]+'. تطبیق شماره سریال و پیکربندی دستگاه پیش از سفارش الزامی است.',applicationType:'UNVERIFIED',applicationEvidence:'کاربری/سازگاری در این رکورد قیمت تأیید نشده است.',price:0,price_irr:null,stock:0,image:'',priceReference:{source:r[5]||'Off Road Equipment',basis:r[7]||'OEM List Price',amount:r[2],currency:r[8]||'USD',amootAmount:r[3],amootCurrency:'USD',factor:1.65,inventory:r[4],observedAt:'2026-11-24',sourceUrl:r[6]||('https://offroadeq.com/parts/'+r[0].replace(/-/g,''))}}));
  const offRoadCatalogProducts=offRoadCatalogRows.map((r,i)=>{const [category,technicalGroup,image]=classifyOffRoadPart(r.description);const price=offRoadPriceRows.find(x=>x[0].replace(/[^A-Z0-9]/g,'')===r.sku.replace(/[^A-Z0-9]/g,''));const sku=r.sku;return {id:9200000+i,kind:'PRODUCT',sourceUrl:'https://www.offroadeq.com/parts/'+sku.replace(/-/g,''),sku,name:(r.description==='(see details)'?'قطعه کاترپیلار':r.description)+' · '+sku,brand:'Caterpillar',category,technicalGroup,machine_model:'نیازمند تطبیق سریال و آرایش',description:'این قطعه در فهرست عمومی قطعات محبوب Off Road Equipment درج شده است. وضعیت موجودی و شرایط دقیق کالا باید از تأمین‌کننده استعلام شود؛ تطبیق شماره سریال و پیکربندی دستگاه پیش از سفارش الزامی است.',applicationType:'UNVERIFIED',applicationEvidence:'کاربری دریایی/خشکی از فهرست عمومی قابل احراز نیست.',price:0,price_irr:null,stock:0,image,priceReference:price?{source:price[5]||'Off Road Equipment',sourceUrl:price[6]||('https://www.offroadeq.com/parts/'+sku.replace(/-/g,'')),basis:price[7]||'OEM List Price',amount:price[2],currency:price[8]||'USD',amootAmount:price[3],amootCurrency:'USD',factor:1.65,inventory:price[4],observedAt:'2026-11-24'}:null}}); 
  const allOffRoad=[...priceReferences.map(r=>{const [category,technicalGroup,image]=classifyOffRoadPart(r.name);return {...r,category,technicalGroup,image}}),...offRoadCatalogProducts];
  const offRoadUnique=[...new Map(allOffRoad.map(r=>[String(r.sku).toUpperCase().replace(/[^A-Z0-9]/g,''),r])).values()];
  const combined=[...supplierMapped,...offRoadUnique.filter(r=>!supplierMapped.some(p=>String(p.sku).toUpperCase().replace(/[^A-Z0-9]/g,'')===r.sku.toUpperCase().replace(/[^A-Z0-9]/g,'')))];
  // Homepage filter-group priority: direct image assets linked from each exact Cat part page.
  const verifiedHomepageCatImages={
   '2S4078':'https://caterpillar.scene7.com/is/image/Caterpillar/CM20210628-e18fa-b62a8',
   '1J6472':'https://caterpillar.scene7.com/is/image/Caterpillar/C823316',
   '1P3703':'https://caterpillar.scene7.com/is/image/Caterpillar/CM20210622-14cc3-e5df9',
   '2J3506':'https://caterpillar.scene7.com/is/image/Caterpillar/CM20220308-06f20-8033d'
  };
  const homepageReady=combined.map(p=>{const key=String(p.sku||'').toUpperCase().replace(/[^A-Z0-9]/g,'');const image=verifiedHomepageCatImages[key];return image?{...p,image,imageUrl:image}:p});
  if(typeof window.setApiProducts==='function'){window.setApiProducts(homepageReady);window.renderFeaturedProducts?.();oldLoadProducts?.();}
  else oldLoadProducts?.();
 }catch(e){
  const cached=(()=>{try{return JSON.parse(localStorage.getItem('amoot_github_pages_v1')||'{}')}catch{return {}}})();
  if(cached.catalog_source==='server')oldLoadProducts?.();
  else{if(typeof window.setApiProducts==='function')window.setApiProducts([]);const meta=document.querySelector('#catalogMeta');if(meta)meta.textContent='دریافت محصولات از سرور ناموفق بود؛ لطفاً اتصال را بررسی کنید.';}
 }};
 if(base)window.loadProducts?.();
 async function renderMarineEngineDirectory(){
  const host=document.querySelector('#marineEngineGrid');if(!host)return;
  try{
   const data=await api('/api/marine-engines',{auth:false}),rows=data.items||[];
   const groups=[
    ['PROPULSION','موتورهای پیشران دریایی'],
    ['HIGH_PERFORMANCE','پیشران دریایی پرقدرت'],
    ['GENERATOR_SET','موتورهای ژنراتور دریایی'],
    ['AUXILIARY','موتورهای کمکی دریایی']
   ];
   host.innerHTML=groups.map(([key,label])=>{
    const models=rows.filter(x=>x.applicationGroup===key);
    return '<section class="marine-engine-group"><h3>'+label+' <small>· '+models.length+' مدل</small></h3><div class="marine-model-chips">'+models.map(x=>'<a class="marine-model-chip" href="'+escHtml(x.sourceUrl)+'" target="_blank" rel="noopener"><b>'+escHtml(x.modelName)+'</b><span>کاربری دریایی</span></a>').join('')+'</div></section>';
   }).join('');
  }catch(e){host.innerHTML='<div class="notice">فهرست موتورهای دریایی از سرور دریافت نشد: '+escHtml(e.message)+'</div>'}
 }
 renderMarineEngineDirectory();

 window.customerOrders=async u=>{
  const el=document.querySelector('#customerContent');if(!el)return;el.innerHTML='<h3>سفارش‌های من</h3><div class="empty-state">در حال دریافت سفارش‌ها از سرور...</div>';
  try{const data=await api('/api/orders');el.innerHTML='<h3>سفارش‌های من ('+data.items.length+')</h3>'+(data.items.length?'<div class="customer-list">'+data.items.map(o=>'<article><b>'+escHtml(o.orderNumber)+' · '+Number(o.totalIrr).toLocaleString('fa-IR')+' ریال</b><small>'+new Date(o.createdAt).toLocaleString('fa-IR')+' · '+escHtml(o.status)+'</small><small>'+o.items.map(i=>escHtml(i.nameSnapshot)+' × '+Number(i.quantity)).join('، ')+'</small></article>').join('')+'</div>':'<div class="empty-state">هنوز سفارشی ثبت نکرده‌اید.</div>')}
  catch(e){el.innerHTML='<div class="empty-state">'+e.message+'</div>'}
 };
})();
