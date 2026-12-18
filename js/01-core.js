// ===== Данные =====
const $=s=>document.querySelector(s),uid=()=>Math.random().toString(36).slice(2,9),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const COL=['#1cb0f6','#58cc02','#ff9600','#ff4b4b','#ce82ff','#ffc800','#2b70c9','#00cd9c','#ff86d0','#a5a5a5','#8549ba','#4b4b4b'];
const IC=['💡','⭐','🚩','✅','❓','🔥','💰','📞','🎯','🛒','📈','✉️','🤖','🧩','🖼️','📝','🔗','👤','⚙️','🚀','❤️','⏰','📣','🔍','🎁','🖥️','📄','🧱'];
const K={page:['Страница','','#171717'],block:['Блок','','#737373'],traffic:['Трафик','','#ea580c'],direct:['Яндекс Директ','','#dc2626'],seo:['SEO','','#16a34a'],tg:['Telegram','','#0891b2'],mail:['Рассылка','','#9333ea'],call:['Звонок','','#ca8a04'],land:['Посадочная','','#2563eb'],quiz:['Квиз','','#9333ea'],lead:['Лид-магнит','','#16a34a'],form:['Форма','','#0891b2'],bot:['Бот','','#2563eb'],warm:['Прогрев','','#dc2626'],crm:['CRM','','#9333ea'],sale:['Продажа','','#16a34a'],idea:['Идея','','#ca8a04'],note:['Заметка','','#a3a3a3','nt','#f3f3f3'],decision:['Решение','','#2563eb','d','#eff6ff'],data:['База данных','','#16a34a','db','#f0fdf4'],io:['Источник / вход','','#ea580c','pa','#fff7ed'],frame:['Рамка / дорожка','','#2563eb']};
const KS={site:['page','block','frame','decision','note'],mkt:['traffic','direct','seo','tg','mail','call','land','quiz','lead','form','bot','warm','crm','sale','idea','decision','data','io','frame','note'],map:['idea','block','frame','note']};
const ST={idea:'Идея',var:'Варианты',pick:'Выбрано',ok:'Утверждено'},TN={site:'Сайт',mkt:'Маркетинг',map:'Карта'},TI={site:'🌐',mkt:'📈',map:'🧠'};
let S,key,P,sel=null,selE=null,view={x:0,y:0,k:1},U=[],R=[],tm,tab='all',mode='idb',ty=0;const mem={};
const snapP=()=>JSON.stringify(P,(k,v)=>k==='hist'?undefined:v);const hp=()=>{U.push(snapP());R=[]};
function newItem0(k,x,y,t,d){return{id:uid(),k,x,y,t:t||K[k][0],d:d||'',n:'',c:K[k][2],ic:'',st:'',link:'',to:'',v:[],pick:-1,sh:K[k][3]||'r',fl:K[k][4]||'',fr:k==='frame'?1:0,hh:k==='frame'?220:0,w:k==='frame'?360:undefined}}
function mkProject(type,sub,name){const p={id:uid(),type,sub,name,fav:0,ts:Date.now(),items:{},edges:[],view:null},A=(t,x,y,k)=>{const i=newItem(k||'block',x,y,t);p.items[i.id]=i;return i.id},E=(a,b,l)=>p.edges.push({id:uid(),a,b,l:l||''});
if(type==='site'){if(sub!=='multi'){let prev=A('Главная',0,0,'page');['Первый экран','Проблема и решение','Закрытие возражений','Форма заявки'].forEach((t,i)=>{const b=A(t,0,130*(i+1));E(prev,b);prev=b})}
else[['Главная',0],['О компании',300],['Контакты',600]].forEach(([t,x])=>{const g=A(t,x,0,'page'),b=A('Первый экран',x,130);E(g,b)})}
else if(type==='mkt'){const a=A('Яндекс Директ',0,0,'traffic'),b=A('Посадочная 1',300,0,'land'),c=A('Цепочка прогрева',600,0,'warm'),d=A('Продажа',900,0,'sale');E(a,b,'клик');E(b,c,'лид');E(c,d)}
else A('Главная тема',0,0,'idea');return p}
// ===== Хранилище и шифрование =====
const db=()=>new Promise((r,j)=>{const q=indexedDB.open('igmind2',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});
const io=async(m,k,v)=>{const d=await db();return new Promise((r,j)=>{const s=d.transaction('kv',m==='get'?'readonly':'readwrite').objectStore('kv'),q=m==='get'?s.get(k):m==='del'?s.delete(k):s.put(v,k);q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)})};
const b64=b=>{const a=new Uint8Array(b);let s='';for(let i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s)};
const ser2=v=>JSON.stringify(v,(k,x)=>x instanceof ArrayBuffer||ArrayBuffer.isView(x)?{__b:b64(x.buffer?x.buffer.slice(x.byteOffset,x.byteOffset+x.byteLength):x)}:x);
const des2=s=>JSON.parse(s,(k,x)=>x&&x.__b?Uint8Array.from(atob(x.__b),c=>c.charCodeAt(0)):x);
async function rd(k){const c=[];try{const a=await io('get',k);if(a)c.push(a)}catch(e){}try{const s=localStorage.getItem('igm2_'+k);if(s)c.push(des2(s))}catch(e){}if(mem[k])c.push(mem[k]);return c.sort((x,y)=>(y.ts||0)-(x.ts||0))[0]}
async function wr(k,v){let a=0,b=0;try{await io('put',k,v);a=1}catch(e){}try{localStorage.setItem('igm2_'+k,ser2(v));b=1}catch(e){}mem[k]=v;mode=a?'idb':b?'ls':'mem'}
const te=new TextEncoder();
async function derive(pin,salt){const m=await crypto.subtle.importKey('raw',te.encode(pin),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:200000,hash:'SHA-256'},m,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function encr(o){const iv=crypto.getRandomValues(new Uint8Array(12));return{iv,ct:await crypto.subtle.encrypt({name:'AES-GCM',iv},key,te.encode(JSON.stringify(o)))}}
async function load(){const d=await rd('data');if(!d)throw 0;S=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:d.p.iv},key,d.p.ct)))}
function save(){if(P){P.ts=Date.now();snap()}$('#st').textContent='Сохранение…';clearTimeout(tm);tm=setTimeout(async()=>{try{await wr('data',{ts:Date.now(),p:await encr(S)});$('#st').textContent=mode==='mem'?'⚠ только в памяти':'Сохранено'}catch(e){$('#st').textContent='Ошибка'}},300)}
// ===== Интерфейс: окна и подсказки =====
function dlg(h){$('#dlg').innerHTML=`<div class="box">${h}</div>`;$('#dlg').classList.add('on')}const cls=()=>$('#dlg').classList.remove('on');
$('#dlg').onclick=e=>{if(e.target.id==='dlg')cls()};
let tt;function toast(t,a,f){const e=$('#toast');e.innerHTML=`<span>${esc(t)}</span>`+(a?`<button>${a}</button>`:'');e.hidden=false;if(a)e.querySelector('button').onclick=()=>{f();e.hidden=true};clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,4000)}
function dl(n,t,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:type||'application/json'}));a.download=n;a.click();toast('Файл «'+n+'» скачан')}
// ===== Главный экран =====
function home(){P=null;applyTheme('light');$('#ed').hidden=true;$('#home').hidden=false;const q=$('#hq').value.toLowerCase();
const L=(tab==='trash'?(S.trash=(S.trash||[]).filter(p=>Date.now()-p.del<2592e6)):S.projects).filter(p=>(tab==='trash'||tab==='all'||p.type===tab)&&(!q||p.name.toLowerCase().includes(q)||Object.values(p.items).some(i=>(i.t+' '+i.d+' '+i.n).toLowerCase().includes(q)))).sort((a,b)=>(b.fav-a.fav)||b.ts-a.ts);
$('#start').innerHTML=(tab==='all'&&!q)?`<p class="sec">Начать с шаблона</p><div class="tls">${FEAT.filter(k=>TPL[k]).map(k=>`<button class="tl" data-tp="${k}"><b>${TPL[k][0]}</b><span>${TPL[k][4]||''}</span></button>`).join('')}<button class="tl" data-tp="__all"><b>Все шаблоны →</b><span>${Object.keys(TPL).length} готовых структур по задачам и нишам</span></button></div>`:'';$('#gh').textContent=tab==='trash'?'Корзина (хранится 30 дней)':'Проекты';
$('#grid').innerHTML=L.map(p=>`<div class="pc" data-id="${p.id}"><div class="th2">${thumb(p)}</div><div class="pb2"><b>${esc(p.name)}</b><small>${TN[p.type]} · ${Object.keys(p.items).length} бл. · ${new Date(p.ts).toLocaleDateString('ru')}</small></div><span class="mo" data-m="${p.id}">⋯</span>${p.fav?'<span class="st">★</span>':''}</div>`).join('')||'<p class="mu">Здесь пока пусто. Нажмите «+ Новый» или выберите шаблон.</p>';
document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===tab))}
$('#tabs').onclick=e=>{if(e.target.dataset.t){tab=e.target.dataset.t;home();homeIn()}};$('#hq').oninput=home;
$('#grid').onclick=e=>{const m=e.target.dataset.m,c=e.target.closest('.pc');if(m)return tab==='trash'?tmenu(m):pmenu(m);if(c)tab==='trash'?tmenu(c.dataset.id):openProj(c.dataset.id)};
function ask(t,v,cb){dlg(`<h3>${t}</h3><input id="ai" value="${esc(v)}"><div class="row"><button class="b" id="ac">Отмена</button><button class="b p" id="ao">Готово</button></div>`);const i=$('#ai');i.focus();i.select();const ok=()=>{const x=i.value.trim();if(x){cls();cb(x)}};$('#ao').onclick=ok;$('#ac').onclick=cls;i.onkeydown=e=>{if(e.key==='Enter')ok();if(e.key==='Escape')cls()}}
function yn(t,cb){dlg(`<h3>${t}</h3><div class="row"><button class="b" id="ac">Отмена</button><button class="b p" id="ao">Да</button></div>`);$('#ao').focus();$('#ao').onclick=()=>{cls();cb()};$('#ac').onclick=cls}
function pmenu(id){const p=S.projects.find(x=>x.id===id);dlg(`<h3>${esc(p.name)}</h3><div class="g2"><button class="b" data-a="r">Переименовать</button><button class="b" data-a="d">Дублировать</button><button class="b" data-a="f">${p.fav?'Убрать из избранного':'В избранное'}</button><button class="b" data-a="e" style="grid-column:1/-1">⬇ Экспорт…</button><button class="b r" data-a="x">Удалить</button></div>`);
$('.box').onclick=e=>{const a=e.target.dataset.a;if(!a)return;cls();if(a==='e'){openProj(id);setTimeout(expDlg,300)}else if(a==='r')ask('Название проекта',p.name,n=>{p.name=n;save();home()});else if(a==='d'){const c=JSON.parse(JSON.stringify(p));c.id=uid();c.name+=' (копия)';S.projects.push(c);save();home()}else if(a==='f'){p.fav=p.fav?0:1;save();home()}else yn('Удалить «'+esc(p.name)+'»? Проект попадёт в корзину на 30 дней.',()=>{(S.trash=S.trash||[]).push({...p,del:Date.now()});S.projects=S.projects.filter(x=>x!==p);save();home()})}}
$('#hn').onclick=()=>{dlg(`<h3>Новый проект</h3><div class="g2"><button class="b" data-t="site:">Сайт</button><button class="b" data-t="mkt:">Маркетинговая схема</button><button class="b" data-t="map:">Майнд-карта</button><button class="b" data-t="tpl:" style="grid-column:1/-1">Из шаблона…</button><button class="b" data-t="imp:" style="grid-column:1/-1">⬆ Импорт из файла: XMind, FreeMind, MindMeister, OPML…</button></div>`);
$('.box').onclick=e=>{const t=e.target.dataset.t;if(!t)return;if(t==='tpl:')return tplDlg();if(t==='imp:')return impDlg(0);const[ty,sub]=t.split(':');newProjDlg(ty,sub)}};
$('#hb').onclick=()=>{S.bk=Date.now();save();dl('igmind-backup.json',JSON.stringify(S))};
$('#hi').onclick=()=>importFile(0);
const conv=m=>{const p=mkProject('map','',m.name);p.items={};p.edges=[];Object.values(m.nodes).forEach(n=>{const i=newItem('idea',Math.round(n.x*1.4),Math.round(n.y*1.8),n.text);i.id=n.id;i.n=n.note||'';i.c=n.style.color;p.items[i.id]=i;if(n.parentId)p.edges.push({id:uid(),a:n.parentId,b:n.id,l:''})});return p};
$('#hx').onclick=async()=>{yn('Выйти и забыть это устройство? Потребуется PIN.',async()=>{try{await io('del','dev')}catch(e){}location.reload()})};
