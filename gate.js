/* Life Easy course: check questions, step lock, module quiz, save banner. */
(function(){
'use strict';
var LS=window.localStorage;
function get(k,d){try{var v=JSON.parse(LS.getItem(k)||'null');return v==null?d:v}catch(e){return d}}
function put(k,v){try{LS.setItem(k,JSON.stringify(v))}catch(e){}}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}
function passed(n){return !!get('le-gate-m'+n,{}).pass}
function started(n){var s=get('le-course-m'+n,{});return !!(s.done&&Object.keys(s.done).some(function(k){return s.done[k]}))}
function open(n){return n<=1||passed(n-1)||started(n)}

/* ---------- styles ---------- */
var css='.g-banner{background:var(--card,#fff);border:1px solid var(--line,#ddd);border-radius:14px;padding:12px 16px;margin:16px 0;display:flex;flex-wrap:wrap;gap:10px;align-items:center}'+
'.g-banner p{margin:0;flex:1 1 240px}.g-banner button{min-height:40px;padding:0 16px;border-radius:20px;border:1px solid var(--line,#ddd);background:var(--card,#fff);cursor:pointer}'+
'.g-banner .g-go{background:var(--teal,#0F3E4A);color:#F5F3EE;border-color:transparent}.g-banner .g-note{flex-basis:100%;font-size:14px;color:var(--mute,#666);margin:0}'+
'.g-prev{background:#5E9196;color:#fff;text-align:center;font-size:13px;padding:4px}'+
'section.step.g-locked>*:not(.kick):not(h2):not(.g-lockmsg){display:none!important}'+
'section.step.g-locked{opacity:.6}.g-lockmsg{margin:8px 0 0;color:var(--mute,#666)}section.step:not(.g-locked) .g-lockmsg{display:none}'+
'.donebtn,[data-done]{display:none!important}'+
'.g-box{margin-top:18px;padding:14px 16px;border-radius:14px;background:var(--soft,#EFE8DA)}'+
'.g-box h3{font-size:17px;margin:0 0 6px}.g-box .q:last-of-type{border-bottom:0}'+
'.g-box .q button.sel{border-color:var(--aqua,#5E9196);background:color-mix(in srgb,var(--aqua,#5E9196) 14%,transparent)}'+
'.g-box .g-act{min-height:44px;padding:0 18px;border-radius:22px;border:0;background:var(--teal,#0F3E4A);color:#F5F3EE;cursor:pointer;margin-top:8px}'+
'.g-done{color:var(--ok,#2F6B4F);font-weight:600;margin-top:10px}'+
'.toc a.g-locked{opacity:.45;pointer-events:none}'+
'a.g-off{opacity:.5}.mod.g-off{opacity:.55}.g-modnote{display:block;font-size:13px;color:var(--mute,#666)}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

/* ---------- banner (all pages) ---------- */
function banner(){
  if(get('le-acct',null))return;
  try{if(sessionStorage.getItem('le-banner-later'))return}catch(e){}
  var host=document.querySelector('main .wrap')||document.querySelector('main');if(!host)return;
  var b=document.createElement('div');b.className='g-banner';b.setAttribute('role','note');
  b.innerHTML='<p><b>سجّل في بذرة لتحفظ تقدّمك.</b> بدون تسجيل تبقى إجاباتك على هذا الجهاز فقط، وقد تضيع.</p>'+
    '<button type="button" class="g-go">سجّل الآن</button><button type="button" class="g-later">لاحقاً</button>';
  host.insertBefore(b,host.firstChild);
  b.querySelector('.g-later').onclick=function(){try{sessionStorage.setItem('le-banner-later','1')}catch(e){}b.remove()};
  b.querySelector('.g-go').onclick=function(){
    if(window.LE_ACCOUNT&&window.LE_ACCOUNT.start)return window.LE_ACCOUNT.start();
    if(!b.querySelector('.g-note')){var n=document.createElement('p');n.className='g-note';n.textContent='في هذه المعاينة لم يُربط حساب بذرة بعد. الحفظ في الحساب يُضاف بعد الموافقة على جدول الحفظ.';b.appendChild(n)}
  };
}
if(window.LE_PREVIEW){var pv=document.createElement('div');pv.className='g-prev';pv.textContent='نسخة معاينة، وليست الموقع المنشور';document.body.insertBefore(pv,document.body.firstChild)}

/* ---------- index page: lock module cards ---------- */
var cards=document.querySelectorAll('a.mod[data-m]');
if(cards.length){
  cards.forEach(function(a){var n=+a.dataset.m;if(open(n))return;a.classList.add('g-off');
    var mt=a.querySelector('.mt');if(mt){var s=document.createElement('span');s.className='g-modnote';s.textContent='تُفتح بعد اختبار الوحدة '+(n-1);mt.appendChild(s)}
    a.addEventListener('click',function(e){e.preventDefault();alertBox(a,'أكمل اختبار الوحدة '+(n-1)+' أولاً لتفتح هذه الوحدة.')})});
  banner();return;
}
function alertBox(near,msg){var p=near.parentNode.querySelector('.g-lockmsg');if(!p){p=document.createElement('p');p.className='g-lockmsg';near.parentNode.appendChild(p)}p.textContent=msg}

/* ---------- module pages ---------- */
var D=document.getElementById('gate-data');if(!D){banner();return}
var G=JSON.parse(D.textContent),M=G.n,GK='le-gate-m'+M;
var gs=get(GK,{s:{},q:{},pass:false,draw:null});gs.s=gs.s||{};gs.q=gs.q||{};
function save(){put(GK,gs)}
banner();

// module-level lock
if(!open(M)){
  var main=document.querySelector('main .wrap')||document.querySelector('main');
  var box=document.createElement('div');box.className='g-box';
  box.innerHTML='<h3>هذه الوحدة لم تُفتح بعد</h3><p>أكمل اختبار الوحدة '+(M-1)+' لتفتح هذه الوحدة.</p><a class="g-act" style="display:inline-flex;align-items:center;text-decoration:none" href="module-'+(M-1)+'.html">إلى الوحدة '+(M-1)+'</a>';
  var sw=document.getElementById('steps');if(sw){sw.style.display='none';sw.parentNode.insertBefore(box,sw)}else main.appendChild(box);
  var tc=document.getElementById('toc');if(tc)tc.style.display='none';
}
// next-module links
function nextLinks(){document.querySelectorAll('a[href="module-'+(M+1)+'.html"]').forEach(function(a){
  if(gs.pass){a.classList.remove('g-off');return}a.classList.add('g-off');
  if(!a.dataset.g){a.dataset.g=1;a.addEventListener('click',function(e){if(gs.pass||started(M+1))return;e.preventDefault();var q=document.getElementById('g-quiz');if(q&&q.scrollIntoView)q.scrollIntoView({block:'start'})})}})}

var secs=[].slice.call(document.querySelectorAll('section.step'));
var quizSec=null;
secs.forEach(function(sec,i){
  var qz=sec.querySelector('[data-quiz],#quiz');
  if(qz){quizSec=sec;qz.style.display='none';var sc=sec.querySelector('#score,[data-score]');if(sc)sc.style.display='none'}
  var qs=G.steps[String(i+1)];
  if(qs&&qs.length&&sec!==quizSec){
    var box=document.createElement('div');box.className='g-box';box.dataset.sid=sec.id;
    box.innerHTML='<h3>تحقّق من فهمك</h3>'+qs.map(function(q,k){return '<div class="q" data-k="'+k+'"></div>'}).join('');
    var btn=sec.querySelector('[data-done]');sec.insertBefore(box,btn||null);
    qs.forEach(function(q,k){drawStepQ(sec.id,box.querySelector('[data-k="'+k+'"]'),q,k,false)});
  }
  var lm=document.createElement('p');lm.className='g-lockmsg';lm.textContent='أكمل الخطوة السابقة لتفتح هذه الخطوة.';
  var h2=sec.querySelector('h2');if(h2)h2.insertAdjacentElement('afterend',lm);
});

function drawStepQ(sid,el,q,k,wrong){
  var ok=gs.q[sid]&&gs.q[sid][k];
  var order=shuffle(q.o.map(function(_,i){return i}));
  el.innerHTML='<p>'+esc(q.q)+'</p>'+order.map(function(i){return '<button type="button" data-o="'+i+'" class="'+(ok&&i===q.a?'right':'')+'"'+(ok?' disabled':'')+'>'+esc(q.o[i])+'</button>'}).join('')+
    '<div class="fb '+(ok?'ok':wrong?'no':'')+'" aria-live="polite">'+(ok?'صحيح.':wrong?'ليس صحيحاً. '+esc(q.h)+' جرّب مرة أخرى.':'')+'</div>';
  if(ok)return;
  el.querySelectorAll('[data-o]').forEach(function(b){b.addEventListener('click',function(){
    if(+b.dataset.o===q.a){(gs.q[sid]=gs.q[sid]||{})[k]=true;save();drawStepQ(sid,el,q,k,false);evaluate()}
    else drawStepQ(sid,el,q,k,true);
  })});
}

/* module quiz */
var POOL=G.pool||[],SHOW=Math.min(5,POOL.length),picks={},reviewing=false;
function newDraw(prev){var idx=POOL.map(function(_,i){return i});var fresh=shuffle(idx.filter(function(i){return !(prev||[]).includes(i)}));
  var rest=shuffle(idx.filter(function(i){return (prev||[]).includes(i)}));return fresh.concat(rest).slice(0,SHOW)}
if(quizSec&&POOL.length){
  var qb=document.createElement('div');qb.className='g-box';qb.id='g-quiz';
  var btnq=quizSec.querySelector('[data-done]');quizSec.insertBefore(qb,btnq||null);
  if(!gs.draw)gs.draw=newDraw(null),save();
  drawQuiz();
}
function drawQuiz(){
  var qb=document.getElementById('g-quiz');if(!qb)return;
  if(gs.pass&&!reviewing){qb.innerHTML='<h3>اختبار الوحدة '+M+'</h3><p class="g-done">'+(M<5?'نجحت في الاختبار، وفُتحت لك الوحدة '+(M+1)+'.':'نجحت في الاختبار الأخير، وأكملت الدورة. أحسنت.')+'</p><button type="button" class="g-act" id="g-retake">أعد الاختبار للمراجعة</button>';
    qb.querySelector('#g-retake').onclick=function(){reviewing=true;gs.draw=newDraw(gs.draw);save();picks={};renderQs(qb,false)};return}
  renderQs(qb,false);
}
function renderQs(qb,checked){
  var d=gs.draw,score=0;
  var html='<h3>اختبار الوحدة '+M+'</h3><p>'+SHOW+' أسئلة. أجب عنها كلها صحيحة لتفتح '+(M<5?'الوحدة '+(M+1):'ختام الدورة')+'، وتستطيع الإعادة كما تشاء.</p>';
  d.forEach(function(pi,k){var q=POOL[pi],a=picks[k];var right=checked&&a===q.a;if(right)score++;
    html+='<div class="q"><p>'+(k+1)+'. '+esc(q.q)+'</p>'+q.o.map(function(t,i){var c='';if(checked){if(i===a)c=i===q.a?'right':'wrong'}else if(i===a)c='sel';
      return '<button type="button" data-k="'+k+'" data-o="'+i+'" class="'+c+'"'+(checked?' disabled':'')+'>'+esc(t)+'</button>'}).join('')+
      (checked?'<div class="fb '+(right?'ok':'no')+'">'+(right?'صحيح.':'ليس صحيحاً. '+esc(q.h))+'</div>':'')+'</div>'});
  if(!checked)html+='<button type="button" class="g-act" id="g-check">تحقّق من إجاباتي</button><p class="fb no" id="g-miss"></p>';
  else html+='<p class="fb '+(score===SHOW?'ok':'no')+'">أصبت '+score+' من '+SHOW+'.</p><button type="button" class="g-act" id="g-again">'+(score===SHOW?'متابعة':'أعد الاختبار بأسئلة جديدة')+'</button>';
  qb.innerHTML=html;
  if(!checked)qb.querySelectorAll('[data-o]').forEach(function(b){b.addEventListener('click',function(){picks[+b.dataset.k]=+b.dataset.o;renderQs(qb,false)})});
  var c=qb.querySelector('#g-check');if(c)c.onclick=function(){if(Object.keys(picks).length<SHOW){qb.querySelector('#g-miss').textContent='أجب عن الأسئلة كلها أولاً.';return}
    var all=d.every(function(pi,k){return picks[k]===POOL[pi].a});gs.tries=(gs.tries||0)+1;if(all&&!gs.pass){gs.pass=true;gs.passedAt=new Date().toISOString()}save();renderQs(qb,true);if(all)evaluate()};
  var ag=qb.querySelector('#g-again');if(ag)ag.onclick=function(){picks={};if(score===SHOW){reviewing=false;drawQuiz();return}gs.draw=newDraw(gs.draw);save();renderQs(qb,false)};
}

/* completion rules */
function fieldsOf(sec){return [].slice.call(sec.querySelectorAll('input:not([type]),input[type=text],input[type=number],textarea,select')).filter(function(x){if(x.closest('.bsu,[data-bsu],form,.g-box,.logrow'))return false;if(x.tagName==='SELECT')return [].some.call(x.options,function(o){return o.value===''});return true})}
function cond(sec){
  var sr=sec.querySelectorAll('.srt');if(sr.length&&sec.querySelectorAll('.srt .fb.ok').length<sr.length)return false;
  if(sec.querySelector('#quad')){var f=document.getElementById('qfb');if(!f||!f.classList.contains('ok'))return false}
  if(sec.querySelector('#motives')&&sec.querySelectorAll('#motives .chip.sel').length<2)return false;
  if(sec.querySelector('#guess')&&!sec.querySelector('#guess .chip.sel'))return false;
  var ck=sec.querySelectorAll('[data-ck]');for(var i=0;i<ck.length;i++)if(!ck[i].checked)return false;
  var lr=sec.querySelectorAll('.logrow');if(lr.length){var any=[].some.call(lr,function(r){var x=r.querySelector('input');return x&&x.value.trim()});if(!any)return false}
  var fs=fieldsOf(sec);if(fs.length){var filled=fs.filter(function(x){return String(x.value||'').trim()}).length;if(filled<Math.max(1,Math.ceil(fs.length*0.6)))return false}
  return true;
}
function qsOK(sec,i){var qs=G.steps[String(i+1)];if(!qs||sec===quizSec)return true;var a=gs.q[sec.id]||{};return qs.every(function(_,k){return a[k]})}
function pageDone(id){var s=get('le-course-m'+M,{});return !!(s.done&&s.done[id])}

function evaluate(){
  if(!open(M))return;
  var pre=false;
  var comp=secs.map(function(sec,i){
    var ok;
    if(gs.s[sec.id]||pageDone(sec.id))ok=true;
    else if(sec===quizSec)ok=gs.pass;
    else ok=!pre&&qsOK(sec,i)&&cond(sec);
    if(ok&&!gs.s[sec.id]){gs.s[sec.id]=true;save()}
    if(!ok)pre=true;
    return ok;
  });
  var blocked=false;
  secs.forEach(function(sec,i){
    var lock=blocked&&!comp[i];
    sec.classList.toggle('g-locked',lock);
    if(!comp[i])blocked=true;
    var b=sec.querySelector('[data-done]');
    if(comp[i]&&b&&!b.classList.contains('is')&&!pageDone(sec.id)){var o=Element.prototype.scrollIntoView;Element.prototype.scrollIntoView=function(){};try{b.click()}finally{Element.prototype.scrollIntoView=o}}
  });
  markToc(comp);nextLinks();
}
function markToc(comp){var t=document.getElementById('toc');if(!t)return;var blocked=false;
  secs.forEach(function(sec,i){var a=t.querySelector('a[href="#'+sec.id+'"]');if(a)a.classList.toggle('g-locked',blocked&&!comp[i]);if(!comp[i])blocked=true})}

var pend=null;function soon(){clearTimeout(pend);pend=setTimeout(evaluate,30)}
document.addEventListener('input',soon);document.addEventListener('change',soon);document.addEventListener('click',soon);
evaluate();
window.LE_GATE={evaluate:evaluate,state:function(){return gs}};
})();
