import {createClient} from "@supabase/supabase-js";
import {useEffect,useState} from "react";
import {biz,services} from "./data";
const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
type B={service:string;date:string;time:string;name:string;phone:string;email:string;notes:string};
const full="That time was just booked. Choose another.";
const demo={demo:true,
 async taken(d:string):Promise<string[]>{return ["11:30",...JSON.parse(localStorage.getItem(d)||"[]")]},
 async book(b:B){const t=await this.taken(b.date);if(t.includes(b.time))throw new Error(full);localStorage.setItem(b.date,JSON.stringify([...t.slice(1),b.time]))}};
export const sb=url&&key?createClient(url,key):null;
function live(s:NonNullable<typeof sb>){return{demo:false,
 async taken(d:string):Promise<string[]>{const{data,error}=await s.rpc("taken_slots",{d});if(error)throw error;return data??[]},
 async book(b:B){const{error}=await s.from("appointments").insert(b);if(error)throw new Error(error.code==="23505"?full:"Booking failed. Please try again or call us.")}}}
export const db=sb?live(sb):demo;
export function useConfig(){
 const [c,set]=useState({services:sb?[]:services,slots:sb?[]:biz.slots,closed:biz.closedDays,hours:biz.hours});
 useEffect(()=>{if(!sb)return;Promise.all([sb.from("services").select().eq("active",true).order("created_at"),sb.from("settings").select().single()])
  .then(([a,b])=>{if(a.data&&b.data)set({services:a.data,slots:b.data.slots,closed:b.data.closed,hours:b.data.hours})})},[]);
 return c}
