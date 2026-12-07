"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import catalogue from "./catalog.json";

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
function library(token:string, payload:Record<string, unknown>) {
  return fetch(`${project}/functions/v1/bridge-contact-library`, {
    method:"POST",
    headers:{apikey:key,Authorization:`Bearer ${token}`,"Content-Type":"application/json"},
    body:JSON.stringify(payload),
    cache:"no-store",
  });
}
type State = "check"|"signed-out"|"locked"|"ready"|"error";

export function BridgeLibrary() {
  const [state,setState] = useState<State>("check");
  const [token,setToken] = useState("");
  const [expires,setExpires] = useState("");
  const [notice,setNotice] = useState("");
  const [busy,setBusy] = useState(false);
  const [active,setActive] = useState<number|null>(null);
  const [query,setQuery] = useState("");
  const [jump,setJump] = useState<number|null>(null);
  const [file,setFile] = useState<{url:string;id:number}|null>(null);

  const reset = useCallback((msg = "") => {
    try { sessionStorage.removeItem(sessionKey); } catch {}
    try { localStorage.removeItem(sessionKey); } catch {}
    setState("signed-out"); setToken(""); setExpires(""); setFile(null); setNotice(msg);
  }, []);
  const check = useCallback(async (t:string) => {
    setState("check"); setNotice(""); setFile(null);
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
  useEffect(() => () => {if(file) URL.revokeObjectURL(file.url);}, [file]);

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

  async function readNote(id:number) {
    if(active!==null) return;
    setActive(id);setNotice("");setFile(null);
    try {
      const r=await library(token,id===0 ? {action:"index"} : {action:"pdf",id});
      if (r.status===401) {reset("कृपया फिर से लॉगिन करें।");return;}
      if (r.status===403) {setState("locked");return;}
      if (!r.ok || !r.headers.get("Content-Type")?.startsWith("application/pdf")) {setNotice("PDF नहीं खुली। दोबारा कोशिश करें।");return;}
      const url=URL.createObjectURL(await r.blob());
      setFile({id,url});
    } catch {setNotice("PDF नहीं खुली। इंटरनेट जाँचकर फिर कोशिश करें।");}
    finally {setActive(null);}
  }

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
      <a className="underline" href="https://tettesthub.in/login.html">खाता बनाने या पासवर्ड की मदद के लिए TETTESTHUB खोलें</a>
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
          <div><h3 className="font-bold">क्लिक करने योग्य PDF इंडेक्स</h3><p className="text-sm text-slate-700">क्रमांक, दिनांक, अध्याय और सत्र। हर लिंक संबंधित क्लास पर ले जाएगा।</p></div>
          {file?.id===0
            ? <div className="flex flex-wrap gap-2"><a className="btn-primary" href={file.url} target="_blank" rel="noopener">इंडेक्स खोलें</a><a className="btn-outline" href={file.url} download="TETTESTHUB-Bridge-Course-Index.pdf">PDF सहेजें</a></div>
            : <button className="btn-primary" disabled={active!==null} onClick={()=>void readNote(0)}>{active===0?"इंडेक्स आ रहा है…":"इंडेक्स PDF देखें"}</button>}
        </div>
        <label className="grid max-w-xl gap-1">अध्याय, तारीख या सत्र खोजें<input className="rounded-xl border p-3" value={query} onChange={e=>setQuery(e.target.value)} placeholder="जैसे: गणित या 10 नवंबर" /></label>
      </> : <a href="/bridge-course/" className="inline-flex font-semibold underline">सभी क्लास की विषय-सूची पर लौटें</a>}
      <ol className="divide-y divide-slate-200">
        {matching.map(([number,day,session,title,pages])=>{
          const date=String(day),id=Number(number);
          return <li key={id} className="flex flex-wrap items-center justify-between gap-2 py-3">
            <div className="min-w-0 flex-1 basis-52"><p className="font-semibold">{number}. {title}</p><p className="text-sm text-slate-600">{date.slice(8)} {months[date.slice(5,7)]} 2026 · सत्र {session} · {pages} पेज</p></div>
            {file?.id===id ? <div className="flex flex-wrap gap-2"><a className="btn-primary" href={file.url} target="_blank" rel="noopener">PDF खोलें</a><a className="btn-outline" href={file.url} download={`TETTESTHUB-Contact-Class-${id}.pdf`}>सहेजें</a></div> : <button className="btn-outline" disabled={active!==null} onClick={()=>void readNote(id)}>{active===id?"PDF आ रही है…":jump===null?"क्लिक करें":"क्लास की PDF खोलें"}</button>}
          </li>;
        })}
      </ol>
      {matching.length===0 && <p>कोई सत्र नहीं मिला। दूसरी तारीख या शब्द लिखें।</p>}
    </>}
    {token && <button className="text-sm underline" disabled={state==="check"||active!==null} onClick={()=>reset()}>इस लाइब्रेरी से लॉगआउट</button>}
  </section>;
}
