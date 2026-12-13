import {useState} from 'react';
import {Plus,Save,X,Trash2} from 'lucide-react';
import type {El} from '../../store';
import {cmpHtml,TAB_PRESETS,TAB_STYLES,tabItems,tabSize} from '../../lib/cmp';import type {CP} from '../../lib/cmp';
import {toast} from '../../lib/toast';
import './elib.css';

type Mine={id:string;name:string;cp:CP;w:number;h:number};
const KEY='ig.tabs.mine';
const load=():Mine[]=>{try{const v=JSON.parse(localStorage.getItem(KEY)??'[]');return Array.isArray(v)?v.filter((x:Mine)=>x&&x.cp&&x.cp.k==='tabs'&&typeof x.name==='string'):[]}catch{return[]}};
const save=(l:Mine[])=>{try{localStorage.setItem(KEY,JSON.stringify(l));return true}catch{return false}};
const mkCp=(p:Partial<CP>,n:number,items?:string[]):CP=>({k:'tabs',items:items??tabItems(n),...p} as CP);
const elOf=(c:CP):Partial<El>=>{const [w,h]=tabSize((c.items??[]).length,c.o==='v'?'v':'h');return{cp:c,text:'',w,h}};

/** миниатюра табов: настоящая разметка, уменьшенная */
function Pv({c}:{c:CP}){const e={id:'p',t:'cmp',x:0,y:0,w:440,h:170,text:'',cp:c} as El;const k=.34;
return<span className="tb-pv"><span className="tb-in" style={{transform:`scale(${k})`}} dangerouslySetInnerHTML={{__html:cmpHtml(e)}}/></span>}

/** панель «Табы»: 1 внешний вид, 2 вкладки (название и текст каждой), 3 готовый результат; сохранённые виды ниже */
type Row={t:string;c:string};
const initRows=(n:number):Row[]=>Array.from({length:n},(_,i)=>({t:`Вкладка ${i+1}`,c:`Текст вкладки ${i+1}`}));
export default function TabsBuilder({onPick}:{onPick:(t:El['t'],x:Partial<El>)=>void}){
const [o,setO]=useState<'h'|'v'>('h');const [s,setS]=useState<NonNullable<CP['s']>>('line');const [side,setSide]=useState<'s'|'e'>('s');const [al,setAl]=useState<'s'|'c'|'f'>('s');
const [rows,setRows]=useState<Row[]>(()=>initRows(3));const [mine,setMine]=useState<Mine[]>(load);const [nm,setNm]=useState<string|null>(null);
const count=rows.length;
const items=()=>rows.map((r,i)=>`${r.t.trim()||`Вкладка ${i+1}`} | ${r.c.trim()||`Текст вкладки ${i+1}`}`.replace(/\n/g,' '));
const cur=():CP=>mkCp({o,s,...(o==='v'&&side==='e'?{p:'e' as const}:{}),...(o==='h'&&al!=='s'?{a:al}:{})},count,items());
const put=(c:CP)=>{onPick('cmp',elOf(c));toast('Табы добавлены. Название и текст каждой вкладки можно поменять справа, в «Компоненте»')};
const setRow=(i:number,p:Partial<Row>)=>setRows(r=>r.map((x,j)=>j===i?{...x,...p}:x));
const addRow=()=>setRows(r=>r.length>=8?r:[...r,{t:`Вкладка ${r.length+1}`,c:`Текст вкладки ${r.length+1}`}]);
const delRow=(i:number)=>setRows(r=>r.length<=2?r:r.filter((_,j)=>j!==i));
const saveMine=()=>{const name=(nm??'').trim();if(!name){toast('Напиши название вида');return}const [w,h]=tabSize(count,o);const l=[{id:Date.now().toString(36),name,cp:cur(),w,h},...mine].slice(0,24);setMine(l);setNm(null);toast(save(l)?`Вид «${name}» сохранён`:'Браузер не дал сохранить вид на устройстве')};
const del=(id:string)=>{const l=mine.filter(x=>x.id!==id);setMine(l);save(l)};
const sg=(on:boolean,t:string,f:()=>void)=><button type="button" key={t} className={on?'on':''} aria-pressed={on} onClick={f}>{t}</button>;
return<div className="sc tb-b">
<div className="tb-pvbig" title="Так будут выглядеть табы"><Pv c={cur()}/></div>
<div className="tb-st"><i>1</i>Внешний вид</div>
<div className="tb-f">
<div className="tb-r"><span>Расположение</span><div className="seg">{sg(o==='h','Сверху',()=>setO('h'))}{sg(o==='v','Сбоку',()=>setO('v'))}</div></div>
<div className="tb-r"><span>Стиль</span><div className="seg">{TAB_STYLES.map(([v,t])=>sg(s===v,t,()=>setS(v)))}</div></div>
{o==='h'?<div className="tb-r"><span>Выравнивание</span><div className="seg">{sg(al==='s','Слева',()=>setAl('s'))}{sg(al==='c','Центр',()=>setAl('c'))}{sg(al==='f','Во всю ширину',()=>setAl('f'))}</div></div>
:<div className="tb-r"><span>Сторона</span><div className="seg">{sg(side==='s','Слева',()=>setSide('s'))}{sg(side==='e','Справа',()=>setSide('e'))}</div></div>}</div>
<div className="tb-st"><i>2</i>Вкладки ({count})</div>
<div className="tb-rows">{rows.map((r,i)=><div key={i} className="tb-row"><b>{i+1}</b><input className="inp" placeholder="Название кнопки" value={r.t} maxLength={40} onChange={e=>setRow(i,{t:e.target.value})}/><span/>
<input className="inp tb-c" placeholder="Что видно при открытии вкладки" value={r.c} onChange={e=>setRow(i,{c:e.target.value})}/>
<button type="button" className="btn ic" title="Убрать вкладку" aria-label="Убрать вкладку" disabled={count<=2} onClick={()=>delRow(i)}><Trash2 size={13}/></button></div>)}
<button type="button" className="btn tb-add" disabled={count>=8} onClick={addRow}><Plus size={14}/>Добавить вкладку</button></div>
<div className="tb-st"><i>3</i>Готово</div>
<div className="btnrow"><button type="button" className="btn pri" onClick={()=>put(cur())}><Plus size={14}/>Добавить на холст</button>
{nm===null?<button type="button" className="btn" onClick={()=>setNm('')}><Save size={14}/>Сохранить вид</button>:<input className="inp" autoFocus placeholder="Название вида, Enter" value={nm} onChange={e=>setNm(e.target.value)} onBlur={()=>{if(!nm.trim())setNm(null)}} onKeyDown={e=>{if(e.key==='Enter'){e.preventDefault();saveMine()}if(e.key==='Escape')setNm(null)}}/>}</div>
<p className="ins-t">Готовые виды</p>
<div className="ins-g c2 tb-g">{TAB_PRESETS.map(p=>{const c=mkCp(p.cp,3);return<button key={p.id} type="button" className="cell tall" title={p.name} onClick={()=>put(c)}><Pv c={c}/><small>{p.name}</small></button>})}</div>
{mine.length>0&&<><p className="ins-t">Мои виды</p><div className="ins-g c2 tb-g">{mine.map(m=><div key={m.id} className="elib-w"><button type="button" className="cell tall" title={m.name} onClick={()=>put(m.cp)}><Pv c={m.cp}/><small>{m.name}</small></button><span className="elib-a"><button type="button" title="Удалить вид" aria-label="Удалить вид" onClick={()=>del(m.id)}><X size={11}/></button></span></div>)}</div></>}
</div>}
