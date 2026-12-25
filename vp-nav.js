// Bottom navigation for signed-in accounts.
let tab='tests', chosenTest='CMJ';
const bottom=document.createElement('nav');bottom.id='bottomNav';bottom.setAttribute('aria-label','ناوبری اصلی');document.body.append(bottom);
const tabs=[['tests','آزمون‌ها','▦'],['history','سوابق','▥'],['teams','تیم‌ها','♟'],['more','بیشتر','•••']];
function drawBottom(){
 bottom.hidden=!me; if(!me)return;
 bottom.innerHTML=tabs.map(([id,label,icon])=>`<button type="button" data-tab="${id}" ${tab===id?'aria-current="page"':''}><span aria-hidden="true">${icon}</span>${label}</button>`).join('');
 bottom.querySelectorAll('button').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;page='home';open=edit=null;menuOpen=false;render();window.scrollTo(0,0)});
}
function visibleAthletes(){return db.users.filter(u=>u.role==='athlete'&&(me.role==='admin'||u.id===me.id||u.coach===me.id))}
function tabContent(){
 const athletes=visibleAthletes();
 if(tab==='tests'){
  if(me.role==='athlete')return '<h2>آزمون‌ها</h2><p class="hint">ثبت آزمون توسط مربی یا مدیر انجام می‌شود.</p>'+results(me.id);
  return `<h2>آزمون‌های عملکردی</h2><p class="hint">نوع آزمون و سپس ورزشکار را انتخاب کنید.</p>`+TESTS.map((t,i)=>`<button class="testrow" data-test="${i}"><span class="testicon">${i<3?'↗':'↔'}</span><span>${esc(t)}</span><span class="arrow">‹</span></button>`).join('');
 }
 if(tab==='history')return '<h2>سوابق و نتایج</h2>'+historyContent(athletes);
 if(tab==='teams'){
  if(me.role==='athlete')return `<h2>پروفایل ورزشکار</h2><div class="card">${esc(me.name)}</div>`;
  return `<h2>تیم و ورزشکاران</h2><button class="q" data-go="athletes">مدیریت ورزشکاران</button>${me.role==='admin'?'<button class="q" data-go="coaches">مدیریت مربیان</button>':''}`+athletes.map(u=>`<div class="card"><b>${esc(u.name)}</b><button class="q" data-o="${u.id}">ثبت و نتایج</button></div>`).join('');
 }
 return `<h2>بیشتر</h2><div class="card"><b>حساب کاربری</b><p>${esc(me.name)} · ${ROLE[me.role]}</p></div><div class="morelinks">${[['charts','نمودار عملکرد'],['help','راهنمای سامانه'],...(me.role==='admin'?[['backup','پشتیبان‌گیری و بازیابی'],['export','خروجی CSV']]:[])].map(([p,l])=>`<button class="q" data-go="${p}">${l} ‹</button>`).join('')}</div>`;
}
function bindTabs(){
 drawBottom();
 document.querySelectorAll('[data-tab]').forEach(()=>{});
 document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{page=b.dataset.go;menuOpen=false;render();window.scrollTo(0,0)});
 document.querySelectorAll('[data-test]').forEach(b=>b.onclick=()=>{
  chosenTest=TESTS[Number(b.dataset.test)];
  const list=visibleAthletes();
  const app=$('app');
  const section=document.createElement('section');section.className='card';section.id='pickAthlete';
  section.innerHTML='<h2>انتخاب ورزشکار</h2><p>'+esc(chosenTest)+'</p>'+(list.map(u=>`<button class="q" data-pick="${u.id}">${esc(u.name)}</button>`).join('')||'<p>ابتدا ورزشکار اضافه کنید.</p>')+'<button class="q" id="closePick">انصراف</button>';
  $('pickAthlete')?.remove();app.append(section);
  section.querySelectorAll('[data-pick]').forEach(x=>x.onclick=()=>{open=list.find(u=>u.id==x.dataset.pick);render()});
  $('closePick').onclick=()=>section.remove();section.scrollIntoView({block:'nearest'});
 });
 if($('vid')&&$('test')&&tab==='tests')$('test').value=chosenTest;
 if($('restore'))$('restore').onchange=async e=>{
  try{const d=JSON.parse(await e.target.files[0].text());if(!Array.isArray(d.users)||!Array.isArray(d.jumps)||!d.users.some(u=>u.role==='admin')||!d.users.every(u=>typeof u.id==='number'&&typeof u.name==='string'&&typeof u.pin==='string')||!d.jumps.every(j=>typeof j.h==='number'&&typeof j.a==='number'))throw 0;
  if(!confirm('بازیابی، اطلاعات فعلی این مرورگر را جایگزین می‌کند. ادامه می‌دهید؟'))return;
  db=d;save();me=open=edit=null;page='home';tab='tests';render();say('پشتیبان بازیابی شد. دوباره وارد شوید.');
  }catch{say('فایل پشتیبان معتبر نیست.')}finally{e.target.value=''}
 };
 if($('exportCsv'))$('exportCsv').onclick=()=>{
  const quote=x=>'"'+String(x??'').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';
  const rows=[['ورزشکار','آزمون','ارتفاع cm','پرواز ms','تماس ms','تاریخ'],...db.jumps.map(j=>[db.users.find(u=>u.id===j.a)?.name,j.test,j.h,j.f,j.c,j.day])];
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(quote).join(',')).join('\n')],{type:'text/csv;charset=utf-8'}));a.download='volley-results.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
 };
}

function historyContent(athletes){
 const ids=new Set(athletes.map(u=>u.id));
 return db.jumps.filter(j=>ids.has(j.a)).slice().reverse().map(j=>`<div class="card"><b>${esc(athletes.find(u=>u.id===j.a)?.name||'')}</b><br>${esc(j.test)} · ${Number(j.h).toFixed(1)} cm<br><small>${esc(j.day)}</small></div>`).join('')||'<p class="hint">هنوز رکوردی ثبت نشده است.</p>';
}
