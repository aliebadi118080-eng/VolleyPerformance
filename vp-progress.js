// Local performance dashboard. Records are shown in stored order (not sorted by Persian date strings).
let progressAthlete=null,progressKind='jump:CMJ';
const basePageContent=pageContent;
function progressRows(a,k){
 if(k.startsWith('jump:'))return db.jumps.filter(j=>j.a===a&&j.test===k.slice(5)).map(j=>({v:Number(j.h),day:j.day,unit:'cm'}));
 return metricRows().filter(m=>m.a===a&&m.kind===k.slice(7)).map(m=>({v:Number(m.value),day:m.day,unit:metricUnit[m.unit]||m.unit,side:m.side||'',method:m.method||''}));
}
function progressPage(){
 const athletes=visibleAthletes();
 if(!athletes.some(u=>u.id===progressAthlete))progressAthlete=athletes[0]?.id??null;
 const kinds=[...TESTS.map(t=>['jump:'+t,t]),...Object.values(metricDefs).flatMap(d=>d.items.map(([id,label])=>['metric:'+id,label]))];
 if(!kinds.some(x=>x[0]===progressKind))progressKind=kinds[0][0];
 const rows=progressRows(progressAthlete,progressKind).filter(r=>Number.isFinite(r.v));
 const sel=`<label>ورزشکار<select id="pa">${athletes.map(u=>`<option value="${u.id}" ${u.id===progressAthlete?'selected':''}>${esc(u.name)}</option>`).join('')}</select></label><label>آزمون<select id="pk">${kinds.map(([k,n])=>`<option value="${esc(k)}" ${k===progressKind?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`;
 let h='<h2>داشبورد پیشرفت</h2>'+sel;
 if(!rows.length)return h+'<p class="hint">برای این ورزشکار و آزمون هنوز رکوردی ثبت نشده است.</p>';
 const first=rows[0],last=rows[rows.length-1],delta=last.v-first.v;
 const max=Math.max(1,...rows.map(r=>r.v));
 const n=rows.length, width=Math.max(280,n*62), step=width/n;
 const fmt=v=>Number(v.toFixed(2)).toString();
 const chart=`<svg viewBox="0 0 ${width+42} 190" style="min-width:${width+42}px;width:100%;height:190px" role="img" aria-label="نمودار رکوردها به ترتیب ثبت">${[0,.25,.5,.75,1].map(f=>`<line x1="38" x2="${width+38}" y1="${150-f*120}" y2="${150-f*120}" stroke="#8195ab" opacity=".35" stroke-dasharray="3 4"/><text x="33" y="${154-f*120}" fill="currentColor" text-anchor="end" font-size="10">${fmt(max*f)}</text>`).join('')}${rows.map((r,i)=>{const x=38+step*(i+.5),bw=Math.min(36,step*.65),bh=Math.max(0,r.v/max*120);return `<rect x="${x-bw/2}" y="${150-bh}" width="${bw}" height="${bh}" rx="4" fill="${i===n-1?'#48c5fa':'#537ea8'}"/><text x="${x}" y="${144-bh}" text-anchor="middle" fill="currentColor" font-size="12">${fmt(r.v)}</text><text x="${x}" y="170" text-anchor="middle" fill="currentColor" font-size="11">${i+1}</text>`}).join('')}</svg>`;
 h+=`<div class="card"><div class="mini-metrics"><span>اولین: ${fmt(first.v)}</span><span>آخرین: ${fmt(last.v)}</span><span>تغییر: ${delta>0?'+':''}${fmt(delta)}</span></div><p class="hint">واحد: ${esc(last.unit)} · نوبت‌های ثبت‌شده: ${n}</p><div style="overflow-x:auto;direction:ltr">${chart}</div></div><h3>جدول سوابق</h3><div style="overflow-x:auto"><table class="progress-table"><thead><tr><th>نوبت</th><th>تاریخ</th><th>نتیجه</th><th>تغییر</th></tr></thead><tbody>${rows.map((r,i)=>`<tr><td>${i+1}</td><td>${esc(r.day||'')}</td><td>${fmt(r.v)} ${esc(r.unit)}</td><td>${i?((r.v-rows[i-1].v)>0?'+':'')+fmt(r.v-rows[i-1].v):'مبنا'}</td></tr>`).join('')}</tbody></table></div><p class="hint">تغییر عددی است، نه لزوماً پیشرفت. در آزمون‌های زمانی معمولاً زمان کمتر بهتر است. روش و شرایط آزمون باید یکسان باشند.</p>`;
 return h;
}
pageContent=function(admin){if(page==='charts'&&me)return progressPage();return basePageContent(admin)};
const progressBind=bindMenu;
bindMenu=function(){progressBind();if(me&&page==='charts'){
 const a=$('pa'),k=$('pk');if(a)a.onchange=()=>{progressAthlete=Number(a.value);render()};if(k)k.onchange=()=>{progressKind=k.value;render()};
}};
