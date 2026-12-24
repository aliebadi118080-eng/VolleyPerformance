let page='home', menuOpen=false;
const pages=[['home','خانه'],['tests','آزمون‌ها و رکوردها'],['charts','نمودار عملکرد'],['athletes','ورزشکاران'],['coaches','مربیان'],['backup','پشتیبان‌گیری'],['help','راهنما و پشتیبانی']];
const nav=document.getElementById('nav');
function allowed(){return pages.filter(([p])=>me&&(me.role==='admin'||(me.role==='coach'&&!['coaches','backup'].includes(p))||(me.role==='athlete'&&['home','tests','charts','help'].includes(p))))}
function bindMenu(){
 nav.hidden=!me||!menuOpen;
 if(!me){page='home';menuOpen=false;return}
 const t=document.getElementById('menuToggle');if(t){t.setAttribute('aria-expanded',String(menuOpen));t.onclick=()=>{menuOpen=!menuOpen;bindMenu()}}
 nav.innerHTML=allowed().map(([p,label])=>`<button class="q ${page===p?'active':''}" data-page="${p}">${label}</button>`).join('');
 nav.querySelectorAll('button').forEach(b=>b.onclick=()=>{page=b.dataset.page;menuOpen=false;open=edit=null;render()});
}
function pageContent(admin){
 const athletes=db.users.filter(u=>u.role==='athlete'&&(admin||u.id===me.id||u.coach===me.id));
 const ids=new Set(athletes.map(u=>u.id));const jumps=db.jumps.filter(j=>ids.has(j.a));
 const name=id=>esc(db.users.find(u=>u.id===id)?.name||'');
 if(page==='help')return '<h2>راهنما و پشتیبانی</h2><div class="card">از منو وارد ورزشکاران شوید. برای ثبت آزمون، ورزشکار را انتخاب کنید. فیلم را بارگذاری کنید، لحظه جدا شدن و فرود را مشخص کرده و رکورد را ثبت کنید.</div><p class="hint">اطلاعات در مرورگر همین دستگاه ذخیره می‌شود. از پنل مدیر پشتیبان بگیرید.</p>';
 if(page==='backup'&&admin)return '<h2>پشتیبان‌گیری</h2><p>فایل پشتیبان شامل حساب‌ها و رکوردهاست. آن را خصوصی نگه دارید.</p><button id="backup">دانلود پشتیبان</button>';
 if(page==='tests')return '<h2>آزمون‌ها و رکوردها</h2>'+(jumps.slice().reverse().map(j=>`<div class="card"><b>${name(j.a)}</b> · ${esc(j.test)}<br>${j.h.toFixed(1)} cm · ${esc(j.day)}</div>`).join('')||'<p>رکوردی ثبت نشده.</p>');
 if(page==='charts'){
 const cmj=jumps.filter(j=>j.test==='CMJ');const max=Math.max(1,...cmj.map(j=>j.h));
 return '<h2>نمودار رکوردهای CMJ</h2><p class="hint">هر نوار یک رکورد ثبت‌شده است؛ مقیاس نسبت به بیشترین رکورد.</p>'+(cmj.map(j=>`<div class="card">${name(j.a)} · ${j.h.toFixed(1)} cm<div class="bar"><i style="width:${Math.max(0,Math.min(100,j.h/max*100))}%"></i></div></div>`).join('')||'<p>رکوردی نیست.</p>');
 }
 if(page==='athletes'||page==='coaches'){
 const role=page==='coaches'?'coach':'athlete';const list=db.users.filter(u=>u.role===role&&(admin||u.coach===me.id));
 let form='';if(me.role!=='athlete'){
 if(admin&&role==='athlete')form=userForm(`<select id="role" hidden><option value="athlete">ورزشکار</option></select><select id="coach"><option value="">مربی ورزشکار</option>${opts(db.users.filter(u=>u.role==='coach'),true)}</select>`);
 else if(admin)form=userForm('<select id="role" hidden><option value="coach">مربی</option></select><select id="coach" hidden><option value=""></option></select>');
 else form=userForm('');}
 return `<h2>${role==='coach'?'مربیان':'ورزشکاران'}</h2>${form}`+list.map(u=>`<div class="card"><b>${esc(u.name)}</b>${role==='athlete'?`<button class="q" data-o="${u.id}">ثبت و نتایج</button>`:''}<div class="line"><button class="q" data-e="${u.id}">ویرایش</button><button class="q" data-d="${u.id}">حذف</button></div></div>`).join('');
 }
 return overview();
}
const hero=document.getElementById('hero');
const photos=[6203515,6203564,6203571,15741339];let slide=0;
const url=id=>`https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1400`;
const dots=document.getElementById('dots');
function showSlide(n){slide=n;hero.style.backgroundImage=`linear-gradient(0deg,rgba(6,16,30,.9),rgba(8,20,35,.12) 85%),url('${url(photos[n])}')`;dots.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))}
photos.forEach((id,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',`تصویر ${i+1}`);b.onclick=()=>showSlide(i);dots.append(b)});showSlide(0);
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setInterval(()=>{if(!document.hidden)showSlide((slide+1)%photos.length)},5000);
bindMenu();
