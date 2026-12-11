import { createHmac, createHash, timingSafeEqual } from 'node:crypto';
import { initialState, applyOperation, cleanState } from './model.mjs';
const KEY='planner';
const COOKIE='__Host-family-meals';
const LIFETIME=90*24*60*60;
const MAX_BODY=1024*1024;
function equal(a,b){return timingSafeEqual(createHash('sha256').update(a).digest(),createHash('sha256').update(b).digest());}
function sign(exp,pw){return createHmac('sha256',pw).update(`whats-cooking:v1:${exp}`).digest('base64url');}
function token(pw){const exp=Math.floor(Date.now()/1000)+LIFETIME;return `${exp}.${sign(exp,pw)}`;}
function authorized(req,pw){const v=(req.headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);if(!v||!/^\d{10,12}\.[A-Za-z0-9_-]{43}$/.test(v))return false;const [exp,sig]=v.split('.');return Number(exp)>Date.now()/1000&&equal(sig,sign(exp,pw));}
function reply(status,data,extra={}){return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store, private','X-Content-Type-Options':'nosniff',...extra}});}
function cookie(value,age){return `${COOKIE}=${value}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Strict`;}
export function makeHandler({getStore,password}){return async function handler(req){
 try{
 const pw=password();if(typeof pw!=='string'||pw.length<12)return reply(503,{error:'Familienzugang ist noch nicht eingerichtet. FAMILY_PASSWORD (mindestens 12 Zeichen) in Netlify setzen.'});
 const action=new URL(req.url).searchParams.get('action')||'state';
 if(req.method!=='GET'&&req.method!=='POST')return reply(405,{error:'Methode nicht erlaubt.'});
 if(req.method==='POST'){
  if(req.headers.get('origin')!==new URL(req.url).origin)return reply(403,{error:'Anfrage nicht erlaubt.'});
  if(!(req.headers.get('content-type')||'').startsWith('application/json'))return reply(415,{error:'JSON erforderlich.'});
 }
 if(action==='login'&&req.method==='POST'){
  const body=await req.text();if(body.length>4096)return reply(413,{error:'Anfrage zu groß.'});let parsed;try{parsed=JSON.parse(body);}catch{return reply(400,{error:'Ungültige Anfrage.'});}
  if(typeof parsed?.password!=='string'||!equal(parsed.password,pw))return reply(401,{error:'Das Familienpasswort stimmt nicht.'});
  return reply(200,{ok:true},{'Set-Cookie':cookie(token(pw),LIFETIME)});
 }
 if(action==='logout'&&req.method==='POST')return reply(200,{ok:true},{'Set-Cookie':cookie('',0)});
 if(!authorized(req,pw))return reply(401,{error:'Bitte mit dem Familienpasswort anmelden.'});
 if(action!=='state')return reply(404,{error:'Unbekannte Aktion.'});
 const store=getStore();
 if(req.method==='GET'){
  const stored=await store.get(KEY,{type:'json',consistency:'strong'});
  return reply(200,{state:stored===null?initialState():cleanState(stored)});
 }
 const raw=await req.text();if(Buffer.byteLength(raw)>MAX_BODY)return reply(413,{error:'Anfrage zu groß.'});let op;try{op=JSON.parse(raw);}catch{return reply(400,{error:'Ungültige Anfrage.'});}
 for(let attempt=0;attempt<5;attempt++){
  const current=await store.getWithMetadata(KEY,{type:'json',consistency:'strong'});
  let next;try{next=applyOperation(current===null?initialState():cleanState(current.data),op);}catch(e){return reply(400,{error:e.message});}
  const result=await store.setJSON(KEY,next,current===null?{onlyIfNew:true}:{onlyIfMatch:current.etag});
  if(result.modified)return reply(200,{state:next});
 }
 return reply(409,{error:'Gleichzeitige Änderungen. Bitte erneut versuchen.'});
 }catch(e){console.error('Meal planner request failed:',e?.name||'Error');return reply(500,{error:'Der gemeinsame Speicher ist gerade nicht erreichbar. Bitte erneut versuchen.'});}
};}
