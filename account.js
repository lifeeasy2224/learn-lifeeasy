/* Life Easy course: save progress with an emailed code (Bethra course-progress function). */
(function(){
'use strict';
var FN='https://czreiquyyepzqfimrycl.supabase.co/functions/v1/course-progress';
var LS=window.localStorage;
function get(k,d){try{var v=JSON.parse(LS.getItem(k)||'null');return v==null?d:v}catch(e){return d}}
function put(k,v){try{LS.setItem(k,JSON.stringify(v))}catch(e){}}
function api(body,keep){return fetch(FN,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),keepalive:!!keep}).then(function(r){return r.json().then(function(j){j._s=r.status;return j},function(){return {error:'net',_s:r.status}})},function(){return {error:'net'}})}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var ERR={wait:'انتظر دقيقة ثم اطلب رمزاً جديداً.',too_many:'طلبت رموزاً كثيرة. جرّب بعد ساعة.',busy:'الخدمة مشغولة الآن. جرّب بعد قليل.',bad_email:'تأكّد من البريد الإلكتروني.',
  wrong_code:'الرمز غير صحيح.',expired:'انتهت صلاحية الرمز. اطلب رمزاً جديداً.',too_many_tries:'محاولات كثيرة. اطلب رمزاً جديداً.',send_failed:'تعذّر إرسال الرمز. حاول مرة أخرى.',net:'تعذّر الاتصال. تأكّد من الإنترنت وحاول مرة أخرى.'};
function msg(j){return ERR[j.error]||'حدث خطأ. حاول مرة أخرى.'}

/* ---- merge local and saved progress ---- */
function empty(v){return v==null||v===''||(typeof v==='object'&&Object.keys(v).length===0)}
function mergeObj(L,S){ // keep local unless empty; OR booleans in done/s/q
  var out=Object.assign({},S||{},L||{});
  Object.keys(S||{}).forEach(function(k){
    var l=(L||{})[k],s=S[k];
    if(empty(l))out[k]=s;
    else if(k==='done'||k==='s'||k==='chk'){out[k]=Object.assign({},s,l);Object.keys(s||{}).forEach(function(x){if(s[x])out[k][x]=true})}
    else if(k==='q'){out[k]=Object.assign({},s,l);Object.keys(s||{}).forEach(function(x){out[k][x]=Object.assign({},s[x],l[x]||{})})}
    else if(k==='f'){out[k]=Object.assign({},s,l);Object.keys(s||{}).forEach(function(x){if(empty(l[x]))out[k][x]=s[x]})}
    else if(k==='pass'){out[k]=!!(l||s)}
    else if(k==='tries'){out[k]=Math.max(+l||0,+s||0)}
  });
  return out;
}
function same(a,b){return JSON.stringify(a)===JSON.stringify(b)}
function localMod(n){return {answers:get('le-course-m'+n,{}),gate:get('le-gate-m'+n,{})}}
function syncAll(acct,reloadIfChanged){
  return api({action:'load',token:acct.token}).then(function(j){
    if(j._s===401){LS.removeItem('le-acct');return false}
    if(!j.ok)return false;
    var changed=false,saves=[];
    for(var n=1;n<=5;n++){
      var L=localMod(n),S=j.modules[n]||{answers:{},gate:{}};
      var a=mergeObj(L.answers,S.answers),g=mergeObj(L.gate,S.gate);
      if(!same(a,L.answers)||!same(g,L.gate)){if(!empty(a))put('le-course-m'+n,a);if(!empty(g))put('le-gate-m'+n,g);changed=true}
      if((!empty(a)||!empty(g))&&(!same(a,S.answers)||!same(g,S.gate)))saves.push(api({action:'save',token:acct.token,module:n,answers:a,gate:g}));
    }
    return Promise.all(saves).then(function(){
      if(changed&&reloadIfChanged){try{if(!sessionStorage.getItem('le-synced')){sessionStorage.setItem('le-synced','1');location.reload();return true}}catch(e){}}
      return true;
    });
  });
}

/* ---- autosave on module pages ---- */
var MOD=(location.pathname.match(/module-(\d)/)||[])[1];MOD=MOD?+MOD:0;
var last='',synced=false;
function saveNow(keep){var acct=get('le-acct',null);if(!acct||!MOD||!synced)return;var L=localMod(MOD);if(empty(L.answers)&&empty(L.gate))return;var s=JSON.stringify(L);if(s===last)return;last=s;
  api({action:'save',token:acct.token,module:MOD,answers:L.answers,gate:L.gate},keep).then(function(j){if(j._s===401){LS.removeItem('le-acct');status()}else if(!j.ok)last=''})}
var t=null;function soon(){clearTimeout(t);t=setTimeout(saveNow,1500)}
document.addEventListener('input',soon);document.addEventListener('change',soon);document.addEventListener('click',soon);
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')saveNow(true)});

/* ---- status line for signed-in learners ---- */
function status(){
  var old=document.querySelector('.g-acct');if(old)old.remove();
  var acct=get('le-acct',null);if(!acct)return;
  var host=document.querySelector('main .wrap')||document.querySelector('main');if(!host)return;
  var d=document.createElement('div');d.className='g-banner g-acct';
  d.innerHTML='<p>تقدّمك محفوظ في حسابك: <b dir="ltr">'+esc(acct.email)+'</b></p><button type="button" class="g-out">خروج</button>';
  host.insertBefore(d,host.firstChild);
  d.querySelector('.g-out').onclick=function(){LS.removeItem('le-acct');d.remove();location.reload()};
}

/* ---- sign-in box ---- */
function start(){
  var ex=document.getElementById('g-login');if(ex){ex.querySelector('input').focus();return}
  var w=document.createElement('div');w.id='g-login';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-labelledby','g-login-h');
  w.style.cssText='position:fixed;inset:0;background:rgba(11,26,30,.55);display:flex;align-items:center;justify-content:center;z-index:50;padding:16px';
  w.innerHTML='<div style="background:var(--card,#fff);color:var(--ink,#13252B);border-radius:16px;max-width:420px;width:100%;padding:22px" dir="rtl">'+
    '<h3 id="g-login-h" style="margin:0 0 8px;font-size:19px">احفظ تقدّمك في بذرة</h3><div id="g-step"></div>'+
    '<p class="fb no" id="g-err" aria-live="polite" style="margin:8px 0 0"></p>'+
    '<button type="button" id="g-close" style="margin-top:10px;background:none;border:0;color:var(--mute,#56666B);cursor:pointer;padding:6px 0">إغلاق</button></div>';
  document.body.appendChild(w);
  var err=w.querySelector('#g-err'),box=w.querySelector('#g-step');
  w.querySelector('#g-close').onclick=function(){w.remove()};
  var inp='display:block;width:100%;min-height:46px;border:1px solid var(--line,#ccc);border-radius:12px;padding:0 12px;margin:8px 0;background:var(--bg,#fff);font:inherit;color:inherit';
  var btn='min-height:44px;padding:0 20px;border-radius:22px;border:0;background:var(--teal,#0F3E4A);color:#F5F3EE;cursor:pointer;font:inherit';
  function step1(v){
    box.innerHTML='<p style="margin:0">اكتب بريدك، ونرسل لك رمزاً من ستة أرقام. إن كان لديك حساب في بذرة فاستخدم بريده نفسه.</p>'+
      '<label for="g-em" style="display:block;margin-top:10px">البريد الإلكتروني</label><input id="g-em" type="email" dir="ltr" autocomplete="email" style="'+inp+'" value="'+esc(v||'')+'"><button type="button" id="g-send" style="'+btn+'">أرسل الرمز</button>';
    var e=box.querySelector('#g-em');e.focus();
    box.querySelector('#g-send').onclick=function(){var em=e.value.trim();err.textContent='';this.disabled=true;var b=this;
      api({action:'request',email:em}).then(function(j){b.disabled=false;if(j.ok)step2(em);else err.textContent=msg(j)})};
  }
  function step2(em){
    box.innerHTML='<p style="margin:0">أرسلنا الرمز إلى <b dir="ltr">'+esc(em)+'</b>. اكتبه هنا (قد يصل إلى مجلد الرسائل غير المرغوبة).</p>'+
      '<label for="g-code" style="display:block;margin-top:10px">الرمز</label><input id="g-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" dir="ltr" style="'+inp+';letter-spacing:6px;text-align:center"><button type="button" id="g-ok" style="'+btn+'">تأكيد</button> '+
      '<button type="button" id="g-again" style="background:none;border:0;color:var(--aqua,#5E9196);cursor:pointer;font:inherit;padding:10px">أرسل رمزاً جديداً</button>';
    var c=box.querySelector('#g-code');c.focus();
    box.querySelector('#g-again').onclick=function(){err.textContent='';api({action:'request',email:em}).then(function(j){err.className='fb '+(j.ok?'ok':'no');err.textContent=j.ok?'أرسلنا رمزاً جديداً.':msg(j)})};
    box.querySelector('#g-ok').onclick=function(){err.className='fb no';err.textContent='';this.disabled=true;var b=this;
      api({action:'verify',email:em,code:c.value}).then(function(j){b.disabled=false;
        if(!j.ok){err.textContent=msg(j);return}
        var acct={email:j.email,token:j.token};put('le-acct',acct);
        box.innerHTML='<p class="fb ok">تم. تقدّمك محفوظ في حسابك الآن.</p>';
        try{sessionStorage.removeItem('le-synced')}catch(x){}
        syncAll(acct,false).then(function(){setTimeout(function(){location.reload()},900)});
      })};
  }
  step1('');
}
window.LE_ACCOUNT={start:start};

/* ---- on load ---- */
var acct=get('le-acct',null);
function ready(f){if(document.readyState!=='loading')f();else document.addEventListener('DOMContentLoaded',f)}
ready(function(){status();if(acct)syncAll(acct,true).then(function(){synced=true},function(){synced=true});else synced=true});
})();
