import {StatesSec,RevealSec} from './StSec';
import {ActSec} from './ActSec';import {useMemo,useState,useSyncExternalStore} from 'react';import {useLive} from '../../lib/live';
import {ScaleSec} from './ScaleSec';import {SlotSec} from './SlotSec';import {X,Type,ChevronDown,Bold,AlignLeft,AlignCenter,AlignRight,LayoutTemplate,Search,Plus,AlignStartVertical,AlignCenterVertical,AlignEndVertical,AlignStartHorizontal,AlignCenterHorizontal,AlignEndHorizontal} from 'lucide-react';import {Seg,Toggle} from '../../ui-kit';import {copySty,pasteSty} from '../../lib/styClip';import './sty.css';
import {useStore,FW} from '../../store';
import type {El,Dev,Block} from '../../store';
import {SHAPES,MOCKS,BULLETS,ROLES,FONTS,NAME_NEW,resolve} from '../../lib/art';
import type {PStyle,Role} from '../../lib/art';
import {ICON_LIST} from '../../lib/icons';
import {checkText} from '../../lib/textcheck';import {Prev} from './Insert';import {RotSec,CornersRow,StrokeSec,FxSec,SelColors,HoverSec} from './FxSecs';import {LayPanel} from './LayPanel';import {NumField} from './NumField';import {BindSec,ClipSec} from './BindSecs';import {canBind} from '../../lib/arrowBind';import {FieldSec,CmpSec} from './FormSecs';import {ElSettings} from './ElSettings';import {LinkEditor} from './LinkEditor';import {linkOf} from '../../lib/rich';import {getUi} from '../../lib/ui';

const NM:Record<string,string>={text:'Текст',rect:'Прямоугольник',btn:'Кнопка',input:'Поле ввода',img:'Изображение',line:'Линия',...NAME_NEW};
const HEX=/^#[0-9a-f]{6}$/i;

/** сворачиваемая секция: состояние помнится между элементами и сессиями */
const SHUT=new Set<string>((()=>{try{const v=localStorage.getItem('igp.shut2');return v?JSON.parse(v) as string[]:['Слой и копии','Положение']}catch{return['Слой и копии','Положение']}})());
/** вкладки правой панели: Элемент / Стиль / Эффекты; секция попадает во вкладку по названию */
export type PTab='el'|'st'|'fx';
const TAB_OF:Record<string,PTab>={'Действия':'st','Ссылка':'st','Показ при открытии':'st','Выбор по умолчанию':'st','Наведение':'st','Привязка':'fx','Обрезка':'fx','Эффекты':'fx','Поворот и отражение':'fx','Перенос стиля':'fx','Цвета выделения':'fx','Настройки элемента':'fx','Для нейросети':'fx','Слой и копии':'fx','Слот шаблона':'fx','Переключатель вкладок':'st'};
let ptab:PTab=(()=>{try{const v=localStorage.getItem('igp.ptab');return v==='st'||v==='fx'?v:'el'}catch{return'el'}})();
const psubs=new Set<()=>void>();
const setPtab=(v:PTab)=>{ptab=v;try{localStorage.setItem('igp.ptab',v)}catch{/* память недоступна */}psubs.forEach(f=>f())};
const usePtab=()=>useSyncExternalStore(f=>{psubs.add(f);return()=>{psubs.delete(f)}},()=>ptab);
export function PanelTabs(){const c=usePtab();return<div className="ptabs" role="tablist">{([['el','Дизайн'],['st','Действия'],['fx','Ещё']] as const).map(([k,l])=><button key={k} role="tab" aria-selected={c===k} className={c===k?'on':''} onClick={()=>setPtab(k)}>{l}</button>)}</div>}
/** содержимое показывается только на своей вкладке (для блоков без заголовка-секции) */
function Tb({k,children}:{k:PTab;children:React.ReactNode}){return usePtab()===k?<>{children}</>:null}
export function Sec({t,children}:{t:string;children:React.ReactNode}){
const cur=usePtab();
const [o,setO]=useState(!SHUT.has(t));
const tg=()=>{if(o)SHUT.add(t);else SHUT.delete(t);setO(!o);try{localStorage.setItem('igp.shut2',JSON.stringify([...SHUT]))}catch{/* память недоступна */}};
if((TAB_OF[t]??'el')!==cur)return null;
return<div className={'sec fold'+(o?'':' shut')}><button className="sh" aria-expanded={o} onClick={tg}><ChevronDown size={13}/>{t}</button>{o&&<div className="sb">{children}</div>}</div>}

export function Color({label,value,def,pal,none,onChange}:{label:string;value?:string;def:string;pal:string[];none?:boolean;onChange:(v:string|undefined)=>void}){
const cur=value??def;
return<div className="clr"><span>{label}</span><div className="cs-row">
{pal.map(c=><button key={c} className={'cs'+(value?.toLowerCase()===c.toLowerCase()?' on':'')} style={{background:c}} title={c} onClick={()=>onChange(c)}/>)}
{none&&<button className={'cs none'+(value==='none'?' on':'')} title="Без цвета" onClick={()=>onChange('none')}/>}
<label className="cs pick" title="Свой цвет"><input type="color" value={HEX.test(cur)?cur:'#000000'} onChange={e=>onChange(e.target.value)}/></label></div></div>}

export function Range({label,value,min,max,step=1,unit='',onChange}:{label:string;value:number;min:number;max:number;step?:number;unit?:string;onChange:(v:number)=>void}){
const [v,setV]=useLive(value,onChange);
return<label className="rng"><span>{label}</span><input type="range" min={min} max={max} step={step} value={v} onChange={ev=>setV(+ev.target.value)}/><output>{Math.round(v*10)/10}{unit}</output></label>}
/** текст элемента: ввод сразу на экране, в store после паузы 180 мс и при выходе из поля */
function TextBox({value,onText}:{value:string;onText:(t:string)=>void}){const [v,setV,flush]=useLive(value,onText,180);
return<textarea id="el-text" className="inp" placeholder="Проще: двойной клик по элементу на холсте" value={v} onChange={ev=>setV(ev.target.value)} onBlur={flush} onKeyDown={ev=>{if(ev.key==='Escape')(ev.target as HTMLElement).blur()}}/>}

/** внутренние отступы: по умолчанию две цифры (по бокам / сверху-снизу), по галочке отдельно для каждой стороны */
function PadRow({e,set}:{e:El;set:(p:Partial<El>)=>void}){
const hp=getUi().hp;const d:[number,number,number,number]=e.t==='input'?[hp[2],hp[3],hp[2],hp[3]]:e.t==='btn'?[hp[0],hp[1],hp[0],hp[1]]:[0,0,0,0];
const p=e.pad??d;const sym=p[0]===p[2]&&p[1]===p[3];const [ex,setEx]=useState(!sym);
const put=(i:number,v:number)=>{const n=[...p] as [number,number,number,number];const x=Math.max(0,v);if(ex)n[i]=x;else if(i===0){n[0]=x;n[2]=x}else{n[1]=x;n[3]=x}set({pad:n})};
const nf=(i:number,l:string)=><NumField key={i} label={l} value={p[i]} min={0} max={400} onChange={v=>put(i,v)}/>;
return<div className="pad-r"><div className="mgh">Внутренние отступы</div>
{ex?<div className="k-mg">{nf(0,'←')}{nf(2,'→')}{nf(1,'↑')}{nf(3,'↓')}</div>:<div className="k-mg">{nf(0,'↔')}{nf(1,'↕')}</div>}
<div className="btnrow"><label className="chk"><input type="checkbox" checked={ex} onChange={ev=>{setEx(ev.target.checked);if(!ev.target.checked&&!sym)set({pad:[p[0],p[1],p[0],p[1]]})}}/><span>Отдельно по сторонам</span></label>{e.pad&&<button type="button" className="btn ghost" onClick={()=>set({pad:undefined})}>Сбросить</button>}</div></div>}

export function ElPanel({dev,e,b,st}:{dev:Dev;e:El;b:Block;st:PStyle}){
const s=useStore();const set=(p:Partial<El>)=>s.updEl(dev,e.id,p);const [q,setQ]=useState('');const [txOn,setTxOn]=useState('');const t=e.t;const r=resolve(e,st);
const icons=useMemo(()=>{const f=q.trim().toLowerCase();return ICON_LIST.filter(([id,ru,c])=>!f||id.includes(f)||ru.toLowerCase().includes(f)||c.toLowerCase().includes(f))},[q]);
const num=(k:'x'|'y'|'w'|'h',l:string)=><NumField label={l} value={e[k]} min={k==='w'||k==='h'?(k==='w'?8:0):0} disabled={k==='h'&&t==='line'} onChange={v=>set({[k]:v} as Partial<El>)}/>;
const bh=b.h[dev],eh=t==='line'?0:e.h;const mg=(k:'l'|'r'|'t'|'b',l:string)=>{const v=k==='l'?e.x:k==='r'?FW[dev]-e.x-e.w:k==='t'?e.y:bh-e.y-eh;return<NumField key={k} label={l} value={v} min={-9999} title={'Отступ до края блока. Формулы: +16, *2. Меняет положение, размер остаётся'} onChange={n=>set(k==='l'?{x:Math.max(0,n)}:k==='r'?{x:Math.max(0,FW[dev]-e.w-n)}:k==='t'?{y:Math.max(0,n)}:{y:Math.max(0,bh-eh-n)})}/>};
const alV=(m:'t'|'m'|'b')=>set({y:Math.max(0,m==='t'?0:m==='m'?Math.round((bh-eh)/2):bh-eh)});
const canHug=t==='text'||t==='btn'||t==='input';
const isT=t==='text';const wH=e.hug==='w'||e.hug==='b';const hH=e.hug==='h'||e.hug==='b'||(isT&&e.hug==='w');
const setHug=(w:boolean,h:boolean)=>{const k:El['hug']=isT?(w?'w':h?'h':undefined):w&&h?'b':w?'w':h?'h':undefined;set({hug:k,mh:k&&k!=='w'&&!isT?(e.mh??e.h):undefined})};
const hugRow=canHug?<div className="hugr" title="По тексту: размер сам подстраивается под текст. Фикс.: размер задаёшь ты"><span>Ширина</span><Seg value={wH} items={[[true,'По тексту'],[false,'Фикс.']] as const} onChange={v=>setHug(v,hH&&!(isT&&v))}/><span>Высота</span><Seg value={hH} items={[[true,'По тексту'],[false,'Фикс.']] as const} onChange={v=>setHug(wH&&!(isT&&!v),v)}/></div>:null;
const ARR=t==='shape'&&['arr1','arr2','elbow','arc'].includes(e.sh??'');
const hasFill=!ARR&&(t==='shape'||t==='rect'||t==='btn'||t==='input'||t==='mock'||t==='img');
const hasStroke=t==='line'||t==='shape'||t==='rect'||t==='btn'||t==='input'||t==='mock';
const hasR=t==='rect'||t==='btn'||t==='input'||t==='img'||(t==='shape'&&['rect','round','bubble'].includes(e.sh??'rect'));
const hasText0=!ARR&&t!=='line'&&t!=='icon'&&t!=='mock';const txOpt=t==='rect'||t==='shape'||t==='img';const hasText=hasText0&&(!txOpt||!!e.text||txOn===e.id);
const defFill=t==='btn'?'#0F172A':t==='input'?'#FFFFFF':t==='rect'?'#FFFFFF':t==='shape'?'#F1F5F9':'#FFFFFF';
const defR=t==='btn'?10:t==='input'?8:t==='shape'&&e.sh==='round'?16:t==='shape'&&e.sh==='bubble'?14:0;
const pal=st.palette;
const sizeSec=<Sec t="Размер"><div className="szr">{num('w','Ширина')}{num('h','Высота')}</div>
{hugRow}<button type="button" className="btn wfull" title="Растянуть на всю ширину блока" onClick={()=>set({x:0,w:FW[dev]})}>Во всю ширину</button></Sec>;
const posSec=<Sec t="Положение"><div className="grid2">{num('x','X')}{num('y','Y')}</div>
<details className="more"><summary>Отступы и привязка</summary><div className="mgh">Отступы до краёв блока</div><div className="k-mg">{mg('l','←')}{mg('r','→')}{mg('t','↑')}{mg('b','↓')}</div>{(t==='btn'||t==='input'||t==='text'||t==='rect')&&<PadRow e={e} set={set}/>}
<Toggle checked={false} title="Привязать положение и размер к шкале 4 px: отступы 4, 8, 12, 16, 24, 32, 48, 64 складываются из неё" onChange={v=>{if(v)(()=>{const q=(v:number)=>Math.round(v/4)*4;set({x:q(e.x),y:q(e.y),...(e.hug?{}:{w:Math.max(4,q(e.w)),...(t==='line'?{}:{h:Math.max(4,q(e.h))})})})})()}}>Привязать к шкале 4 px</Toggle></details></Sec>;
const textSec=hasText?<Sec t={t==='list'?'Пункты списка':'Текст'}>
<label className="clr"><span>Стиль текста</span><select className="inp sl" value={e.role??''} title="Размер и жирность берутся из стиля проекта" onChange={ev=>{const v=ev.target.value as Role|'';set(v?{role:v,fs:undefined,b:undefined,lh:undefined,ls:undefined,...(st.roles[v].c?{c:undefined}:{})}:{role:undefined})}}><option value="">Свой</option>{ROLES.map(([k,l])=><option key={k} value={k}>{l} · {st.roles[k].fs} px</option>)}</select></label>
{e.role&&<button className="btn" title="Размер, жирность, интервалы и цвет этого текста станут стилем у всех текстов с этим стилем" onClick={()=>{const k=e.role!;s.setRole(k,{fs:r.fs??16,b:!!r.b,lh:r.lh,ls:r.ls,c:e.c??r.c});set({fs:undefined,b:undefined,lh:undefined,ls:undefined,c:undefined})}}>Обновить стиль «{ROLES.find(x=>x[0]===e.role)?.[1]}» везде</button>}
<div className="btnrow fmt"><NumField label="Aa" value={r.fs??16} min={4} max={400} title="Размер текста: число, формула (+2, *1.5), ↑↓ или потяни за Aa" onChange={v=>set({fs:v})}/>
<button className={'btn ic'+(r.b?' on':'')} title="Жирный (Ctrl+B)" onClick={()=>set({b:!r.b})}><Bold size={15}/></button>
{(['l','c','r'] as const).map(a=><button key={a} className={'btn ic'+((e.al??(t==='shape'?'c':'l'))===a?' on':'')} title="Выравнивание текста" onClick={()=>set({al:a})}>{a==='l'?<AlignLeft size={15}/>:a==='c'?<AlignCenter size={15}/>:<AlignRight size={15}/>}</button>)}</div>
<Color label="Цвет текста" value={e.c} def="#0F172A" pal={pal} onChange={v=>set({c:v})}/>
<div className="seg case" role="group" aria-label="Регистр текста">{([['','Aa','Как есть'],['u','AA','ЗАГЛАВНЫЕ'],['c','Аа','С Заглавной'],['l','aa','строчные']] as const).map(([k,l,h])=><button key={k} title={h} aria-label={h} className={(e.tt??'')===k?'on':''} onClick={()=>set({tt:k||undefined})}>{l}</button>)}</div>
{(t==='text'||t==='rect'||t==='list'||t==='shape')&&<div className="seg" title="Положение текста по вертикали">{([['t','Сверху'],['m','Центр'],['b','Снизу']] as const).map(([k,l])=><button key={k} className={(e.va??'m')===k?'on':''} onClick={()=>set({va:k==='m'?undefined:k})}>{l}</button>)}</div>}
<Range label="Интервал строк" value={e.lh??1.3} min={1} max={2} step={.05} onChange={v=>set({lh:v===1.3?undefined:v})}/>
<Range label="Интервал букв" value={e.ls??0} min={-1} max={8} step={.5} unit=" px" onChange={v=>set({ls:v||undefined})}/>
{t==='text'&&<div className="seg" title="Каждая строка текста становится пунктом списка. Жирный, курсив и ссылки в тексте: двойной клик по тексту на холсте">{([['ul','• Маркеры'],['ol','1. Номера'],['ck','☐ Чек-лист']] as const).map(([k,l])=><button key={k} className={e.lt===k?'on':''} onClick={()=>set({lt:e.lt===k?undefined:k})}>{l}</button>)}</div>}
{checkText(e,st).map(m=><p key={m} className="warn">{m}</p>)}
<h4>{t==='list'?'Пункты (каждый с новой строки)':'Содержимое'}</h4><TextBox key={e.id} value={e.text??''} onText={t=>set({text:t,rt:undefined})}/></Sec>:null;
return<aside className="panel ep"><div className="ph"><b>{NM[t]}</b><span>Элемент</span><button className="btn ic" onClick={()=>s.setBlock(b.id)} aria-label="Снять выделение"><X size={14}/></button></div>
<PanelTabs/><Tb k="el">
<div className="alb" role="toolbar" aria-label="Выравнивание в блоке">{([[AlignStartVertical,'Влево',0],[AlignCenterVertical,'По центру по горизонтали',1],[AlignEndVertical,'Вправо',2]] as const).map(([I,l,i])=><button key={l} type="button" title={l+' (по ширине блока)'} onClick={()=>set({x:Math.max(0,[0,Math.round((FW[dev]-e.w)/2),FW[dev]-e.w][i])})}><I size={15}/></button>)}{([[AlignStartHorizontal,'Сверху','t'],[AlignCenterHorizontal,'По центру по вертикали','m'],[AlignEndHorizontal,'Снизу','b']] as const).map(([I,l,k])=><button key={k} type="button" title={l+' (по высоте блока)'} onClick={()=>alV(k)}><I size={15}/></button>)}</div></Tb><div className="upw"><button className="up" title="Выбрать весь блок (Esc)" onClick={()=>s.setBlock(b.id)}><LayoutTemplate size={12}/>Блок: {b.title}</button></div>
{t==='shape'&&<Sec t="Фигура"><div className="ins-g c5 mini">{SHAPES.map(([k,l])=><button key={k} className={'cell'+((e.sh??'rect')===k?' on':'')} title={l} onClick={()=>set({sh:k})}><Prev e={{...e,sh:k,w:30,h:k==='arrow'||k==='tag'||k==='ribbon'||k==='pill'?18:26,fill:'#EAF0FF',stroke:'#2F6BFF',sw:1.5,text:''}}/></button>)}</div>
{(e.sh==='poly'||e.sh==='star')&&<Range label={e.sh==='star'?'Лучей':'Углов'} value={e.n??(e.sh==='star'?5:6)} min={3} max={12} onChange={v=>set({n:v})}/>}</Sec>}
{t==='icon'&&<Sec t="Иконка"><label className="search"><Search size={14}/><input placeholder="Найти иконку" value={q} onChange={ev=>setQ(ev.target.value)}/></label><div className="ins-g c7 sc mini">{icons.map(([id,ru])=><button key={id} className={'cell ic'+(e.ic===id?' on':'')} title={ru} onClick={()=>set({ic:id})}><Prev e={{...e,ic:id,w:22,h:22,c:'#0F172A'}}/></button>)}</div></Sec>}
{t==='icon'&&<Sec t="Цвет иконки"><Color label="Цвет" value={e.c} def="#0F172A" pal={pal} onChange={v=>set({c:v})}/><Range label="Линия" value={e.sw??2} min={1} max={4} step={.25} onChange={v=>set({sw:v})}/></Sec>}
{t==='mock'&&<Sec t="Устройство"><div className="btnrow">{MOCKS.map(([k,l])=><button key={k} className={'btn'+((e.mk??'phone')===k?' on':'')} onClick={()=>set({mk:k})}>{l}</button>)}</div></Sec>}
{t==='input'&&<FieldSec e={e} set={set}/>}{t==='cmp'&&<CmpSec e={e} set={set}/>}
{t==='list'&&<Sec t="Маркеры"><div className="btnrow">{BULLETS.map(([k,l])=><button key={k} className={'btn'+((e.bu??'dot')===k?' on':'')} onClick={()=>set({bu:k})}>{l}</button>)}</div></Sec>}
{sizeSec}{textSec}{hasText0&&!hasText&&<Tb k="el"><button type="button" className="btn addtx" onClick={()=>setTxOn(e.id)}><Type size={14}/>Добавить текст</button></Tb>}
{hasFill&&<Sec t="Заливка"><Color label="Цвет" value={e.fill} def={defFill} pal={pal} none onChange={v=>set({fill:v})}/></Sec>}
{hasStroke&&<StrokeSec e={e} pal={pal} set={set}/>}
{(hasR||t!=='line')&&<Sec t="Вид"><Range label="Прозрачность" value={Math.round((e.op??1)*100)} min={5} max={100} unit="%" onChange={v=>set({op:v>=100?undefined:v/100})}/>
{hasR&&!e.rc&&<Range label="Скругление" value={e.r??defR} min={0} max={80} unit=" px" onChange={v=>set({r:v})}/>}
<CornersRow e={e} def={defR} set={set}/></Sec>}
{posSec}<Tb k="el"><LayPanel dev={dev} ids={[e.id]} single/></Tb>
<Sec t="Действия"><ActSec e={e} b={b} els={b.els[dev]} set={set}/></Sec>
{!e.tg?.startsWith('ch_')&&(()=>{const bl=s.data?.projects.find(p=>p.id===s.projectId)?.sheets.find(x=>x.id===s.sheetId)?.blocks??[];const gs=[...new Set(bl.filter(x=>x.sv?.tab&&!x.sv.x).map(x=>x.sv!.g))];if(!gs.length)return null;
return<Sec t="Переключатель вкладок"><select className="inp sl" value={e.tg??''} onChange={ev=>set({tg:ev.target.value||undefined,dc:undefined})}><option value="">Не переключает</option>{gs.map((g,gi)=>bl.filter(x=>x.sv?.tab&&x.sv.g===g&&!x.sv.x).sort((p,q)=>p.sv!.i-q.sv!.i).map(x=><option key={g+x.sv!.i} value={g+':'+x.sv!.i}>Набор {gi+1} · вкладка {x.sv!.i+1} · {x.title}</option>))}</select><p className="hint">Нажатие на этот элемент покажет выбранный блок-вкладку, остальные блоки набора скроются</p></Sec>})()}
<Sec t="Ссылка"><LinkEditor value={linkOf(e)} onChange={v=>set({ln:v,go:undefined})}/></Sec>
{(e.t==='btn'||e.t==='rect'||e.t==='text')&&!e.tg&&<HoverSec e={e} pal={pal} set={set}/>}
<Tb k="st">{!e.tg&&<StatesSec e={e} set={set}/>}<RevealSec e={e} set={set}/></Tb>
{e.t!=='line'&&<Sec t="Показ при открытии"><label className="chk"><input type="checkbox" checked={!!e.h0} onChange={ev=>set({h0:ev.target.checked?1:undefined})}/><span>Скрыть до действия</span></label><p className="hint">Элемент появится после действия другой кнопки, если она настроена на его показ.</p></Sec>}
{e.tg?.startsWith('ch_')&&(()=>{const g=e.tg.split(':')[0];const sib=b.els[dev].filter(x=>x.tg?.startsWith(g+':'));const isDef=sib.some(x=>x.dc)?!!e.dc:e.tg.endsWith(':0');
return<Sec t="Выбор по умолчанию"><div className="btnrow"><button className={'btn'+(isDef?' on':'')} disabled={isDef} title="Эта кнопка будет выбрана, когда страница откроется" onClick={()=>sib.forEach(x=>s.updEl(dev,x.id,{dc:x.id===e.id?1:undefined}))}>{isDef?'Выбрана по умолчанию':'Сделать выбранной по умолчанию'}</button></div></Sec>})()}
<FxSec e={e} set={set}/><RotSec e={e} set={set}/>
<Tb k="fx"><ScaleSec dev={dev} ids={[e.id]}/></Tb><SlotSec e={e} b={b} set={set}/>
{canBind(e)&&<BindSec e={e} set={set}/>}<ClipSec e={e} set={set}/>
<Sec t="Перенос стиля"><div className="btnrow"><button className="btn" title="Копировать стиль (Ctrl+Alt+C)" onClick={()=>copySty(e)}>Копировать</button><button className="btn" title="Вставить стиль в этот элемент (Ctrl+Alt+V)" onClick={()=>pasteSty(dev,[e.id])}>Вставить</button></div><p className="hint">Переносятся размер, жирность, цвета, обводка, скругление, тень, интервалы и стиль текста</p></Sec>
<SelColors dev={dev} ids={[e.id]}/>
<ElSettings dev={dev} e={e} set={set}/>
<Sec t="Для нейросети"><button className={'btn'+(e.acc?' on':'')} title="Важный элемент: ИИ сделает на нём акцент" onClick={()=>set({acc:!e.acc})}>★ Сделать акцентом</button></Sec>
<Sec t="Слой и копии"><div className="btnrow"><button className="btn" title="Слой выше (Ctrl+])" onClick={()=>s.moveEl(dev,e.id,1)}>Выше</button><button className="btn" title="Слой ниже (Ctrl+[)" onClick={()=>s.moveEl(dev,e.id,-1)}>Ниже</button></div>
<button className="btn" title="Добавить копии в два других фрейма с пересчётом по ширине" onClick={()=>s.copyEl(dev,e.id)}>На другие размеры</button>
<div className="btnrow"><button className="btn" title="Дублировать (Ctrl+D)" onClick={()=>s.dupEl(dev,e.id)}>Дублировать</button><button className="btn danger" title="Удалить (Delete)" onClick={()=>s.delEl(dev,e.id)}>Удалить</button></div></Sec>
</aside>}

/** project style: palette, fonts and base text sizes shared by every element of the project */
export function StylePanel({st}:{st:PStyle}){
const s=useStore();
return<div className="sec sty"><h4>Стиль проекта</h4>
<div className="clr"><span>Палитра</span><div className="cs-row">{st.palette.map((c,i)=><label key={i} className="cs pick big" style={{background:c}} title={c}><input type="color" value={HEX.test(c)?c:'#000000'} onChange={ev=>s.setPalColor(i,ev.target.value)}/></label>)}{st.palette.length<16&&<button className="btn ic pal-add" title="Добавить цвет в палитру" aria-label="Добавить цвет в палитру" onClick={()=>s.addPalColor()}><Plus size={14}/></button>}</div><p className="hint">Меняешь цвет в палитре: он меняется у всех элементов и фонов проекта, где был этот цвет</p></div>
<label className="clr"><span>Шрифт заголовков</span><select className="inp sl" value={st.head} onChange={ev=>s.setStyle({head:ev.target.value})}>{FONTS.map(f=><option key={f}>{f}</option>)}</select></label>
<label className="clr"><span>Шрифт текста</span><select className="inp sl" value={st.body} onChange={ev=>s.setStyle({body:ev.target.value})}>{FONTS.map(f=><option key={f}>{f}</option>)}</select></label>
<div className="roles">{ROLES.map(([k,l])=>{const ro=st.roles[k];return<div key={k} className="rolebox"><div className="role"><span>{l}</span><input type="number" min={8} max={160} value={ro.fs} onChange={ev=>s.setRole(k,{fs:Math.max(8,Math.min(160,+ev.target.value||16))})}/><button className={'btn ic'+(ro.b?' on':'')} title="Жирный" onClick={()=>s.setRole(k,{b:!ro.b})}><Bold size={14}/></button></div>
<div className="role2"><label title="Интервал строк"><span>↕</span><input type="number" step={.05} min={.8} max={3} value={ro.lh??1.3} onChange={ev=>{const v=+ev.target.value;s.setRole(k,{lh:!v||v===1.3?undefined:Math.max(.8,Math.min(3,v))})}}/></label><label title="Интервал букв, px"><span>↔</span><input type="number" step={.5} min={-2} max={20} value={ro.ls??0} onChange={ev=>{const v=+ev.target.value;s.setRole(k,{ls:v?Math.max(-2,Math.min(20,v)):undefined})}}/></label><label className="cs pick" style={{background:ro.c??'var(--bg)'}} title={ro.c?'Цвет текста этого стиля':'Свой цвет текста стиля (сейчас у каждого элемента свой)'}><input type="color" value={HEX.test(ro.c??'')?ro.c!:'#0f172a'} onChange={ev=>s.setRole(k,{c:ev.target.value})}/></label><button className="btn ic" disabled={!ro.c} title="Убрать цвет из стиля" aria-label="Убрать цвет из стиля" onClick={()=>s.setRole(k,{c:undefined})}><X size={12}/></button></div></div>})}</div>
<p className="hint">Назначь элементу стиль текста: размер и жирность возьмутся отсюда и поменяются у всех сразу</p></div>}
