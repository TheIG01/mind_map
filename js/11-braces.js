// ===== Скобки: объединяют несколько блоков общей подписью =====
const BR_SIDES=[['a','Авто'],['r','Справа'],['l','Слева'],['t','Сверху'],['b','Снизу']],BR_SH=[['c','Фигурная'],['s','Квадратная'],['p','Круглая']];
let curB=null,BT=[0,''],ED=null,ANC=null;const BRG={};const brs=()=>P.br=(P.br||[]);
function brBox(b){const L=b.ids.map(i=>P.items[i]).filter(i=>i&&!HID.has(i.id));if(!L.length)return null;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;L.forEach(i=>{const z=zz(i);x0=Math.min(x0,i.x);y0=Math.min(y0,i.y);x1=Math.max(x1,i.x+z.w);y1=Math.max(y1,i.y+z.h)});return{x0,y0,x1,y1}}
const brSide=(b,B)=>b.s&&b.s!=='a'?b.s:((B.y1-B.y0)>=(B.x1-B.x0)*.8?'r':'b');
function brGeo(b,B,s,gap){const sh=b.sh||'c',h=b.d||24,pd=6,V=s==='r'||s==='l',Ls=(V?B.y1-B.y0:B.x1-B.x0)+pd*2,
mp=(v,u)=>(s==='r'?[B.x1+gap+v,B.y0-pd+u]:s==='l'?[B.x0-gap-v,B.y0-pd+u]:s==='b'?[B.x0-pd+u,B.y1+gap+v]:[B.x0-pd+u,B.y0-gap-v]).map(n=>Math.round(n*10)/10),
P2=c=>c.map(([k,...p])=>k+p.map(q=>mp(...q).join(' ')).join(' ')).join(' '),r=Math.min(h/2,Ls/4),m=Ls/2;let c,tv=h;
if(sh==='s')c=[['M',[0,0]],['L',[h/2,0]],['L',[h/2,Ls]],['L',[0,Ls]],['M',[h/2,m]],['L',[h,m]]];
else if(sh==='p'){c=[['M',[0,0]],['Q',[h*1.6,m],[0,Ls]]];tv=h*.8}
else c=[['M',[0,0]],['Q',[h/2,0],[h/2,r]],['L',[h/2,m-r]],['Q',[h/2,m],[h,m]],['Q',[h/2,m],[h/2,m+r]],['L',[h/2,Ls-r]],['Q',[h/2,Ls],[0,Ls]]];
return{d:P2(c),tip:mp(tv,m)}}
function brLab(b,g,s){const fz=b.fz||14,lh=fz*1.25,L=(b.l||'').split('\n'),n=L.length,W=Math.max(30,Math.max(...L.map(t=>t.length))*fz*.56),[x,y]=g.tip,a=b.ta||(s==='r'?'s':s==='l'?'e':'m'),x0=s==='r'?x+10:s==='l'?x-10-W:x-W/2,y0=s==='r'||s==='l'?y-n*lh/2:s==='b'?y+8:y-8-n*lh;return{L,fz,lh,W,a,x0,y0,y1:y0+n*lh,ax:x0+(a==='s'?0:a==='m'?W/2:W),ay:y0+fz*.95}}
function brDraw(){const sv=$('#sv2');if(!sv||!P||!P.br||!P.br.length)return;const A=P.br.filter(b=>{b.ids=b.ids.filter(i=>P.items[i]);return b.ids.length});if(A.length!==P.br.length)P.br=A;
const on0=!!document.getElementById('bl');let h='';
A.forEach((b,n)=>{const B=brBox(b);if(!B)return;const s=brSide(b,B),lv=A.filter((o,m)=>{if(o===b)return false;const ob=brBox(o);return ob&&brSide(o,ob)===s&&o.ids.every(i=>b.ids.includes(i))&&(o.ids.length<b.ids.length||m<n)}).length,
gap=(b.g??14)+lv*((b.d||24)+10),g=brGeo(b,B,s,gap),on=curB===b.id,c=on?'#2563eb':(b.c||curEdge),w=(b.w||2)+(on?.8:0),ds=b.ds==='d'?' stroke-dasharray="7 6"':b.ds==='o'?` stroke-dasharray="0.1 ${w*3+3}"`:'',op=b.op&&b.op<1?` stroke-opacity="${b.op}"`:'';
h+=`<path class="bp" d="${g.d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"${ds}${op}/><path class="eh" data-e="br:${b.id}" d="${g.d}" fill="none" stroke="transparent" stroke-width="18"/>`;
const Lb=brLab(b,g,s);BRG[b.id]={x0:Lb.x0,y0:Lb.y0,x1:Lb.x0+Lb.W,y1:Lb.y1,W:Lb.W,fz:Lb.fz,a:Lb.a,tx:g.tip[0],ty:g.tip[1]};
if(b.l)h+=`<text class="eh" data-e="br:${b.id}" text-anchor="${Lb.a==='s'?'start':Lb.a==='m'?'middle':'end'}" font-size="${Lb.fz}" font-weight="${b.b?700:500}" style="pointer-events:all;cursor:pointer;paint-order:stroke;stroke:var(--bg);stroke-width:5px;fill:${c}">${Lb.L.map((t,k)=>`<tspan x="${Lb.ax}" y="${Lb.ay+k*Lb.lh}">${esc(t)||' '}</tspan>`).join('')}</text>`});
sv.insertAdjacentHTML('beforeend',h);if(curB)btbPos()}
const _edges=edges;edges=function(){_edges();brDraw()};
const _edlg=edgeDlg;edgeDlg=function(id){return typeof id==='string'&&id.startsWith('br:')?brSel(id.slice(3)):_edlg.apply(this,arguments)};
const _cl=clone;clone=function(ids,dx,dy){const r=_cl(ids,dx,dy),m={};if(r&&P.br){ids.forEach((id,i)=>m[id]=r[i]);P.br.filter(b=>b.ids.every(i=>m[i])).forEach(b=>P.br.push({...b,id:uid(),ids:b.ids.map(i=>m[i])}))}return r};
function brAdd(mode){const L=sels();if(!L.length)return toast('Выделите блоки, вокруг которых нужна скобка');let ids=L.map(i=>i.id);
if(mode==='kids'){const k=[...new Set(P.edges.filter(e=>ids.includes(e.a)&&P.items[e.b]&&!ids.includes(e.b)).map(e=>e.b))];if(k.length)ids=k;else toast('У блока нет дочерних: скобка вокруг самого блока')}
const ex=brs().find(b=>b.ids.length===ids.length&&ids.every(i=>b.ids.includes(i)));if(ex)return brSel(ex.id,1);
hp();const b={id:uid(),ids,l:'',...(P.bs||{})};brs().push(b);edges();save();brSel(b.id,1)}
function brDlg(id,isNew){const b=brs().find(x=>x.id===id);if(!b)return;curB=id;if(!isNew)hp();edges();
const sg=(k,a,cur)=>`<div class="sg">${a.map(([v,t])=>`<button class="b${String(cur)===String(v)?' on':''}" data-bk="${k}" data-bv="${v}">${t}</button>`).join('')}</div>`;
dlg(`<h3>Скобка</h3><input id="bl" placeholder="Что объединяет эти блоки?" value="${esc(b.l||'')}"><label>Сторона</label>${sg('s',BR_SIDES,b.s||'a')}<label>Форма</label>${sg('sh',BR_SH,b.sh||'c')}<label>Цвет</label><div class="sg"><i class="sw n${b.c?'':' on'}" data-bc="" title="Авто"></i>${PAL.map(c=>`<i class="sw${b.c===c?' on':''}" data-bc="${c}" style="background:${c}"></i>`).join('')}<i class="sw cc" title="Свой цвет"><input type="color" id="bcc" value="${/^#[0-9a-f]{6}$/i.test(b.c||'')?b.c:'#2563eb'}" aria-label="Свой цвет"></i></div><label>Толщина</label>${sg('w',[[1,'Тонкая'],[2,'Обычная'],[3.5,'Толстая'],[5,'Жирная']],b.w||2)}<label>Линия</label>${sg('ds',[['','Сплошная'],['d','Пунктир'],['o','Точки']],b.ds||'')}<label>Глубина</label><input type="range" id="bd" min="10" max="70" step="2" value="${b.d||24}"><label>Отступ от блоков</label><input type="range" id="bg" min="0" max="80" step="2" value="${b.g??14}"><label>Размер подписи</label><input type="range" id="bf" min="9" max="36" value="${b.fz||14}"><label>Прозрачность</label><input type="range" id="bo" min="20" max="100" step="10" value="${Math.round((b.op||1)*100)}"><div class="row"><button class="b${b.b?' on':''}" data-ba="bold">Жирная подпись</button><button class="b" data-ba="sel">Выделить блоки</button><button class="b" data-ba="set">Блоки = выделенные</button></div><div class="row"><button class="b" data-ba="def">Стиль по умолчанию</button><button class="b" data-ba="rs">Сбросить</button><button class="b r" data-ba="del">Удалить</button><button class="b p" data-ba="ok">Готово</button></div>`);
const bx=$('.box'),up=()=>{edges();save()},l=$('#bl');l.oninput=ev=>{b.l=ev.target.value;up()};l.onkeydown=k=>{if(k.key==='Enter')cls(),edges()};if(isNew)l.focus();
[['bd','d'],['bg','g'],['bf','fz']].forEach(([i,k])=>$('#'+i).oninput=ev=>{b[k]=+ev.target.value;up()});$('#bo').oninput=ev=>{b.op=ev.target.value/100;up()};$('#bcc').onchange=ev=>{b.c=ev.target.value;up();brDlg(id,1)};
bx.onclick=ev=>{const t=ev.target.closest('[data-bc],[data-bk],[data-ba]');if(!t)return;const d=t.dataset;
if(d.bc!==undefined){if(d.bc)b.c=d.bc;else delete b.c;bx.querySelectorAll('[data-bc]').forEach(x=>x.classList.toggle('on',x===t))}
else if(d.bk){const k=d.bk;b[k]=k==='w'?+d.bv:d.bv;t.parentElement.querySelectorAll('.b').forEach(x=>x.classList.toggle('on',x===t))}
else if(d.ba==='bold'){b.b=b.b?0:1;t.classList.toggle('on')}
else if(d.ba==='sel'){cls();edges();select(b.ids.filter(i=>P.items[i]));return}
else if(d.ba==='set'){const L=sels();if(!L.length)return toast('Сначала выделите блоки');b.ids=L.map(i=>i.id)}
else if(d.ba==='def'){const{id:_a,ids:_b,l:_c,...st}=b;P.bs=st;save();return toast('Этот стиль будет у новых скобок')}
else if(d.ba==='rs'){['s','sh','c','w','ds','d','g','fz','op','b'].forEach(k=>delete b[k]);up();return brDlg(id,1)}
else if(d.ba==='del'){brOff();cls();P.br=brs().filter(x=>x!==b);edges();save();return}
else if(d.ba==='ok'){cls();edges();return}
else return;up()}}
addEventListener('keydown',e=>{if(e.code!=='KeyB'||e.ctrlKey||e.metaKey||e.altKey||!live()||isTyp(e)||!SS.size)return;e.preventDefault();brAdd(e.shiftKey?'kids':'sel')});
$('#tb [data-t="br"]').innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-4px"><path d="M15 4c-2.5 0-3 1-3 3v2.500c0 1.500-.8 2.500-3 2.500 2.200 0 3 1 3 2.500V17c0 2 .5 3 3 3"/><path d="M4 8v8M7 8v8" opacity=".35"/></svg> Скобка';$('#tb [data-t="br"]').title='Скобка вокруг выделенных (B). Shift+B — вокруг дочерних';
$('#tb').addEventListener('click',e=>{if(e.target.closest('[data-t="br"]'))brAdd(e.shiftKey?'kids':'sel')});
$('#dlg').addEventListener('click',e=>{if(e.target.id==='dlg')setTimeout(edges,0)});addEventListener('keydown',e=>{if(e.key==='Escape')setTimeout(edges,60)});

// ===== Мини-панель скобки, правка подписи на холсте =====
const btb=document.createElement('div');btb.id='btb';btb.hidden=true;document.body.appendChild(btb);
const stl=document.createElement('style');stl.textContent='#btb{position:fixed;z-index:9;display:flex;gap:2px;align-items:center;padding:4px;max-width:calc(100vw - 16px);overflow-x:auto;scrollbar-width:none;background:var(--bg);border:1px solid #0000000d;border-radius:14px;box-shadow:var(--sh3);animation:pop .2s}#btb[hidden]{display:none}#btb button,#btb .bc{border:0;background:none;height:30px;min-width:30px;padding:0 9px;border-radius:6px;cursor:pointer;white-space:nowrap;color:var(--tx);flex:none;display:inline-flex;align-items:center;justify-content:center}#btb button:hover,#btb .bc:hover{background:var(--sf)}#btb button.on{background:var(--sf);color:var(--ac)}#btb .r{color:#dc2626}#btb .vl{width:1px;height:18px;background:var(--bd);margin:0 3px;flex:none}#btb .bc i{width:18px;height:18px;border-radius:50%;border:2px solid var(--bd)}#btb .bc input{position:absolute;opacity:0;width:0;height:0}#bed{position:fixed;z-index:60;padding:2px 6px;border-radius:6px;outline:2px solid #2563eb;background:var(--bg);font-family:inherit;line-height:1.25;white-space:pre;width:max-content;cursor:text;user-select:text;-webkit-user-select:text}@media(pointer:coarse){#btb button{height:44px;min-width:44px}}';document.head.appendChild(stl);
const bcur=()=>brs().find(x=>x.id===curB),AI=p=>`<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="${p}"/></svg>`,
AL={s:'M2 3h12M2 7h8M2 11h12M2 15h6',m:'M2 3h12M4 7h8M2 11h12M5 15h6',e:'M2 3h12M6 7h8M2 11h12M8 15h6'};
function btbShow(){const b=bcur();if(!b){btb.hidden=true;return}const G=BRG[b.id],a=b.ta||(G?G.a:'s'),sd={a:'Авто',r:'→',l:'←',t:'↑',b:'↓'}[b.s||'a'],sh={c:'{',s:'[',p:'('}[b.sh||'c'],B=(k,t,on,ti,cl)=>`<button data-a="${k}" class="${on?'on ':''}${cl||''}" title="${ti}">${t}</button>`;
btb.innerHTML=B('ed','Текст',0,'Изменить подпись (Enter или двойной клик)')+'<i class="vl"></i>'+B('sm','A−',0,'Меньше')+B('lg','A+',0,'Больше')+B('b','<b>Ж</b>',b.b,'Жирный')+'<i class="vl"></i>'+['s','m','e'].map(k=>B('ta:'+k,AI(AL[k]),a===k,'Выравнивание')).join('')+'<i class="vl"></i>'+B('sd',sd,0,'Сторона: нажмите, чтобы переключить')+B('sh',sh,0,'Форма: { [ (')+`<label class="bc" title="Цвет"><i style="background:${b.c||curEdge}"></i><input type="color" data-a="col" value="${/^#[0-9a-f]{6}$/i.test(b.c||'')?b.c:'#2563eb'}"></label>`+B('more','Ещё…',0,'Толщина, линия, глубина, блоки')+B('del','✕',0,'Удалить скобку','r');btb.hidden=false;btbPos()}
function btbPos(){const G=curB&&BRG[curB];if(!G||$('#dlg').classList.contains('on')||$('#ed').hidden){btb.hidden=true;return}btb.hidden=false;const k=view.k,w=btb.offsetWidth,h=btb.offsetHeight,cx=view.x+(G.x0+G.x1)/2*k;let l=Math.max(8,Math.min(innerWidth-w-8,cx-w/2)),t=view.y+Math.min(G.y0,G.ty-14)*k-h-12;if(t<56)t=view.y+Math.max(G.y1,G.ty+14)*k+12;t=Math.max(56,Math.min(innerHeight-h-76,t));btb.style.left=l+'px';btb.style.top=t+'px'}
function brSel(id,ed){const b=brs().find(x=>x.id===id);if(!b)return;const n=Date.now(),dbl=BT[1]===id&&n-BT[0]<400;BT=[n,id];SS.clear();selE=null;curB=id;paintSel();edges();btbShow();if(ed||dbl)brEdit(id)}
function brOff(){brEnd(1);const was=curB;curB=null;btb.hidden=true;if(was)edges()}
function brDel(){const id=curB;hp();brOff();P.br=brs().filter(x=>x.id!==id);edges();save()}
function brEdit(id){const b=brs().find(x=>x.id===id),G=BRG[id];if(!b||!G)return;brEnd(1);hp();const el=document.createElement('div'),k=view.k;el.id='bed';el.contentEditable='true';el.textContent=b.l||'';ED={el,b};
el.style.cssText=`left:${view.x+G.x0*k-6}px;top:${view.y+G.y0*k-3}px;min-width:${Math.max(90,G.W*k)}px;font-size:${G.fz*k}px;font-weight:${b.b?700:500};text-align:${G.a==='s'?'left':G.a==='m'?'center':'right'};color:${b.c||curEdge}`;
el.onkeydown=ev=>{ev.stopPropagation();if(ev.key==='Enter'&&!ev.shiftKey){ev.preventDefault();brEnd(1)}else if(ev.key==='Escape'){ev.preventDefault();brEnd(0)}};el.onblur=()=>brEnd(1);document.body.appendChild(el);el.focus();const r=document.createRange();r.selectNodeContents(el);const g=getSelection();g.removeAllRanges();g.addRange(r)}
function brEnd(ok){if(!ED)return;const{el,b}=ED;ED=null;if(ok)b.l=el.innerText.replace(/\n+$/,'').trim();el.remove();edges();save();if(curB)btbShow()}
btb.onclick=ev=>{const t=ev.target.closest('button[data-a]'),b=bcur();if(!t||!b)return;const a=t.dataset.a;if(a==='ed')return brEdit(b.id);if(a==='more')return brDlg(b.id,1);if(a==='del')return brDel();hp();
if(a==='sm'||a==='lg')b.fz=Math.max(9,Math.min(48,(b.fz||14)+(a==='lg'?2:-2)));else if(a==='b')b.b=b.b?0:1;else if(a.startsWith('ta:'))b.ta=a.slice(3);
else if(a==='sd'){const k=BR_SIDES.map(x=>x[0]),i=k.indexOf(b.s||'a');b.s=k[(i+1)%k.length]}else if(a==='sh'){const k=BR_SH.map(x=>x[0]),i=k.indexOf(b.sh||'c');b.sh=k[(i+1)%k.length]}
edges();save();btbShow()};
btb.oninput=ev=>{const b=bcur();if(!b||ev.target.dataset.a!=='col')return;b.c=ev.target.value;btb.querySelector('.bc i').style.background=b.c;edges();save()};
btb.addEventListener('pointerdown',ev=>{if(ED&&!ev.target.closest('[data-a="col"]'))ev.preventDefault()});
cv.addEventListener('pointerdown',ev=>{if(curB&&!ev.target.closest('[data-e^="br:"]'))brOff()},true);
const _ps=paintSel;paintSel=function(){if(curB&&SS.size){curB=null;btb.hidden=true;brEnd(1)}_ps.apply(this,arguments)};
const _tp=tbPos;tbPos=function(){_tp.apply(this,arguments);if(curB)btbPos()};
addEventListener('keydown',e=>{if(!curB||isTyp(e)||$('#dlg').classList.contains('on'))return;if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();brDel()}else if(e.key==='Escape')brOff();else if(e.key==='Enter'){e.preventDefault();brEdit(curB)}});

// ===== Выделение диапазона веток: Shift — от первой до последней, Ctrl+Shift — только выбранные =====
function rangeSel(id,only){const a=ANC;if(!a||a===id||!P.items[a]||!P.items[id])return false;const par=x=>{const e=P.edges.find(e=>e.b===x&&e.a!==x&&P.items[e.a]);return e?e.a:''},pa=par(a);if(pa!==par(id))return false;
const sib=pa?[...new Set(P.edges.filter(e=>e.a===pa&&e.b!==pa&&P.items[e.b]).map(e=>e.b))]:Object.keys(P.items).filter(x=>!par(x)&&!P.items[x].fr),i0=sib.indexOf(a),j0=sib.indexOf(id);if(i0<0||j0<0)return false;
const ys=sib.map(k=>P.items[k].y),xs=sib.map(k=>P.items[k].x),ky=Math.max(...ys)-Math.min(...ys)>=Math.max(...xs)-Math.min(...xs)?'y':'x';sib.sort((p,q)=>P.items[p][ky]-P.items[q][ky]);
const i=sib.indexOf(a),j=sib.indexOf(id);if(only)select([...new Set([...SS,...branchOf([a,id])])]);else select([...branchOf(sib.slice(Math.min(i,j),Math.max(i,j)+1))]);return true}
