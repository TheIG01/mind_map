// ===== Скобки: объединяют несколько блоков общей подписью =====
const BR_SIDES=[['a','Авто'],['r','Справа'],['l','Слева'],['t','Сверху'],['b','Снизу']],BR_SH=[['c','Фигурная'],['s','Квадратная'],['p','Круглая']];
let curB=null;const brs=()=>P.br=(P.br||[]);
function brBox(b){const L=b.ids.map(i=>P.items[i]).filter(i=>i&&!HID.has(i.id));if(!L.length)return null;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;L.forEach(i=>{const z=zz(i);x0=Math.min(x0,i.x);y0=Math.min(y0,i.y);x1=Math.max(x1,i.x+z.w);y1=Math.max(y1,i.y+z.h)});return{x0,y0,x1,y1}}
const brSide=(b,B)=>b.s&&b.s!=='a'?b.s:((B.y1-B.y0)>=(B.x1-B.x0)*.8?'r':'b');
function brGeo(b,B,s,gap){const sh=b.sh||'c',h=b.d||24,pd=6,V=s==='r'||s==='l',Ls=(V?B.y1-B.y0:B.x1-B.x0)+pd*2,
mp=(v,u)=>(s==='r'?[B.x1+gap+v,B.y0-pd+u]:s==='l'?[B.x0-gap-v,B.y0-pd+u]:s==='b'?[B.x0-pd+u,B.y1+gap+v]:[B.x0-pd+u,B.y0-gap-v]).map(n=>Math.round(n*10)/10),
P2=c=>c.map(([k,...p])=>k+p.map(q=>mp(...q).join(' ')).join(' ')).join(' '),r=Math.min(h/2,Ls/4),m=Ls/2;let c,tv=h;
if(sh==='s')c=[['M',[0,0]],['L',[h/2,0]],['L',[h/2,Ls]],['L',[0,Ls]],['M',[h/2,m]],['L',[h,m]]];
else if(sh==='p'){c=[['M',[0,0]],['Q',[h*1.6,m],[0,Ls]]];tv=h*.8}
else c=[['M',[0,0]],['Q',[h/2,0],[h/2,r]],['L',[h/2,m-r]],['Q',[h/2,m],[h,m]],['Q',[h/2,m],[h/2,m+r]],['L',[h/2,Ls-r]],['Q',[h/2,Ls],[0,Ls]]];
return{d:P2(c),tip:mp(tv,m)}}
function brDraw(){const sv=$('#sv2');if(!sv||!P||!P.br||!P.br.length)return;const A=P.br.filter(b=>{b.ids=b.ids.filter(i=>P.items[i]);return b.ids.length});if(A.length!==P.br.length)P.br=A;
const on0=!!document.getElementById('bl');let h='';
A.forEach((b,n)=>{const B=brBox(b);if(!B)return;const s=brSide(b,B),lv=A.filter((o,m)=>{if(o===b)return false;const ob=brBox(o);return ob&&brSide(o,ob)===s&&o.ids.every(i=>b.ids.includes(i))&&(o.ids.length<b.ids.length||m<n)}).length,
gap=(b.g??14)+lv*((b.d||24)+10),g=brGeo(b,B,s,gap),on=on0&&curB===b.id,c=on?'#2563eb':(b.c||curEdge),w=(b.w||2)+(on?.8:0),ds=b.ds==='d'?' stroke-dasharray="7 6"':b.ds==='o'?` stroke-dasharray="0.1 ${w*3+3}"`:'',op=b.op&&b.op<1?` stroke-opacity="${b.op}"`:'';
h+=`<path class="bp" d="${g.d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"${ds}${op}/><path class="eh" data-e="br:${b.id}" d="${g.d}" fill="none" stroke="transparent" stroke-width="18"/>`;
if(b.l){const fz=b.fz||14,[x,y]=g.tip,t=s==='r'?[x+10,y+fz*.35,'start']:s==='l'?[x-10,y+fz*.35,'end']:s==='b'?[x,y+fz+8,'middle']:[x,y-8,'middle'];
h+=`<text class="eh" data-e="br:${b.id}" x="${t[0]}" y="${t[1]}" text-anchor="${t[2]}" font-size="${fz}" font-weight="${b.b?700:500}" style="pointer-events:all;cursor:pointer;paint-order:stroke;stroke:var(--bg);stroke-width:5px;fill:${c}">${esc(b.l)}</text>`}});
sv.insertAdjacentHTML('beforeend',h)}
const _edges=edges;edges=function(){_edges();brDraw()};
const _edlg=edgeDlg;edgeDlg=function(id){return typeof id==='string'&&id.startsWith('br:')?brDlg(id.slice(3)):_edlg.apply(this,arguments)};
const _cl=clone;clone=function(ids,dx,dy){const r=_cl(ids,dx,dy),m={};if(r&&P.br){ids.forEach((id,i)=>m[id]=r[i]);P.br.filter(b=>b.ids.every(i=>m[i])).forEach(b=>P.br.push({...b,id:uid(),ids:b.ids.map(i=>m[i])}))}return r};
function brAdd(mode){const L=sels();if(!L.length)return toast('Выделите блоки, вокруг которых нужна скобка');let ids=L.map(i=>i.id);
if(mode==='kids'){const k=[...new Set(P.edges.filter(e=>ids.includes(e.a)&&P.items[e.b]&&!ids.includes(e.b)).map(e=>e.b))];if(k.length)ids=k;else toast('У блока нет дочерних: скобка вокруг самого блока')}
const ex=brs().find(b=>b.ids.length===ids.length&&ids.every(i=>b.ids.includes(i)));if(ex)return brDlg(ex.id);
hp();const b={id:uid(),ids,l:'',...(P.bs||{})};brs().push(b);edges();save();brDlg(b.id,1)}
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
else if(d.ba==='del'){P.br=brs().filter(x=>x!==b);curB=null;cls();edges();save();return}
else if(d.ba==='ok'){cls();edges();return}
else return;up()}}
addEventListener('keydown',e=>{if(e.code!=='KeyB'||e.ctrlKey||e.metaKey||e.altKey||!live()||typing(e)||!SS.size)return;e.preventDefault();brAdd(e.shiftKey?'kids':'sel')});
$('#tb').addEventListener('click',e=>{if(e.target.closest('[data-t="br"]'))brAdd(e.shiftKey?'kids':'sel')});
$('#dlg').addEventListener('click',e=>{if(e.target.id==='dlg')setTimeout(edges,0)});addEventListener('keydown',e=>{if(e.key==='Escape')setTimeout(edges,60)});
