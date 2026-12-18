// ===== Скобки: объединяют блоки; подпись скобки — обычный блок (Tab/Enter, размер, ветки) =====
const BR_SIDES=[['a','Авто'],['r','Справа'],['l','Слева'],['t','Сверху'],['b','Снизу']],BR_SH=[['c','Фигурная'],['s','Квадратная'],['p','Круглая'],['k','Уголок'],['l','Линия']],BR_STY=['s','sh','c','w','ds','d','g','op','pd','tp','rs'];
let curB=null,BT=[0,''],ANC=null,BRC={},BRH=null,BRQ=0;const BRG={};const brs=()=>P.br=(P.br||[]);
const labIt=b=>(b&&b.n&&P.items[b.n])||null,brPos=i=>{const e=document.querySelector(`.c[data-id="${i.id}"]`);if(e){e.style.left=i.x+'px';e.style.top=i.y+'px'}};
function labNew(b,t){const it=newItem(P.type==='site'?'block':'idea',0,0,t);it.w=170;it.fs=b.fz||13;if(b.b)it.b=1;it.bl=b.id;if(b.c)it.c=b.c;P.items[it.id]=it;b.n=it.id;delete b.nl;return it}
function brFree(b){const it=labIt(b);if(!it)return;if(P.edges.some(e=>e.a===it.id&&e.b!==it.id&&P.items[e.b]))delete it.bl;else{delete P.items[it.id];P.edges=P.edges.filter(e=>e.a!==it.id&&e.b!==it.id);SS.delete(it.id)}}
function brBox(b){const L=b.ids.map(i=>P.items[i]).filter(i=>i&&!HID.has(i.id));if(!L.length)return null;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;L.forEach(i=>{const z=zz(i);x0=Math.min(x0,i.x);y0=Math.min(y0,i.y);x1=Math.max(x1,i.x+z.w);y1=Math.max(y1,i.y+z.h)});return{x0,y0,x1,y1}}
const brSide=(b,B)=>b.s&&b.s!=='a'?b.s:((B.y1-B.y0)>=(B.x1-B.x0)*.8?'r':'b');
function brGeo(b,B,s,gap){const sh=b.sh||'c',h=b.d||24,pd=b.pd??6,V=s==='r'||s==='l',Ls=(V?B.y1-B.y0:B.x1-B.x0)+pd*2,m=Ls*Math.max(.15,Math.min(.85,b.tp??.5)),
mp=(v,u)=>(s==='r'?[B.x1+gap+v,B.y0-pd+u]:s==='l'?[B.x0-gap-v,B.y0-pd+u]:s==='b'?[B.x0-pd+u,B.y1+gap+v]:[B.x0-pd+u,B.y0-gap-v]).map(n=>Math.round(n*10)/10),
P2=c=>c.map(([k,...p])=>k+p.map(q=>mp(...q).join(' ')).join(' ')).join(' '),r=Math.max(1,Math.min(h/2*(b.rs??1),m/2,(Ls-m)/2));let c,tv=h;
if(sh==='s')c=[['M',[0,0]],['L',[h/2,0]],['L',[h/2,Ls]],['L',[0,Ls]],['M',[h/2,m]],['L',[h,m]]];
else if(sh==='p'){c=[['M',[0,0]],['Q',[h*1.6,m],[0,Ls]]];tv=h*.8}
else if(sh==='k')c=[['M',[0,0]],['L',[h,m]],['L',[0,Ls]]];
else if(sh==='l')c=[['M',[0,0]],['L',[h/2,0]],['L',[h/2,Ls]],['L',[0,Ls]],['M',[h/2,m]],['L',[h,m]]].map(x=>x);
else c=[['M',[0,0]],['Q',[h/2,0],[h/2,r]],['L',[h/2,m-r]],['Q',[h/2,m],[h,m]],['Q',[h/2,m],[h/2,m+r]],['L',[h/2,Ls-r]],['Q',[h/2,Ls],[0,Ls]]];
return{d:P2(c),tip:mp(tv,m)}}
// считает геометрию всех скобок и ставит блоки-подписи у кончиков (до отрисовки связей)
function brSync(){const A=P&&P.br;if(!A||!A.length){BRC={};return}let nr=0;
P.br=A.filter(b=>{b.ids=b.ids.filter(i=>P.items[i]&&i!==b.n&&!P.items[i].bl);if(b.ids.length)return true;brFree(b);nr=1;return false});
Object.values(P.items).forEach(i=>{if(i.bl&&!P.br.some(b=>b.n===i.id))delete i.bl});BRC={};
P.br.forEach((b,n)=>{if(!labIt(b)){if(b.l&&!b.nl){labNew(b,b.l);nr=1}else b.nl=1;delete b.l;delete b.fz;delete b.b;delete b.ta}
const B=brBox(b);if(!B)return;const s=brSide(b,B),lv=P.br.filter((o,m)=>{if(o===b)return false;const ob=brBox(o);return ob&&brSide(o,ob)===s&&o.ids.every(i=>b.ids.includes(i))&&(o.ids.length<b.ids.length||m<n)}).length,
gap=(b.g??14)+lv*((b.d||24)+10),g=brGeo(b,B,s,gap),h=b.d||24,pd=b.pd??6,
hit=s==='r'?[B.x1+gap-8,B.y0-pd-8,B.x1+gap+h+8,B.y1+pd+8]:s==='l'?[B.x0-gap-h-8,B.y0-pd-8,B.x0-gap+8,B.y1+pd+8]:s==='b'?[B.x0-pd-8,B.y1+gap-8,B.x1+pd+8,B.y1+gap+h+8]:[B.x0-pd-8,B.y0-gap-h-8,B.x1+pd+8,B.y0-gap+8],[tx,ty]=g.tip;
BRC[b.id]={g,hit};BRG[b.id]={x0:hit[0],y0:hit[1],x1:hit[2],y1:hit[3],tx,ty};
const it=labIt(b);if(!it||HID.has(it.id))return;const z=zz(it),ax=s==='r'?0:s==='l'?z.w:z.w/2,ay=s==='b'?0:s==='t'?z.h:z.h/2;let us=0;
if(b.ox===undefined||b.ls!==s){b.ox=s==='r'?14:s==='l'?-14:0;b.oy=s==='b'?14:s==='t'?-14:0}
else if(b.lx!==undefined&&(it.x!==b.lx||it.y!==b.ly)){b.ox=Math.round(it.x+ax-tx);b.oy=Math.round(it.y+ay-ty);us=1}
const nx=Math.round(tx+b.ox-ax),ny=Math.round(ty+b.oy-ay),dx=nx-it.x,dy=ny-it.y;
if(!us&&b.lx!==undefined&&b.ls===s&&(dx||dy)){const ds=desc(it.id);if(!b.ids.some(i=>ds.has(i)))ds.forEach(k=>{const q=P.items[k];if(q&&!q.lk){q.x+=dx;q.y+=dy;brPos(q)}})}
if(dx||dy){it.x=nx;it.y=ny;brPos(it)}b.lx=nx;b.ly=ny;b.ls=s});
if(nr&&!BRQ){BRQ=1;setTimeout(()=>{BRQ=0;render();save()},0)}}
function brDraw(){const sv=$('#sv2');if(!sv)return;sv.querySelectorAll('.brg').forEach(e=>e.remove());if(!P||!P.br||!P.br.length)return;let h='';
P.br.forEach(b=>{const C=BRC[b.id];if(!C)return;const on=curB===b.id,hv=BRH===b.id,c=on?'#2563eb':hv?'#16a34a':(b.c||curEdge),w=(b.w||2)+(on||hv?.8:0),ds=b.ds==='d'?' stroke-dasharray="7 6"':b.ds==='o'?` stroke-dasharray="0.1 ${w*3+3}"`:'',op=b.op&&b.op<1?` stroke-opacity="${b.op}"`:'';
h+=`<path class="bp" d="${C.g.d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"${ds}${op}/><path class="eh" data-e="br:${b.id}" d="${C.g.d}" fill="none" stroke="transparent" stroke-width="18"/>`});
sv.insertAdjacentHTML('beforeend','<g class="brg">'+h+'</g>');if(curB)btbPos()}
const _edges=edges;edges=function(){brSync();_edges();brDraw()};
const _edlg=edgeDlg;edgeDlg=function(id){return typeof id==='string'&&id.startsWith('br:')?brSel(id.slice(3)):_edlg.apply(this,arguments)};
const _cl=clone;clone=function(ids,dx,dy){const r=_cl(ids,dx,dy),m={};if(r&&P.br){ids.forEach((id,i)=>m[id]=r[i]);const nb=[];P.br.filter(b=>b.ids.every(i=>m[i])).forEach(b=>{const o={...b,id:uid(),ids:b.ids.map(i=>m[i])};['lx','ly','ls','ox','oy'].forEach(k=>delete o[k]);if(b.n&&m[b.n])o.n=m[b.n];else{const it=labIt(b);delete o.n;if(it)o.l=it.t;else o.nl=1}nb.push(o)});nb.forEach(o=>{P.br.push(o);if(o.n&&P.items[o.n])P.items[o.n].bl=o.id})}return r};
function brAdd(mode){const L=sels();if(!L.length)return toast('Выделите блоки, вокруг которых нужна скобка');let ids=L.map(i=>i.id).filter(i=>!P.items[i].bl);if(!ids.length)return toast('Выделите обычные блоки');
if(mode==='kids'){const k=[...new Set(P.edges.filter(e=>ids.includes(e.a)&&P.items[e.b]&&!ids.includes(e.b)&&!P.items[e.b].bl).map(e=>e.b))];if(k.length)ids=k;else toast('У блока нет дочерних: скобка вокруг самого блока')}
const ex=brs().find(b=>b.ids.length===ids.length&&ids.every(i=>b.ids.includes(i)));if(ex)return brSel(ex.id,1);
hp();const b={id:uid(),ids};BR_STY.forEach(k=>{if(P.bs&&P.bs[k]!==undefined)b[k]=P.bs[k]});brs().push(b);const it=labNew(b,'Подпись');fresh=it.id;curB=null;SS.clear();SS.add(it.id);render();save();inline(it.id,'t')}
function labEdit(b){let it=labIt(b);hp();if(!it)it=labNew(b,'Подпись');curB=null;btb.hidden=true;fresh=it.id;SS.clear();SS.add(it.id);render();save();inline(it.id,'t')}
function brDlg(id,isNew){const b=brs().find(x=>x.id===id);if(!b)return;curB=id;if(!isNew)hp();edges();const it=labIt(b);
const sg=(k,a,cur)=>`<div class="sg">${a.map(([v,t])=>`<button class="b${String(cur)===String(v)?' on':''}" data-bk="${k}" data-bv="${v}">${t}</button>`).join('')}</div>`,rg=(i,t,mn,mx,st,v)=>`<label>${t}</label><input type="range" id="${i}" min="${mn}" max="${mx}" step="${st}" value="${v}">`;
dlg(`<h3>Скобка</h3><input id="bl" placeholder="Подпись скобки (это отдельный блок)" value="${esc(it?it.t:'')}"><label>Сторона</label>${sg('s',BR_SIDES,b.s||'a')}<label>Форма</label>${sg('sh',BR_SH,b.sh||'c')}<label>Цвет</label><div class="sg"><i class="sw n${b.c?'':' on'}" data-bc="" title="Авто"></i>${PAL.map(c=>`<i class="sw${b.c===c?' on':''}" data-bc="${c}" style="background:${c}"></i>`).join('')}<i class="sw cc" title="Свой цвет"><input type="color" id="bcc" value="${/^#[0-9a-f]{6}$/i.test(b.c||'')?b.c:'#2563eb'}" aria-label="Свой цвет"></i></div><label>Толщина</label>${sg('w',[[1,'Тонкая'],[2,'Обычная'],[3.5,'Толстая'],[5,'Жирная']],b.w||2)}<label>Линия</label>${sg('ds',[['','Сплошная'],['d','Пунктир'],['o','Точки']],b.ds||'')}${rg('bd','Глубина',10,90,2,b.d||24)}${rg('bg','Отступ от блоков',0,100,2,b.g??14)}${rg('bp','Вылет за крайние блоки',0,60,2,b.pd??6)}${rg('bt','Позиция кончика, %',15,85,5,Math.round((b.tp??.5)*100))}${rg('brr','Скругление, %',20,250,10,Math.round((b.rs??1)*100))}${rg('bf','Размер подписи',9,36,1,it?it.fs||14:13)}${rg('bo','Прозрачность',20,100,10,Math.round((b.op||1)*100))}<label>Блоки в скобке (✕ убрать; добавить — перетащить блок на скобку)</label><div class="sg">${b.ids.map(i=>`<button class="b" data-ba="rm:${i}">${esc(String(P.items[i].t).slice(0,16))} ✕</button>`).join('')}</div><div class="row"><button class="b${it&&it.b?' on':''}" data-ba="bold">Жирная подпись</button><button class="b" data-ba="sel">Выделить блоки</button><button class="b" data-ba="lab">${it?'Убрать подпись':'Добавить подпись'}</button></div><div class="row"><button class="b" data-ba="def">Стиль по умолчанию</button><button class="b" data-ba="rs">Сбросить</button><button class="b r" data-ba="del">Удалить</button><button class="b p" data-ba="ok">Готово</button></div>`);
const bx=$('.box'),up=r=>{r?render():edges();save()},l=$('#bl');l.oninput=ev=>{const t=ev.target.value;let q=labIt(b);if(!q){if(!t.trim())return;q=labNew(b,t)}else if(t.trim())q.t=t;else return;up(1)};l.onkeydown=k=>{if(k.key==='Enter')cls(),edges()};if(isNew===2)l.focus();
$('#bd').oninput=ev=>{b.d=+ev.target.value;up()};$('#bg').oninput=ev=>{b.g=+ev.target.value;up()};$('#bp').oninput=ev=>{b.pd=+ev.target.value;up()};$('#bt').oninput=ev=>{b.tp=ev.target.value/100;up()};$('#brr').oninput=ev=>{b.rs=ev.target.value/100;up()};
$('#bf').oninput=ev=>{const q=labIt(b);if(q){q.fs=+ev.target.value;up(1)}};$('#bo').oninput=ev=>{b.op=ev.target.value/100;up()};$('#bcc').onchange=ev=>{b.c=ev.target.value;const q=labIt(b);if(q)q.c=b.c;up(1);brDlg(id,1)};
bx.onclick=ev=>{const t=ev.target.closest('[data-bc],[data-bk],[data-ba]');if(!t)return;const d=t.dataset,q=labIt(b);
if(d.bc!==undefined){if(d.bc){b.c=d.bc;if(q)q.c=d.bc}else delete b.c;bx.querySelectorAll('[data-bc]').forEach(x=>x.classList.toggle('on',x===t))}
else if(d.bk){const k=d.bk;b[k]=k==='w'?+d.bv:d.bv;t.parentElement.querySelectorAll('.b').forEach(x=>x.classList.toggle('on',x===t))}
else if(d.ba==='bold'){if(q){q.b=q.b?0:1;t.classList.toggle('on')}}
else if(d.ba==='lab'){if(q){brFree(b);b.nl=1;delete b.n}else labNew(b,'Подпись');up(1);return brDlg(id,1)}
else if(d.ba==='sel'){cls();edges();select(b.ids.filter(i=>P.items[i]));return}
else if(d.ba&&d.ba.startsWith('rm:')){b.ids=b.ids.filter(x=>x!==d.ba.slice(3));if(!b.ids.length){brOff();cls();edges();return save()}up(1);return brDlg(id,1)}
else if(d.ba==='def'){const st={};BR_STY.forEach(k=>{if(b[k]!==undefined)st[k]=b[k]});P.bs=st;save();return toast('Этот стиль будет у новых скобок')}
else if(d.ba==='rs'){[...BR_STY.filter(k=>k!=='c'),'c','ox','oy'].forEach(k=>delete b[k]);up(1);return brDlg(id,1)}
else if(d.ba==='del'){cls();brDel();return}
else if(d.ba==='ok'){cls();edges();return}
else return;up(1)}}
addEventListener('keydown',e=>{if(e.code!=='KeyB'||e.ctrlKey||e.metaKey||e.altKey||!live()||isTyp(e)||!SS.size)return;e.preventDefault();brAdd(e.shiftKey?'kids':'sel')});
$('#tb [data-t="br"]').innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-4px"><path d="M15 4c-2.5 0-3 1-3 3v2.500c0 1.500-.8 2.500-3 2.500 2.200 0 3 1 3 2.500V17c0 2 .5 3 3 3"/><path d="M4 8v8M7 8v8" opacity=".35"/></svg> Скобка';$('#tb [data-t="br"]').title='Скобка вокруг выделенных (B). Shift+B — вокруг дочерних';
$('#tb').addEventListener('click',e=>{if(e.target.closest('[data-t="br"]'))brAdd(e.shiftKey?'kids':'sel')});
$('#dlg').addEventListener('click',e=>{if(e.target.id==='dlg')setTimeout(edges,0)});addEventListener('keydown',e=>{if(e.key==='Escape')setTimeout(edges,60)});

// ===== Мини-панель скобки =====
const btb=document.createElement('div');btb.id='btb';btb.hidden=true;document.body.appendChild(btb);
const stl=document.createElement('style');stl.textContent='#btb{position:fixed;z-index:9;display:flex;gap:2px;align-items:center;padding:4px;max-width:calc(100vw - 16px);overflow-x:auto;scrollbar-width:none;background:var(--bg);border:1px solid #0000000d;border-radius:14px;box-shadow:var(--sh3);animation:pop .2s}#btb[hidden]{display:none}#btb button,#btb .bc{border:0;background:none;height:30px;min-width:30px;padding:0 9px;border-radius:6px;cursor:pointer;white-space:nowrap;color:var(--tx);flex:none;display:inline-flex;align-items:center;justify-content:center}#btb button:hover,#btb .bc:hover{background:var(--sf)}#btb button.on{background:var(--sf);color:var(--ac)}#btb .r{color:#dc2626}#btb .vl{width:1px;height:18px;background:var(--bd);margin:0 3px;flex:none}#btb .bc i{width:18px;height:18px;border-radius:50%;border:2px solid var(--bd)}#btb .bc input{position:absolute;opacity:0;width:0;height:0}@media(pointer:coarse){#btb button{height:44px;min-width:44px}}';document.head.appendChild(stl);
const bcur=()=>brs().find(x=>x.id===curB);
function btbShow(){const b=bcur();if(!b){btb.hidden=true;return}const it=labIt(b),sd={a:'Авто',r:'→',l:'←',t:'↑',b:'↓'}[b.s||'a'],sh={c:'{',s:'[',p:'(',k:'<',l:'|'}[b.sh||'c'],B=(k,t,on,ti,cl)=>`<button data-a="${k}" class="${on?'on ':''}${cl||''}" title="${ti}">${t}</button>`;
btb.innerHTML=B('ed','Текст',0,'Изменить подпись (Enter или двойной клик)')+'<i class="vl"></i>'+B('sm','A−',0,'Меньше')+B('lg','A+',0,'Больше')+B('b','<b>Ж</b>',it&&it.b,'Жирный')+'<i class="vl"></i>'+B('sd',sd,0,'Сторона: нажмите, чтобы переключить')+B('sh',sh,0,'Форма: { [ ( < |')+`<label class="bc" title="Цвет"><i style="background:${b.c||curEdge}"></i><input type="color" data-a="col" value="${/^#[0-9a-f]{6}$/i.test(b.c||'')?b.c:'#2563eb'}"></label>`+B('more','Ещё…',0,'Все настройки скобки')+B('del','✕',0,'Удалить скобку','r');btb.hidden=false;btbPos()}
function btbPos(){const G=curB&&BRG[curB];if(!G||$('#dlg').classList.contains('on')||$('#ed').hidden){btb.hidden=true;return}btb.hidden=false;const k=view.k,w=btb.offsetWidth,h=btb.offsetHeight,cx=view.x+(G.x0+G.x1)/2*k;let l=Math.max(8,Math.min(innerWidth-w-8,cx-w/2)),t=view.y+Math.min(G.y0,G.ty-14)*k-h-12;if(t<56)t=view.y+Math.max(G.y1,G.ty+14)*k+12;t=Math.max(56,Math.min(innerHeight-h-76,t));btb.style.left=l+'px';btb.style.top=t+'px'}
function brSel(id,ed){const b=brs().find(x=>x.id===id);if(!b)return;const n=Date.now(),dbl=BT[1]===id&&n-BT[0]<400;BT=[n,id];SS.clear();selE=null;curB=id;paintSel();edges();btbShow();if(ed||dbl)labEdit(b)}
function brOff(){const was=curB;curB=null;btb.hidden=true;if(was)edges()}
function brDel(){const id=curB;hp();brOff();const b=brs().find(x=>x.id===id);if(b){brFree(b);P.br=brs().filter(x=>x!==b)}render();save()}
btb.onclick=ev=>{const t=ev.target.closest('button[data-a]'),b=bcur();if(!t||!b)return;const a=t.dataset.a;if(a==='ed')return labEdit(b);if(a==='more')return brDlg(b.id,1);if(a==='del')return brDel();hp();const it=labIt(b);
if(a==='sm'||a==='lg'){if(it)it.fs=Math.max(9,Math.min(48,(it.fs||14)+(a==='lg'?2:-2)));render()}else if(a==='b'){if(it)it.b=it.b?0:1;render()}
else if(a==='sd'){const k=BR_SIDES.map(x=>x[0]),i=k.indexOf(b.s||'a');b.s=k[(i+1)%k.length]}else if(a==='sh'){const k=BR_SH.map(x=>x[0]),i=k.indexOf(b.sh||'c');b.sh=k[(i+1)%k.length]}
edges();save();btbShow()};
btb.oninput=ev=>{const b=bcur();if(!b||ev.target.dataset.a!=='col')return;b.c=ev.target.value;const it=labIt(b);if(it){it.c=b.c;const e=document.querySelector(`.c[data-id="${it.id}"]`);if(e)e.style.setProperty('--c',b.c)}btb.querySelector('.bc i').style.background=b.c;edges();save()};
cv.addEventListener('pointerdown',ev=>{if(curB&&!ev.target.closest('[data-e^="br:"]'))brOff()},true);
const _ps=paintSel;paintSel=function(){if(curB&&SS.size){curB=null;btb.hidden=true}_ps.apply(this,arguments)};
const _tp=tbPos;tbPos=function(){_tp.apply(this,arguments);if(curB)btbPos()};
addEventListener('keydown',e=>{if(!curB||isTyp(e)||$('#dlg').classList.contains('on'))return;if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();brDel()}else if(e.key==='Escape')brOff();else if(e.key==='Enter'&&!e.repeat){e.preventDefault();labEdit(bcur())}});
// ===== Перетаскивание блоков на скобку: блок добавляется в неё, скобка подстраивается =====
function brAt(w){return Object.keys(BRC).find(id=>{const h=BRC[id].hit,b=brs().find(x=>x.id===id);return b&&w.x>=h[0]&&w.x<=h[2]&&w.y>=h[1]&&w.y<=h[3]&&[...SS].some(i=>P.items[i]&&!P.items[i].bl&&!b.ids.includes(i))})||null}
const _pm=cv.onpointermove;cv.onpointermove=function(e){_pm.call(this,e);const d=drag;if(d&&d.t==='mv'&&mv){const id=brAt(wp(e));if(id!==BRH){BRH=id;edgesRaf()}}};
const _pu=cv.onpointerup;cv.onpointerup=function(e){const d=drag,m0=mv,w=wp(e);_pu.call(this,e);if(BRH){BRH=null;edgesRaf()}if(d&&d.t==='mv'&&m0){const id=brAt(w),b=id&&brs().find(x=>x.id===id);if(b){const add=[...SS].filter(i=>P.items[i]&&!P.items[i].bl&&!b.ids.includes(i));b.ids.push(...add);edges();save();toast('Добавлено в скобку: '+add.length)}}};
// ===== Выделение диапазона: Shift — от первого до последнего (и всё между), Ctrl+Shift — только выбранные =====
function geoRange(a,b,only){const A=P.items[a],B=P.items[b],ctr=i=>{const z=zz(i);return[i.x+z.w/2,i.y+z.h/2]},za=zz(A),zb=zz(B);let ids=[a,b];
if(!only){const ca=ctr(A),cb=ctr(B),hz=Math.abs(cb[0]-ca[0])>=Math.abs(cb[1]-ca[1]),m=hz?0:1,x=hz?1:0,lo=(hz?Math.min(A.y,B.y):Math.min(A.x,B.x))-12,hi=(hz?Math.max(A.y+za.h,B.y+zb.h):Math.max(A.x+za.w,B.x+zb.w))+12,m0=Math.min(ca[m],cb[m]),m1=Math.max(ca[m],cb[m]);
ids=Object.values(P.items).filter(i=>{if(i.fr||HID.has(i.id))return false;const c=ctr(i);return c[m]>=m0-1&&c[m]<=m1+1&&c[x]>=lo&&c[x]<=hi}).map(i=>i.id)}
select([...new Set([...(only?SS:[]),...branchOf(ids)])]);return true}
function rangeSel(id,only){const a=ANC;if(!a||a===id||!P.items[a]||!P.items[id])return false;const par=x=>{const e=P.edges.find(e=>e.b===x&&e.a!==x&&P.items[e.a]);return e?e.a:''},pa=par(a);
if(pa===par(id)){const sib=pa?[...new Set(P.edges.filter(e=>e.a===pa&&e.b!==pa&&P.items[e.b]).map(e=>e.b))]:Object.keys(P.items).filter(x=>!par(x)&&!P.items[x].fr);
if(sib.indexOf(a)>=0&&sib.indexOf(id)>=0){const ys=sib.map(k=>P.items[k].y),xs=sib.map(k=>P.items[k].x),ky=Math.max(...ys)-Math.min(...ys)>=Math.max(...xs)-Math.min(...xs)?'y':'x';sib.sort((p,q)=>P.items[p][ky]-P.items[q][ky]);
const i=sib.indexOf(a),j=sib.indexOf(id);if(only)select([...new Set([...SS,...branchOf([a,id])])]);else select([...branchOf(sib.slice(Math.min(i,j),Math.max(i,j)+1))]);return true}}
return geoRange(a,id,only)}
// ===== Перенос ветки: при наведении на блок сразу видны 4 варианта (→ ← ↓ ↑), наведите на нужный =====
const _dh=dropHint;dropHint=function(d,w){_dh(d,w);let T=(d.drop&&P.items[d.drop.t])||(d.lt&&P.items[d.lt]);if(!T)return;if(d.drop)d.lt=T.id;const z=zz(T),k=1/view.k,cx=T.x+z.w/2,cy=T.y+z.h/2,H={r:[T.x+z.w+16*k,cy],l:[T.x-16*k,cy],b:[cx,T.y+z.h+16*k],t:[cx,T.y-16*k]},F={r:[T.x+z.w*.92,cy],l:[T.x+z.w*.08,cy],b:[cx,T.y+z.h*.92],t:[cx,T.y+z.h*.08]};
const nr=Object.keys(H).find(s=>Math.hypot(w.x-H[s][0],w.y-H[s][1])<15*k);if(nr&&(!d.drop||d.drop.sd!==nr))_dh(d,{x:F[nr][0],y:F[nr][1]});if(!d.drop){d.lt=null;return}
const g={r:'→',l:'←',b:'↓',t:'↑'};$('#gd').insertAdjacentHTML('beforeend',Object.keys(H).map(s=>`<circle cx="${H[s][0]}" cy="${H[s][1]}" r="${11*k}" fill="${s===d.drop.sd?'#2563eb':'#fff'}" stroke="#2563eb" stroke-width="${1.5*k}"/><text x="${H[s][0]}" y="${H[s][1]+4.5*k}" text-anchor="middle" font-size="${13*k}" fill="${s===d.drop.sd?'#fff':'#2563eb'}">${g[s]}</text>`).join(''))};
