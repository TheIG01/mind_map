// ===== Облачная синхронизация (Supabase). Данные шифруются на устройстве паролем аккаунта =====
// Впишите значения из Supabase: Project Settings → API (Project URL и anon public key)
const CLOUD_URL='https://wvtwtnofgfzwsqnmlles.supabase.co',CLOUD_KEY='sb_publishable_nMMzW8jvsoXZROmkr8mILg_z9lQrdO0';
(()=>{
const U=CLOUD_URL.replace(/\/+$/,''),ON=!!(U&&CLOUD_KEY);
let ses=null,ck=null,salt=null,busy=0,dirty=0,mg=0,lastTs=0,pt,inited=0;
const u8=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),ready=()=>typeof S!=='undefined'&&S&&S.projects;
const st=t=>{const e=document.getElementById('cst');if(e)e.textContent=t};
async function api(path,o={},auth=true){
 const h={apikey:CLOUD_KEY,'Content-Type':'application/json',...(o.h||{})};
 if(auth){if(Date.now()>ses.exp-60000){const j=await api('/auth/v1/token?grant_type=refresh_token',{m:'POST',b:{refresh_token:ses.rt}},false);await setSes(j)}h.Authorization='Bearer '+ses.at}
 const r=await fetch(U+path,{method:o.m||'GET',headers:h,body:o.b?JSON.stringify(o.b):undefined}),t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}
 if(!r.ok){const m=String((j&&(j.msg||j.error_description||j.message))||'Ошибка '+r.status),M={'Invalid login credentials':'Неверный e-mail или пароль (или аккаунт ещё не создан)','Email not confirmed':'E-mail не подтверждён: откройте письмо от Supabase и перейдите по ссылке','User already registered':'Аккаунт уже есть: нажмите «Войти»'};throw new Error(M[m]||(/vaults|relation|schema cache/i.test(m)?'В Supabase нет таблицы vaults: выполните supabase-setup.sql (SQL Editor)':m))}return j}
async function setSes(j){ses={uid:j.user.id,email:j.user.email,at:j.access_token,rt:j.refresh_token,exp:Date.now()+(j.expires_in||3600)*1000};try{await io('put','cloud',ses)}catch(e){}}
const getRow=async()=>(await api('/rest/v1/vaults?select=salt,iv,ct,ts&user_id=eq.'+ses.uid))[0];
const dec=async r=>JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u8(r.iv)},ck,u8(r.ct))));
async function push(){
 dirty=0;try{const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},ck,te.encode(JSON.stringify(S))),ts=Date.now();
 await api('/rest/v1/vaults?on_conflict=user_id',{m:'POST',h:{Prefer:'resolution=merge-duplicates,return=minimal'},b:{user_id:ses.uid,salt:b64(salt),iv:b64(iv),ct:b64(ct),ts}});lastTs=ts}catch(e){dirty=1;throw e}}
function merge(R){
 let ch=0,up=0;const op=P&&P.id,rp=R.projects||[],rt=R.trash||[],lt=S.trash||[];
 if(rp.length){const n=S.projects.length;S.projects=S.projects.filter(p=>!(p.smp&&p.smp===p.ts));if(S.projects.length!==n)ch=1}
 const tm=new Map();lt.concat(rt).forEach(p=>{if(!p||!p.id)return;const o=tm.get(p.id);if(!o||(p.del||0)>(o.del||0))tm.set(p.id,p)});
 S.projects=S.projects.filter(p=>{const t=tm.get(p.id);if(t&&(t.del||0)>(p.ts||0)&&p.id!==op){ch=1;return false}return true});
 const RM=new Map(rp.map(p=>[p.id,p]));
 rp.forEach(r=>{const t=tm.get(r.id);if(t&&(t.del||0)>(r.ts||0))return;const l=S.projects.find(x=>x.id===r.id);
  if(!l){S.projects.push(r);ch=1}else if((r.ts||0)>(l.ts||0)){if(l.id!==op){S.projects[S.projects.indexOf(l)]=r;ch=1}}else if((l.ts||0)>(r.ts||0))up=1});
 S.projects.forEach(l=>{if(!RM.has(l.id))up=1});
 tm.forEach((p,id)=>{const l=lt.find(x=>x.id===id),r=rt.find(x=>x.id===id);if(!l||(p.del||0)>(l.del||0))ch=1;if(!r||(p.del||0)>(r.del||0))up=1});
 S.trash=[...tm.values()];
 const jk=x=>JSON.stringify(x),rk=(R.tpls||[]).map(jk);S.tpls=S.tpls||[];const lk=S.tpls.map(jk);
 (R.tpls||[]).forEach(x=>{if(!lk.includes(jk(x))){S.tpls.push(x);ch=1}});lk.forEach(k=>{if(!rk.includes(k))up=1});
 Object.keys(R).forEach(k=>{if(k!=='projects'&&k!=='trash'&&k!=='tpls'&&S[k]===undefined){S[k]=R[k];ch=1}});
 Object.keys(S).forEach(k=>{if(R[k]===undefined)up=1});
 return{ch,up}}
async function sync(full){
 if(!ses||!ck||busy||!ready())return;busy=1;
 try{
  if(!full&&!dirty){const m=await api('/rest/v1/vaults?select=ts&user_id=eq.'+ses.uid);if(m[0]&&m[0].ts===lastTs)return}
  const row=await getRow();let r={ch:0,up:0};
  if(row){r=merge(await dec(row));lastTs=row.ts;if(r.ch){mg=1;save();mg=0;if(!P)home()}}
  if(r.up||dirty||!row)await push();
  st('Синхронизировано в '+new Date().toLocaleTimeString().slice(0,5))
 }catch(e){st('Облако: '+(e.message||'нет связи'))}finally{busy=0}}
const s0=save;save=function(){const r=s0.apply(this,arguments);if(!mg&&ses){dirty=1;clearTimeout(pt);pt=setTimeout(()=>sync(),2500)}return r};
async function connect(email,pw,create){
 const j=await api(create?'/auth/v1/signup':'/auth/v1/token?grant_type=password',{m:'POST',b:{email,password:pw}},false);
 if(!j.access_token)throw new Error(create?'Если аккаунт новый, подтвердите e-mail по письму и нажмите «Войти». Если уже есть, просто нажмите «Войти»':'Не удалось войти');
 await setSes(j);const row=await getRow();salt=row?u8(row.salt):crypto.getRandomValues(new Uint8Array(16));ck=await derive(pw,salt);
 if(row){try{await dec(row)}catch(e){ses=ck=null;throw new Error('Не удалось расшифровать облако: нужен тот же пароль, что при создании аккаунта')}}
 await io('put','cloudk',{ck,salt});dirty=1}
function listen(){if(inited)return;inited=1;setInterval(()=>sync(),45000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});addEventListener('online',()=>sync())}
window.cloudInit=async()=>{if(!ON)return;try{ses=await io('get','cloud');const k=await io('get','cloudk');if(ses&&k){ck=k.ck;salt=k.salt;listen();sync(true)}else ses=null}catch(e){ses=null}};
window.cloudDlg=()=>{
 if(!ON)return dlg('<h3>☁ Облако</h3><p class="meta">Облако не настроено: впишите Project URL и anon key Supabase в файл js/10-cloud.js (в самом верху).</p><div class="row"><button class="b" id="ccl">Закрыть</button></div>'),$('#ccl').onclick=cls;
 if(ses&&ck){dlg(`<h3>☁ Облако</h3><p class="meta">Аккаунт: <b>${esc(ses.email)}</b><br>Карты синхронизируются автоматически на всех устройствах, где выполнен вход.</p><div id="cst" class="meta"></div><div class="row"><button class="b p" id="cnw">Синхронизировать сейчас</button><button class="b" id="cot">Выйти из облака</button><button class="b" id="ccl">Закрыть</button></div>`);
  $('#ccl').onclick=cls;$('#cnw').onclick=()=>{st('Синхронизирую…');sync(true)};
  $('#cot').onclick=async()=>{try{await io('del','cloud');await io('del','cloudk')}catch(e){}ses=ck=null;cls();toast('Вы вышли из облака, данные остались на устройстве')}}
 else{dlg('<h3>☁ Облачная синхронизация</h3><p class="meta">На всех устройствах войдите с одним e-mail и паролем: карты будут появляться везде сами. Данные шифруются паролем на устройстве. Пароль не восстановить: без него облачные данные не открыть.</p><input id="ce" type="email" placeholder="E-mail" autocomplete="username"><input id="cp" type="password" placeholder="Пароль (от 6 символов)" autocomplete="current-password"><div id="cst" class="meta"></div><div class="row"><button class="b p" id="cin">Войти</button><button class="b" id="cup">Создать аккаунт</button><button class="b" id="ccl">Закрыть</button></div>');
  $('#ccl').onclick=cls;
  const go=async c=>{const e=$('#ce').value.trim(),p=$('#cp').value;if(!e||p.length<6)return st('Введите e-mail и пароль от 6 символов');$('#cin').disabled=$('#cup').disabled=true;st('Подключаюсь…');
   try{await connect(e,p,c);listen();await sync(true);cls();toast('Облако подключено')}catch(x){st((x&&x.message)||'Ошибка сети');$('#cin').disabled=$('#cup').disabled=false}};
  $('#cin').onclick=()=>go(0);$('#cup').onclick=()=>go(1)}};
})();
