// Test library and coach workspace. Uses the existing vp2 data model.
TESTS.push('CMJ Free Arms');
const originalTabContent=tabContent, originalBindTabs=bindTabs;
const categories=[
 {id:'vertical',icon:'↗',title:'پرش عمودی',sub:'Vertical Jump',items:[['CMJ','CMJ'],['Drop Jump','Drop Jump'],['SJ','SJ'],['CMJ Free Arms','CMJ Free Arms']]},
 {id:'single',icon:'⇄',title:'پرش تک‌پا',sub:'Single Leg Jump',items:[['تک‌پا راست','تک‌پا راست'],['تک‌پا چپ','تک‌پا چپ']]},
 {id:'fv',icon:'▥',title:'پروفایل نیرو–سرعت',sub:'Force–Velocity Profile'},
 {id:'speed',icon:'»',title:'سرعت و چابکی',sub:'Speed & Agility'},
 {id:'mobility',icon:'◇',title:'دامنه حرکتی',sub:'Mobility'}
];
let expanded='', rankingTest='CMJ';
function ranking(athletes){
 const ranked=athletes.map(u=>({u,best:Math.max(0,...db.jumps.filter(j=>j.a===u.id&&j.test===rankingTest).map(j=>j.h))})).filter(x=>x.best>0).sort((a,b)=>b.best-a.best);
 return ranked.map((x,i)=>`<div class="rankrow"><span class="ranknum">${i+1}</span><b>${esc(x.u.name)}</b><span dir="ltr">${x.best.toFixed(1)} cm</span></div>`).join('')||'<p class="hint">برای این آزمون رکوردی ثبت نشده است.</p>';
}
function teamWorkspace(athletes){
 const admin=me.role==='admin';
 return `<div class="eyebrow">COACH WORKSPACE</div><h2>${admin?'مدیریت تیم‌ها':'پنل مربی'}</h2><div class="coach-actions"><button class="q" data-go="athletes">مدیریت ورزشکاران</button><button class="q" data-go="charts">نمودار عملکرد</button>${admin?'<button class="q" data-go="coaches">مدیریت مربیان</button>':''}</div><h2>ورزشکاران تیم</h2>`+
 (athletes.map(u=>{const js=db.jumps.filter(j=>j.a===u.id),cmj=js.filter(j=>j.test==='CMJ'),r=js.filter(j=>j.test==='تک‌پا راست'),l=js.filter(j=>j.test==='تک‌پا چپ');let asym='—';if(r.length&&l.length){const a=Math.max(...r.map(j=>j.h)),b=Math.max(...l.map(j=>j.h));if(Math.max(a,b)>0)asym=(Math.abs(a-b)/Math.max(a,b)*100).toFixed(1)+'٪'}return `<div class="card athletecard"><b>${esc(u.name)}</b><div class="mini-metrics"><span>تعداد آزمون: ${js.length}</span><span>بهترین CMJ: ${cmj.length?Math.max(...cmj.map(j=>j.h)).toFixed(1)+' cm':'—'}</span><span>اختلاف دو پا: ${asym}</span></div><button class="q" data-o="${u.id}">پروفایل و ثبت آزمون</button></div>`}).join('')||'<p class="hint">ورزشکاری ثبت نشده است.</p>')+
 `<h2>رتبه‌بندی تیم</h2><label for="rankTest">نوع آزمون</label><select id="rankTest">${opts(TESTS).replace(`value="${esc(rankingTest)}"`,`value="${esc(rankingTest)}" selected`)}</select><div id="rankList">${ranking(athletes)}</div>`;
}
tabContent=function(){
 if(!me)return '';
 if(tab==='teams'&&me.role!=='athlete')return teamWorkspace(visibleAthletes());
 if(tab!=='tests'||me.role==='athlete')return originalTabContent();
 return `<div class="eyebrow">TEST LIBRARY</div><h2>کتابخانه آزمون‌ها</h2><p class="hint">دسته آزمون را باز کنید و نوع پرش را انتخاب کنید.</p>`+categories.map(c=>`<div class="category"><button class="category-head" data-cat="${c.id}" aria-expanded="${expanded===c.id}"><span class="cat-icon">${c.icon}</span><span class="cat-title">${c.title}<small>${c.sub}</small></span><span class="cat-arrow">${expanded===c.id?'⌄':'‹'}</span></button>${expanded===c.id?(c.items?`<div class="cat-items">${c.items.map(([label,value])=>`<button class="q" data-choose="${esc(value)}">${esc(label)} <span>‹</span></button>`).join('')}${c.id==='single'?'<button class="q" data-go="charts">مشاهده نمودار عملکرد</button>':''}</div>`:'<p class="hint cat-items">این بخش در حال توسعه است و هنوز آزمون قابل ثبت ندارد.</p>'):''}</div>`).join('');
};
function chooseAthlete(test){
 chosenTest=test;
 const list=visibleAthletes();
 const dialog=document.createElement('dialog');dialog.className='sheet';
 dialog.innerHTML=`<div class="sheet-handle"></div><h2>انتخاب ورزشکار</h2><p class="hint">${esc(test)}</p>${list.map(u=>`<button class="q" data-pick="${u.id}">${esc(u.name)}</button>`).join('')||'<p>ابتدا ورزشکار اضافه کنید.</p>'}<button class="q" data-close>انصراف</button>`;
 document.body.append(dialog);dialog.addEventListener('close',()=>dialog.remove());
 dialog.querySelector('[data-close]').onclick=()=>dialog.close();
 dialog.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{open=list.find(u=>u.id==b.dataset.pick);dialog.close();render();window.scrollTo(0,0)});
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 dialog.showModal();
}
bindTabs=function(){
 originalBindTabs();
 document.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{expanded=expanded===b.dataset.cat?'':b.dataset.cat;render()});
 document.querySelectorAll('[data-choose]').forEach(b=>b.onclick=()=>chooseAthlete(b.dataset.choose));
 if($('rankTest'))$('rankTest').onchange=e=>{rankingTest=e.target.value;$('rankList').innerHTML=ranking(visibleAthletes())};
};
