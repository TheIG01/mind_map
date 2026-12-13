import {create} from 'zustand';
/** Переименование слоя (Ctrl+R): id элемента, чьё имя сейчас правится в «Слоях» */
export const useLayerUi=create<{renId:string|null;setRen:(id:string|null)=>void}>(set=>({renId:null,setRen:id=>set({renId:id})}));

/** подсветка элемента на холсте при наведении на слой */
export const hl=(id:string,on:boolean)=>{document.querySelector(`[data-eid="${id}"]`)?.classList.toggle('hov',on)};

import {toast} from './toast';
const fl=(ids:string[],cls:string)=>setTimeout(()=>{for(const id of ids){const n=document.querySelector(`[data-eid="${id}"]`);if(!n)continue;n.classList.remove(cls);void (n as HTMLElement).offsetWidth;n.classList.add(cls);setTimeout(()=>n.classList.remove(cls),900)}},60);
/** подсветка + подсказка при смене порядка слоёв */
export const flashZ=(ids:string[],dir:number)=>{fl(ids,'zflash');toast(Math.abs(dir)>=1e4?(dir>0?'На самый верх':'На самый низ'):dir>0?'Слой выше':'Слой ниже')};
/** яркая подсветка при группировке и разгруппировке */
export const flashGrp=(ids:string[],on:boolean)=>{fl(ids,on?'gflash':'uflash');toast(on?'Сгруппировано: '+ids.length:'Разгруппировано')};
