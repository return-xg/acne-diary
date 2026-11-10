import {densityChanges,densityLabels,isDensityType} from './stats.js';

/** @typedef {{current:number|null,fresh:number|null,density?:number|null,change?:string}} Observation */
/** @param {Observation} observation */
export function hasObservation({current,fresh,density,change}){return current!==null||fresh!==null||density!=null||Boolean(change);}
/** @param {Observation[]} counts */
export function assessedTypes(counts){return counts.flatMap((c,i)=>hasObservation(c)?[i]:[]);}
/** @param {Observation[]} counts @param {number[]} [selected] */
export function visibleCountTypes(counts,selected=[]){return [...new Set([...selected.filter(i=>Number.isInteger(i)&&i>=0&&i<counts.length),...assessedTypes(counts)])];}
/** Removing a row explicitly returns that type to unknown, never zero. */
/** @param {Observation[]} counts @param {number} index */
export function clearCountType(counts,index){return counts.map((c,i)=>i===index?{current:null,fresh:null}:{...c});}

/** @param {Observation[]} counts @param {Observation[]} previous */
export function reuseStock(counts,previous){
  return counts.map((observation,index)=>isDensityType(index)
    ? {...observation,density:previous[index]?.density??null}
    : {...observation,current:previous[index]?.current??null});
}

const validDensity = level => Number.isInteger(level)&&level>=0&&level<densityLabels.length;

export function validDensityFields(record){
  return record.counts.every((observation,index)=>{
    const {density,change}=observation;
    return (density==null||(isDensityType(index)&&validDensity(density)))
      &&(change===undefined||change===''||(isDensityType(index)&&densityChanges.includes(change)));
  })&&(!Array.isArray(record.locations)||record.locations.every(location=>
    location?.density===undefined||(isDensityType(location.type)&&validDensity(location.density)&&location.count===undefined)));
}
