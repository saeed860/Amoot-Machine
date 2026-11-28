/* AMOOT full-screen administration workspace */
(()=>{
 const TOKEN='amoot_api_token_v1', USER='amoot_api_user_v1';
 const originalShowModal=window.showModal;
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const nav=[
  ['dashboard','▦','داشبورد مدیریتی'],
  ['reports','▤','گزارش‌ها و تحلیل'],
  ['orders','▤','مدیریت سفارش‌ها'],
  ['products','⚙','محصولات و کاتالوگ'],
  ['customers','♙','مدیریت کاربران'],
  ['quotes','▧','استعلام‌ها و درخواست‌ها'],
  ['inventory','▥','دفتر گردش موجودی'],
  ['receipts','＋','رسید ورود انبار'],
  ['lowstock','⚠','هشدار کمبود موجودی']
 ];
 let active='dashboard';
 function user(){try{return JSON.parse(localStorage.getItem(USER)||'{}')}catch{return {}}}
 function shell(){
  document.getElementById('amootAdminWorkspace')?.remove();
  const u=user(),isAdmin=u.role==='ADMIN';
  const root=document.createElement('section');root.id='amootAdminWorkspace';root.dir='rtl';
  root.innerHTML='<aside class="am-admin-sidebar"><div class="am-admin-brand"><img src="./assets/amoot-logo.png" alt=""><div><b>آموت ماشین</b><small>مدیریت یکپارچه</small></div></div><div class="am-admin-profile"><span class="am-admin-avatar">AM</span><div><b>'+esc(u.displayName||u.identifier||'مدیر سیستم')+'</b><small>'+(isAdmin?'مدیر کل':'اپراتور')+'</small></div></div><nav class="am-admin-nav">'+nav.filter(n=>isAdmin||!['customers','inventory','receipts','lowstock'].includes(n[0])).map(n=>'<button type="button" data-admin-tab="'+n[0]+'"><i>'+n[1]+'</i><span>'+n[2]+'</span><b>‹</b></button>').join('')+'</nav><div class="am-admin-sidefoot"><span class="am-live-dot"></span> اتصال امن به سرور</div></aside><main class="am-admin-main"><header class="am-admin-top"><div><button class="am-admin-menu" id="amAdminMenu">☰</button><div><small>AMOOT MACHINE / CONTROL CENTER</small><h1 id="amAdminTitle">نمای کلی و تحلیل</h1></div></div><div class="am-admin-top-actions"><span class="am-admin-role">'+(isAdmin?'ADMIN':'OPERATOR')+'</span><button type="button" id="amAdminRefresh">↻ بروزرسانی</button><a href="./index.html" target="_blank" rel="noopener">مشاهده فروشگاه ↗</a><button type="button" class="am-admin-logout" id="amAdminLogout">خروج</button></div></header><section class="am-admin-content" id="amootAdminContent"><div class="am-admin-loading">در حال بارگذاری پنل مدیریت…</div></section></main>';
  document.body.appendChild(root);document.body.classList.add('am-admin-open');
  root.querySelectorAll('[data-admin-tab]').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.adminTab)));
  root.querySelector('#amAdminRefresh').onclick=()=>navigate(active);
  root.querySelector('#amAdminMenu').onclick=()=>root.classList.toggle('am-sidebar-open');
  root.querySelector('#amAdminLogout').onclick=()=>{localStorage.removeItem(TOKEN);localStorage.removeItem(USER);root.remove();document.body.classList.remove('am-admin-open');window.openAdmin()};
  window.showModal=(html)=>{const host=document.getElementById('amootAdminContent');if(host){host.innerHTML=html;host.scrollTop=0}else originalShowModal(html)};
  navigate('dashboard');
 }
 const titles={dashboard:'داشبورد مدیریتی',reports:'گزارش‌ها و تحلیل',orders:'مدیریت سفارش‌ها',products:'محصولات و کاتالوگ',customers:'مدیریت کاربران',quotes:'استعلام‌ها و درخواست‌ها',inventory:'دفتر گردش موجودی',receipts:'رسید ورود انبار',lowstock:'هشدار کمبود موجودی'};
 async function navigate(tab){
  active=tab;const root=document.getElementById('amootAdminWorkspace');if(!root)return;
  root.querySelector('#amAdminTitle').textContent=titles[tab]||'مدیریت';
  root.querySelectorAll('[data-admin-tab]').forEach(b=>b.classList.toggle('active',b.dataset.adminTab===tab));
  root.classList.remove('am-sidebar-open');
  const host=root.querySelector('#amootAdminContent');host.innerHTML='<div class="am-admin-loading"><span></span> در حال دریافت اطلاعات از سرور…</div>';
  try{
   if(tab==='dashboard')await window.renderAdminDashboard();
   if(tab==='reports')await window.renderAdminReports('30d');
   if(tab==='orders')await window.renderAdminOrders();
   if(tab==='products')await window.renderAdminProducts();
   if(tab==='customers')await window.renderAdminCustomers();
   if(tab==='quotes')await window.renderAdminQuotes();
   if(tab==='inventory')await window.renderAdminInventoryMovements();
   if(tab==='receipts')await window.renderAdminReceipts();
   if(tab==='lowstock')await window.renderAdminLowStock();
  }catch(e){host.innerHTML='<div class="am-admin-error"><b>بارگذاری این بخش ناموفق بود</b><p>'+esc(e.message)+'</p><button onclick="window.amootAdminNavigate(\''+tab+'\')">تلاش مجدد</button></div>'}
  finally{if(host.querySelector('.am-admin-loading'))host.innerHTML='<div class="am-admin-error"><b>دریافت اطلاعات تکمیل نشد</b><p>این بخش نتیجه‌ای از سرور دریافت نکرد. نشست را بررسی کنید و دوباره تلاش کنید.</p><button onclick="window.amootAdminNavigate(\''+tab+'\')">تلاش مجدد</button></div>'}
 }

 window.renderAdminDashboard=async()=>{
  const host=document.getElementById('amootAdminContent');if(!host)return;
  const d=await window.amootApi('/api/admin/analytics?range=30d');
  const t=d.totals||{},fmt=n=>Number(n||0).toLocaleString('fa-IR'),money=n=>fmt(n)+' ریال';
  const kpi=(label,value,sub,icon)=>'<article class="am-kpi"><span class="am-kpi-icon">'+icon+'</span><div><small>'+label+'</small><strong>'+value+'</strong><em>'+sub+'</em></div></article>';
  const max=Math.max(1,...(d.daily||[]).map(x=>Number(x.pageViews||0)+Number(x.productViews||0)));
  const bars=(d.daily||[]).slice(-14).map(x=>'<div class="am-chart-col" title="'+x.date+' · '+fmt(x.pageViews+x.productViews)+'"><i style="height:'+Math.max(3,((Number(x.pageViews||0)+Number(x.productViews||0))/max)*100)+'%"></i><small>'+String(x.date).slice(8)+'</small></div>').join('');
  const list=(items,key,label)=>items?.length?items.slice(0,6).map(x=>'<div class="am-rank-row"><span>'+esc(x[key]||'نامشخص')+'</span><b>'+fmt(x[label]||0)+'</b></div>').join(''):'<p class="am-empty">هنوز داده‌ای ثبت نشده است.</p>';
  host.innerHTML='<div class="am-dashboard-intro"><div><span class="am-eyebrow">AMOOT MACHINE · CONTROL CENTER</span><h2>سلام، '+esc(user().displayName||'مدیر آموت')+'</h2><p>نمای زنده عملکرد فروشگاه، کاتالوگ و عملیات انبار</p></div><div class="am-dashboard-date">آخرین بروزرسانی<br><b>'+new Date(d.generatedAt||Date.now()).toLocaleString("fa-IR")+'</b></div></div>'+
  '<div class="am-kpi-grid">'+kpi('کل محصولات فروشگاه',fmt(t.products),'فعال: '+fmt(t.activeProducts),'▦')+kpi('کاتالوگ قطعات',fmt(t.partNumbers),'قطعات فعال: '+fmt(t.activePartNumbers),'⚙')+kpi('بازدید صفحات',fmt(t.pageViews),'بازدید قطعات: '+fmt(t.productViews),'◉')+kpi('بازدیدکنندگان یکتا',fmt(t.uniqueVisitors),'جستجوها: '+fmt(t.searches),'♙')+kpi('سفارش‌ها',fmt(t.orders),'ارزش سفارش‌ها: '+money(t.orderValueIrr),'▤')+kpi('استعلام‌ها',fmt(t.quotes),'درخواست‌های ثبت‌شده','▧')+kpi('کالاهای کم‌موجود',fmt(t.lowStockProducts),'نیازمند بررسی انبار','⚠')+kpi('دسته‌بندی محصولات',fmt(t.productCategories),'گروه‌های فعال','▥')+'</div>'+
  '<div class="am-dashboard-grid"><section class="am-panel am-traffic"><div class="am-panel-head"><div><h3>روند بازدید ۱۴ روز اخیر</h3><small>بازدید صفحات و محصولات · ۳۰ روز اخیر</small></div><button class="am-link-btn" onclick="window.amootAdminNavigate(\'reports\')">گزارش کامل ←</button></div><div class="am-chart">'+(bars||'<p class="am-empty">داده بازدید کافی نیست.</p>')+'</div><div class="am-chart-legend"><span><i></i> بازدید ثبت‌شده</span></div></section>'+
  '<section class="am-panel"><div class="am-panel-head"><h3>پربازدیدترین قطعات</h3></div>'+list(d.topProducts,'name','views')+'</section>'+
  '<section class="am-panel"><div class="am-panel-head"><h3>جستجوهای پرتکرار</h3></div>'+list(d.topSearches,'query','count')+'</section>'+
  '<section class="am-panel"><div class="am-panel-head"><h3>دسته‌بندی‌های برتر</h3></div>'+list(d.productCategories,'name','count')+'</section></div>'+
  '<section class="am-panel am-quick-tools"><div class="am-panel-head"><div><h3>ابزارهای سریع مدیریت</h3><small>دسترسی مستقیم به عملیات روزانه</small></div></div><div class="am-tool-grid"><button onclick="window.amootAdminNavigate(\'products\')"><b>▦</b><span>مدیریت محصولات</span><small>ویرایش، قیمت و ورود Excel</small></button><button onclick="window.amootAdminNavigate(\'orders\')"><b>▤</b><span>مدیریت سفارش‌ها</span><small>وضعیت و رهگیری ارسال</small></button><button onclick="window.amootAdminNavigate(\'customers\')"><b>♙</b><span>مدیریت مشتریان</span><small>حساب‌ها و اطلاعات کاربران</small></button><button onclick="window.amootAdminNavigate(\'quotes\')"><b>▧</b><span>استعلام‌ها</span><small>پیگیری درخواست‌های قیمت</small></button><button onclick="window.amootAdminNavigate(\'inventory\')"><b>▥</b><span>گردش انبار</span><small>سوابق ورود و خروج</small></button><button onclick="window.amootAdminNavigate(\'receipts\')"><b>＋</b><span>ثبت رسید انبار</span><small>افزایش موجودی با سند</small></button><button onclick="window.amootAdminNavigate(\'lowstock\')"><b>⚠</b><span>هشدار موجودی</span><small>کالاهای زیر حد مجاز</small></button><button onclick="window.amootAdminNavigate(\'reports\')"><b>◫</b><span>گزارش‌های تحلیلی</span><small>عملکرد فروشگاه و جستجو</small></button></div></section>';
 };
 window.renderAdminReports=async(range='30d')=>{
  const host=document.getElementById('amootAdminContent');if(!host)return;
  host.innerHTML='<div class="am-admin-loading"><span></span> در حال دریافت گزارش‌ها…</div>';
  const d=await window.amootApi('/api/admin/analytics?range='+encodeURIComponent(range)),t=d.totals||{},fmt=n=>Number(n||0).toLocaleString('fa-IR');
  host.innerHTML='<div class="am-dashboard-intro"><div><span class="am-eyebrow">BUSINESS INTELLIGENCE</span><h2>گزارش‌ها و تحلیل عملکرد</h2><p>آمار مستخرج از رویدادها و داده‌های واقعی سامانه</p></div><select class="am-range-select" onchange="window.renderAdminReports(this.value)"><option value="7d" '+(range==='7d'?'selected':'')+'>۷ روز اخیر</option><option value="30d" '+(range==='30d'?'selected':'')+'>۳۰ روز اخیر</option><option value="90d" '+(range==='90d'?'selected':'')+'>۹۰ روز اخیر</option><option value="365d" '+(range==='365d'?'selected':'')+'>یک سال اخیر</option></select></div>'+
  '<div class="am-kpi-grid">'+[['بازدید صفحات',t.pageViews],['بازدید قطعات',t.productViews],['جستجوها',t.searches],['بازدیدکنندگان یکتا',t.uniqueVisitors],['سفارش‌ها',t.orders],['استعلام‌ها',t.quotes],['کل محصولات',t.products],['قطعات کاتالوگ',t.partNumbers]].map(x=>'<article class="am-kpi"><div><small>'+x[0]+'</small><strong>'+fmt(x[1])+'</strong></div></article>').join('')+'</div>'+
  '<div class="am-dashboard-grid"><section class="am-panel"><div class="am-panel-head"><h3>پربازدیدترین قطعات</h3></div>'+((d.topProducts||[]).map(x=>'<div class="am-rank-row"><span>'+esc(x.name)+' <small dir="ltr">'+esc(x.sku)+'</small></span><b>'+fmt(x.views)+'</b></div>').join('')||'<p class="am-empty">داده‌ای وجود ندارد.</p>')+'</section><section class="am-panel"><div class="am-panel-head"><h3>عبارت‌های جستجوی پرتکرار</h3></div>'+((d.topSearches||[]).map(x=>'<div class="am-rank-row"><span>'+esc(x.query)+'</span><b>'+fmt(x.count)+'</b></div>').join('')||'<p class="am-empty">داده‌ای وجود ندارد.</p>')+'</section><section class="am-panel"><div class="am-panel-head"><h3>وضعیت سفارش‌ها</h3></div>'+Object.entries(d.orderStatus||{}).map(([k,v])=>'<div class="am-rank-row"><span>'+esc(k)+'</span><b>'+fmt(v)+'</b></div>').join('')+'</section><section class="am-panel"><div class="am-panel-head"><h3>گروه‌های کاتالوگ</h3></div>'+((d.partGroups||[]).map(x=>'<div class="am-rank-row"><span>'+esc(x.name)+'</span><b>'+fmt(x.count)+'</b></div>').join('')||'<p class="am-empty">داده‌ای وجود ندارد.</p>')+'</section></div>'+
  (d.cappedEvents?'<p class="am-report-note">توجه: برای این بازه، تعداد رویدادهای نمایش‌داده‌شده به سقف ۱۰٬۰۰۰ رسیده است.</p>':'');
 };

 window.amootAdminNavigate=navigate;
 window.openAdmin=async()=>{
  const token=localStorage.getItem(TOKEN);
  if(token&&['ADMIN','OPERATOR'].includes(user().role)){
   try{
    const verified=await window.amootApi('/api/me');
    if(!['ADMIN','OPERATOR'].includes(verified.role))throw new Error('این حساب مجوز مدیریت ندارد.');
    localStorage.setItem(USER,JSON.stringify(verified));
    shell();return;
   }catch(error){localStorage.removeItem(TOKEN);localStorage.removeItem(USER)}
  }
  originalShowModal('<div class="auth-box"><div class="auth-brand"><b>AMOOT MACHINE</b><small>ورود امن به مرکز مدیریت</small></div><div class="notice">دسترسی مدیریت فقط برای حساب‌های دارای نقش ADMIN یا OPERATOR فعال است.</div><form id="amootFullAdminLogin"><div class="field"><label>ایمیل یا شناسه مدیر</label><input name="identifier" autocomplete="username" required></div><div class="field"><label>رمز عبور</label><input name="password" type="password" autocomplete="current-password" required></div><button class="btn yellow" type="submit">ورود به مرکز مدیریت</button><p id="amAdminLoginError" class="auth-foot"></p></form></div>');
  document.querySelector('#amootFullAdminLogin').onsubmit=async e=>{e.preventDefault();const form=e.currentTarget,btn=form.querySelector('button'),msg=form.querySelector('#amAdminLoginError'),d=Object.fromEntries(new FormData(form));btn.disabled=true;msg.textContent='در حال احراز هویت…';try{const r=await window.amootApi('/api/auth/login',{method:'POST',auth:false,body:d});if(!['ADMIN','OPERATOR'].includes(r.user.role))throw Error('این حساب مجوز مدیریت ندارد.');localStorage.setItem(TOKEN,r.token);localStorage.setItem(USER,JSON.stringify(r.user));document.getElementById('modal')?.classList.remove('open');shell()}catch(err){msg.textContent=err.message;btn.disabled=false}}
 };
 window.closeAdminWorkspace=()=>{document.getElementById('amootAdminWorkspace')?.remove();document.body.classList.remove('am-admin-open');window.showModal=originalShowModal};
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.getElementById('amootAdminWorkspace'))window.closeAdminWorkspace()});
})();