// Manual performance measures. Separate from jump records; included in JSON backup.
const metricDefs={
 speed:{title:'سرعت و چابکی',items:[['10m','دوی ۱۰ متر','s'],['505','۵-۰-۵','s'],['x-test','آزمون X اصلاح‌شده','s']]},
 mobility:{title:'دامنه حرکتی',items:[['shoulder-flex','فلکشن شانه','deg'],['ankle-df','دورسی‌فلکشن مچ پا','deg'],['hip-flex','فلکشن لگن','deg'],['sit-reach','نشستن و رسیدن','cm']]},
 fv:{title:'نیرو–سرعت: داده‌های پرش با بار',items:[['loaded-cmj','CMJ با بار','cm']]}
};
const metricUnit={s:'ثانیه',deg:'درجه',cm:'cm'};
const metricRows=()=>Array.isArray(db.metrics)?db.metrics:[];
const metricName=k=>Object.values(metricDefs).flatMap(d=>d.items).find(x=>x[0]===k)?.[1]||k;
function metricVisible(){const ids=new Set(visibleAthletes().map(u=>u.id));return metricRows().filter(m=>ids.has(m.a))}
function metricHistory(id=null){
 const rows=metricVisible().filter(m=>id===null||m.a===id).slice().reverse();
 return rows.map(m=>`<div class="card"><b>${esc(db.users.find(u=>u.id===m.a)?.name||'')}</b><br>${esc(metricName(m.kind))} · <span dir="ltr">${esc(m.value)} ${esc(metricUnit[m.unit]||m.unit)}</span><br><small>${esc(m.side||'')} · ${esc(m.method)} · ${esc(m.day)}${m.load!=null?' · بار خارجی: '+esc(m.load)+' kg':''}</small>${me.role!=='athlete'?`<button class="q" data-mdel="${esc(m.id)}">حذف رکورد</button>`:''}</div>`).join('')||'<p class="hint">هنوز نتیجه‌ای ثبت نشده است.</p>';
}
function metricSheet(group,kind){
 if(!me||me.role==='athlete')return;
 const def=metricDefs[group], item=def?.items.find(x=>x[0]===kind);if(!item)return;
 const list=visibleAthletes();const d=document.createElement('dialog');d.className='sheet';
 const side=group==='mobility'&&kind!=='sit-reach';
 d.innerHTML=`<div class="sheet-handle"></div><h2>${esc(item[1])}</h2><p class="hint">ثبت دستی نتیجه</p>${list.length?`<label>ورزشکار<select id="ma">${opts(list,true)}</select></label>${side?'<label>سمت<select id="ms"><option value="راست">راست</option><option value="چپ">چپ</option></select></label>':''}<label>نتیجه (${metricUnit[item[2]]})<input id="mv" inputmode="decimal" placeholder="عدد نتیجه"></label>${group==='fv'?'<label>بار خارجی (kg)<input id="ml" inputmode="decimal" placeholder="مثلاً ۲۰"></label>':''}<label>روش اندازه‌گیری<select id="mm">${group==='speed'?'<option>کرنومتر دستی</option><option>تایمینگ گیت</option><option>ویدئو</option>':group==='mobility'?'<option>گونیومتر</option><option>موبایل / اینکلینومتر</option><option>ویدئو</option>':'<option>زمان پرواز</option><option>ویدئو</option><option>دستگاه</option>'}</select></label><p class="hint" id="merr" role="status"></p><button id="msave">ثبت نتیجه</button>`:'<p>ابتدا ورزشکار اضافه کنید.</p>'}<button class="q" id="mcancel">انصراف</button>`;
 document.body.append(d);d.addEventListener('close',()=>d.remove());d.querySelector('#mcancel').onclick=()=>d.close();
 d.addEventListener('click',e=>{if(e.target===d)d.close()});
 if(d.querySelector('#msave'))d.querySelector('#msave').onclick=()=>{
  const val=digits(d.querySelector('#mv').value),v=Number(val),load=d.querySelector('#ml'),l=load?Number(digits(load.value)):null;
  if(!val||!Number.isFinite(v)||v<=0||(item[2]==='deg'&&v>360)||(load&&(!load.value.trim()||!Number.isFinite(l)||l<0))){d.querySelector('#merr').textContent='مقدار نتیجه و بار را بررسی کنید.';return}
  const a=Number(d.querySelector('#ma').value);if(!visibleAthletes().some(u=>u.id===a))return;
  if(!Array.isArray(db.metrics))db.metrics=[];
  db.metrics.push({id:Date.now(),a,kind,value:v,unit:item[2],side:d.querySelector('#ms')?.value||'',method:d.querySelector('#mm').value,load:l,day:new Date().toLocaleDateString('fa-IR')});save();d.close();render();say('نتیجه ثبت شد.');
 };
 d.showModal();
}
// Populate previously empty categories, without changing jump calculation.
for(const [group,def] of Object.entries(metricDefs)){
 categories.find(c=>c.id===group).items=def.items.map(([id,label])=>[label,id]);
}
const prevChoose=chooseAthlete;
chooseAthlete=function(test){
 for(const [group,def] of Object.entries(metricDefs)){if(def.items.some(x=>x[0]===test)){metricSheet(group,test);return}}
 prevChoose(test);
};
const prevTab=tabContent;
tabContent=function(){
 let html=prevTab();
 if(me&&tab==='history')html+='<h2>سرعت، دامنه و پرش با بار</h2>'+metricHistory();
 if(me&&tab==='teams'&&me.role!=='athlete')html+=`<h2>آزمون‌های تکمیلی</h2><button class="q" data-mcat="speed">سرعت و چابکی</button><button class="q" data-mcat="mobility">دامنه حرکتی</button><button class="q" data-mcat="fv">داده‌های نیرو–سرعت</button><h2>آخرین نتایج تکمیلی</h2>${metricHistory()}`;
 return html;
};
const prevBind=bindTabs;
bindTabs=function(){
 prevBind();
 document.querySelectorAll('[data-mcat]').forEach(b=>b.onclick=()=>{tab='tests';expanded=b.dataset.mcat;page='home';open=edit=null;render();window.scrollTo(0,0)});
 document.querySelectorAll('[data-mdel]').forEach(b=>b.onclick=()=>{const id=Number(b.dataset.mdel);if(me.role==='athlete'||!metricVisible().some(m=>m.id===id))return;if(confirm('این نتیجه حذف شود؟')){db.metrics=metricRows().filter(m=>m.id!==id);save();render()}});
};
// Add metric history to athlete detail, and remove linked results when deleting an athlete.
const prevRender=render;
render=function(){
 prevRender();
 if(me&&open&&me.role!=='athlete'&&visibleAthletes().some(u=>u.id===open.id)){
  $('app').insertAdjacentHTML('beforeend','<h2>نتایج تکمیلی ورزشکار</h2>'+metricHistory(open.id));
  document.querySelectorAll('[data-mdel]').forEach(b=>b.onclick=()=>{
   const id=Number(b.dataset.mdel);
   if(metricVisible().some(m=>m.id===id)&&confirm('این نتیجه حذف شود؟')){db.metrics=metricRows().filter(m=>m.id!==id);save();render()}
  });
 }
};
