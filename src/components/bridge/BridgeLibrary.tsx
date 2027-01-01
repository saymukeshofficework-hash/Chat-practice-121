"use client";

import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import catalogue from "./catalog.json";
import { ContactReader } from "./ContactReader";

const project = "https://ovaubhekxjtkodkhsybg.supabase.co";
const key = "sb_publishable_LXYxPPuR4tX7vGyWg7NIyA_-F_ieSGW";
const sessionKey = "tth_contact_library_session_v1";
const months: Record<string, string> = {"09":"सितंबर", "10":"अक्टूबर", "11":"नवंबर"};
const indianTime = new Intl.DateTimeFormat("hi-IN", {day:"numeric", month:"long", year:"numeric", hour:"numeric", minute:"2-digit", timeZone:"Asia/Kolkata"});

function normalize(value:string) {
  const email = value.trim().toLowerCase();
  if (email.includes("@")) return email;
  const digits = email.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}@students.tettesthub.app`;
  if (digits.length === 12 && digits.startsWith("91")) return `${digits}@students.tettesthub.app`;
  return email;
}
function library(token:string, payload:Record<string, unknown>, signal?:AbortSignal) {
  return fetch(`${project}/functions/v1/bridge-contact-library`, {
    method:"POST",
    headers:{apikey:key,Authorization:`Bearer ${token}`,"Content-Type":"application/json"},
    body:JSON.stringify(payload),
    cache:"no-store", signal,
  });
}
type State = "check"|"signed-out"|"locked"|"ready"|"error";
const previewWindow = 4000;
type OpeningPage = { token:string; id:number; page:number; control:AbortController; deadline:number; timer:ReturnType<typeof setTimeout>; response:Promise<Response|null> };

export function BridgeLibrary() {
  const [state,setState] = useState<State>("check");
  const [token,setToken] = useState("");
  const [expires,setExpires] = useState("");
  const [notice,setNotice] = useState("");
  const [busy,setBusy] = useState(false);
  const [doc,setDoc] = useState<number|null>(null);
  const [query,setQuery] = useState("");
  const [jump,setJump] = useState<number|null>(null);

  // Only one short-lived, authenticated request. Never persist notes on the device.
  const opening = useRef<OpeningPage|null>(null);
  const cancelOpening = useCallback(() => {
    const pending=opening.current;
    if (!pending) return;
    opening.current=null;
    clearTimeout(pending.timer);
    pending.control.abort();
  }, []);
  const prepare = useCallback((id:number) => {
    if (state!=="ready" || !token || Date.parse(expires)<=Date.now()) return;
    const pageCount=id===0?2:Number(catalogue.find(row=>Number(row[0])===id)?.[4]??1);
    let last=1;
    if (id!==0) try {last=Number(localStorage.getItem(`tth-contact-page:${id}`)??1)||1;} catch {}
    const page=Math.min(pageCount,Math.max(1,Math.trunc(last)));
    const pending=opening.current;
    if (pending?.token===token && pending.id===id && pending.page===page && pending.deadline>Date.now()) return;
    cancelOpening();
    const control=new AbortController();
    const response=library(token,{action:"page",id,page},control.signal).then(r=>r.ok?r:null,()=>null);
    const timer=setTimeout(cancelOpening,previewWindow);
    opening.current={token,id,page,control,deadline:Date.now()+previewWindow,timer,response};
  },[cancelOpening,expires,state,token]);
  useEffect(() => {
    if (state!=="ready" || !token) return;
    if ((navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData) return;
    // The index is the primary entry point; a deep link instead warms its own class.
    prepare(jump??0);
    return cancelOpening;
  },[cancelOpening,jump,prepare,state,token]);
  const open = (id:number) => {prepare(id);setDoc(id);};

  const reset = useCallback((msg = "") => {
    cancelOpening();
    try { sessionStorage.removeItem(sessionKey); } catch {}
    try { localStorage.removeItem(sessionKey); } catch {}
    setState("signed-out"); setToken(""); setExpires(""); setDoc(null); setNotice(msg);
  }, [cancelOpening]);
  const check = useCallback(async (t:string) => {
    setState("check"); setNotice(""); setDoc(null);
    try {
      const r=await library(t,{action:"status"});
      if (r.status===401) return reset("कृपया फिर से लॉगिन करें।");
      if (r.status===403) {setState("locked");return;}
      if (!r.ok) {setState("error");return;}
      const p=await r.json();
      if (!p.expiresAt) {setState("error");return;}
      try {localStorage.setItem(sessionKey,t);} catch {}
      setExpires(p.expiresAt);setState("ready");
    } catch {setState("error");}
  }, [reset]);

  useEffect(() => {
    const requested = new URLSearchParams(location.search).get("class");
    if (requested && /^\d{1,2}$/.test(requested) && Number(requested)>=1 && Number(requested)<=40) setJump(Number(requested));
    let t="";
    try {t=localStorage.getItem(sessionKey)??sessionStorage.getItem(sessionKey)??"";} catch {}
    if (!t) {setState("signed-out");return;}
    setToken(t); void check(t);
  }, [check]);
  useEffect(() => {
    function receive(event:StorageEvent) {
      if (event.key!==sessionKey) return;
      if (!event.newValue) reset();
      else {setToken(event.newValue); void check(event.newValue);}
    }
    window.addEventListener("storage",receive);
    return () => window.removeEventListener("storage",receive);
  }, [check, reset]);

  async function signIn(e:FormEvent<HTMLFormElement>) {
    e.preventDefault(); if(busy) return;
    setBusy(true);setNotice("");
    const form=e.currentTarget;
    const data=new FormData(form);
    try {
      const r=await fetch(`${project}/auth/v1/token?grant_type=password`,{
        method:"POST",headers:{apikey:key,"Content-Type":"application/json"},
        body:JSON.stringify({email:normalize(String(data.get("account")??"")),password:String(data.get("password")??"")}),
        cache:"no-store",
      });
      if (!r.ok) {setNotice(r.status===400?"मोबाइल / ईमेल और पासवर्ड जाँचें।":"अभी लॉगिन नहीं हो पाया। थोड़ी देर बाद फिर कोशिश करें।");return;}
      const auth=await r.json();
      const t=auth.access_token;
      if(typeof t!=="string") {setNotice("अभी लॉगिन नहीं हो पाया।");return;}
      form.reset();
      try {localStorage.setItem(sessionKey,t);} catch {
        try {sessionStorage.setItem(sessionKey,t);} catch {}
      }
      setToken(t);await check(t);
    } catch {setNotice("इंटरनेट कनेक्शन जाँचकर दोबारा कोशिश करें।");}
    finally {setBusy(false);}
  }

  const loadPage=useCallback(async (id:number,page:number,signal:AbortSignal)=>{
    const pending=opening.current;
    if (pending?.token===token && pending.id===id && pending.page===page && pending.deadline>Date.now() && Date.parse(expires)>Date.now()) {
      opening.current=null;
      clearTimeout(pending.timer);
      if (signal.aborted) pending.control.abort();
      else signal.addEventListener("abort",()=>pending.control.abort(),{once:true});
      const r=await pending.response;
      if (r) return r;
    }
    return library(token,{action:"page",id,page},signal);
  },[expires,token]);
  const accessDenied=useCallback((status:number)=>{
    setDoc(null);
    if(status===401) reset("कृपया फिर से लॉगिन करें।");
    else setState("locked");
  },[reset]);
  const selected=catalogue.find(row=>Number(row[0])===doc);

  const matching=catalogue.filter((row) => {
    if (jump!==null) return Number(row[0])===jump;
    const [id,d,s,title]=row;
    const date=String(d);
    return `${id} ${date} ${date.slice(8)} ${months[date.slice(5,7)]} सत्र ${s} ${title}`.toLowerCase().includes(query.trim().toLowerCase());
  });

  return <section className="card space-y-4 p-5 sm:p-7" aria-label="नोट्स की लाइब्रेरी">
    {state==="check" && <p role="status">एक्सेस जाँचा जा रहा है…</p>}
    {state==="signed-out" && <>
      <h2 className="text-xl font-bold">नोट्स खोलने के लिए लॉगिन करें</h2>
      <p>अपने मौजूदा TETTESTHUB खाते का मोबाइल नंबर या ईमेल और पासवर्ड डालें।</p>
      <form className="grid max-w-md gap-3" onSubmit={signIn}>
        <label className="grid gap-1 font-semibold">मोबाइल नंबर या ईमेल<input className="rounded-xl border p-3 font-normal" name="account" type="text" autoComplete="username" required /></label>
        <label className="grid gap-1 font-semibold">पासवर्ड<input className="rounded-xl border p-3 font-normal" name="password" type="password" autoComplete="current-password" required /></label>
        <button className="btn-primary justify-self-start" disabled={busy}>{busy?"लॉगिन हो रहा है…":"लॉगिन करें"}</button>
      </form>
      <a className="underline" href="https://tettesthub.in/login.html?utm_source=shiksha.buzz">खाता बनाने या पासवर्ड की मदद के लिए TETTESTHUB खोलें</a>
    </>}
    {state==="locked" && <>
      <h2 className="text-xl font-bold">इस खाते पर Bridge Course पास सक्रिय नहीं है</h2>
      <p>पेमेंट की पुष्टि के बाद टीम इसी खाते पर 30 दिन का एक्सेस चालू करती है।</p>
      <button className="btn-primary" onClick={()=>void check(token)}>एक्सेस फिर जाँचें</button>
    </>}
    {state==="error" && <><p>अभी एक्सेस नहीं जाँचा जा सका।</p><button className="btn-outline" onClick={()=>void check(token)}>दोबारा कोशिश करें</button></>}
    {notice && <p role="status" className="rounded-xl bg-amber-50 p-3 text-amber-900">{notice}</p>}
    {state==="ready" && <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold">{jump===null ? "क्लास की विषय-सूची" : `क्लास ${jump}`}</h2>
        <span className="rounded-full bg-lime-100 px-3 py-1 text-sm text-emerald-950">एक्सेस: {indianTime.format(new Date(expires))} तक (IST)</span>
      </div>
      {jump===null ? <>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-lime-300 bg-lime-50 p-4">
          <div><h3 className="font-bold">क्लिक करने योग्य इंडेक्स</h3><p className="text-sm text-slate-700">क्रमांक, दिनांक, अध्याय और सत्र। हर लिंक संबंधित क्लास पर ले जाएगा।</p></div>
          <button className="btn-primary" onPointerEnter={e=>{if(e.pointerType==="mouse")prepare(0);}} onPointerDown={()=>prepare(0)} onClick={()=>open(0)}>इंडेक्स रीडर में खोलें</button>
        </div>
        <label className="grid max-w-xl gap-1">अध्याय, तारीख या सत्र खोजें<input className="rounded-xl border p-3" value={query} onChange={e=>setQuery(e.target.value)} placeholder="जैसे: गणित या 10 नवंबर" /></label>
      </> : <a href="/bridge-course/" className="inline-flex font-semibold underline">सभी क्लास की विषय-सूची पर लौटें</a>}
      <ol className="divide-y divide-slate-200">
        {matching.map(([number,day,session,title,pages])=>{
          const date=String(day),id=Number(number);
          return <li key={id} className="flex flex-wrap items-center justify-between gap-2 py-3">
            <div className="min-w-0 flex-1 basis-52"><p className="font-semibold">{number}. {title}</p><p className="text-sm text-slate-600">{date.slice(8)} {months[date.slice(5,7)]} 2026 · सत्र {session} · {pages} पेज</p></div>
            <button className="btn-outline" onPointerEnter={e=>{if(e.pointerType==="mouse")prepare(id);}} onPointerDown={()=>prepare(id)} onClick={()=>open(id)}>{jump===null?"पढ़ें":"क्लास का नोट पढ़ें"}</button>
          </li>;
        })}
      </ol>
      {matching.length===0 && <p>कोई सत्र नहीं मिला। दूसरी तारीख या शब्द लिखें।</p>}
    </>}
    {state==="ready" && doc!==null && <ContactReader key={doc} id={doc} title={doc===0?"क्लास की विषय-सूची":String(selected?.[3]??"Contact क्लास")} pages={doc===0?2:Number(selected?.[4]??1)} load={loadPage} denied={accessDenied} exit={()=>setDoc(null)} openClass={open}/>}
    {token && <button className="text-sm underline" disabled={state==="check"} onClick={()=>reset()}>इस लाइब्रेरी से लॉगआउट</button>}
  </section>;
}
