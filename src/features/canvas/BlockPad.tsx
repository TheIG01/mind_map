import {useStore} from '../../store';
import type {Block,Dev} from '../../store';
import {Hint,Btn,Field,Grid2} from '../../ui-kit';
import {RV_L} from './StSec';import type {RV} from '../../store';
import {autoGroup} from '../../lib/autoGroup';import {toast} from '../../lib/toast';
const SC=[0,8,16,24,32,48,64,96];
/** отступы блока сверху и снизу и подгонка высоты под содержимое */
export function BlockPad({b,dev}:{b:Block;dev:Dev}){
const s=useStore();const pd=b.pd??[0,0];const els=b.els[dev];
const allB=s.data?.projects.find(p=>p.id===s.projectId)?.sheets.find(x=>x.id===s.sheetId)?.blocks??[];const tabGs=[...new Set(allB.filter(x=>x.sv?.tab&&!x.sv.x).map(x=>x.sv!.g))];const tsv=b.sv?.tab&&!b.sv.x?b.sv:undefined;
const mem=(g:string)=>allB.filter(x=>x.sv?.tab&&!x.sv.x&&x.sv.g===g).sort((p,q)=>p.sv!.i-q.sv!.i);
const renum=(g:string,skip:string,extra?:string)=>{const l=mem(g).filter(x=>x.id!==skip);const ids=[...l.map(x=>x.id),...(extra?[extra]:[])];ids.forEach((id,i)=>{const o=allB.find(x=>x.id===id);s.editBlock(id,{sv:{v:o?.sv?.v??'',g,i,n:ids.length,tab:true}})})};
const joinTab=(g:string)=>{const old=tsv?.g;if(old===g)return;if(old){s.editBlock(b.id,{sv:undefined});renum(old,b.id)}if(!g)return;const ng=g==='__new'?'tb'+Math.random().toString(36).slice(2,7):g;renum(ng,b.id,b.id)};
const shift=(d:-1|1)=>{if(!tsv)return;const l=mem(tsv.g);const i=l.findIndex(x=>x.id===b.id);const j=i+d;if(j<0||j>=l.length)return;const ids=l.map(x=>x.id);[ids[i],ids[j]]=[ids[j],ids[i]];ids.forEach((id,k)=>{const o=allB.find(x=>x.id===id);s.editBlock(id,{sv:{v:o?.sv?.v??'',g:tsv.g,i:k,n:ids.length,tab:true}})})};
const setPd=(i:0|1,v:number)=>{const n:[number,number]=i===0?[v,pd[1]]:[pd[0],v];s.editBlock(b.id,{pd:n[0]||n[1]?n:undefined})};
const fit=()=>{if(!els.length)return;const top=Math.min(...els.map(e=>e.y));const dy=pd[0]-top;
if(dy)s.dragMany(dev,els.map(e=>({id:e.id,x:e.x,y:Math.max(0,e.y+dy)})));
const bot=Math.max(...els.map(e=>e.y+dy+(e.t==='line'?0:e.h)));s.setH(dev,b.id,bot+pd[1])};
const grp=()=>{if(els.some(e=>e.g)){toast('В блоке уже есть группы. Сначала разгруппируй (Ctrl+Shift+G)');return}const m=new Map<string,string[]>();for(const e of autoGroup(els,dev))if(e.g)m.set(e.g,[...(m.get(e.g)??[]),e.id]);if(!m.size){toast('Не нашёл карточек с содержимым');return}m.forEach(ids=>s.groupEls(dev,ids,true));toast('Сгруппировано карточек: '+m.size)};
return<div className="sec"><h4>Отступы блока</h4>
{([['Сверху',0],['Снизу',1]] as const).map(([l,i])=><div key={i} className="k-pad"><span>{l}</span><input type="range" min={0} max={96} step={4} value={pd[i]} aria-label={l} onChange={e=>setPd(i,+e.target.value)}/>
<select aria-label={l+': пресет'} value={SC.includes(pd[i])?pd[i]:''} onChange={e=>e.target.value!==''&&setPd(i,+e.target.value)}>{!SC.includes(pd[i])&&<option value="">{pd[i]}</option>}{SC.map(n=><option key={n} value={n}>{n}</option>)}</select></div>)}
<Btn disabled={!els.length} title="Сдвинет содержимое вниз до отступа сверху и подгонит высоту блока под отступ снизу" onClick={fit}>Подогнать высоту</Btn>
<Btn disabled={!els.length} title="Карточка и всё, что лежит внутри неё, станет одной группой: клик выделяет всю карточку, двойной клик заходит внутрь" onClick={grp}>Сгруппировать карточки</Btn>
<h4>Интерактив блока</h4>
<Field label="Якорь: ссылка #имя ведёт сюда"><input className="inp" value={b.an??''} placeholder="например, price" onChange={e=>s.editBlock(b.id,{an:e.target.value.replace(/[^\wа-яёА-ЯЁ-]/g,'-').slice(0,40)||undefined})}/></Field>
<Field label="Закрепление при прокрутке"><select className="inp" value={b.stk?'1':''} onChange={e=>s.editBlock(b.id,{stk:e.target.value?1:undefined})}><option value="">Нет</option><option value="1">Липкая шапка: остаётся сверху</option></select></Field>
<Field label="Вкладка (блок как таб)"><select className="inp" value={tsv?.g??''} onChange={e=>joinTab(e.target.value)}><option value="">Обычный блок</option>{tabGs.map((g,i)=><option key={g} value={g}>В наборе {i+1}: {mem(g).map(x=>x.title).join(' · ')}</option>)}<option value="__new">Новый набор вкладок</option></select></Field>
{tsv&&<div className="btnrow"><Btn disabled={tsv.i===0} onClick={()=>shift(-1)}>← Раньше</Btn><Btn disabled={tsv.i>=tsv.n-1} onClick={()=>shift(1)}>Позже →</Btn><Hint>Вкладка {tsv.i+1} из {tsv.n}. Кнопке на странице выбери «Переключатель вкладок», и она будет показывать этот блок</Hint></div>}
<Grid2><Field label="Появление блока"><select className="inp" value={b.rv??''} onChange={e=>s.editBlock(b.id,{rv:(e.target.value||undefined) as RV|undefined})}>{RV_L.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></Field>
<Field label="Задержка, мс"><input className="inp" type="number" min={0} max={3000} step={100} disabled={!b.rv} value={b.rd??0} onChange={e=>s.editBlock(b.id,{rd:Math.max(0,Math.min(3000,+e.target.value||0))||undefined})}/></Field></Grid2>
<Hint>Якорь и закрепление работают в Просмотре и HTML. Ссылка на якорь: кнопке задай ссылку «Адрес» со значением #имя</Hint>
<Hint>Отступы попадают в ТЗ. Кнопка применяет их к текущему устройству</Hint></div>}
