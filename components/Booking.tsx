"use client";
import {useEffect,useState,FormEvent} from "react";
import {biz} from "@/lib/data";
import {db,useConfig} from "@/lib/db";
const titles=["Choose a service","Choose a date","Choose a time","Your details","Confirm"];
export default function Booking({service,setService}:{service:string;setService:(s:string)=>void}){
const {services,slots,closed}=useConfig();
const [step,setStep]=useState(0),[date,setDate]=useState(""),[time,setTime]=useState(""),[taken,setTaken]=useState<string[]|null>(null),
[f,setF]=useState({name:"",phone:"",email:"",notes:""}),[msg,setMsg]=useState(""),[busy,setBusy]=useState(false),[done,setDone]=useState(false);
useEffect(()=>{if(service&&!done)setStep(s=>s||1)},[service,done]);
useEffect(()=>{if(!date)return;let live=true;setTaken(null);db.taken(date).then(t=>live&&setTaken(t)).catch(()=>live&&setMsg("Times could not load. Pick the date again."));return()=>{live=false}},[date]);
const today=new Date().toLocaleDateString("en-CA");
const free=(t:string)=>!!taken&&!taken.includes(t)&&new Date(`${date}T${t}`)>new Date();
function pickDate(v:string){setTime("");setMsg("");if(v&&(v<today||closed.includes(new Date(v+"T12:00").getDay()))){setDate("");setMsg("The studio is not open that day.");return}setDate(v)}
async function submit(e:FormEvent){e.preventDefault();setMsg("");
if(step===3){if(f.name.trim().length<2||f.phone.replace(/\D/g,"").length<10)return setMsg("Enter your full name and a phone number with at least 10 digits.");return setStep(4)}
setBusy(true);try{await db.book({service,date,time,...f});setDone(true)}catch(x){setMsg((x as Error).message);setStep(2);setTime("");db.taken(date).then(setTaken).catch(()=>{})}setBusy(false)}
if(done)return <div className="wrap" role="status"><h2>Request received</h2><p className="mt-6">{service}, {date} at {time}. The studio will confirm by phone.</p>{db.demo&&<p>Demo mode: nothing was sent to the studio.</p>}</div>;
const ok=[!!service,!!date,!!time,true,true][step];
return <form onSubmit={e=>{if(step<3){e.preventDefault();if(ok)setStep(step+1)}else submit(e)}} className="wrap max-w-3xl">
<h2>Book an appointment</h2><p className="my-6">Step {step+1} of 5: {titles[step]}</p>
{db.demo&&<p className="mb-4 text-sm">Demo mode: bookings stay in this browser.</p>}
{step===0&&<select aria-label="Service" value={service} onChange={e=>setService(e.target.value)}><option value="">Select a service</option>{services.map(s=><option key={s.name}>{s.name}</option>)}</select>}
{step===1&&<input aria-label="Date" type="date" min={today} value={date} onChange={e=>pickDate(e.target.value)}/>}
{step===2&&<div className="grid grid-cols-3 gap-2">{slots.map(t=><button type="button" key={t} disabled={!free(t)} onClick={()=>setTime(t)} className={`border py-3 disabled:opacity-30 disabled:line-through ${time===t?"bg-espresso text-ivory":""}`}>{t}</button>)}</div>}
{step===3&&([["name","Full name","text"],["phone","Phone number","tel"],["email","Email (optional)","email"],["notes","Notes (optional)","text"]] as const).map(([k,l,type])=><input key={k} type={type} aria-label={l} placeholder={l} maxLength={k==="notes"?500:100} value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})}/>)}
{step===4&&<p className="font-serif text-2xl">{service}<br/>{date} at {time}<br/>{f.name}, {f.phone}</p>}
<p role="alert" className="my-4">{msg}</p>
<div className="flex gap-4">{step>0&&<button type="button" onClick={()=>setStep(step-1)}>Back</button>}<button className="btn" disabled={!ok||busy}>{step===4?"Confirm appointment":"Continue"}</button></div>
{biz.whatsapp&&<a className="mt-6 block underline" href={`https://wa.me/${biz.whatsapp}`}>Or book on WhatsApp</a>}
</form>}
