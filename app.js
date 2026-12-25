const KEY="vp2", ROLE={admin:"مدیر",coach:"مربی",athlete:"ورزشکار"}, TESTS=["CMJ","SJ","Drop Jump","تک‌پا راست","تک‌پا چپ"];
let db=JSON.parse(localStorage.getItem(KEY)||'{"users":[],"jumps":[]}'), me=null, open=null, edit=null, fails=0, wait=0;
const $=i=>document.getElementById(i), say=t=>$("msg").textContent=t;
const esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
const save=()=>localStorage.setItem(KEY,JSON.stringify(db));
const digits=s=>s.trim().replace(/[۰-۹٠-٩]/g,d=>d.charCodeAt(0)&15).replace("٫",".");
const hash=async s=>[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)))].join(".");
const opts=(a,f)=>a.map(x=>`<option value="${f?x.id:x}">${esc(f?x.name:x)}</option>`).join("");
const userForm=extra=>`${extra||""}<input id="nm" placeholder="نام"><input id="pin" type="password" inputmode="numeric" placeholder="رمز (حداقل ۴ رقم)"><button id="add">افزودن</button>`;

async function addUser(role,coach){
  const name=$("nm").value.trim(), pin=digits($("pin").value);
  if(!name||pin.length<4) return say("نام و رمز حداقل ۴ رقمی لازم است.");
  if(db.users.some(u=>u.name===name)) return say("این نام قبلا ثبت شده.");
  const id=Date.now(); db.users.push({id,name,role,coach,pin:await hash(id+pin)}); save(); render(); say("ساخته شد.");
}
function results(id){
  const js=db.jumps.filter(j=>j.a===id).reverse(), best={};
  js.forEach(j=>best[j.test]=Math.max(best[j.test]||0,j.h));
  const r=best[TESTS[3]], l=best[TESTS[4]];
  return Object.entries(best).map(([t,h])=>`<div class="card">🏆 بهترین ${t}: ${h.toFixed(1)} cm</div>`).join("")
   +(r&&l?`<div class="card">اختلاف دو پا: ${(Math.abs(r-l)/Math.max(r,l)*100).toFixed(1)}٪</div>`:"")
   +(js.map(j=>`<div class="card">${j.day}، ${j.test}، ${j.h.toFixed(1)} cm${j.rsi?`، RSI ${j.rsi.toFixed(2)}`:""}${me.role==="athlete"?"":`<button class="q" data-j="${db.jumps.indexOf(j)}">حذف پرش</button>`}</div>`).join("")||"<p>هنوز پرشی ثبت نشده.</p>");
}
const jumpForm=()=>`<select id="test">${opts(TESTS)}</select>
<label>ضبط مستقیم ویدئو<input id="camera" type="file" accept="video/*" capture="environment"></label><label>انتخاب از گالری<input id="file" type="file" accept="video/*"></label><video id="vid" playsinline muted preload="auto"></video>
<div class="line" dir="ltr">${[-33,-4,4,33].map(n=>`<button class="q" data-s="${n}">${n}ms</button>`).join("")}</div>
<select id="slow"><option value="1">سرعت واقعی</option><option value="4">آهسته ۴ برابر</option><option value="8">آهسته ۸ برابر</option></select>
<div class="line"><button class="q" data-m="0">تماس (Drop)</button><button class="q" data-m="1">جدا شدن</button><button class="q" data-m="2">فرود</button></div>
<input id="flight" inputmode="decimal" placeholder="زمان پرواز (ms)"><input id="contact" inputmode="decimal" placeholder="زمان تماس (فقط Drop Jump)">
<button id="rec">ثبت پرش</button>`;

function overview(){
  const admin=me.role==="admin";
  const athletes=db.users.filter(u=>u.role==="athlete"&&(admin||u.coach===me.id));
  const ids=new Set(athletes.map(u=>u.id));
  const jumps=db.jumps.filter(j=>ids.has(j.a));
  const cmj=jumps.filter(j=>j.test==="CMJ");
  const best=cmj.length?Math.max(...cmj.map(j=>j.h)).toFixed(1):"—";
  const avg=cmj.length?(cmj.reduce((s,j)=>s+j.h,0)/cmj.length).toFixed(1):"—";
  const metric=(label,value,unit="")=>`<div class="metric"><span>${label}</span><strong dir="ltr">${value} <small>${unit}</small></strong></div>`;
  return `<section class="overview"><div class="eyebrow">PERFORMANCE OVERVIEW</div><h2>نمای کلی ${admin?"مدیریت":"تیم"}</h2><div class="metrics">${metric("ورزشکاران",athletes.length)}${metric("تعداد تست‌ها",jumps.length)}${metric("بهترین CMJ",best,"cm")}${metric("میانگین CMJ",avg,"cm")}</div><p class="hint">میانگین بر اساس رکوردهای ثبت‌شده CMJ است.</p></section>`;
}
function render(){
  say(""); const app=$("app"); document.body.classList.toggle("signed-in",!!me);
  if(!db.users.length){ app.innerHTML="<h2>ساخت حساب مدیر</h2>"+userForm()+'<p>بازیابی پشتیبان:</p><input id="load" type="file">'; }
  else if(!me){ app.innerHTML=`<h2>ورود</h2><select id="u">${opts(db.users,true)}</select><input id="pw" type="password" inputmode="numeric" placeholder="رمز"><button id="in">ورود</button>`; }
  else{
    let h=`<div class="account"><div><small>حساب کاربری</small><br><b>${esc(me.name)}</b> <span class="tag">${ROLE[me.role]}</span></div><div class="line"><button class="q" id="menuToggle" aria-label="منو" aria-expanded="false">⋮</button><button class="q" id="out">خروج</button></div></div>`;
    if(typeof tabContent==="function" && page==="home" && !open && !edit) h+=tabContent();
    else if(me.role==="athlete") h+=(typeof pageContent==="function" && page!=="home" ? pageContent(false) : results(me.id));
    else if(edit){
      h+=`<h2>ویرایش ${ROLE[edit.role]}</h2><input id="en" value="${esc(edit.name)}"><input id="ep" type="password" inputmode="numeric" placeholder="رمز جدید (خالی = بدون تغییر)">`
       +(me.role==="admin"&&edit.role==="athlete"?`<select id="ec">${opts(db.users.filter(u=>u.role==="coach"),true)}</select>`:"")
       +'<button id="ok">ذخیره</button><button class="q" id="cancel">انصراف</button>';
    }
    else if(open){ h+=`<button class="q" id="back">بازگشت</button><h2>${esc(open.name)}</h2>${jumpForm()}${results(open.id)}`; }
    else{
      const admin=me.role==="admin", list=db.users.filter(u=>admin?u.role!=="admin":u.coach===me.id);
      const coaches=db.users.filter(u=>u.role==="coach");
      if(typeof pageContent==="function" && page!=="home"){
      if(page==='export'&&admin) h+='<h2>خروجی داده‌ها</h2><button id="exportCsv">دانلود CSV</button>';
      else if(page==='backup'&&admin) h+='<h2>پشتیبان‌گیری و بازیابی</h2><p>پشتیبان شامل حساب‌ها و رکوردهاست. آن را خصوصی نگه دارید.</p><button id="backup">دانلود پشتیبان JSON</button><label>بازیابی پشتیبان<input id="restore" type="file" accept=".json,application/json"></label>';
      else h+=pageContent(admin); app.innerHTML=h; bind(); return;}
      h+=overview();
      h+=`<h2>${admin?"افزودن کاربر":"افزودن ورزشکار"}</h2>`+userForm(admin?`<select id="role"><option value="coach">مربی</option><option value="athlete">ورزشکار</option></select><select id="coach"><option value="">مربی ورزشکار</option>${opts(coaches,true)}</select>`:"")
       +list.map(u=>`<div class="card">${esc(u.name)} (${ROLE[u.role]})${admin?"":`<button class="q" data-o="${u.id}">ثبت و نتایج</button>`}<div class="line"><button class="q" data-e="${u.id}">ویرایش</button><button class="q" data-d="${u.id}">حذف</button></div></div>`).join("");
      if(admin) h+='<button id="backup">دانلود پشتیبان</button>';
    }
    app.innerHTML=h;
  }
  bind();
}
function bind(){
  if(typeof bindMenu==="function") bindMenu();
  if(typeof bindTabs==="function") bindTabs();
  const on=(i,f,e="onclick")=>{ if($(i)) $(i)[e]=f };
  on("add",()=>{
    if(!db.users.length) return addUser("admin");
    if(me.role==="coach") return addUser("athlete",me.id);
    const role=$("role").value, c=Number($("coach").value);
    if(role==="athlete"&&!c) return say("برای ورزشکار، مربی را انتخاب کنید.");
    addUser(role,role==="athlete"?c:null);
  });
  on("in",async()=>{
    if(Date.now()<wait) return say("کمی بعد دوباره امتحان کنید.");
    const u=db.users.find(x=>x.id==$("u").value);
    if(await hash(u.id+digits($("pw").value))===u.pin){me=u;fails=0;render()}
    else{ if(++fails>=5){wait=Date.now()+60000;fails=0} say("رمز اشتباه است.") }
  });
  on("out",()=>{me=open=edit=null;if(typeof page!=="undefined")page="home";render()}); on("back",()=>{open=null;render()});
  document.querySelectorAll("[data-o]").forEach(b=>b.onclick=()=>{open=db.users.find(u=>u.id==b.dataset.o);render()});
  const find=id=>db.users.find(u=>u.id==id), all=(q,f)=>document.querySelectorAll(q).forEach(b=>b.onclick=()=>f(b.dataset));
  all("[data-e]",d=>{edit=find(d.e);render();if($("ec"))$("ec").value=edit.coach});
  all("[data-d]",d=>{
    const u=find(d.d);
    if(db.users.some(x=>x.coach===u.id)) return say("اول ورزشکاران این مربی را به مربی دیگر بدهید یا حذف کنید.");
    if(!confirm(`${u.name} و همه پرش‌هایش حذف شود؟`)) return;
    db.users=db.users.filter(x=>x!==u); db.jumps=db.jumps.filter(j=>j.a!==u.id); save(); render();
  });
  all("[data-j]",d=>{ if(confirm("این پرش حذف شود؟")){db.jumps.splice(Number(d.j),1);save();render()} });
  on("cancel",()=>{edit=null;render()});
  on("ok",async()=>{
    const name=$("en").value.trim(), pin=digits($("ep").value);
    if(!name) return say("نام را بنویسید.");
    if(db.users.some(u=>u!==edit&&u.name===name)) return say("این نام قبلا ثبت شده.");
    if(pin&&pin.length<4) return say("رمز حداقل ۴ رقم باشد.");
    edit.name=name; if(pin) edit.pin=await hash(edit.id+pin);
    if($("ec")) edit.coach=Number($("ec").value);
    save(); edit=null; render(); say("ذخیره شد.");
  });
  on("backup",()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(db)]));a.download="volley-backup.json";a.click()});
  on("load",async e=>{try{const d=JSON.parse(await e.target.files[0].text());if(!Array.isArray(d.users)||!Array.isArray(d.jumps))throw 0;db=d;save();render()}catch{say("فایل پشتیبان درست نیست.")}},"onchange");
  if(!$("vid")) return;
  const v=$("vid"); let t=0, m=[];
  const watch=(_,x)=>{ if(x) t=x.mediaTime; v.requestVideoFrameCallback(watch) }; watch();
  v.onseeked=()=>say(`زمان فریم: ${t.toFixed(3)}`);
  let videoUrl=null;
  const loadVideo=e=>{const file=e.target.files[0];if(!file)return;m=[];t=0;$("flight").value="";$("contact").value="";if(videoUrl)URL.revokeObjectURL(videoUrl);videoUrl=URL.createObjectURL(file);v.onloadeddata=()=>v.currentTime=.001;v.src=videoUrl;};
  $("file").onchange=loadVideo;$("camera").onchange=loadVideo;
  document.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>v.currentTime+=b.dataset.s/1000);
  const calc=()=>{const ms=(a,b)=>Math.round((m[b]-m[a])*1000/$("slow").value);
    if(m[1]>=0&&m[2]>=0) $("flight").value=ms(1,2); if(m[0]>=0&&m[1]>=0) $("contact").value=ms(0,1)};
  document.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{m[b.dataset.m]=t;calc();say(`علامت خورد: ${t.toFixed(3)}`)});
  $("slow").onchange=calc;
  $("rec").onclick=()=>{
    const test=$("test").value, f=Number(digits($("flight").value)), c=Number(digits($("contact").value)), dj=test===TESTS[2];
    if(!(f>=100&&f<=1200)) return say("زمان پرواز: ۱۰۰ تا ۱۲۰۰.");
    if(dj&&!(c>=50&&c<=3000)) return say("زمان تماس: ۵۰ تا ۳۰۰۰.");
    const h=9.81*(f/1000)**2/8*100;
    db.jumps.push({a:open.id,test,f,c:dj?c:null,h,rsi:dj?h/100/(c/1000):null,day:new Date().toLocaleDateString("fa-IR")});
    save(); render(); say(`ثبت شد: ${h.toFixed(1)} cm`);
  };
}
if("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js?v=10");
render();
