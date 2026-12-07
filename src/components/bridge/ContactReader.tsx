"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import links from "./index-links.json";
import sources from "./source-links.json";
const sourceLinks=sources as Record<string,{url:string;x:number;y:number;w:number;h:number}[]>;

type Props={
  id:number; title:string; pages:number;
  load:(id:number,page:number,signal:AbortSignal)=>Promise<Response>;
  exit:()=>void; denied:(status:number)=>void; openClass:(id:number)=>void;
};

const indexWarmMs=8000;
type IndexPage={blob:Promise<Blob|null>; controller:AbortController; expires:number; timer:ReturnType<typeof setTimeout>};

export function ContactReader({id,title,pages,load,exit,denied,openClass}:Props){
  const dialog=useRef<HTMLDialogElement>(null);
  const scroll=useRef<HTMLDivElement>(null);
  const [page,setPage]=useState(1), [zoom,setZoom]=useState(100);
  const [image,setImage]=useState(""),[failed,setFailed]=useState(false),[retry,setRetry]=useState(0);
  const [ready,setReady]=useState(false);
  const indexPages=useRef(new Map<number,IndexPage>());
  const warmIndex=useCallback((target:number,data?:Blob)=>{
    if(id!==0||target<1||target>pages)return;
    const old=indexPages.current.get(target);
    if(old && old.expires>Date.now())return;
    if(!data && (navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData)return;
    if(old){clearTimeout(old.timer);old.controller.abort();}
    const controller=new AbortController();
    const blob=data?Promise.resolve(data):load(id,target,controller.signal)
      .then(r=>r.ok&&r.headers.get("Content-Type")?.startsWith("image/webp")?r.blob():null)
      .catch(()=>null);
    const timer=setTimeout(()=>{indexPages.current.delete(target);controller.abort();},indexWarmMs);
    indexPages.current.set(target,{blob,controller,expires:Date.now()+indexWarmMs,timer});
  },[id,load,pages]);
  useEffect(()=>()=>{
    for(const record of indexPages.current.values()){clearTimeout(record.timer);record.controller.abort();}
    indexPages.current.clear();
  },[id,load]);
  useEffect(()=>{
    const node=dialog.current;
    if(node&&!node.open)node.showModal();
    const old=document.body.style.overflow;
    document.body.style.overflow="hidden";
    return ()=>{document.body.style.overflow=old;if(node?.open)node.close();};
  },[]);
  useEffect(()=>{
    const key=`tth-contact-page:${id}`;
    let remembered=1;
    try {remembered=Number(localStorage.getItem(key)??1)||1;} catch {}
    setPage(id===0?1:Math.min(pages,Math.max(1,Math.trunc(remembered))));
    setReady(true);
  },[id,pages]);
  useEffect(()=>{
    if(!ready) return;
    if(id!==0) try {localStorage.setItem(`tth-contact-page:${id}`,String(page));} catch {}
    scroll.current?.scrollTo?.({top:0,left:0});
    const control=new AbortController(); let url="";
    setImage(""); setFailed(false);
    void (async()=>{
      try{
        const warmed=id===0?indexPages.current.get(page):undefined;
        let data=warmed&&warmed.expires>Date.now()?await warmed.blob:null;
        if(control.signal.aborted)return;
        if(!data){
          const r=await load(id,page,control.signal);
          if(control.signal.aborted)return;
          if(r.status===401||r.status===403){denied(r.status);return;}
          if(!r.ok||!r.headers.get("Content-Type")?.startsWith("image/webp")){setFailed(true);return;}
          data=await r.blob();
        }
        if(control.signal.aborted)return;
        url=URL.createObjectURL(data);
        setImage(url);
        if(id===0){
          warmIndex(page,data);
          warmIndex(page===1?2:1);
        }
      }catch{if(!control.signal.aborted)setFailed(true);}
    })();
    return ()=>{control.abort(); if(url)URL.revokeObjectURL(url);};
  },[id,page,ready,retry,load,denied,warmIndex]);
  const turn=useCallback((step:number)=>setPage(p=>Math.min(pages,Math.max(1,p+step))),[pages]);
  const controlClass="min-h-10 rounded-xl border border-slate-400/55 px-3 py-2 text-sm font-semibold text-white disabled:opacity-35";
  return <dialog ref={dialog}
    onCancel={e=>{e.preventDefault();exit();}}
    onKeyDown={e=>{if(e.target instanceof HTMLSelectElement)return;if(e.key==="ArrowLeft"){e.preventDefault();turn(-1);}if(e.key==="ArrowRight"){e.preventDefault();turn(1);}}}
    aria-labelledby="contact-reader-title"
    className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-slate-950 p-0 text-white backdrop:bg-slate-950 print:hidden">
    <div className="flex h-full min-h-0 flex-col">
      <header className="z-10 flex items-start justify-between gap-3 border-b border-slate-600 bg-slate-900 px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <p className="text-xs font-bold tracking-wide text-lime-300">TETTESTHUB · केवल पढ़ने के लिए</p>
          <h2 id="contact-reader-title" className="text-base font-bold sm:text-xl">{title}</h2>
        </div>
        <div className="flex shrink-0 gap-1.5">
          {id!==0&&<button className={controlClass} type="button" onClick={()=>openClass(0)}>इंडेक्स</button>}
          <button className={controlClass} type="button" aria-label="रीडर बंद करें" onClick={exit}>✕</button>
        </div>
      </header>
      <div ref={scroll} className="min-h-0 flex-1 overflow-auto overscroll-contain bg-slate-800 p-2 sm:p-5" aria-busy={!image&&!failed} onContextMenu={e=>e.preventDefault()}>
        {image ? <div className="mx-auto min-w-0" style={{width:`${zoom}%`,maxWidth:`${(zoom/100)*850}px`}}>
          <div className="relative shadow-lg">
            {/* Reader images are granted Blob URLs; only the two authorized index pages may be warmed. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt={`${title}, पृष्ठ ${page} / ${pages}`} draggable={false} className="block w-full select-none bg-white"/>
            {id===0 && links[page-1]?.map(link=><button key={link.id} type="button" title={`क्लास ${link.id} खोलें`} aria-label={`क्लास ${link.id} खोलें`}
              onClick={()=>openClass(link.id)}
              className="absolute rounded-sm border border-transparent hover:border-blue-600 hover:bg-blue-300/25 focus-visible:outline-2 focus-visible:outline-blue-700"
              style={{left:`${link.x}%`,top:`${link.y}%`,width:`${link.w}%`,height:`${link.h}%`}}/>)}
            {id!==0&&sourceLinks[`${id}/${page}`]?.map(({url,x,y,w,h},i)=><a key={i} href={url} target="_blank" rel="noopener noreferrer" aria-label={url.includes("youtube.com")?"YouTube पर मूल कक्षा":"NIOS संदर्भ खोलें"}
              className="absolute rounded-sm border border-transparent hover:border-blue-600 hover:bg-blue-300/25 focus-visible:outline-2 focus-visible:outline-blue-700"
              style={{left:`${x}%`,top:`${y}%`,width:`${w}%`,height:`${h}%`}}/>)}
          </div>
        </div> : <div className="grid min-h-52 place-items-center text-center" role="status">
          {failed?<div className="space-y-3"><p>पन्ना नहीं खुला।</p><button type="button" className={controlClass} onClick={()=>setRetry(r=>r+1)}>फिर कोशिश करें</button></div>:<p>पन्ना {page} खुल रहा है…</p>}
        </div>}
      </div>
      <footer className="z-10 border-t border-slate-600 bg-slate-900 px-2 pt-2 sm:px-5" style={{paddingBottom:"max(.55rem, env(safe-area-inset-bottom))"}}>
        <div className="mx-auto grid max-w-3xl gap-2 sm:grid-cols-2 sm:items-center">
          <div className="flex items-center justify-center gap-2">
            <button type="button" className={controlClass} disabled={page<=1} onClick={()=>turn(-1)}>‹ पिछला</button>
            <label className="flex items-center gap-1 text-sm">पन्ना <select value={page} onChange={e=>setPage(Number(e.target.value))} aria-label="पन्ना चुनें" className="rounded-lg border border-slate-400 bg-slate-800 p-2 text-white">
              {Array.from({length:pages},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}
            </select> / {pages}</label>
            <button type="button" className={controlClass} disabled={page>=pages} onClick={()=>turn(1)}>अगला ›</button>
          </div>
          <div className="flex items-center justify-center gap-2">
            <button type="button" className={controlClass} aria-label="छोटा करें" onClick={()=>setZoom(z=>Math.max(100,z-25))} disabled={zoom<=100}>−</button>
            <button type="button" className={controlClass} aria-label="स्क्रीन के अनुसार फिट करें" onClick={()=>setZoom(100)}>{zoom===100?"फिट":`${zoom}%`}</button>
            <button type="button" className={controlClass} aria-label="बड़ा करें" onClick={()=>setZoom(z=>Math.min(250,z+25))} disabled={zoom>=250}>+</button>
          </div>
        </div>
        <div className="mx-auto mt-2 h-1 max-w-3xl overflow-hidden rounded-full bg-slate-700" aria-hidden="true"><div className="h-full bg-lime-300" style={{width:`${page/pages*100}%`}}/></div>
      </footer>
    </div>
  </dialog>;
}
