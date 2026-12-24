// Role filter for the existing local accounts. This is a UI selector, not authentication.
let roleFilter='';
function enhanceLogin(){
 const select=document.getElementById('u');
 if(!select || document.getElementById('roleChoices')) return;
 const users=db.users, available=['admin','coach','athlete'].filter(r=>users.some(u=>u.role===r));
 if(!available.includes(roleFilter)) roleFilter=available[0]||'';
 const wrap=document.createElement('div');wrap.id='roleChoices';wrap.className='roles';
 const labels={admin:'مدیر',coach:'مربی',athlete:'ورزشکار'};
 function apply(){
  select.replaceChildren(...users.filter(u=>u.role===roleFilter).map(u=>new Option(u.name,u.id)));
  [...wrap.children].forEach(b=>{b.classList.toggle('selected',b.dataset.role===roleFilter);b.setAttribute('aria-pressed',String(b.dataset.role===roleFilter))});
 }
 available.forEach(r=>{const b=document.createElement('button');b.type='button';b.dataset.role=r;b.textContent=labels[r];b.onclick=()=>{roleFilter=r;apply();document.getElementById('pw').value=''};wrap.append(b)});
 select.before(wrap);apply();
}
new MutationObserver(enhanceLogin).observe(document.getElementById('app'),{childList:true});enhanceLogin();
