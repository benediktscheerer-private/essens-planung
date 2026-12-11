export const CATEGORIES = { family:'Eltern + Kinder', parents:'Nur Eltern', kids:'Nur Kinder' };
export const AUDIENCES = { all:'Für alle', parents:'Eltern', kids:'Kinder' };
export const SCHOOL_DISH = Object.freeze({id:'school-standard',name:'Schulessen – Standard',icon:'🏫',category:'school'});
export const ICONS = ['🍝','🍕','🥔','🍗','🥦','🍚','🥣','🥪','🍞','🥐','🥞','🥚','🍎','🍌','🧀','🥕','🍔','🌮','🥗','🍜','🐟','🥘','🧇','🍓','🥛','🍲','🍱','🌯','🫐','🍽️','🏫','🍟','🟢','🥬','🫛','🥧'];
const legacySeeds = [
 ['Spaghetti Bolognese','🍝','dinner'],['Pizza','🍕','dinner'],['Hähnchen mit Brokkoli','🥦','dinner'],['Kartoffeln mit Fisch','🐟','dinner'],['Nudelauflauf','🥘','dinner'],['Reis mit Gemüse','🍚','dinner'],['Wraps','🌯','dinner'],['Tomatensuppe','🍲','dinner'],['Ofenkartoffeln mit Quark','🥔','dinner'],['Burger','🍔','dinner'],['Pfannkuchen','🥞','anytime'],['Brotzeit','🍞','anytime'],['Käsebrot & Obst','🥪','lunch'],['Pasta-Salat','🥗','lunch'],['Gemüse & Hummus','🥕','lunch'],['Lunchbox mit Wrap','🍱','lunch'],['Brötchen & Aufstrich','🥐','breakfast'],['Rührei & Toast','🥚','breakfast'],['Müsli mit Obst','🥣','breakfast'],['Waffeln','🧇','breakfast']
];
const seeds = [
 ['Pizza','🍕','family'],['Nudeln Spinat','🍝','family'],['Nudeln Tomatensoße','🍝','family'],['Nudeln Bolognese','🍝','family'],['Lasagne','🥘','family'],["Shepherd’s Pie",'🥧','family'],['Brotzeit','🍞','family'],['Pfannkuchen','🥞','family'],
 ['Kartoffelsalat','🥔','parents'],['Reis Eintopf','🍲','parents'],['Reis asiatisch','🍚','parents'],['Nudeln asiatisch','🍜','parents'],['Curry','🥘','parents'],['Tomatenreis Bowl','🥣','parents'],['Ofengemüse','🥦','parents'],['Lauchsuppe','🍲','parents'],
 ['Kartoffelpüree','🥔','kids'],['Chicken Nuggets','🍗','kids'],['Erbsen','🫛','kids'],['Pommes','🍟','kids']
];
const standardDishes=()=>seeds.map(([name,icon,category],i)=>({id:`family-dish-${i+1}`,name,icon,category}));
export const SLOT_NAMES = { breakfast:'Frühstück', lunch:'Schulmittag', dinner:'Abendessen' };
export function initialState(){return {version:2,dishes:standardDishes(),plans:{}};}
export function berlinToday(now=new Date()){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Berlin',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(p=>[p.type,p.value]));
 return `${parts.year}-${parts.month}-${parts.day}`;
}
export function addDays(date,n){const d=new Date(`${date}T12:00:00Z`);d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
export function weekStart(date){const d=new Date(`${date}T12:00:00Z`);return addDays(date,-((d.getUTCDay()+6)%7));}
export function weekDates(start){return Array.from({length:7},(_,i)=>addDays(start,i));}
export function weekNumber(date){const d=new Date(`${date}T12:00:00Z`);d.setUTCDate(d.getUTCDate()+3-((d.getUTCDay()+6)%7));d.setUTCHours(0,0,0,0);const first=new Date(Date.UTC(d.getUTCFullYear(),0,1));return Math.ceil((((d-first)/86400000)+1)/7);}
export function validDate(v){if(typeof v!=='string'||!/^20\d\d-\d\d-\d\d$/.test(v))return false;try{return new Date(v+'T12:00:00Z').toISOString().slice(0,10)===v;}catch{return false;}}
export function allowedSlot(date,slot){if(!validDate(date))return false;const day=new Date(date+'T12:00:00Z').getUTCDay();const weekend=day===0||day===6;return slot==='dinner'||(slot==='breakfast'&&weekend)||(slot==='lunch'&&!weekend);}
function fail(message){throw new Error(message);}
function string(v,max,required=false){if(typeof v!=='string')fail('Ungültiger Text.');const s=v.trim();if(s.length>max||required&&!s)fail('Text fehlt oder ist zu lang.');return s;}
function id(v){if(typeof v!=='string'||!/^[-a-zA-Z0-9_]{1,80}$/.test(v))fail('Ungültige ID.');return v;}
export function cleanDish(v){if(!v||typeof v!=='object')fail('Ungültiges Gericht.');if(!Object.hasOwn(CATEGORIES,v.category))fail('Ungültige Kategorie.');if(!ICONS.includes(v.icon))fail('Ungültiges Symbol.');if(v.id===SCHOOL_DISH.id)fail('Schulessen ist eine feste Vorlage.');return {id:id(v.id),name:string(v.name,80,true),icon:v.icon,category:v.category};}
export function cleanMeal(v,slot){if(v===null)return null;if(!v||typeof v!=='object')fail('Ungültige Mahlzeit.');const name=string(v.name??'',80);const icon=ICONS.includes(v.icon)?v.icon:'🍽️';const dishId=v.dishId? id(v.dishId):null;
 if(slot==='lunch'){if(!['school','packed','none'].includes(v.mode))fail('Bitte Schulmittag-Option wählen.');if(v.mode==='none')return {mode:'none',name:'',icon:'🍽️',dishId:null};if(v.mode==='school')return {mode:'school',name,icon:SCHOOL_DISH.icon,dishId:null};return {mode:v.mode,name,icon,dishId};}
 if(!name)fail('Bitte Gericht eintragen.');return {name,icon,dishId};
}
export function cleanDinner(v){
 if(v===null)return null;if(!v||typeof v!=='object')fail('Ungültiges Abendessen.');
 if(v.mode==='shared'){const all=cleanMeal(v.all??null,'dinner');return all?{mode:'shared',all}:null;}
 if(v.mode==='split')return {mode:'split',parents:cleanMeal(v.parents??null,'dinner'),kids:cleanMeal(v.kids??null,'dinner')};
 fail('Bitte Abendessen-Modus wählen.');
}
export function dinnerPart(dinner,audience){if(!dinner)return null;if(audience==='all')return dinner.mode==='shared'?dinner.all:null;return dinner.mode==='split'?dinner[audience]:dinner.all;}
export function dinnerPlanned(dinner){return !!(dinner?.all||dinner?.parents||dinner?.kids);}
function migrateV1(s){
 const untouched=s.dishes.length===legacySeeds.length&&legacySeeds.every(([name,icon,category],i)=>s.dishes.some(d=>d?.id===`dish-${i+1}`&&d.name===name&&d.icon===icon&&d.category===category));
 const defaults=standardDishes();
 const dishes=untouched?defaults:s.dishes.map(d=>({...d,category:defaults.find(x=>x.name.toLowerCase()===String(d?.name).toLowerCase())?.category||'family'}));
 if(!untouched)for(const d of defaults){if(dishes.length>=250)break;if(!dishes.some(x=>x.id===d.id||String(x.name).toLowerCase()===d.name.toLowerCase()))dishes.push(d);}
 const plans={};for(const [date,slots] of Object.entries(s.plans)){if(!slots||typeof slots!=='object'||Array.isArray(slots))fail('Ungültiges Datum.');plans[date]={...slots};if(slots.dinner)plans[date].dinner={mode:'shared',all:slots.dinner};}
 return {version:2,dishes,plans};
}
export function cleanState(s){if(!s||![1,2].includes(s.version)||!Array.isArray(s.dishes)||!s.plans||typeof s.plans!=='object'||Array.isArray(s.plans))fail('Ungültige Sicherungsdatei.');if(s.dishes.length>250||Object.keys(s.plans).length>3000)fail('Zu viele Einträge.');if(s.version===1)s=migrateV1(s);const dishes=s.dishes.map(cleanDish);if(new Set(dishes.map(d=>d.id)).size!==dishes.length)fail('Doppelte Gerichte-ID.');const plans={};for(const [date,slots] of Object.entries(s.plans)){if(!validDate(date)||!slots||typeof slots!=='object'||Array.isArray(slots))fail('Ungültiges Datum.');const next={};for(const [slot,meal] of Object.entries(slots)){if(!allowedSlot(date,slot))fail('Ungültiges Zeitfenster.');const value=slot==='dinner'?cleanDinner(meal):cleanMeal(meal,slot);if(value)next[slot]=value;}if(Object.keys(next).length)plans[date]=next;}return {version:2,dishes,plans};}
function writeSlot(next,date,slot,meal){if(meal){if(!next.plans[date]&&Object.keys(next.plans).length>=3000)fail('Zu viele Plandaten.');(next.plans[date]??={})[slot]=meal;}else if(next.plans[date]){delete next.plans[date][slot];if(!Object.keys(next.plans[date]).length)delete next.plans[date];}}
export function applyOperation(state,op){if(!op||typeof op!=='object')fail('Ungültige Änderung.');const next=structuredClone(cleanState(state));
 switch(op.type){
 case 'setMeal': {if(!allowedSlot(op.date,op.slot))fail('Ungültiges Zeitfenster.');const meal=cleanMeal(op.meal,op.slot);writeSlot(next,op.date,op.slot,op.slot==='dinner'&&meal?{mode:'shared',all:meal}:meal);break;}
 case 'setDinnerPart': {if(!allowedSlot(op.date,'dinner')||!Object.hasOwn(AUDIENCES,op.audience))fail('Ungültiges Abendessen.');const old=next.plans[op.date]?.dinner;const meal=cleanMeal(op.meal,'dinner');if(op.audience==='all'){writeSlot(next,op.date,'dinner',meal?{mode:'shared',all:meal}:null);}else{const split={mode:'split',parents:dinnerPart(old,'parents'),kids:dinnerPart(old,'kids')};split[op.audience]=meal;writeSlot(next,op.date,'dinner',split);}break;}
 case 'splitDinner': {if(!allowedSlot(op.date,'dinner'))fail('Ungültiges Abendessen.');const old=next.plans[op.date]?.dinner;writeSlot(next,op.date,'dinner',{mode:'split',parents:dinnerPart(old,'parents'),kids:dinnerPart(old,'kids')});break;}
 case 'saveDish': {const d=cleanDish(op.dish);const i=next.dishes.findIndex(x=>x.id===d.id);if(i<0){if(next.dishes.length>=250)fail('Maximal 250 Gerichte.');next.dishes.push(d);}else next.dishes[i]=d;break;}
 case 'deleteDish': {const d=id(op.id);next.dishes=next.dishes.filter(x=>x.id!==d);break;}
 case 'copyWeek': {if(!validDate(op.from)||!validDate(op.to)||weekStart(op.from)!==op.from||weekStart(op.to)!==op.to||op.from===op.to)fail('Ungültige Woche.');for(let i=0;i<7;i++){const src=addDays(op.from,i),dst=addDays(op.to,i);if(!validDate(dst))fail('Ungültiges Datum.');if(next.plans[src])next.plans[dst]=structuredClone(next.plans[src]);else delete next.plans[dst];}break;}
 case 'clearWeek': {if(!validDate(op.start)||weekStart(op.start)!==op.start)fail('Ungültige Woche.');for(const d of weekDates(op.start))delete next.plans[d];break;}
 case 'replace': return cleanState(op.state);
 default: fail('Unbekannte Änderung.');
 }
 return cleanState(next);
}
export function mealFromDish(d,slot,mode='packed'){return {name:d.name,icon:d.icon,dishId:d.id,...(slot==='lunch'?{mode}:{})};}
export function demoState(now=new Date()){
 const s=initialState(),days=weekDates(weekStart(berlinToday(now)));
 const dish=i=>mealFromDish(s.dishes[i],'dinner');
 s.plans[days[0]]={lunch:{mode:'school',name:'',icon:'🏫',dishId:null},dinner:{mode:'shared',all:dish(0)}};
 s.plans[days[1]]={lunch:{mode:'packed',name:'Brotzeit',icon:'🍞',dishId:s.dishes[6].id},dinner:{mode:'split',parents:dish(11),kids:dish(17)}};
 s.plans[days[2]]={lunch:{mode:'school',name:'Nudeln mit Gemüse',icon:'🏫',dishId:null},dinner:{mode:'shared',all:dish(3)}};
 s.plans[days[3]]={lunch:{mode:'packed',name:'',icon:'🍽️',dishId:null},dinner:{mode:'split',parents:dish(14),kids:dish(16)}};
 s.plans[days[4]]={dinner:{mode:'shared',all:dish(4)}};
 s.plans[days[5]]={breakfast:mealFromDish(s.dishes[7],'breakfast'),dinner:{mode:'shared',all:dish(5)}};
 return s;
}
