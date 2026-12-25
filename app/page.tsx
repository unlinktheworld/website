"use client";
import {useState,useEffect} from "react";
import {motion,useScroll,useTransform,MotionConfig} from "framer-motion";
import {biz,gallery,img} from "@/lib/data";
import {useConfig} from "@/lib/db";
import Booking from "@/components/Booking";
const links=["Home","About","Services","Portfolio","Contact"];
export default function Page(){
const {services,hours}=useConfig();
const [menu,setMenu]=useState(false),[cat,setCat]=useState("All"),[open,setOpen]=useState<string|null>(null),[service,setService]=useState("");
const {scrollY}=useScroll(),y=useTransform(scrollY,[0,800],[0,120]);
useEffect(()=>{const f=(e:KeyboardEvent)=>e.key==="Escape"&&setOpen(null);addEventListener("keydown",f);return()=>removeEventListener("keydown",f)},[]);
const book=(n:string)=>{setService(n);document.getElementById("book")?.scrollIntoView()};
const wa=biz.whatsapp?`https://wa.me/${biz.whatsapp}`:"#contact";
return <MotionConfig reducedMotion="user">
<header className="sticky top-0 z-40 bg-ivory/95 flex flex-wrap items-center justify-between px-6 py-3">
<a href="#home" className="font-serif text-xl">{biz.name}<span className="block font-sans text-xs">{biz.sub}</span></a>
<button className="lg:hidden" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?"Close":"Menu"}</button>
<nav className={`${menu?"flex":"hidden"} w-full flex-col gap-4 py-4 lg:flex lg:w-auto lg:flex-row lg:items-center lg:gap-8 lg:py-0`}>
{links.map(l=><a key={l} href={`#${l.toLowerCase()}`} onClick={()=>setMenu(false)}>{l}</a>)}
<a className="btn" href="#book" onClick={()=>setMenu(false)}>Book an appointment</a></nav></header>
<main>
<section id="home" className="relative h-[90svh] overflow-hidden text-ivory flex items-end">
<motion.img style={{y}} src={img("1487412947147-5cebf100ffc2",2000)} alt="Close portrait with soft makeup" className="absolute inset-0 h-full w-full object-cover"/>
<div className="absolute inset-0 bg-espresso/45"/>
<motion.div initial={{opacity:0,y:30}} animate={{opacity:1,y:0}} transition={{duration:1.1}} className="relative wrap w-full">
<h1 className="text-[clamp(3.5rem,11vw,10rem)] leading-[.9] max-w-4xl">Your Beauty, Our Art.</h1>
<p className="my-8 max-w-md">Discover timeless beauty, personalized care, and professional artistry at Arzu Oğulcan Hair &amp; Makeup Studio.</p>
<div className="flex flex-wrap gap-3"><a href="#services" className="btn">Explore our services</a><a href="#book" className="btn">Book an appointment</a></div></motion.div></section>
<section id="about" className="wrap grid gap-12 md:grid-cols-[7fr_5fr] items-end">
<img loading="lazy" src={img("1560066984-138dadb4c035")} alt="Salon interior" className="aspect-[4/5] w-full object-cover"/>
<div><h2>Beauty is an Art.</h2><p className="mt-6">A professional destination for hair and makeup, where each appointment begins with listening to you.</p><p className="mt-4 text-taupe">[The studio’s story, in Arzu’s own words]</p></div></section>
<section id="services" className="bg-espresso text-ivory"><div className="wrap"><h2 className="mb-12">Services</h2>
{services.map(s=><div key={s.name} className="grid gap-2 py-6 border-t border-taupe/40 md:grid-cols-[2fr_3fr_auto] md:items-center">
<h3 className="text-3xl">{s.name}</h3><p>{s.text}<span className="block text-champagne">{s.duration}, {s.price}</span></p>
<button className="justify-self-start border border-champagne px-6 py-2" onClick={()=>book(s.name)}>Book</button></div>)}</div></section>
<section id="portfolio" className="wrap"><h2>Portfolio</h2>
<div className="my-8 flex flex-wrap gap-6">{["All","Hair","Makeup","Bridal","Transformations"].map(c=><button key={c} aria-pressed={cat===c} onClick={()=>setCat(c)} className={cat===c?"underline underline-offset-8":""}>{c}</button>)}</div>
<div className="columns-2 lg:columns-3 gap-4">{gallery.filter(g=>cat==="All"||g[0]===cat).map(([c,id],i)=><motion.button layout initial={{opacity:0}} animate={{opacity:1}} key={id} onClick={()=>setOpen(id)} className="mb-4 block w-full overflow-hidden break-inside-avoid">
<img loading="lazy" src={img(id,800)} alt={`${c} sample photo`} className={`w-full object-cover transition-transform duration-700 hover:scale-105 ${i%2?"aspect-square":"aspect-[3/4]"}`}/></motion.button>)}</div></section>
<section id="book" className="bg-champagne/40"><Booking service={service} setService={setService}/></section>
<section className="wrap"><h2>Client words</h2><div className="mt-10 grid gap-10 md:grid-cols-2">
{[1,2].map(n=><blockquote key={n} className="font-serif text-2xl">[Placeholder review {n}: add a real client’s words, with permission]</blockquote>)}</div></section>
<section id="contact" className="wrap grid gap-10 md:grid-cols-2">
<div><h2>Visit us</h2><p className="my-8 whitespace-pre-line">{[biz.address,biz.phone,hours,biz.instagram?"":"[Instagram link]"].join("\n")}</p>
<div className="flex flex-wrap gap-3">{biz.whatsapp?<a className="btn" href={wa}>Message on WhatsApp</a>:<p>[Add WhatsApp number to show the button]</p>}{biz.instagram&&<a className="btn" href={biz.instagram}>Instagram</a>}</div></div>
{biz.mapEmbed?<iframe title="Map" src={biz.mapEmbed} className="h-96 w-full"/>:<div className="grid h-96 place-items-center bg-champagne">[Google Maps embed]</div>}</section>
</main>
{open&&<div role="dialog" aria-modal="true" className="fixed inset-0 z-50 bg-espresso/95 grid place-items-center p-4" onClick={()=>setOpen(null)}>
<button autoFocus className="absolute top-4 right-6 text-ivory">Close</button><img src={img(open,1800)} alt="Enlarged portfolio photo" className="max-h-[85svh] max-w-full"/></div>}
</MotionConfig>}
