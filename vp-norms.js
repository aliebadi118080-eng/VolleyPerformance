// Reference values, not universal standards. Grbic et al. 2026, Table 2 (boys).
// [mean, SD], ages 10–18. X = modified X test, SR = sit-and-reach, feet at 10 cm.
const vpNormData={
 'x-test':[[10.56,.82],[9.53,.89],[9.32,.91],[8.73,.78],[8.52,.83],[8.25,.76],[8,.77],[7.60,.64],[7.61,.59]],
 'sit-reach':[[10.51,5.33],[11.38,6.13],[9.76,5.70],[11.16,7.04],[13.37,8.57],[14.82,9.97],[16.90,8.36],[19.92,7.38],[21.70,8.19]]
};
let vpNormAge=15,vpNormConfirmed=false;
const vpNormUrl='https://doi.org/10.1186/s13102-026-01617-9';
function vpNormPanel(kind,rows){
 const id=kind.startsWith('metric:')?kind.slice(7):'',data=vpNormData[id];if(!data||!rows.length)return '';
 const [mean,sd]=data[vpNormAge-10],v=rows[rows.length-1].v,lower=id==='x-test',z=(lower?mean-v:v-mean)/sd;
 const label=z< -1?'پایین‌تر از بازه معمول نمونه':z>1?'بالاتر از بازه معمول نمونه':'در بازه میانگین ± یک انحراف معیار';
 return `<section class="card"><h3>مقایسه با مرجع پژوهشی</h3><p class="hint">مرجع پسران والیبالیست ۱۰ تا ۱۸ سال؛ نه استاندارد جهانی قطعی.</p><label>سن بازیکن در زمان آزمون<select id="normAge">${Array.from({length:9},(_,i)=>i+10).map(a=>`<option ${a===vpNormAge?'selected':''}>${a}</option>`).join('')}</select></label><label><input id="normConfirm" type="checkbox" ${vpNormConfirmed?'checked':''}> بازیکن پسر است و پروتکل دقیقاً مطابق مرجع اجرا شده است.</label><p class="hint">${id==='x-test'?'مربع ۴٫۵ متری، مسیر X اصلاح‌شده، کرنومتر دستی، بهترین دو تلاش.':'نشستن و رسیدن با محل پا روی درجه ۱۰ سانتی‌متر، بهترین دو تلاش.'}</p>${vpNormConfirmed?`<div class="mini-metrics"><span>میانگین مرجع: ${mean.toFixed(2)}</span><span>SD: ${sd.toFixed(2)}</span><span>نتیجه: ${v.toFixed(2)}</span></div><p><b>${label}</b></p><p>نمره استاندارد جهت‌دار: <b dir="ltr">${z.toFixed(2)}</b> (مثبت یعنی عملکرد بهتر نسبت به میانگین نمونه)</p><p class="hint">بازه ±۱ SD صرفاً توصیفی است؛ تشخیص یا الزام تمرینی نیست.</p>`:'<p class="hint">برای نمایش مقایسه، سن و تطابق پروتکل را تأیید کنید.</p>'}<a href="${vpNormUrl}" target="_blank" rel="noopener">منبع: Grbić et al., 2026</a></section>`;
}
const vpNormProgress=progressPage;
progressPage=function(){const html=vpNormProgress();const rows=progressRows(progressAthlete,progressKind).filter(r=>Number.isFinite(r.v));return html+vpNormPanel(progressKind,rows)};
const vpNormBind=bindMenu;
bindMenu=function(){vpNormBind();if($('normAge'))$('normAge').onchange=e=>{vpNormAge=Number(e.target.value);vpNormConfirmed=false;render()};if($('normConfirm'))$('normConfirm').onchange=e=>{vpNormConfirmed=e.target.checked;render()};
 if($('pa'))$('pa').addEventListener('change',()=>{vpNormConfirmed=false});
 if($('pk'))$('pk').addEventListener('change',()=>{vpNormConfirmed=false});
};
