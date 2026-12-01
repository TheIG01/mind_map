// ===== Форматы майнд-карт: чтение и запись (v2.2) =====
const FMT_LIST=['XMind','FreeMind / Freeplane','MindMeister','MindManager','SimpleMind','iThoughts','MindMup','KityMinder','OPML','Mermaid','Markdown','TXT','HTML','JSON'];
const EXT={xmind:'XMind',mm:'FreeMind / Freeplane',mmap:'MindManager',smmx:'SimpleMind',itmz:'iThoughts',mind:'MindMeister',mup:'MindMup',km:'KityMinder',opml:'OPML',mmd:'Mermaid',mermaid:'Mermaid',md:'Markdown',markdown:'Markdown',txt:'Текст',html:'HTML',htm:'HTML',json:'JSON',xml:'XML'};
const Nd=(t,n,l,c)=>({t:String(t==null?'':t).replace(/\s+/g,' ').trim(),n:n||'',l:l||'',c:c||[]});
const NN=(t,n,l,c)=>{const x=Nd(t,n,l,c);if(typeof t==='string'&&t.includes('\n'))x.t=t.trim();return x};
const cntN=F=>F.reduce((s,n)=>s+1+cntN(n.c),0);
// --- мини-парсер XML (без DOMParser) ---
const dxe=s=>s.replace(/&(#x[0-9a-f]+|#\d+|lt|gt|amp|quot|apos);/gi,(m,e)=>{e=e.toLowerCase();if(e==='lt')return'<';if(e==='gt')return'>';if(e==='amp')return'&';if(e==='quot')return'"';if(e==='apos')return"'";try{return String.fromCodePoint(e[1]==='x'?parseInt(e.slice(2),16):+e.slice(1))}catch(_){return''}});
function xp(s){s=s.replace(/^\uFEFF/,'').replace(/<\?[\s\S]*?\?>|<!--[\s\S]*?-->|<!DOCTYPE[^>[]*(\[[\s\S]*?\])?\s*>/gi,'');const re=/<!\[CDATA\[([\s\S]*?)\]\]>|<(\/?)([\w:.-]+)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g,root={n:'#',a:{},k:[],t:''},st=[root];let m;
while((m=re.exec(s))){const c=st[st.length-1];if(m[1]!=null)c.t+=m[1];else if(m[6]!=null)c.t+=dxe(m[6]);else if(m[2]){if(st.length>1)st.pop()}else{const e={n:m[3].replace(/^.*:/,''),a:{},k:[],t:''};m[4].replace(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g,(_,k,v,w)=>{e.a[k.replace(/^.*:/,'')]=dxe(v!=null?v:w)});c.k.push(e);if(!m[5])st.push(e)}}
if(!root.k.length)throw new Error('xml');return root.k[0]}
const Kd=(e,n)=>e.k.filter(c=>c.n===n),deep=e=>e.t+e.k.map(deep).join(' '),fd=(e,n,o=[])=>{e.k.forEach(c=>{if(c.n===n)o.push(c);fd(c,n,o)});return o};
const para=e=>{const o=[],w=x=>{if(x.n==='p'||x.n==='li')o.push(deep(x).replace(/\s+/g,' ').trim());else if(x.k.length)x.k.forEach(w);else if(x.t.trim())o.push(x.t.trim())};w(e);return o.filter(Boolean).join('\n')};
const TXA=['TEXT','text','title','name','label','caption','PlainText'],ttl=e=>{for(const k of TXA)if(e.a[k])return e.a[k];for(const k of['title','text','name']){const c=Kd(e,k)[0];if(c&&deep(c).trim())return deep(c).trim()}return null};
// возвращает [название формата, список корневых узлов]
function xforest(r){const n=r.n.toLowerCase();
if(n==='opml'){const ol=o=>Nd(o.a.text||o.a.title||'',o.a._note||o.a.note||'',o.a.url||o.a.htmlUrl||'',Kd(o,'outline').map(ol));return['OPML',Kd(Kd(r,'body')[0]||r,'outline').map(ol)]}
if(r.n==='map'&&Kd(r,'node').length){const fm=e=>{const rc=Kd(e,'richcontent'),nt=rc.find(x=>x.a.TYPE==='NOTE'),ni=rc.find(x=>x.a.TYPE==='NODE');return NN(e.a.TEXT!=null?e.a.TEXT:ni?para(ni):'',nt?para(nt):'',e.a.LINK||'',Kd(e,'node').map(fm))};return['FreeMind / Freeplane',Kd(r,'node').map(fm)]}
const sh=n==='sheet'?[r]:fd(r,'sheet');
if(n==='xmap-content'||sh.length){const xm=t=>{const ch=Kd(t,'children')[0],tp=ch?Kd(ch,'topics').filter(s=>(s.a.type||'attached')==='attached').flatMap(s=>Kd(s,'topic')):[],no=Kd(t,'notes')[0],ti=Kd(t,'title')[0];return NN(ti?deep(ti):'',no?deep(Kd(no,'plain')[0]||no):'',t.a.href||'',tp.map(xm))};return['XMind',sh.map(s=>Kd(s,'topic')[0]).filter(Boolean).map(xm)]}
const one=fd(r,'OneTopic');
if(one.length){const mt=e=>{const tx=Kd(e,'Text')[0];return Nd(tx?tx.a.PlainText||deep(tx):'','','',Kd(e,'SubTopics').flatMap(s=>Kd(s,'Topic')).map(mt))};return['MindManager',one.flatMap(o=>Kd(o,'Topic')).map(mt)]}
const tl=fd(r,'topic').filter(x=>x.a.parent!=null&&x.a.text!=null);
if(tl.length){const M={},Rt=[];tl.forEach(x=>M[x.a.id]=Nd(x.a.text.replace(/\\N/g,' '),x.a.note||''));tl.forEach(x=>{const p=M[x.a.parent],c=M[x.a.id];(p&&p!==c?p.c:Rt).push(c)});return['SimpleMind',Rt]}
const sub=e=>e.k.flatMap(c=>ttl(c)!=null?[gx(c)]:sub(c)),gx=e=>Nd(ttl(e),e.a.note||e.a.notes||'',e.a.link||e.a.href||e.a.url||'',sub(e));
return['XML',ttl(r)!=null?[gx(r)]:sub(r)]}
// --- JSON: универсальный обход (XMind, MindMup, KityMinder, MindMeister и др.) ---
const JT=['title','text','name','label','topic','content','caption','summary'],JC=['children','nodes','ideas','topics','subnodes','subtopics','items','branches','kids','attached','childNodes','child'];
const jstr=v=>typeof v==='string'?v:typeof v==='number'?String(v):v&&typeof v==='object'&&!Array.isArray(v)?(jstr(v.plain&&v.plain.content)||jstr(v.plain)||jstr(v.content)||jstr(v.text)||jstr(v.title)||''):'';
function jnode(o){if(typeof o==='string')return Nd(o);if(!o||typeof o!=='object')return null;const d=o.data&&typeof o.data==='object'?o.data:{};let t='';for(const k of JT){t=jstr(o[k])||jstr(d[k]);if(t)break}
const n=jstr(o.note)||jstr(o.notes)||jstr(o.comment)||jstr(d.note)||jstr(o.attr&&o.attr.note)||'',l=jstr(o.link)||jstr(o.href)||jstr(o.url)||jstr(d.hyperlink)||jstr(d.link)||'';let kids=[];
for(const k of JC){const c=o[k];if(c==null)continue;if(Array.isArray(c))kids=c;else if(typeof c==='object'){kids=Array.isArray(c.attached)?c.attached:Object.keys(c).sort((a,b)=>(a<0)-(b<0)||Math.abs(a)-Math.abs(b)).map(x=>c[x])}if(kids.length)break}
return NN(t,n,l,kids.map(jnode).filter(Boolean))}
const PF=['parentId','parent','pid','parent_id','parentID'];
function jflat(arr){const M=new Map(),R=[];arr.forEach(x=>{const nd=jnode({...x,children:undefined,nodes:undefined,ideas:undefined});nd._x=x;M.set(String(x.id),nd)});M.forEach(nd=>{let p=null;for(const k of PF)if(nd._x[k]!=null&&nd._x[k]!==''){p=M.get(String(nd._x[k]));break}(p&&p!==nd?p.c:R).push(nd)});return R}
function jforest(d){if(Array.isArray(d)){if(d.length&&d.every(x=>x&&typeof x==='object')&&d.some(x=>x.id!=null&&PF.some(k=>x[k]!=null)))return jflat(d);return d.flatMap(jforest)}
if(!d||typeof d!=='object')return[];if(d.rootTopic)return[jnode(d.rootTopic)];if(d.root&&typeof d.root==='object')return jforest(d.root);
if(Array.isArray(d.nodes)&&d.nodes.some(x=>x&&x.id!=null&&PF.some(k=>x[k]!=null)))return jflat(d.nodes);
if(d.nodes&&!Array.isArray(d.nodes)&&typeof d.nodes==='object'){const v=Object.values(d.nodes);if(v.length&&v.some(x=>x&&PF.some(k=>x[k]!=null)))return jflat(v.map((x,i)=>({id:Object.keys(d.nodes)[i],...x})))}
const r=jnode(d);if(r.t)return[r];if(r.c.length)return r.c;for(const v of Object.values(d)){if(v&&typeof v==='object'){const f=jforest(v);if(f.length)return f}}return[]}
// --- текст: Markdown, TXT, Mermaid mindmap, HTML ---
const mdN=t=>{let l='';t=t.replace(/\[([^\]]*)\]\((\S+?)\)/g,(_,a,u)=>{l=l||u;return a}).replace(/\*\*|__|`/g,'').replace(/^\[[ xX]\]\s*/,'').replace(/\s#+$/,'');return Nd(t,'',l)};
function tforest(L){const R=[],st=[];L.forEach(({r,t})=>{if(!t.trim())return;const n=mdN(t);while(st.length&&st[st.length-1].r>=r)st.pop();(st.length?st[st.length-1].n.c:R).push(n);st.push({r,n})});return R}
const iw=s=>s.replace(/\t/g,'    ').length;
function textForest(s){const L=[];s.split(/\r?\n/).forEach(l=>{if(!l.trim()||/^\s*(```|~~~)/.test(l))return;let m=l.match(/^\s{0,3}(#{1,6})\s+(.*)$/);if(m)L.push({r:-10+m[1].length,t:m[2]});else{m=l.match(/^([ \t]*)(?:[-*+•–]\s+|\d+[.)]\s+)?(.*)$/);L.push({r:iw(m[1]),t:m[2]})}});return tforest(L)}
function mmdForest(s){const L=[];s.replace(/^\s*---[\s\S]*?---\s*/,'').split(/\r?\n/).forEach(l=>{if(!l.trim()||/^\s*(mindmap\b|%%|:::|::icon|---)/.test(l))return;let t=l.trim().replace(/:::\S+$/,'');const m=t.match(/^[^\s()\[\]{}]*(?:\(\(|\)\)|\(|\)|\[\[|\[|\{\{|\{)(.*?)(?:\)\)|\(\(|\)|\(|\]\]|\]|\}\}|\})$/);if(m)t=m[1];L.push({r:iw(l.match(/^[ \t]*/)[0]),t:t.replace(/^["']|["']$/g,'')})});return tforest(L)}
function htmlForest(t){const d=new DOMParser().parseFromString(t,'text/html'),ul=d.querySelector('ul,ol');if(!ul)return[];const lis=e=>[...e.children].filter(x=>x.tagName==='LI'),li=e=>{const c=e.cloneNode(true);c.querySelectorAll('ul,ol').forEach(x=>x.remove());const a=c.querySelector('a');return Nd(c.textContent,'',a?a.getAttribute('href'):'',[...e.children].filter(x=>/^[uo]l$/i.test(x.tagName)).flatMap(u=>lis(u).map(li)))},F=lis(ul).map(li),h=d.querySelector('h1');return h&&F.length?[Nd(h.textContent,'','',F)]:F}
// --- определение формата и разбор ---
function parseStr(txt,ex,nm){txt=txt.replace(/^\uFEFF/,'');const s=txt.trimStart();let kind,F,tx=0,nat=0;
if(s[0]==='{'||s[0]==='['){let d=null;try{d=JSON.parse(s)}catch(_){}
 if(d){if(!Array.isArray(d)&&(d.projects||d.maps||(d.items&&d.edges)||(d.nodes&&!Array.isArray(d.nodes)&&Object.values(d.nodes).every(n=>n&&n.style)))){return{nm,kind:'IG Mind (проект / бэкап)',nat:1,txt,cntN:d.projects?d.projects.length+' проект.':d.maps?d.maps.length+' карт':'1 проект'}}
  F=jforest(d);kind=EXT[ex]&&ex!=='json'?EXT[ex]:'JSON'}}
if(!F){if(/^(---[\s\S]*?---\s*)?mindmap\b/i.test(s)){F=mmdForest(txt);kind='Mermaid';tx=1}
 else if(/^<!doctype html|^<html/i.test(s)){F=htmlForest(txt);kind='HTML';tx=1}
 else if(s[0]==='<'){const r=xforest(xp(txt));kind=EXT[ex]&&!['xml','html'].includes(ex)?EXT[ex]:r[0];F=r[1]}
 else{F=ex==='mmd'||ex==='mermaid'?mmdForest(txt):textForest(txt);kind=EXT[ex]||'Текст';tx=1}}
F=(F||[]).filter(Boolean);if(!F.length)throw new Error('empty');return{nm,kind,F,tx}}
async function parseFile(f){const buf=await f.arrayBuffer(),u=new Uint8Array(buf),nm=f.name.replace(/\.[^.]+$/,''),ex=(f.name.split('.').pop()||'').toLowerCase();let txt;
if(u[0]===0x50&&u[1]===0x4b){const z=await unzip(buf),ks=Object.keys(z);let k=null;for(const w of['content.json','content.xml','Document.xml']){k=ks.find(x=>x===w||x.endsWith('/'+w));if(k)break}
 if(!k)k=ks.filter(x=>/\.(json|xml)$/i.test(x)&&!/manifest|metadata|meta\.xml|style|theme|setting|content_types|\.rels|META-INF/i.test(x)).sort((a,b)=>z[b].length-z[a].length)[0];if(!k)throw new Error('zip');txt=z[k]}
else txt=new TextDecoder().decode(u);return parseStr(txt,ex,nm)}
// --- запись ---
const xe=s=>esc(String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'')),one1=s=>String(s).replace(/\s*\n\s*/g,' ').trim();
const CT=(()=>{const t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})(),crc=u=>{let c=-1;for(let i=0;i<u.length;i++)c=CT[(c^u[i])&255]^(c>>>8);return(c^-1)>>>0};
function mkZip(files){const te=new TextEncoder(),parts=[],cd=[],ks=Object.keys(files);let off=0;
ks.forEach(name=>{const nb=te.encode(name),d=te.encode(files[name]),c=crc(d),lh=new DataView(new ArrayBuffer(30)),ch=new DataView(new ArrayBuffer(46));
lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);lh.setUint16(12,0x21,true);lh.setUint32(14,c,true);lh.setUint32(18,d.length,true);lh.setUint32(22,d.length,true);lh.setUint16(26,nb.length,true);
ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint16(14,0x21,true);ch.setUint32(16,c,true);ch.setUint32(20,d.length,true);ch.setUint32(24,d.length,true);ch.setUint16(28,nb.length,true);ch.setUint32(42,off,true);
parts.push(new Uint8Array(lh.buffer),nb,d);cd.push(new Uint8Array(ch.buffer),nb);off+=30+nb.length+d.length});
const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,ks.length,true);e.setUint16(10,ks.length,true);e.setUint32(12,cd.reduce((s,x)=>s+x.length,0),true);e.setUint32(16,off,true);
return new Blob([...parts,...cd,new Uint8Array(e.buffer)],{type:'application/zip'})}
const WR={
xmind:(R,nm)=>{let k=0;const id=()=>'t'+(++k).toString(36)+Math.random().toString(36).slice(2,8),
j=n=>{const o={id:id(),class:'topic',title:n.t};if(n.n)o.notes={plain:{content:n.n}};if(n.l)o.href=n.l;if(n.c.length)o.children={attached:n.c.map(j)};return o},
x=n=>`<topic id="${id()}"${n.l?` xlink:href="${xe(n.l)}"`:''}><title>${xe(n.t)}</title>${n.n?`<notes><plain>${xe(n.n)}</plain></notes>`:''}${n.c.length?`<children><topics type="attached">${n.c.map(x).join('')}</topics></children>`:''}</topic>`,
rt=j(R);rt.structureClass='org.xmind.ui.map.clockwise';const H='<?xml version="1.0" encoding="UTF-8" standalone="no"?>';
return mkZip({'content.json':JSON.stringify([{id:id(),class:'sheet',title:nm,rootTopic:rt}]),'metadata.json':JSON.stringify({creator:{name:'IG Mind'}}),'manifest.json':JSON.stringify({'file-entries':{'content.json':{},'metadata.json':{}}}),
'content.xml':H+`<xmap-content xmlns="urn:xmind:xmap:xmlns:content:2.0" xmlns:xlink="http://www.w3.org/1999/xlink" modified-by="IG Mind" version="2.0"><sheet id="${id()}"><topic id="${id()}"${R.l?` xlink:href="${xe(R.l)}"`:''}><title>${xe(R.t)}</title>${R.n?`<notes><plain>${xe(R.n)}</plain></notes>`:''}${R.c.length?`<children><topics type="attached">${R.c.map(x).join('')}</topics></children>`:''}</topic><title>${xe(nm)}</title></sheet></xmap-content>`,
'META-INF/manifest.xml':H+'<manifest xmlns="urn:xmind:xmap:xmlns:manifest:1.0"><file-entry full-path="content.xml" media-type="text/xml"/><file-entry full-path="META-INF/" media-type=""/><file-entry full-path="META-INF/manifest.xml" media-type="text/xml"/></manifest>'})},
mm:R=>{let k=0;const w=(n,d,i)=>`<node ID="ID_${++k}" TEXT="${xe(n.t)}"${n.l?` LINK="${xe(n.l)}"`:''}${d===1?` POSITION="${i%2?'left':'right'}"`:''}>${n.n?`<richcontent TYPE="NOTE"><html><head></head><body>${n.n.split('\n').map(p=>`<p>${xe(p)}</p>`).join('')}</body></html></richcontent>`:''}${n.c.map((c,j)=>w(c,d+1,j)).join('')}</node>`;return'<?xml version="1.0" encoding="UTF-8"?>\n<map version="1.0.1">\n'+w(R,0,0)+'\n</map>'},
opml:(R,nm)=>{const w=n=>`<outline text="${xe(n.t)}"${n.n?` _note="${xe(n.n)}"`:''}${n.l?` url="${xe(n.l)}"`:''}${n.c.length?`>${n.c.map(w).join('')}</outline>`:'/>'}`;return`<?xml version="1.0" encoding="UTF-8"?><opml version="2.0"><head><title>${xe(nm)}</title></head><body>${w(R)}</body></opml>`},
mup:R=>{let k=0;const w=n=>{const o={id:++k,title:n.t},nt=[n.n,n.l].filter(Boolean).join('\n');if(nt)o.attr={note:{index:1,text:nt}};if(n.c.length){o.ideas={};n.c.forEach((c,i)=>o.ideas[i+1]=w(c))}return o};return JSON.stringify({id:'root',formatVersion:3,ideas:{1:w(R)}})},
mmd:R=>{const sp=/[()\[\]{}"]|^:/,tx=t=>sp.test(t)?`["${t.replace(/"/g,"'")}"]`:t;let k=0;const w=(n,d)=>'  '.repeat(d+1)+(sp.test(n.t)?`n${++k}${tx(n.t)}`:n.t)+'\n'+n.c.map(c=>w(c,d+1)).join('');return'mindmap\n  '+(sp.test(R.t)?`root${tx(R.t)}`:`root((${R.t}))`)+'\n'+R.c.map(c=>w(c,1)).join('')},
txt:R=>{const w=(n,d)=>'\t'.repeat(d)+n.t+'\n'+n.c.map(c=>w(c,d+1)).join('');return w(R,0)}};

// ===== Импорт / экспорт: интерфейс =====
function forestOf(){const a=adj(),inn=new Set(P.edges.filter(e=>P.items[e.a]&&P.items[e.b]).map(e=>e.b)),used=new Set(),srt=P.type==='site'?(p,q)=>p.x-q.x||p.y-q.y:(p,q)=>p.y-q.y||p.x-q.x;
const mk=i=>{used.add(i.id);const o=[];(a[i.id]||[]).map(k=>P.items[k]).filter(k=>k&&!k.fr).sort(srt).forEach(k=>{if(!used.has(k.id))o.push(mk(k))});return{t:one1(i.t||''),n:[i.d,i.n].filter(Boolean).join('\n'),l:i.link||'',c:o}},
L=Object.values(P.items).filter(i=>!i.fr),F=L.filter(i=>!inn.has(i.id)).sort(srt).map(mk);L.filter(i=>!used.has(i.id)).sort(srt).forEach(i=>{if(!used.has(i.id))F.push(mk(i))});return F}
function graft(F){const ex=Object.values(P.items),bx=ex.length?Math.min(...ex.map(i=>i.x)):0,by=ex.length?Math.max(...ex.map(i=>i.y+zz(i).h))+120:0;hp();const ids=new Set(),mp=P.type==='map',go=(n,par,col,d)=>{const i=newItem(P.type==='site'?'block':'idea',0,0,n.t||'—');if(n.n)i.n=n.n;if(n.l)i.link=n.l;if(mp)i.c=col;P.items[i.id]=i;ids.add(i.id);if(par)P.edges.push({id:uid(),a:par,b:i.id,l:'',...(mp&&P.bc?{c:col}:{})});n.c.forEach((c,k)=>go(c,i.id,d===0?COL[k%COL.length]:col,d+1))};F.forEach(r=>go(r,null,'#171717',0));render();autoLayout(P.type==='site'?'down':'right',ids,bx,by);return ids.size}
let IMP={here:0,to:'here',items:[]};
function impDlg(here,files){const ed=!$('#ed').hidden&&P;IMP={here:!!(here&&ed),to:'here',items:[]};
dlg(`<h3>Импорт</h3><div class="dz" id="dz" tabindex="0" role="button"><b>⬆ Перетащите файлы сюда</b><span>или нажмите, чтобы выбрать на устройстве · можно несколько сразу</span></div><div class="fm">${FMT_LIST.map(x=>`<i>${x}</i>`).join('')}</div><p class="mu" style="margin:0;font-size:12px">Формат определяется по содержимому, расширение не важно.</p><details><summary>Или вставить текст / список</summary><textarea id="ipt" rows="6" placeholder="Корень&#10;  Ветка 1&#10;    Лист&#10;  Ветка 2"></textarea><div class="row"><button class="b" id="ipa">Разобрать текст</button></div></details><label>Оформление новой карты</label><select id="ipr">${Object.entries(PRESETS).map(([k,v])=>`<option value="${k}"${k===(PRESETS[S.pr]?S.pr:'mind')?' selected':''}>${v.n}</option>`).join('')}</select><div id="ip"></div><div class="row"><button class="b" id="ixc">Отмена</button><button class="b p" id="ixo" disabled>Импортировать</button></div>`);
const dz=$('#dz'),pick=()=>{const i=document.createElement('input');i.type='file';i.multiple=true;i.onchange=()=>impAdd([...i.files]);i.click()};
dz.onclick=pick;dz.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick()}};dz.ondragover=()=>dz.classList.add('ov');dz.ondragleave=dz.ondrop=()=>dz.classList.remove('ov');
$('#ipa').onclick=()=>{const t=$('#ipt').value;if(!t.trim())return;try{IMP.items.push(parseStr(t,'txt','Импорт'));$('#ipt').value='';impView()}catch(_){toast('Не удалось разобрать текст')}};
$('#ixc').onclick=cls;$('#ixo').onclick=impRun;
$('#ip').onclick=e=>{const r=e.target.closest('[data-rm]');if(r){IMP.items.splice(+r.dataset.rm,1);impView()}};$('#ip').onchange=e=>{if(e.target.name==='ig')IMP.to=e.target.value};
if(files&&files.length)impAdd(files)}
async function impAdd(fs){for(const f of fs){try{IMP.items.push(await parseFile(f))}catch(e){toast('Не удалось прочитать «'+f.name+'»')}}impView()}
function impView(){const I=IMP.items,tr=(F,d=0,o=[])=>{F.forEach(n=>{if(o.length<14)o.push('  '.repeat(d)+(d?'– ':'')+n.t.slice(0,60));tr(n.c,d+1,o)});return o};
$('#ip').innerHTML=I.map((it,k)=>`<div class="ip"><header><b>${esc(it.nm)}</b><span><small>${esc(it.kind)} · ${it.nat?esc(it.cnt):cntN(it.F)+' блок.'}</small><button class="x" data-rm="${k}" aria-label="Убрать">✕</button></span></header>${it.nat?'':`<pre>${esc(tr(it.F).join('\n'))}${cntN(it.F)>14?'\n…':''}</pre>`}</div>`).join('')+(IMP.here&&I.some(i=>!i.nat)?`<label class="ck" style="margin:8px 0 0"><input type="radio" name="ig" value="here"${IMP.to==='here'?' checked':''}> Добавить в «${esc(P.name)}»</label><label class="ck" style="margin:4px 0 0"><input type="radio" name="ig" value="new"${IMP.to==='new'?' checked':''}> Создать новую карту</label>`:'');$('#ixo').disabled=!I.length}
async function impRun(){const I=IMP.items;if(!I.length)return;const here=IMP.here&&IMP.to!=='new',pr=($('#ipr')||{}).value||'';if(pr)S.pr=pr;cls();let n=0,m=0;
for(const it of I){if(it.nat){try{impJson(it.txt);m++}catch(_){toast('Не удалось импортировать «'+it.nm+'»')}continue}
let F=it.F;if(it.tx&&F.length>1&&!here)F=[Nd(it.nm,'','',F)];
if(!here){const p=mkProject('map','',it.nm.slice(0,80)||'Импорт');p.items={};p.edges=[];S.projects.push(p);openProj(p.id);if(pr)setPresetMeta(pr)}
n+=graft(F);if(!here&&pr&&PRESETS[pr]&&PRESETS[pr].lv)applyPreset(pr);m++;fit();if(I.length>1)await new Promise(r=>setTimeout(r,450))}
save();if(I.length>1&&!here&&P){home()}toast(here||I.length===1?'Импортировано блоков: '+n:'Импортировано карт: '+m)}
function importFile(here){impDlg(here)}
function expDlg(){const B=(x,t,s,p)=>`<button class="b${p?' p':''}" data-x="${x}"><span><b>${t}</b><br><small class="mu">${s}</small></span></button>`;
dlg(`<h3>Экспорт</h3><div class="ex2"><p class="sec">Майнд-карта: открыть в других программах</p><div class="g2">${B('xmind','XMind','.xmind · MindMeister, Mindomo',1)}${B('mm','FreeMind / Freeplane','.mm · MindMeister, MindManager')}${B('opml','OPML','.opml · аутлайнеры')}${B('mup','MindMup','.mup')}${B('mmd','Mermaid','.mmd · GitHub, Notion')}${B('md','Markdown','.md')}${B('txt','Текст с отступами','.txt · вставить куда угодно')}${B('csv','Таблица','.csv · Excel')}</div>
<p class="sec" style="margin:14px 0 6px">Картинка</p><div class="g2">${B('png2','PNG ×2','обычный')}${B('pngt2','PNG без фона','прозрачный')}${B('png4k','PNG 4K','для печати')}${B('svg','SVG','вектор')}${B('jpg2','JPG ×2','')}${B('webp2','WebP ×2','')}</div>
<p class="sec" style="margin:14px 0 6px">Документ и бэкап</p><div class="g2">${B('pdf','PDF для клиента','предпросмотр и печать')}${B('html','HTML-страница','интерактивная')}${B('json','JSON проекта','полный бэкап в IG Mind')}</div></div><div class="row"><button class="b" id="exi">⬆ Импорт в этот проект…</button></div>`);
$('#exi').onclick=()=>impDlg(1);
$('.box').onclick=e=>{const x=(e.target.closest('[data-x]')||{dataset:{}}).dataset.x;if(!x)return;cls();const nm=(P.name||'map').replace(/[\\/:*?"<>|]+/g,'_');
if(x==='pdf')return pdfDlg();if(x==='json')return dl(nm+'.json',snapP());if(x==='md')return dl(nm+'.md',md(),'text/markdown');if(x==='csv')return dl(nm+'.csv',csv(),'text/csv');
if(x==='html'){const h=viewerHtml();if(!h)return toast('Проект пуст');return dl(nm+'.html',h,'text/html')}
if(WR[x]){const F=forestOf();if(!F.length)return toast('Проект пуст');const R=F.length===1?F[0]:{t:P.name,n:'',l:'',c:F},o=WR[x](R,P.name);return dl(nm+'.'+x,o,o instanceof Blob?'application/zip':x==='mup'?'application/json':'text/plain')}
const s=schemeSVG(1);if(!s)return toast('Проект пуст');
if(x==='svg')dl(nm+'.svg',s.svg,'image/svg+xml');else if(x==='pngt2')png(schemeSVG(0),2,nm+'-transparent');else if(x.startsWith('jpg'))png(s,+x.slice(3),nm,'image/jpeg','jpg');else if(x.startsWith('webp'))png(s,+x.slice(4),nm,'image/webp','webp');else if(x==='png4k')png(s,4000/s.W,nm+'-4k');else png(s,+x.slice(3),nm)}}
$('#ex').onclick=expDlg;$('#hi3').onclick=()=>impDlg(0);
{let dgc=0;const hasF=e=>e.dataTransfer&&[...(e.dataTransfer.types||[])].includes('Files'),ready=()=>S&&(!$('#home').hidden||!$('#ed').hidden),dzOn=()=>$('#dlg').classList.contains('on')&&$('#dz');
addEventListener('dragenter',e=>{if(hasF(e)&&ready()&&!dzOn()){dgc++;document.body.classList.add('dg')}});
addEventListener('dragleave',e=>{if(hasF(e)&&--dgc<=0){dgc=0;document.body.classList.remove('dg')}});
addEventListener('dragover',e=>{if(hasF(e)&&ready())e.preventDefault()});
addEventListener('drop',e=>{if(!hasF(e))return;dgc=0;document.body.classList.remove('dg');if(!ready())return;e.preventDefault();const f=[...e.dataTransfer.files];if(dzOn())impAdd(f);else impDlg(!$('#ed').hidden,f)})}


// ===== v3: оформление, меню, шаблоны на главной =====
(()=>{
const LS='igm_ui',H=document.documentElement;let UI={};try{UI=JSON.parse(localStorage.getItem(LS)||'{}')||{}}catch(e){}
const hasS=()=>typeof S!=='undefined'&&!!S,inP=()=>typeof P!=='undefined'&&!!P;
const persist=()=>{try{localStorage.setItem(LS,JSON.stringify(UI))}catch(e){}if(hasS()){S.ui={...UI};save()}};
const applyUI=()=>{H.dataset.r=String(UI.r??1);H.dataset.fs=UI.fs||'m';H.classList.toggle('noanim',!!UI.na)};
Object.assign(TH,{
nord:{n:'Север',bg:'#2e3440',card:'#3b4252',tx:'#eceff4',mu:'#9aa5b8',bd:'#434c5e',bd2:'#4c566a',dot:'#3b4252',edge:'#88c0d0'},
dracula:{n:'Дракула',bg:'#282a36',card:'#343746',tx:'#f8f8f2',mu:'#a6accd',bd:'#44475a',bd2:'#565a73',dot:'#383a4b',edge:'#bd93f9'},
forest:{n:'Лес',bg:'#0f1a14',card:'#16251c',tx:'#e6f2ea',mu:'#8fae9b',bd:'#223529',bd2:'#2e4636',dot:'#1c2d22',edge:'#5fbf8a'},
espresso:{n:'Эспрессо',bg:'#1c1612',card:'#272019',tx:'#f3e9dc',mu:'#b09a84',bd:'#3a3027',bd2:'#4a3d31',dot:'#2e251e',edge:'#d4a373'},
ink:{n:'Тушь',bg:'#000000',card:'#0e0e10',tx:'#fafafa',mu:'#8b8b93',bd:'#1f1f23',bd2:'#2c2c32',dot:'#17171a',edge:'#a1a1aa'},
cyber:{n:'Неон',bg:'#0b0a1a',card:'#14122b',tx:'#eae8ff',mu:'#8f8bbd',bd:'#26224d',bd2:'#352f6b',dot:'#1c1940',edge:'#22d3ee'},
matcha:{n:'Матча',bg:'#f4f7ee',card:'#fcfdf9',tx:'#1f2a17',mu:'#6b7a5a',bd:'#e0e8d2',bd2:'#cfdbbb',dot:'#d9e3c8',edge:'#7aa05a'},
solar:{n:'Солнце',bg:'#fdf6e3',card:'#fffbee',tx:'#34454d',mu:'#7b8b8f',bd:'#eee8d5',bd2:'#e0d9bf',dot:'#e6dfc6',edge:'#2aa198'}});
const hx=h=>{h=h.replace('#','');if(h.length===3)h=[...h].map(c=>c+c).join('');return[0,2,4].map(i=>parseInt(h.substr(i,2),16))};
const mix=(a,b,p)=>{const A=hx(a),B=hx(b);return'#'+A.map((v,i)=>Math.round(v*(1-p)+B[i]*p).toString(16).padStart(2,'0')).join('')};
const lum=h=>{const[r,g,b]=hx(h).map(v=>v/255);return .2126*r+.7152*g+.0722*b};
const derive=(bg,card,tx,edge)=>({bg,card,tx,edge,mu:mix(tx,bg,.45),bd:mix(bg,tx,.1),bd2:mix(bg,tx,.18),dot:mix(bg,tx,.14)});
const regC=()=>((hasS()&&S.cth)||[]).forEach(t=>{TH[t.id]=Object.assign({n:t.n},t.c)});
const ap0=applyTheme;
applyTheme=function(id){const use=!inP()&&UI.th&&TH[UI.th]?UI.th:id;ap0(use);const t=TH[use||'light']||TH.light;H.style.colorScheme=lum(t.bg)<.45?'dark':'light';const m=document.querySelector('meta[name=theme-color]');if(m)m.content=t.bg;
if(hasS()&&S.acc){if(UI.acc!==S.acc){UI.acc=S.acc;try{localStorage.setItem(LS,JSON.stringify(UI))}catch(e){}}}else if(UI.acc)H.style.setProperty('--ac',UI.acc)};
const re=()=>applyTheme(inP()?P.th:'light');
const st0=start;start=function(){if(S.ui)UI=Object.assign({},UI,S.ui);regC();applyUI();applyTheme('light');return st0.apply(this,arguments)};
applyUI();applyTheme('light');
/* меню */
let popOff=null;
const closePop=()=>{const m=document.getElementById('pop');if(m)m.remove();if(popOff){removeEventListener('pointerdown',popOff,true);removeEventListener('keydown',popOff,true);removeEventListener('resize',popOff);popOff=null}};
function pop(a,items){const had=document.getElementById('pop'),same=had&&had._a===a;closePop();if(same)return;
const m=document.createElement('div');m.className='pop';m.id='pop';m._a=a;
m.innerHTML=items.map((it,i)=>it==='-'?'<hr>':it.note!==undefined?`<p class="pn">${esc(it.note)}</p>`:`<button data-i="${i}" class="${it[2]||''}"><i>${it[3]||''}</i><span>${esc(it[0])}</span></button>`).join('');
document.body.appendChild(m);
const r=a.getBoundingClientRect(),w=m.offsetWidth,h=m.offsetHeight;let x=Math.min(Math.max(8,r.right-w),innerWidth-w-8),y=r.bottom+6;if(y+h>innerHeight-8)y=Math.max(8,r.top-h-6);m.style.left=x+'px';m.style.top=y+'px';
m.onclick=e=>{const b=e.target.closest('button');if(!b)return;const it=items[+b.dataset.i];closePop();setTimeout(it[1],0)};
popOff=e=>{if(e.type==='keydown'){if(e.key==='Escape')closePop();return}if(e.type==='resize'||(!m.contains(e.target)&&!a.contains(e.target)))closePop()};
setTimeout(()=>{if(document.getElementById('pop')===m){addEventListener('pointerdown',popOff,true);addEventListener('keydown',popOff,true);addEventListener('resize',popOff)}},0)}
const clk=s=>()=>$(s).click();
$('#hmn').onclick=e=>pop(e.currentTarget,[['Оформление и темы',uiDlg,'','🎨'],['Мои шаблоны',tplDlg,'','🧩'],'-',['Импорт',clk('#hi'),'','⬆'],['Бэкап всех проектов',clk('#hb'),'','⬇'],'-',['Быстрая идея',clk('#hq2'),'','💡'],['Сроки по всем проектам',clk('#hd'),'','📅'],'-',['Настройки и офлайн',clk('#hs'),'','⚙'],['Обучение',clk('#hh'),'','❔'],['Старые карты (v1)',()=>{location.href='legacy.html'},'','🗂'],'-',['Выйти и забыть устройство',clk('#hx'),'dng','⎋'],{note:'IG Mind · версия 3.2'}]);
$('#htp').onclick=tplDlg;
$('#hm').onclick=e=>pop(e.currentTarget,[['Показ по шагам',clk('#play'),'','▶'],['История версий',clk('#hi2'),'','🕘'],['Команды · Ctrl+K',clk('#bpal'),'','⌘'],'-',['Свойства проекта',clk('#pp'),'','☰'],['Экспорт',clk('#ex'),'','⬆'],'-',['Сохранить как шаблон',saveTpl,'','🧩'],['Выровнять деревья',()=>alNow(0,1),'','↔'],['Мои шаблоны',tplDlg,'','📚'],['Оформление и темы',uiDlg,'','🎨'],'-',['Обучение',clk('#hlp'),'','❔'],{note:$('#st').textContent||''}]);
/* шаблоны на главной */
const hh0=home;home=function(){hh0.apply(this,arguments);try{deco()}catch(e){}};
function deco(){const my=S.tpls||[],st=$('#start');if(!st||!my.length||tab!=='all'||$('#hq').value)return;st.insertAdjacentHTML('afterbegin',`<p class="sec">Мои шаблоны</p><div class="mts">${my.map((t,i)=>`<button class="mt" data-my="${i}"><span class="th2">${tTh(t.p)}</span><span class="mb"><b>${esc(t.n)}</b><small>${TN[t.p.type]||''} · ${Object.keys(t.p.items||{}).length} бл.</small></span></button>`).join('')}<button class="mt more" data-mgr="1">Управлять шаблонами →</button></div>`)}
$('#start').addEventListener('click',e=>{const b=e.target.closest('[data-my],[data-mgr]');if(!b)return;b.dataset.mgr?tplDlg():useTpl(+b.dataset.my)});
/* окно «Оформление» */
function uiDlg(){const sc=($('.box')||{}).scrollTop||0,p=inP(),cur=p?(P.th||'light'):(UI.th||'light'),acc=S.acc||'#2563eb',cth=S.cth||[];
dlg(`<h3>Оформление</h3><label style="margin-top:0">${p?'Тема этого проекта':'Тема интерфейса'}</label><p class="mu" style="margin:0 0 8px;font-size:12.5px">${p?'Только для открытого проекта. Тема главной страницы меняется здесь же на главной.':'Главная, вход и меню. У каждого проекта своя тема холста: открыть проект → «Вид».'}</p><div class="th">${Object.entries(TH).map(([k,t])=>`<button class="tt2${cur===k?' on':''}" data-ut="${k}" style="background:${t.bg};color:${t.tx}"><i style="background:${t.edge}"></i><i style="background:${t.card};border:1px solid ${t.bd2}"></i><span>${esc(t.n)}</span></button>`).join('')}</div><div class="row"><button class="b" id="uall" style="flex-basis:100%">Применить эту тему ко всем проектам</button></div>
<label>Акцентный цвет</label><div class="sg">${ACC.map(c=>`<i class="sw${acc===c?' on':''}" data-ua="${c}" style="background:${c}"></i>`).join('')}<i class="sw cc" title="Свой цвет"><input type="color" id="uac" value="${/^#[0-9a-f]{6}$/i.test(acc)?acc:'#2563eb'}"></i></div>
<label>Скругления</label><div class="sg">${[['0','Острые'],['1','Мягкие'],['2','Круглые']].map(([v,n])=>`<button class="b${String(UI.r??1)===v?' on':''}" data-ur="${v}">${n}</button>`).join('')}</div>
<label>Размер текста</label><div class="sg">${[['s','Мелкий'],['m','Обычный'],['l','Крупный']].map(([v,n])=>`<button class="b${(UI.fs||'m')===v?' on':''}" data-uf="${v}">${n}</button>`).join('')}</div>
<label>Анимации</label><div class="sg"><button class="b${UI.na?'':' on'}" data-un="0">Включены</button><button class="b${UI.na?' on':''}" data-un="1">Отключены</button></div>
<label>Мои темы</label>${cth.map(t=>`<div class="mth"><span>${esc(t.n)}</span><button class="b" data-ce="${t.id}">Изменить</button><button class="b r" data-cd="${t.id}" aria-label="Удалить тему">✕</button></div>`).join('')}<div class="row" style="margin-top:6px"><button class="b" id="cnew" style="flex-basis:100%">＋ Создать свою тему</button></div><div class="row"><button class="b p" id="ucl" style="flex-basis:100%">Готово</button></div>`);
const box=$('.box');box.scrollTop=sc;
$('#uac').oninput=e=>{S.acc=UI.acc=e.target.value;re()};$('#uac').onchange=()=>{persist();if(inP())render()};
box.onclick=e=>{const g=s=>e.target.closest(s);let b;
if(b=g('[data-ut]')){const id=b.dataset.ut;if(inP()){P.th=id;applyTheme(id);render();save()}else{UI.th=id;persist();applyTheme('light')}return uiDlg()}
if(b=g('[data-ua]')){S.acc=UI.acc=b.dataset.ua;persist();re();if(inP())render();return uiDlg()}
if(b=g('[data-ur]')){UI.r=+b.dataset.ur;applyUI();persist();return uiDlg()}
if(b=g('[data-uf]')){UI.fs=b.dataset.uf;applyUI();persist();return uiDlg()}
if(b=g('[data-un]')){UI.na=+b.dataset.un;applyUI();persist();return uiDlg()}
if(g('#uall')){const id=inP()?(P.th||'light'):(UI.th||'light');return yn('Применить тему «'+esc((TH[id]||TH.light).n)+'» ко всем проектам?',()=>{S.projects.forEach(q=>q.th=id);save();re();if(inP())render();toast('Тема применена ко всем проектам')})}
if(b=g('[data-ce]'))return cthDlg(b.dataset.ce);
if(b=g('[data-cd]')){const id=b.dataset.cd;S.cth=(S.cth||[]).filter(t=>t.id!==id);delete TH[id];if(UI.th===id)UI.th='';persist();re();return uiDlg()}
if(g('#cnew'))return cthDlg();
if(g('#ucl'))cls()}}
function cthDlg(id){const ex=(S.cth||[]).find(t=>t.id===id),b0=ex?ex.c:TH.light,st={bg:b0.bg,card:b0.card,tx:b0.tx,edge:b0.edge};
dlg(`<h3>${ex?'Изменить тему':'Новая тема'}</h3><label style="margin-top:0">Название</label><input id="cn" maxlength="24" value="${esc(ex?ex.n:'Моя тема')}"><label>Взять за основу</label><select id="cb"><option value="">— текущие цвета —</option>${Object.entries(TH).map(([k,t])=>`<option value="${k}">${esc(t.n)}</option>`).join('')}</select><div class="cgrid">${[['bg','Фон'],['card','Блоки'],['tx','Текст'],['edge','Стрелки']].map(([k,n])=>`<label class="cp"><span>${n}</span><input type="color" data-ck="${k}" value="${st[k]}"></label>`).join('')}</div><div class="cprev" id="cpv"></div><div class="row"><button class="b" id="cx">Назад</button><button class="b" id="cs">Сохранить</button><button class="b p" id="ca" style="flex-basis:100%">${inP()?'Сохранить и применить к проекту':'Сохранить и применить'}</button></div>`);
const pv=()=>{const T=derive(st.bg,st.card,st.tx,st.edge),e=$('#cpv'),bs=`background:${T.card};color:${T.tx};border-color:${T.bd2}`;e.style.background=T.bg;e.style.borderColor=T.bd2;e.innerHTML=`<b style="${bs}">Идея</b><i style="background:${T.edge}"></i><b style="${bs}">Результат</b>`};pv();
document.querySelectorAll('[data-ck]').forEach(i=>i.oninput=()=>{st[i.dataset.ck]=i.value;pv()});
$('#cb').onchange=e=>{const t=TH[e.target.value];if(!t)return;['bg','card','tx','edge'].forEach(k=>st[k]=t[k]);document.querySelectorAll('[data-ck]').forEach(i=>i.value=st[i.dataset.ck]);pv()};
const done=ap=>{const n=($('#cn').value.trim()||'Моя тема').slice(0,24),c=derive(st.bg,st.card,st.tx,st.edge);S.cth=S.cth||[];let t=S.cth.find(x=>x.id===id);if(t){t.n=n;t.c=c}else{t={id:'c_'+uid(),n,c};S.cth.push(t)}regC();
if(ap){if(inP())P.th=t.id;else UI.th=t.id;persist()}save();re();if(inP())render();toast('Тема «'+n+'» сохранена');uiDlg()};
$('#cx').onclick=()=>uiDlg();$('#cs').onclick=()=>done(0);$('#ca').onclick=()=>done(1)}
})();
