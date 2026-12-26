// Experimental single-jump analysis. Coach must confirm suggested frames.
// MediaPipe Tasks Vision is downloaded only on request; video stays on device.
const vpVisionBase='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
let vpPosePromise=null;
async function vpPose(){
 if(!vpPosePromise)vpPosePromise=(async()=>{
  const {PoseLandmarker,FilesetResolver}=await import(vpVisionBase+'/vision_bundle.mjs');
  const files=await FilesetResolver.forVisionTasks(vpVisionBase+'/wasm');
  return await PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',delegate:'CPU'},runningMode:'VIDEO',numPoses:1});
 })().catch(e=>{vpPosePromise=null;throw e});
 return vpPosePromise;
}
function vpSeek(v,t){return new Promise((resolve,reject)=>{
 if(Math.abs(v.currentTime-t)<0.0001&&!v.seeking)return resolve();
 const done=()=>{clearTimeout(timer);v.removeEventListener('seeked',done);resolve()};
 const timer=setTimeout(()=>{v.removeEventListener('seeked',done);reject(Error('seek timeout'))},5000);
 v.addEventListener('seeked',done,{once:true});v.currentTime=t;
})}
function vpDetectFlight(samples){
 // Image-space feet: estimate standing floor from first 0.3 s, then find one airborne interval.
 const initial=samples.filter(s=>s.t<=.30&&s.foot!=null);
 if(initial.length<4)throw Error('ابتدای فیلم باید بازیکن ایستاده و پاها کاملاً دیده شوند.');
 const median=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)];
 const floor=median(initial.map(s=>s.foot)), scale=median(initial.map(s=>s.body));
 if(!(scale>.15))throw Error('تمام بدن باید در تصویر باشد.');
 const threshold=Math.max(.008,scale*.025);
 const airborne=s=>s.foot!=null&&floor-s.foot>threshold;
 let runs=[],start=-1;
 for(let i=0;i<samples.length;i++){
  if(airborne(samples[i])){if(start<0)start=i}
  else if(start>=0){if(i-start>=3)runs.push([start,i]);start=-1}
 }
 if(runs.length!==1)throw Error('یک پرش واضح با فرود کامل پیدا نشد؛ فریم‌ها را دستی انتخاب کنید.');
 const [a,b]=runs[0];
 if(a<2||b>=samples.length-1||samples[a-1].foot==null||samples[b].foot==null)throw Error('تماس زمین قابل تشخیص نیست.');
 const take=(samples[a-1].t+samples[a].t)/2,land=(samples[b-1].t+samples[b].t)/2;
 return {take,land};
}
function vpInstallAuto(){
 const vid=$('vid');if(!vid||$('autoJump'))return;
 const panel=document.createElement('div');panel.className='card';panel.innerHTML=`<b>تحلیل خودکار آزمایشی پرش</b><p class="hint">فیلم ثابت، نمای جانبی، تمام بدن و پاها مشخص؛ ابتدای فیلم حداقل نیم ثانیه ایستاده، فقط یک پرش و سپس ایستادن. برای CMJ و SJ؛ نه Drop Jump.</p><button id="autoJump" type="button">تشخیص پرش از ویدئو</button><p class="hint" id="autoMsg" role="status">نتیجه پیشنهادی است؛ قبل از ثبت بررسی کنید. نیازمند اینترنت برای بارگیری مدل.</p>`;
 vid.insertAdjacentElement('afterend',panel);
 $('autoJump').onclick=async()=>{
  const btn=$('autoJump'),msg=$('autoMsg'),v=vid;
  if(!v.src||!Number.isFinite(v.duration)||v.duration<.6){msg.textContent='ابتدا ویدئوی کوتاه پرش را انتخاب کنید.';return}
  if($('test').value==='Drop Jump'){msg.textContent='برای Drop Jump فعلاً از انتخاب دستی استفاده کنید.';return}
  const src=v.src,slow=Number($('slow').value)||1;
  btn.disabled=true;v.pause();msg.textContent='در حال بارگیری مدل…';
  try{
   const pose=await vpPose();if(!v.isConnected||v.src!==src)throw Error('ویدئو تغییر کرد.');
   const samples=[],step=1/30,end=Math.min(v.duration-.02,8);
   if(v.duration>8)throw Error('ویدئو را به یک پرش کوتاه حداکثر ۸ ثانیه محدود کنید.');
   let stamp=performance.now();
   for(let t=0;t<=end;t+=step){
    if(!v.isConnected||v.src!==src)throw Error('ویدئو تغییر کرد.');
    msg.textContent='در حال تحلیل… '+Math.round(t/end*100)+'٪';
    await vpSeek(v,t);stamp=Math.max(stamp+1,performance.now());
    const p=pose.detectForVideo(v,stamp).landmarks?.[0];
    let foot=null,body=null;
    if(p&&[27,28,29,30,31,32,11,12,23,24].every(i=>(p[i].visibility??0)>.55)){
     foot=Math.max(...[27,28,29,30,31,32].map(i=>p[i].y));
     body=Math.abs(foot-(p[11].y+p[12].y)/2);
    }
    samples.push({t,foot,body});
   }
   const {take,land}=vpDetectFlight(samples),flight=(land-take)*1000/slow;
   if(flight<100||flight>1200)throw Error('زمان پرواز نامعتبر است؛ دستی بررسی کنید.');
   $('flight').value=Math.round(flight);
   const h=9.81*(flight/1000)**2/8*100;
   msg.textContent=`پیشنهاد: ${h.toFixed(1)} cm، زمان پرواز ${flight.toFixed(0)} ms. زمان جدا شدن و فرود را در ویدئو بررسی و سپس ثبت کنید.`;
   await vpSeek(v,take);
  }catch(e){msg.textContent='تحلیل انجام نشد: '+e.message+'؛ از روش دستی استفاده کنید.'}
  finally{btn.disabled=false}
 };
}
const vpAutoRender=render;
render=function(){vpAutoRender();vpInstallAuto()};
