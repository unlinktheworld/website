"use client";
import {useCallback,useEffect,useState,FormEvent} from "react";
import {sb} from "@/lib/db";
type A={id:string;service:string;date:string;time:string;name:string;phone:string;email:string|null;notes:string|null;status:string};
type S={id?:string;name:string;text:string;duration:string;price:string;active:boolean};
type H={slots:string[];closed:number[];hours:string};
const tabs=["Overview","Calendar","Bookings","Customers","Services","Hours"];
const days=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const digits=(p:string)=>p.replace(/\D/g,"").slice(-10);
const card="border-t border-taupe py-4";

export default function Admin(){
const [user,setUser]=useState<string|null>(),[ok,setOk]=useState<boolean>(),[msg,setMsg]=useState("");
useEffect(()=>{if(!sb)return;const {data}=sb.auth.onAuthStateChange((_,s)=>setUser(s?.user.id??null));return()=>data.subscription.unsubscribe()},[]);
useEffect(()=>{setOk(undefined);if(user)sb!.rpc("is_admin").then(r=>setOk(r.data===true))},[user]);
if(!sb)return <p className="wrap">The admin area needs Supabase. Add your keys to .env.local (see README) and restart.</p>;
async function login(e:FormEvent<HTMLFormElement>){e.preventDefault();const f=new FormData(e.currentTarget);
 const {error}=await sb!.auth.signInWithPassword({email:String(f.get("email")),password:String(f.get("password"))});setMsg(error?"Email or password is incorrect.":"")}
if(user===null)return <form onSubmit={login} className="wrap max-w-md"><h2>Studio sign in</h2>
 <input name="email" type="email" required placeholder="Email" aria-label="Email"/><input name="password" type="password" required placeholder="Password" aria-label="Password"/>
 <p role="alert" className="my-3">{msg}</p><button className="btn">Sign in</button></form>;
if(ok===undefined)return <p className="wrap">Loading…</p>;
if(!ok)return <div className="wrap"><p className="mb-4">This account does not have admin access.</p><button className="btn" onClick={()=>sb!.auth.signOut()}>Sign out</button></div>;
return <Dashboard/>}

function Dashboard(){
const [tab,setTab]=useState("Overview"),[rows,setRows]=useState<A[]>([]),[svc,setSvc]=useState<S[]>([]),[cfg,setCfg]=useState<H>(),[msg,setMsg]=useState("");
const today=new Date().toLocaleDateString("en-CA");
const [month,setMonth]=useState(today.slice(0,7)),[day,setDay]=useState(today),[filter,setFilter]=useState("pending"),[q,setQ]=useState("");
const load=useCallback(async()=>{
 const all:A[]=[];
 for(let i=0;;i+=1000){const {data,error}=await sb!.from("appointments").select().order("date").order("time").order("id").range(i,i+999);
  if(error)return setMsg(error.message);all.push(...data);if(data.length<1000)break}
 setRows(all);
 const [a,b]=await Promise.all([sb!.from("services").select().order("created_at"),sb!.from("settings").select().single()]);
 if(a.data)setSvc(a.data);if(b.data)setCfg(b.data)},[]);
useEffect(()=>{load();const t=setInterval(load,60000);return()=>clearInterval(t)},[load]);
async function run(p:PromiseLike<{error:{message:string;code?:string}|null}>,done="Saved."){const {error}=await p;
 setMsg(error?(error.code==="23505"?"That name or time slot is already taken.":error.message):done);if(!error)await load()}
const setStatus=(id:string,status:string)=>run(sb!.from("appointments").update({status}).eq("id",id),`Booking ${status}.`);

const list=(items:A[])=>items.length?items.map(a=><div key={a.id} className={card}>
 <p className="font-serif text-xl">{a.date} {a.time}, {a.name}</p><p>{a.service}, <a className="underline" href={`tel:${a.phone}`}>{a.phone}</a>, {a.status}</p>
 {a.notes&&<p className="text-taupe">{a.notes}</p>}
 <div className="mt-2 flex gap-4 underline">
 {a.status!=="approved"&&a.status!=="completed"&&<button onClick={()=>setStatus(a.id,"approved")}>Approve</button>}
 {a.status!=="rejected"&&a.status!=="completed"&&<button onClick={()=>confirm("Reject this booking?")&&setStatus(a.id,"rejected")}>Reject</button>}
 {a.status==="approved"&&a.date<=today&&<button onClick={()=>setStatus(a.id,"completed")}>Mark completed</button>}</div></div>):<p className={card}>No bookings here.</p>;

const live=rows.filter(a=>a.status!=="rejected");
const inMonth=live.filter(a=>a.date.startsWith(month));
const [y,m]=month.split("-").map(Number),length=new Date(y,m,0).getDate(),offset=new Date(y,m-1,1).getDay();
const dates=Array.from({length},(_,i)=>`${month}-${String(i+1).padStart(2,"0")}`);
const count=(d:string)=>inMonth.filter(a=>a.date===d).length,max=Math.max(1,...dates.map(count));
const monthPick=<input type="month" aria-label="Month" value={month} onChange={e=>e.target.value&&setMonth(e.target.value)} className="!w-auto mb-4"/>;
const customers=Object.values(rows.reduce<Record<string,A[]>>((o,a)=>{(o[digits(a.phone)]??=[]).push(a);return o},{}))
 .filter(c=>c.some(a=>(a.name+a.phone).toLowerCase().includes(q.toLowerCase())));

function saveCustomer(e:FormEvent<HTMLFormElement>,c:A[]){e.preventDefault();const f=new FormData(e.currentTarget);
 run(sb!.from("appointments").update({name:String(f.get("name")),phone:String(f.get("phone")),email:String(f.get("email"))}).in("id",c.map(a=>a.id)))}
function saveService(e:FormEvent<HTMLFormElement>,s:S){e.preventDefault();const form=e.currentTarget,f=new FormData(form);
 const v={name:String(f.get("name")).trim(),text:String(f.get("text")),duration:String(f.get("duration")),price:String(f.get("price")),active:f.has("active")};
 run(s.id?sb!.from("services").update(v).eq("id",s.id):sb!.from("services").insert(v)).then(()=>{if(!s.id)form.reset()})}
function saveHours(e:FormEvent<HTMLFormElement>){e.preventDefault();const f=new FormData(e.currentTarget);
 const slots=[...new Set(String(f.get("slots")).split(",").map(t=>t.trim()).filter(Boolean))].sort();
 if(slots.some(t=>!/^([01]\d|2[0-3]):[0-5]\d$/.test(t)))return setMsg("Write times as HH:MM, separated by commas.");
 run(sb!.from("settings").update({slots,closed:f.getAll("closed").map(Number),hours:String(f.get("hours"))}).eq("id",1))}

return <div className="min-h-screen md:grid md:grid-cols-[14rem_1fr]">
<nav className="bg-espresso text-ivory p-6 flex flex-wrap gap-4 md:flex-col md:justify-start">
<p className="font-serif text-2xl w-full">Arzu Oğulcan</p>
{tabs.map(t=><button key={t} aria-current={tab===t} className={`text-left ${tab===t?"text-champagne underline underline-offset-8":""}`} onClick={()=>{setTab(t);setMsg("")}}>{t}</button>)}
<button className="text-left" onClick={()=>sb!.auth.signOut()}>Sign out</button></nav>
<main className="p-6 md:p-12 min-w-0"><h1 className="text-5xl mb-6">{tab}</h1><p role="status" className="mb-4">{msg}</p>
{tab==="Overview"&&<>
<dl className="grid grid-cols-2 lg:grid-cols-3 gap-6">{Object.entries({"All appointments":rows.length,"Today":live.filter(a=>a.date===today).length,"Pending":rows.filter(a=>a.status==="pending").length,"Completed":rows.filter(a=>a.status==="completed").length,[`In ${month}`]:inMonth.length}).map(([k,v])=><div key={k} className={card}><dt>{k}</dt><dd className="font-serif text-5xl">{v}</dd></div>)}</dl>
<h2 className="!text-3xl mt-10 mb-4">Daily bookings</h2>{monthPick}
<div className="flex h-40 items-end gap-px">{dates.map(d=><div key={d} title={`${d}: ${count(d)}`} className="flex-1 bg-taupe" style={{height:`${count(d)/max*100}%`,minHeight:1}}/>)}</div>
<p className="flex justify-between text-sm"><span>1</span><span>{length}</span></p>
<h2 className="!text-3xl mt-10">Today</h2>{list(live.filter(a=>a.date===today))}</>}
{tab==="Calendar"&&<>{monthPick}<div className="grid grid-cols-7 gap-1 text-center">{days.map(d=><b key={d}>{d}</b>)}
{dates.map((d,i)=><button key={d} style={i?undefined:{gridColumnStart:offset+1}} onClick={()=>setDay(d)} className={`h-16 border border-champagne ${day===d?"bg-champagne":""}`}>{i+1}<span className="block text-xs">{count(d)||""}</span></button>)}</div>
<h2 className="!text-3xl mt-8">{day}</h2>{list(rows.filter(a=>a.date===day))}</>}
{tab==="Bookings"&&<><select aria-label="Status" value={filter} onChange={e=>setFilter(e.target.value)}>{["pending","approved","completed","rejected","all"].map(s=><option key={s}>{s}</option>)}</select>{list(rows.filter(a=>filter==="all"||a.status===filter))}</>}
{tab==="Customers"&&<><input placeholder="Search name or phone" aria-label="Search customers" value={q} onChange={e=>setQ(e.target.value)}/>
{customers.map(c=>{const a=c[c.length-1];return <details key={digits(a.phone)} className={card}><summary>{a.name}, {a.phone} ({c.length} bookings)</summary>
<form key={a.name+a.phone+a.email} onSubmit={e=>saveCustomer(e,c)}><input name="name" aria-label="Name" required minLength={2} defaultValue={a.name}/><input name="phone" aria-label="Phone" required minLength={10} defaultValue={a.phone}/><input name="email" aria-label="Email" type="email" placeholder="Email" defaultValue={a.email??""}/><button className="btn mt-3">Save customer</button></form>
<ul className="my-3">{c.map(b=><li key={b.id}>{b.date} {b.time}, {b.service}, {b.status}</li>)}</ul>
<button className="underline" onClick={()=>confirm(`Permanently delete ${a.name} and all their bookings?`)&&run(sb!.from("appointments").delete().in("id",c.map(b=>b.id)),"Customer deleted.")}>Delete customer</button></details>})}</>}
{tab==="Services"&&[...svc,{name:"",text:"",duration:"",price:"",active:true} as S].map(s=><form key={s.id??"new"} onSubmit={e=>saveService(e,s)} className={card}>
{!s.id&&<h2 className="!text-3xl">Add a service</h2>}
{(["name","text","duration","price"] as const).map(k=><input key={k} name={k} aria-label={k} placeholder={{name:"Name",text:"Description",duration:"Duration",price:"Price"}[k]} required={k==="name"} defaultValue={s[k]}/>)}
<label className="flex gap-2 my-3"><input type="checkbox" name="active" className="!w-auto" defaultChecked={s.active}/>Show on website</label><button className="btn">{s.id?"Save service":"Add service"}</button></form>)}
{tab==="Hours"&&cfg&&<form key={JSON.stringify(cfg)} onSubmit={saveHours} className="max-w-xl">
<label>Opening hours shown on the website<input name="hours" defaultValue={cfg.hours}/></label>
<label className="block mt-6">Bookable start times<input name="slots" defaultValue={cfg.slots.join(", ")}/></label>
<fieldset className="my-6 flex flex-wrap gap-4"><legend>Closed days</legend>{days.map((d,i)=><label key={d} className="flex gap-1"><input type="checkbox" name="closed" value={i} className="!w-auto" defaultChecked={cfg.closed.includes(i)}/>{d}</label>)}</fieldset>
<button className="btn">Save hours</button></form>}
</main></div>}
