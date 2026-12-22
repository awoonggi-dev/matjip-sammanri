(()=>{'use strict';
const $=id=>document.getElementById(id), CONFIG=window.TRAVEL_MAP_CONFIG||{}, BASE=Array.isArray(window.TRAVEL_MAP_SEED)?window.TRAVEL_MAP_SEED:[];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cats=[['all','전체 음식'],['🥩','🥩 고기'],['🍜','🍜 면류'],['🐟','🐟 해산물'],['🍚','🍚 가정식'],['🍽️','🍽️ 향토식'],['☕','☕ 카페'],['🍕','🍕 피자'],['📍','📍 기타']];
// Filter by food category, not the individually selected marker icon.
const builtinCategoryIcons={'가정식':'🍚','고기':'🥩','면류':'🍜','해산물':'🐟','향토요리':'🍽️','향토식':'🍽️','카페':'☕','피자':'🍕','기타':'📍'};
function foodPass(p){
 if(S.food==='all')return true;
 if(S.food.startsWith('custom:'))return p.category===S.food.slice(7);
 if(S.customCategories.some(c=>c.name===p.category))return false;
 const base=BASE.find(x=>String(x.id)===String(p.id)&&x.category===p.category)||BASE.find(x=>x.category===p.category&&x.icon);
 return (builtinCategoryIcons[p.category]||base?.icon||'📍')===S.food;
}
const placeIconGroups=[
 ['추천·식사·지도','📍 🍽️ 🍴 🥢 🥄 🔪 🧑‍🍳 👨‍🍳 👩‍🍳 🏮 🏪 🏠 🏡 ⭐ ❤️ 💎 🔥 👍 🎯'],
 ['한식·일식·아시아 요리','🍚 🍙 🍘 🍱 🍜 🍲 🍛 🍣 🍤 🍥 🍢 🥟 🥠 🥡 🍡 🥘 🍳 🥚 🥣 🫕 🫔 🫓'],
 ['고기·해산물','🥩 🍖 🍗 🥓 🌭 🍔 🐟 🐠 🐡 🦐 🦞 🦀 🦑 🐙 🦪 🐚 🐄 🐖 🐓 🦆 🐑'],
 ['양식·분식·간편식','🍕 🍝 🥪 🌮 🌯 🥙 🧆 🍟 🥗 🥖 🍞 🥐 🥨 🥯 🧀 🧈 🥞 🧇 🍿'],
 ['카페·디저트','☕ 🫖 🍵 🧋 🥛 🍪 🍩 🍰 🎂 🧁 🍮 🍨 🍧 🍦 🍫 🍬 🍭 🍯 🥮 🥧'],
 ['음료·주점','🍺 🍻 🍷 🥂 🍾 🍸 🍹 🥃 🍶 🧃 🥤 🧉 🧊 🫗'],
 ['채소·과일·재료','🥬 🥦 🥒 🍅 🌽 🥕 🥔 🍠 🧅 🧄 🍆 🌶️ 🫑 🥑 🍄 🫒 🥜 🌰 🫘 🍋 🍊 🍎 🍓 🍇 🍉 🍍 🥭 🥥 🍒 🍑 🫐 🥝 🍌 🍈 🍐'],
 ['장소·분위기','🏖️ 🌴 🌊 ⛱️ 🏔️ 🏙️ 🌃 🌅 🌇 🌄 🌸 🌿 🌳 🌷 🌻 🎵 🎉 🛍️ 🛒 🚗 🅿️ 🛎️ 🏨 🎁 🐾']
].map(([name,items])=>[name,items.split(' ')]);
const allPlaceIcons=[...new Set(placeIconGroups.flatMap(([,items])=>items))];
let editorIconMode='auto', editorIconValue='';
function validCustomIcon(value){
 const v=String(value||'').trim();
 if(!v||v.length>12)return false;
 if(allPlaceIcons.includes(v))return true;
 // One emoji, including joined emoji, flags, modifiers, and keycaps.
 if(!/^(?:[\p{Extended_Pictographic}\p{Regional_Indicator}#*0-9\uFE0F\uFE0E\u200D\u20E3\p{Emoji_Modifier}\u{E0020}-\u{E007F}])+$/u.test(v)||!/(?:\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20E3)/u.test(v))return false;
 if(typeof Intl.Segmenter==='function')return [...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(v)].length===1;
 return /^(?:\p{Extended_Pictographic}[\uFE0F\uFE0E]?\p{Emoji_Modifier}?|\p{Regional_Indicator}{2}|[#*0-9]\uFE0F?\u20E3)$/u.test(v);
}
function selectedPlaceIcon(){return editorIconMode==='manual'?editorIconValue:iconFor($('fieldCategory').value)}
function renderPlaceIcon(){
 const icon=selectedPlaceIcon();
 $('placeIconPreview').textContent=icon;
 $('placeIconMode').textContent=editorIconMode==='auto'?'카테고리 기본':'직접 선택';
 $('placeIconAuto').setAttribute('aria-pressed',String(editorIconMode==='auto'));
 $('placeIconGrid').querySelectorAll('[data-place-icon]').forEach(b=>b.setAttribute('aria-pressed',String(editorIconMode==='manual'&&b.dataset.placeIcon===icon)));
}
function initPlaceIconPicker(){
 const grid=$('placeIconGrid');
 grid.innerHTML=placeIconGroups.map(([name,items])=>'<section class="icon-group"><h4>'+esc(name)+'</h4><div class="icon-buttons">'+items.map(icon=>'<button type="button" class="place-icon-choice" data-place-icon="'+esc(icon)+'" aria-label="'+esc(icon)+' 아이콘 선택" aria-pressed="false">'+esc(icon)+'</button>').join('')+'</div></section>').join('');
 $('placeIconCount').textContent=allPlaceIcons.length+'개 아이콘';
 $('newCategoryIcon').innerHTML=placeIconGroups.map(([name,items])=>'<optgroup label="'+esc(name)+'">'+items.map(icon=>'<option value="'+esc(icon)+'">'+esc(icon)+'</option>').join('')+'</optgroup>').join('');
 $('newCategoryIcon').value='🍽️';
 $('placeIconToggle').addEventListener('click',()=>{
  const panel=$('placeIconPanel'),open=panel.classList.contains('hidden');
  panel.classList.toggle('hidden',!open);$('placeIconToggle').setAttribute('aria-expanded',String(open));$('placeIconToggle').textContent=open?'닫기':'아이콘 선택';
 });
 grid.addEventListener('click',e=>{const b=e.target.closest('[data-place-icon]');if(!b)return;editorIconMode='manual';editorIconValue=b.dataset.placeIcon;$('customPlaceIcon').value='';$('placeIconFeedback').textContent='';renderPlaceIcon()});
 $('placeIconAuto').addEventListener('click',()=>{editorIconMode='auto';editorIconValue='';$('customPlaceIcon').value='';$('placeIconFeedback').textContent='';renderPlaceIcon()});
 const applyCustom=()=>{const value=$('customPlaceIcon').value.trim();if(!validCustomIcon(value)){$('placeIconFeedback').textContent='이모지 1개를 입력해 주세요. (예: 🍜)';return}editorIconMode='manual';editorIconValue=value;$('placeIconFeedback').textContent='아이콘이 적용되었습니다.';renderPlaceIcon()};
 $('applyCustomIcon').addEventListener('click',applyCustom);
 $('customPlaceIcon').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();applyCustom()}});
 $('fieldCategory').addEventListener('change',renderPlaceIcon);
}
function resetPlaceIconPicker(p){
 editorIconMode=p?.kind!=='hotel'&&p?.icon&&p.icon!==iconFor($('fieldCategory').value)?'manual':'auto';
 editorIconValue=editorIconMode==='manual'?p.icon:'';
 $('placeIconPanel').classList.add('hidden');$('placeIconToggle').setAttribute('aria-expanded','false');$('placeIconToggle').textContent='아이콘 선택';$('customPlaceIcon').value='';$('placeIconFeedback').textContent='';renderPlaceIcon();
}

const LAST_CITY_KEY='matjip-sammanri:last-city:v1';
function getSavedCity(){try{return localStorage.getItem(LAST_CITY_KEY)||''}catch(_){return ''}}
function rememberCity(id){try{localStorage.setItem(LAST_CITY_KEY,String(id))}catch(_){}}
function forgetCity(){try{localStorage.removeItem(LAST_CITY_KEY)}catch(_){}}
const initialSavedCity=getSavedCity();
const S={savedCity:initialSavedCity,tripListReady:false,welcomeHandled:false,trip:'okinawa', trips:new Map([['okinawa',{id:'okinawa',name:'오키나와',city:'오키나와',country:'일본',countryCode:'JP',isArea:true,lat:26.49,lng:127.82}]]), geoSeq:0, geoTimer:null, geoToken:null, placesLib:null,tripGeo:null,region:'all',food:'all',openOnly:false,favoritesOnly:false,memosOnly:false,personal:new Map(),personalUnsub:null,personalLoaded:false,personalDocId:null,clockOffsetMs:0,clockSource:'device',query:'',view:'map',showHotels:true,merged:BASE.slice(),overrides:new Map(),customCategories:[],registeredRegions:[],justSaved:false,map:null,mapLoading:false,markers:[],selectedId:null,mapFocusId:null,focusPulse:null,focusPending:null,formId:null,verified:null,db:null,auth:null,fireFns:null,authFns:null,user:null,editor:false,serverConnected:false};
// Region names are geographic only. Accept legacy dated labels from Firestore.
function regionKey(place){return String(place.region||'').trim().replace(/^\d{1,2}\s*\/\s*\d{1,2}\s*/, '').trim();}
// Region documents store the geographic label in name, not region.
const registeredRegionKey=r=>regionKey({region:r.name??r.region??''});
const isHotel=p=>p.kind==='hotel';
const placeTripId=p=>p.tripId||((p.trip==='오키나와 여행'||p.trip==='오키나와여행')?'okinawa':p.trip);
const current=()=>S.merged.filter(p=>placeTripId(p)===S.trip);
const queryPass=p=>!S.query||[p.name,p.jp,p.category,p.menu,p.region,p.city,p.country,p.address,p.note,p.day].join(' ').toLocaleLowerCase().includes(S.query);
const regionPass=p=>S.region==='all'||regionKey(p)===S.region;
// Opening-hours-only approximation. Server Date header synchronizes the instant;
// all calculations are in the destination's local timezone (not the visitor's timezone).
const ZONES={JP:'Asia/Tokyo',KR:'Asia/Seoul',TW:'Asia/Taipei',CN:'Asia/Shanghai',HK:'Asia/Hong_Kong',SG:'Asia/Singapore',TH:'Asia/Bangkok',VN:'Asia/Ho_Chi_Minh',GB:'Europe/London',FR:'Europe/Paris',DE:'Europe/Berlin',IT:'Europe/Rome',ES:'Europe/Madrid',AU:'Australia/Sydney',NZ:'Pacific/Auckland'};
const DAYS=['일','월','화','수','목','금','토'];
let lastMinute=null;
// Map header clock uses the selected city's local timezone and a best-effort
// synchronized server Date header; it does not send an API request each second.
let lastClockZone='';
function updateMapClock(){
 const label=$('mapClockLabel'),time=$('mapClockTime');if(!label||!time)return;
 const trip=S.trips.get(S.trip);
 const zone=ZONES[trip?.countryCode]||Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
 const city=String(trip?.city||trip?.name||'현지');
 try{
   const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:zone,hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date(Date.now()+S.clockOffsetMs)).map(x=>[x.type,x.value]));
   time.textContent=`${parts.hour}:${parts.minute}:${parts.second}`;
   time.dateTime=new Date(Date.now()+S.clockOffsetMs).toISOString();
   label.textContent=ZONES[trip?.countryCode]?`${city} 시간`:'내 기기 시간';
   if(lastClockZone!==zone){time.title=zone;lastClockZone=zone;}
 }catch(_){time.textContent='--:--:--';label.textContent='시간 확인 필요';}
}

function localClock(p,instant=Date.now()+S.clockOffsetMs){
 const zone=ZONES[p.countryCode||tripInfo(placeTripId(p))?.countryCode||''];
 if(!zone)return null;
 try{
  const parts=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:zone,weekday:'short',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(instant)).map(x=>[x.type,x.value]));
  return {day:({Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6})[parts.weekday], minute:Number(parts.hour)*60+Number(parts.minute),year:Number(parts.year),month:Number(parts.month),date:Number(parts.day)};
 }catch(_){return null;}
}
// Best-effort local-time estimation from the user's stored schedule. This is NOT
// Google business opening status. Keep uncertainty visible rather than hiding it.
function openingEvaluation(p,instant=Date.now()+S.clockOffsetMs){
 const raw=String(p.hours||'').trim();
 const clock=localClock(p,instant);
 if(!raw||!clock)return {status:'unknown',uncertain:true,reason:'영업시간 확인 필요'};
 const parts=raw.split(/\s+\/\s+/);
 const times=parts[0];const note=parts.slice(1).join(' / ').trim();
 if(/조식\s*\d{1,2}:\d{2}\s*[~〜]\s*,/.test(times))return {status:'unknown',uncertain:true,reason:'일부 운영시간만 등록됨'};
 const uncertain=/미확인|확인 필요|변동|부정기|예약 제한|정월 확인|호텔 일정|연말|설날|중심|안내도 있음|조식|저녁/.test(raw);
 // Interpret date-specific closure only during the indicated dates. Some seed
 // notes describe 2026/27 holiday closures, not an annual recurring closure.
 const dateMatch=note.match(/(\d{1,2})\s*\/\s*(\d{1,2})\s*[~〜-]\s*(\d{1,2})\s*\/\s*(\d{1,2})\s*휴무/);
 if(dateMatch){
   const [m,sm,sd,em,ed]=dateMatch.map(Number);
   const year=clock.year;
   const ymd=clock.month*100+clock.date,begin=sm*100+sd,end=em*100+ed;
   const relevant=year>=2026 && year<=2027;
   if(relevant && (begin<=end?(ymd>=begin&&ymd<=end):(ymd>=begin||ymd<=end)))return {status:'closed',uncertain:false,reason:'특별 휴무 기간'};
 }
 // A schedule may be followed by a comma-separated second session.
 const ranges=[...times.matchAll(/(\d{1,2}):(\d{2})\s*[~〜\-–]\s*(?:(익일|다음날)\s*)?(\d{1,2}):(\d{2})/g)].map(m=>{
   const start=Number(m[1])*60+Number(m[2]);let end=Number(m[4])*60+Number(m[5]);
   if(m[3]||end<=start)end+=1440;
   return {start,end};
 });
 const allDay=/24시간|24\s*hours/i.test(times);
 if(!allDay&&(!ranges.length||ranges.some(t=>t.start>=1440||t.end>2880||t.end<=0)))return {status:'unknown',uncertain:true,reason:'영업시간 형식 확인 필요'};
 let closed=[];
 if(note && !/정기휴무 없음|연중무휴/.test(note)){
   const clean=note.replace(/요일|정기|휴무|매주|안내도 있음|안내|\s/g,'');
   if(/^[월화수목금토일](?:[·,ㆍ,\-~및][월화수목금토일])*$/.test(clean)){
     closed=[...clean.matchAll(/[월화수목금토일]/g)].map(m=>DAYS.indexOf(m[0]));
   }
 }
 const previous=(clock.day+6)%7;
 const overnight=ranges.some(t=>t.end>1440&&clock.minute<t.end-1440&&!closed.includes(previous));
 if(overnight)return {status:'open',uncertain,reason:uncertain?'등록된 영업시간 기준 추정':''};
 if(closed.includes(clock.day))return {status:'closed',uncertain:false,reason:'정기 휴무'};
 const open=allDay||ranges.some(t=>clock.minute>=t.start&&clock.minute<t.end);
 return {status:open?'open':'closed',uncertain,reason:uncertain?'등록된 영업시간 기준 추정':''};
}
function openingStatus(p,instant){return openingEvaluation(p,instant).status;}

// Google Places hours are only kept in page memory, never written to Firebase,
// localStorage, or the service-worker cache. 05:00 / 17:00 in place-local time
// are refresh *eligibility* boundaries, not server background jobs.
const HOURS_LOOKUP_MAX=24, HOURS_CONCURRENCY=2;
const liveRatings=new Map(), liveHours=new Map(), hoursPending=[], hoursPendingIds=new Set(), hoursInProgressIds=new Set(), hoursAttemptedSlots=new Set();
let hoursInFlight=0, hoursLookups=0, hoursSlotKey='';
function slotFor(p,instant=Date.now()+S.clockOffsetMs){
 const c=localClock(p,instant);if(!c)return null;
 const key=`${c.year}-${String(c.month).padStart(2,'0')}-${String(c.date).padStart(2,'0')}`;
 // Before 5 AM use the previous day's 5 PM slot, including month/year rollovers.
 const slot=c.minute>=1020?'17':c.minute>=300?'05':'prev17';
 if(slot==='prev17'){
  const z=ZONES[p.countryCode||tripInfo(placeTripId(p))?.countryCode||'']||'Asia/Tokyo';
  const d=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:z,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(instant-86400000)).map(x=>[x.type,x.value]));const prev=`${d.year}-${d.month}-${d.day}`;
  return `${z}:${prev}:17`;
 }
 return `${ZONES[p.countryCode||tripInfo(placeTripId(p))?.countryCode||'']||'unknown'}:${key}:${slot}`;
}
function currentLiveHours(p){const entry=liveHours.get(String(p.id));return entry&&entry.slot===slotFor(p)?entry:null;}
function periodIsOpen(p,periods){
 const clock=localClock(p);if(!clock||!Array.isArray(periods))return null;
 const now=clock.day*1440+clock.minute;
 for(const pr of periods){if(!pr.open)continue;
  const op=pr.open,cl=pr.close;
  if(!cl)return true; // 24-hour venue
  const a=Number(op.day)*1440+Number(op.hour)*60+Number(op.minute);
  let b=Number(cl.day)*1440+Number(cl.hour)*60+Number(cl.minute);
  if(b<=a)b+=10080;
  if((now>=a&&now<b)||(now+10080>=a&&now+10080<b))return true;
 }
 return false;
}
function googleHoursStatus(p){
 const x=currentLiveHours(p);
 if(!x||!x.periods)return null;
 return periodIsOpen(p,x.periods);
}
function effectiveHoursDisplay(p){
 const x=currentLiveHours(p);if(!x||!Array.isArray(x.periods))return null;
 const c=localClock(p);if(!c)return null;
 const today=c.day;
 const ranges=[];
 for(const pr of x.periods){
   const op=pr.open,cl=pr.close;
   if(!op||Number(op.day)!==today)continue;
   if(!cl){ranges.push('24시간 영업');continue;}
   const hh=n=>String(n).padStart(2,'0');
   let suffix=Number(cl.day)!==today?' (익일)':'';
   ranges.push(`${hh(op.hour)}:${hh(op.minute)}~${hh(cl.hour)}:${hh(cl.minute)}${suffix}`);
 }
 // If currently in an overnight session, also show that session.
 if(!ranges.length&&periodIsOpen(p,x.periods)){
   for(const pr of x.periods){
     const op=pr.open,cl=pr.close;if(!op||!cl)continue;
     if(Number(cl.day)!==today||Number(op.day)===today)continue;
     const hh=n=>String(n).padStart(2,'0');
     ranges.push(`전일 ${hh(op.hour)}:${hh(op.minute)}~${hh(cl.hour)}:${hh(cl.minute)}`);
   }
 }
 return ranges.length?ranges.join(', '):'오늘 휴무 (Google 기준)';
}
function queueHoursUpdate(p){
 if(!p||isHotel(p)||!window.google?.maps?.importLibrary)return;
 const id=String(p.id),slot=slotFor(p);
 if(!slot||currentLiveHours(p)||hoursPendingIds.has(id)||hoursInProgressIds.has(id)||hoursAttemptedSlots.has(`${id}:${slot}`)||hoursLookups+hoursPending.length>=HOURS_LOOKUP_MAX)return;
 hoursPendingIds.add(id);hoursPending.push({id,slot});pumpHours();
}
function queueVisibleHours(){
 // The current city's restaurants, respecting region/food/search but not the open-only filter.
 const items=current().filter(p=>!isHotel(p)&&regionPass(p)&&queryPass(p)&&foodPass(p));
 items.slice(0,HOURS_LOOKUP_MAX).forEach(queueHoursUpdate);
}
function pumpHours(){
 if(!window.google?.maps?.importLibrary)return;
 while(hoursInFlight<HOURS_CONCURRENCY&&hoursPending.length&&hoursLookups<HOURS_LOOKUP_MAX){
  const item=hoursPending.shift();hoursPendingIds.delete(item.id);
  if(item.slot!==slotFor(lookup(item.id)||{}))continue;
  hoursInFlight++;hoursLookups++;hoursInProgressIds.add(item.id);hoursAttemptedSlots.add(`${item.id}:${item.slot}`);
  fetchGoogleHours(item).finally(()=>{hoursInFlight--;hoursInProgressIds.delete(item.id);pumpHours();});
 }
}
async function fetchGoogleHours({id,slot}){
 const p=lookup(id);if(!p)return;
 try{
  const {Place}=await google.maps.importLibrary('places');
  let place;
  if(p.placeId){place=new Place({id:String(p.placeId)});}
  else {
   const req={textQuery:[p.jp||p.name,p.address||p.city,p.country].filter(Boolean).join(' '),fields:['id','displayName','location'],maxResultCount:1,language:'ko'};
   if(Number.isFinite(Number(p.lat))&&Number.isFinite(Number(p.lng)))req.locationBias={lat:Number(p.lat),lng:Number(p.lng)};
   const found=await Place.searchByText(req);place=found.places?.[0];
  }
  if(!place)return;
  await place.fetchFields({fields:['currentOpeningHours','rating','userRatingCount','googleMapsLinks']});
  if(Number.isFinite(Number(place.rating))&&Number(place.rating)>=0&&Number(place.rating)<=5){
   liveRatings.set(id,{slot,rating:Number(place.rating),count:Number(place.userRatingCount)||0,placeId:place.id||p.placeId||null,reviewsURI:place.googleMapsLinks?.reviewsURI||null});
  }
  const hrs=place.currentOpeningHours;
  // Copy only necessary in-memory information; never persist Google opening data.
  const periods=hrs?.periods?.map(a=>({open:a.open?{day:a.open.day,hour:a.open.hour,minute:a.open.minute}:null,close:a.close?{day:a.close.day,hour:a.close.hour,minute:a.close.minute}:null}));
  liveHours.set(id,{slot,periods:periods||null,weekdays:hrs?.weekdayDescriptions?Array.from(hrs.weekdayDescriptions):[]});
  if(slot===slotFor(p)&&document.visibilityState!=='hidden')refresh(false);
 }catch(e){console.warn('[맛집찾아삼만리] 영업시간 Google 조회 실패',id,e);}
}
function maybeRefreshHoursSlot(){
 const first=current().find(p=>!isHotel(p));if(!first)return;
 const key=slotFor(first);
 if(key!==hoursSlotKey){hoursSlotKey=key;hoursLookups=0;hoursPending.length=0;hoursPendingIds.clear();hoursAttemptedSlots.clear();}
 queueVisibleHours();
}

// Lenient filter: show confirmed/estimated open PLUS uncertain or unparseable
// schedules; exclude only reliably closed based on a clear schedule/closure.
function shouldShowInOpenFilter(p,instant){
 const live=googleHoursStatus(p);
 if(live!==null)return live;
 const result=openingEvaluation(p,instant);
 return result.status!=='closed'||result.uncertain;
}
function holidayText(p){
 const raw=String(p.hours||'');const note=raw.split(/\s+\/\s+/).slice(1).join(' / ').trim();
 if(note&&/휴무|[월화수목금토일]요일|연중무휴|부정기|변동|확인 필요|미확인|정월/.test(note))return note;
 return '';
}
function statusText(p){
 const live=googleHoursStatus(p);
 if(live!==null)return live?'<span class="status-estimated">Google 기준 영업중</span>':'<span class="status-closed">Google 기준 영업종료</span>';
 const result=openingEvaluation(p);
 if(result.status==='unknown')return '<span class="status-unconfirmed">영업 여부 확인 필요</span>';
 if(result.uncertain)return `<span class="status-estimated">${result.status==='open'?'영업 추정':'영업 종료 추정'} · 시간표 확인 필요</span>`;
 return result.status==='open'?'<span class="status-estimated">영업 추정</span>':'<span class="status-closed">영업 종료 추정</span>';
}
async function syncServerClock(){
 try{
  const sent=Date.now(),r=await fetch('./?clock='+sent,{method:'HEAD',cache:'no-store'});
  const header=r.headers.get('Date');if(!r.ok||!header)throw Error('No server time');
  const ms=Date.parse(header);if(!Number.isFinite(ms))throw Error('Invalid server time');
  S.clockOffsetMs=ms-(sent+Date.now())/2;S.clockSource='server';
 }catch(_){S.clockOffsetMs=0;S.clockSource='device';}
 if(S.openOnly)refresh(true);
}
const restaurants=()=>current().filter(p=>!isHotel(p)&&regionPass(p)&&queryPass(p)&&(!S.favoritesOnly||S.personal.get(String(p.id))?.favorite===true)&&(!S.memosOnly||!!String(S.personal.get(String(p.id))?.memo||'').trim())&&(!S.openOnly||shouldShowInOpenFilter(p))&&foodPass(p));
const hotels=()=>current().filter(p=>isHotel(p)&&regionPass(p)&&queryPass(p));
const mapItems=()=>S.view==='stays' ? hotels() : [...restaurants(),...(!S.openOnly&&S.showHotels?hotels():[])];
const lookup=id=>S.merged.find(p=>String(p.id)===String(id));
const mapSearch=p=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.query||p.address||p.name);
const googleReviews=p=>{const query=[p.name,p.address||p.query,p.city,p.country].filter(Boolean).join(' ');return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query)+(p.placeId?'&query_place_id='+encodeURIComponent(String(p.placeId)):'')};
// Prefer Google's dedicated review-tab deep link. The Maps URLs search action cannot select a review tab.
// This fallback is used only if Google does not return googleMapsLinks.reviewsURI.
function reviewLink(p){
 const cached=liveRatings.get(String(p.id));
 if(cached?.slot===slotFor(p)&&cached.reviewsURI)return cached.reviewsURI;
 return googleReviews({...p,placeId:cached?.placeId||p.placeId});
}
async function fetchReviewDeepLink(p){
 const {Place}=await google.maps.importLibrary('places');
 let place;
 const current=liveRatings.get(String(p.id));
 const placeId=current?.placeId||p.placeId;
 if(placeId)place=new Place({id:String(placeId)});
 else{
  const request={textQuery:[p.jp||p.name,p.address||p.city,p.country].filter(Boolean).join(' '),fields:['id','displayName','location'],maxResultCount:1,language:'ko'};
  if(Number.isFinite(Number(p.lat))&&Number.isFinite(Number(p.lng)))request.locationBias={lat:Number(p.lat),lng:Number(p.lng)};
  const response=await Place.searchByText(request);
  place=response.places?.[0];
 }
 if(!place)return null;
 await place.fetchFields({fields:['googleMapsLinks']});
 const uri=place.googleMapsLinks?.reviewsURI;
 if(typeof uri==='string'&&/^https:\/\/([a-z0-9-]+\.)*google\.[a-z.]+\//i.test(uri))return uri;
 return null;
}
async function openReviewTab(p,tab,fallback){
 try{
  const uri=await fetchReviewDeepLink(p);
  if(tab&&!tab.closed){tab.location.replace(uri||fallback);return;}
  window.location.href=uri||fallback;
 }catch(error){
  console.warn('[맛집찾아삼만리] Google 후기 링크 조회 실패',error);
  if(tab&&!tab.closed)tab.location.replace(fallback);
  else window.location.href=fallback;
 }
}

const directions=p=>'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(p.accuracy==='user-supplied'?`${p.lat},${p.lng}`:(p.query||p.address||p.name))+'&travelmode=driving';
const hasFirebase=()=>!!(CONFIG.firebase?.apiKey&&CONFIG.firebase?.projectId&&CONFIG.firebase?.appId);
const iconFor=cat=>S.customCategories.find(c=>c.name===cat)?.icon||builtinCategoryIcons[cat]||BASE.find(p=>p.category===cat&&p.icon)?.icon||'📍';
function allMerged(){const m=new Map(BASE.map(p=>[String(p.id),{...p}]));S.overrides.forEach((patch,id)=>{if(patch.deleted)m.delete(String(id));else m.set(String(id),{...(m.get(String(id))||{}),...patch,id:String(id)})});S.merged=Array.from(m.values()).filter(p=>Number.isFinite(Number(p.lat))&&Number.isFinite(Number(p.lng))&&p.name).sort((a,b)=>{const A=String(a.id),B=String(b.id);return (A[0]==='r'?0:A[0]==='h'?1:2)-(B[0]==='r'?0:B[0]==='h'?1:2)||A.localeCompare(B,'ko',{numeric:true})});refresh(true)}
function setStatus(label,type=''){const wrap=$('serverStatus');wrap.classList.toggle('connected',type==='ok');wrap.classList.toggle('disconnected',type!=='ok');wrap.setAttribute('title',label);wrap.setAttribute('aria-label',label);$('statusText').textContent=label;}
function updateTripSelect(){
const options=Array.from(S.trips.values()).sort((a,b)=>a.id==='okinawa'?-1:b.id==='okinawa'?1:String(a.countryCode||'').localeCompare(String(b.countryCode||''))||String(a.city||a.name).localeCompare(String(b.city||b.name),'ko'));
const grouped=new Map();for(const t of options){const key=t.country||t.countryCode||'기타';if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push(t)}
const groupedMarkup=Array.from(grouped.entries()).map(([country,ts])=>`<optgroup label="${esc(country)}">${ts.map(t=>`<option value="${esc(t.id)}">${esc(t.id==='okinawa'?'오키나와 (광역권)':t.city||t.name)}</option>`).join('')}</optgroup>`).join('');
for(const id of ['tripSelect','fieldTrip']){if(id==='fieldTrip'&&$('editorOverlay')?.classList.contains('open'))continue;const el=$(id);const keep=el.value;el.innerHTML=groupedMarkup;el.value=id==='tripSelect'?S.trip:(options.some(t=>t.id===keep)?keep:S.trip)}
const selected=tripInfo();$('travelLabel').textContent=`${selected.country||''} · ${selected.id==='okinawa'?'오키나와 광역권':(selected.city||selected.name)}`;
if($('welcomeOverlay')?.classList.contains('open'))fillWelcomeCities();
}
const tripInfo=id=>S.trips.get(id||S.trip)||S.trips.get('okinawa');
function syncTrips(records){
  S.trips=new Map([['okinawa',{id:'okinawa',name:'오키나와',city:'오키나와',country:'일본',countryCode:'JP',isArea:true,lat:26.49,lng:127.82}],...records.filter(t=>t.id!=='okinawa').map(t=>[t.id,t])]);
  if(!S.tripListReady){
    S.tripListReady=true;
    if(S.savedCity){
      if(S.trips.has(S.savedCity)){S.trip=S.savedCity;}
      else {S.trip='okinawa';S.savedCity='';forgetCity();}
    }
  }else if(!S.trips.has(S.trip)){
    S.trip='okinawa';S.savedCity='';forgetCity();S.welcomeHandled=false;
  }
  refresh(true);maybeShowWelcome();
}
function sortedTrips(){return Array.from(S.trips.values()).sort((a,b)=>a.id==='okinawa'?-1:b.id==='okinawa'?1:(a.country||'').localeCompare(b.country||'','ko')||(a.city||a.name||'').localeCompare(b.city||b.name||'','ko'))}
function fillWelcomeCities(){
  const country=$('welcomeCountry'),city=$('welcomeCity');if(!country||!city)return;
  const items=sortedTrips(), prevCountry=country.value,prevCity=city.value;
  const countries=new Map();items.forEach(t=>{const code=t.countryCode||'--';if(!countries.has(code))countries.set(code,t.country||code)});
  country.innerHTML=Array.from(countries.entries()).map(([code,name])=>`<option value="${esc(code)}">${esc(name)}</option>`).join('');
  country.value=countries.has(prevCountry)?prevCountry:(items.find(t=>t.id===S.trip)?.countryCode||items[0]?.countryCode||'');
  if(!country.value&&countries.size)country.value=countries.keys().next().value;
  const options=items.filter(t=>t.countryCode===country.value);
  city.innerHTML=options.map(t=>`<option value="${esc(t.id)}">${esc(t.id==='okinawa'?'오키나와 (광역권)':(t.city||t.name))}</option>`).join('');
  city.value=options.some(t=>t.id===prevCity)?prevCity:(options.some(t=>t.id===S.trip)?S.trip:options[0]?.id||'');
  $('welcomeStart').disabled=!city.value;
}
function showWelcome(){
  fillWelcomeCities();$('welcomeOverlay').classList.add('open');document.body.style.overflow='hidden';
}
function closeWelcome(){
  $('welcomeOverlay').classList.remove('open');document.body.style.overflow='';
}
function maybeShowWelcome(){
  if(!S.tripListReady||S.welcomeHandled)return;
  S.welcomeHandled=true;
  if(!S.savedCity)showWelcome();
}
function chooseCity(id){
  if(!S.trips.has(id))return;
  S.trip=id;S.savedCity=id;rememberCity(id);
  S.region='all';S.food='all';S.openOnly=false;S.query='';S.showHotels=true;
  $('search').value='';$('showHotels').checked=true;hideSpot();clearMapFocus();refresh(true);
}

function fillCountries(){const opts=(window.TRAVEL_COUNTRIES||[]).map(c=>`<option value="${esc(c.code)}">${esc(c.name)} (${esc(c.english)})</option>`).join('');for(const id of ['fieldCountry','tripCountry']){$(id).innerHTML='<option value="">국가 선택</option>'+opts;$(id).value='JP';}}
function selectedCountryName(){const v=$('fieldCountry').value;return (window.TRAVEL_COUNTRIES||[]).find(c=>c.code===v)?.name||'';}
function syncEditorCityChoices(preferredId='',clearIfMissing=false){
 const country=$('fieldCountry').value,select=$('fieldTrip');
 const options=Array.from(S.trips.values()).filter(t=>t.countryCode===country).sort((a,b)=>a.id==='okinawa'?-1:b.id==='okinawa'?1:(a.city||a.name||'').localeCompare(b.city||b.name||'','ko'));
 const selected=preferredId||(!clearIfMissing?select.value:'');
 select.innerHTML='<option value="">도시 선택</option>'+options.map(t=>`<option value="${esc(t.id)}">${esc(t.city||t.name)}</option>`).join('');
 select.value=options.some(t=>t.id===selected)?selected:(options.some(t=>t.id===S.trip)?S.trip:(options[0]?.id||''));
 const trip=select.value?tripInfo(select.value):null;
 $('fieldCity').value=trip?.city||'';
 $('fieldCity').dataset.verified=trip?'yes':'no';
 $('editorCityHint').textContent=!country?'국가를 선택해 주세요.':!options.length?'아직 등록된 도시가 없습니다. + 도시 등록을 눌러 먼저 도시를 추가해 주세요.':trip?`${trip.country} · ${trip.city||trip.name}의 세부지역 목록이 아래에 표시됩니다.`:'등록된 도시 중 하나를 선택해 주세요.';
 updateRegionChoicesForTrip(select.value);
 if(!select.value)$('fieldRegion').value='';
 updateSaveState();
}
function changeEditorCity(){
 const tripId=$('fieldTrip').value,trip=tripId?tripInfo(tripId):null;
 $('fieldCity').value=trip?.city||'';$('fieldCity').dataset.verified=trip?'yes':'no';
 $('editorCityHint').textContent=trip?`${trip.country} · ${trip.city||trip.name}의 세부지역 목록이 아래에 표시됩니다.`:'도시를 먼저 선택해 주세요.';
 updateRegionChoicesForTrip(tripId);renderRegionChoiceGrid();
 $('regionSearch').value='';$('regionSuggestions').replaceChildren();$('regionSuggestions').classList.add('hidden');
 updateSaveState();
}
function renderRegionChoiceGrid(){
 const grid=$('regionChoiceGrid');if(!grid)return;
 const tripId=$('fieldTrip').value,options=tripId?regionOptionsForTrip(tripId):[],chosen=$('fieldRegion').value;
 grid.innerHTML=options.length?options.map(name=>`<button type="button" class="region-option" data-region-pick="${esc(name)}" aria-pressed="${chosen===name}">${esc(name)}</button>`).join(''):'<div class="region-empty">도시를 선택하면 이용 가능한 세부지역이 여기에 표시됩니다.</div>';
 $('regionHelp').textContent=tripId?`선택 가능한 세부지역 ${options.length}개 · 아래 목록에서 바로 선택하세요.`:'먼저 국가와 도시를 선택해 주세요.';
}
function invalidateLocationParts(){for(const id of ['fieldCity','fieldRegion']){$(id).value='';$(id).dataset.verified='no'};for(const id of ['citySuggestions']){$(id).classList.add('hidden');$(id).replaceChildren()};invalidateAddress();}

function regionLabel(region){return regionKey({region});}
function regionOptions(){return [...new Set([...current().map(regionKey),...S.registeredRegions.filter(r=>r.tripId===S.trip).map(registeredRegionKey)].filter(Boolean))].sort((a,b)=>{
  const da=a.match(/^(\d{1,2})\/(\d{1,2})/),db=b.match(/^(\d{1,2})\/(\d{1,2})/);
  if(da&&db)return ((+da[1]<6?+da[1]+12:+da[1])*32+(+da[2]))-((+db[1]<6?+db[1]+12:+db[1])*32+(+db[2]));
  if(da)return -1;if(db)return 1;return a.localeCompare(b,'ko');
})}
function updateRegionChoices(){updateRegionChoicesForTrip($('fieldTrip').value||S.trip);}
function renderChips(){
const regions=regionOptions();
if(S.region!=='all'&&!regions.includes(S.region))S.region='all';
const regs=[['all','전체'],...regions.map(r=>[r,regionLabel(r)])];
$('regions').innerHTML=regs.map(([id,l])=>`<button class="chip" type="button" data-region="${esc(id)}" aria-pressed="${String(S.region===id)}">${esc(l)}</button>`).join('');
$('deleteRegion').classList.toggle('hidden',!(S.editor&&S.serverConnected&&S.region!=='all'));
const allCats=[...cats,...S.customCategories.map(c=>['custom:'+c.name,`${c.icon||'🍽️'} ${c.name}`])];
$('foods').innerHTML=allCats.map(([id,l])=>`<button class="chip" type="button" data-food="${esc(id)}" aria-pressed="${String(S.food===id)}">${esc(l)}</button>`).join('');
updateRegionChoices();}
async function registerRegion(){
  const name=regionKey({region:$('newRegionName').value}).trim(),tripId=$('fieldTrip').value;
  const feedback=$('regionCreateFeedback');
  if(!S.editor||!S.db||!S.serverConnected){feedback.textContent='관리자 로그인과 Firebase 연결이 필요합니다.';return;}
  if(!tripId||!tripInfo(tripId)){feedback.textContent='먼저 도시를 선택해 주세요.';return;}
  if(!name||name.length>60){feedback.textContent='세부지역명을 1~60자로 입력해 주세요.';return;}
  if(regionOptionsForTrip(tripId).includes(name)){feedback.textContent='이미 등록된 세부지역입니다. 목록에서 선택해 주세요.';return;}
  const id='reg'+crypto.randomUUID().replaceAll('-','');const button=$('createRegion');button.disabled=true;
  feedback.textContent='세부지역을 등록하고 있습니다…';
  try{const rec={id,tripId,name,updatedAt:S.fireFns.serverTimestamp()};
    await S.fireFns.setDoc(S.fireFns.doc(S.db,'travel_maps','world_travel','regions',id),rec);
    if(!S.registeredRegions.some(r=>r.id===id))S.registeredRegions.push(rec);
    if($('fieldTrip').value!==tripId){renderChips();updateSaveState();return;}
    updateRegionChoicesForTrip(tripId);$('fieldRegion').value=name;renderRegionChoiceGrid();
    $('regionCreatePanel').classList.add('hidden');$('newRegionName').value='';feedback.textContent='세부지역을 등록했습니다.';
    renderChips();updateSaveState();
  }catch(e){feedback.textContent='등록 실패: '+saveErrorDetails(e,'regions');}
  finally{button.disabled=false;}
}
// Okinawa prefecture municipality names (41) are preloaded as selectable local data.
// Google Places autocomplete is retained for regions not in this seed; it cannot enumerate every world district.
const OKINAWA_AREAS=['나하','차탄·요미탄','모토부·나고','오키나와시','우루마','우라소에','기노완','나고','이토만','도미구스쿠','난조','미야코지마','이시가키','구니가미','오기미','히가시','나키진','모토부','온나','기노자','긴','이에','요미탄','가데나','차탄','기타나카구스쿠','나카구스쿠','니시하라','요나바루','하에바루','야에세','자마미','도카시키','아구니','도나키','미나미다이토','기타다이토','이헤야','이제나','구메지마','다라마','다케토미','요나구니'];
function defaultRegionsForTrip(id){const trip=tripInfo(id);return id==='okinawa'||(trip?.countryCode==='JP'&&/오키나와/.test(trip?.city||''))?OKINAWA_AREAS:[];}
function regionOptionsForTrip(tripId){return [...new Set([...defaultRegionsForTrip(tripId),...S.merged.filter(p=>placeTripId(p)===tripId).map(regionKey),...S.registeredRegions.filter(r=>r.tripId===tripId).map(registeredRegionKey)].filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ko'));}
// Save a searched district once, preserving saved custom and combined districts.
async function addSearchedRegion(name, tripId){
  const feedback=$('regionSearchFeedback');name=regionKey({region:name}).trim();
  if(!name||!tripId)return;
  if(name.length>60){feedback.textContent='세부지역명은 60자 이하여야 합니다.';return;}
  if(!S.editor||!S.db||!S.serverConnected){feedback.textContent='관리자 로그인과 Firebase 연결이 필요합니다.';return;}
  if(regionOptionsForTrip(tripId).includes(name)){
    updateRegionChoicesForTrip(tripId);$('fieldRegion').value=name;renderRegionChoiceGrid();
    feedback.textContent=`기존 세부지역 「${name}」을 선택했습니다.`;updateSaveState();return;
  }
  feedback.textContent=`「${name}」 세부지역을 등록하는 중입니다…`;
  const id='reg'+crypto.randomUUID().replaceAll('-');
  const rec={id,tripId,name,updatedAt:S.fireFns.serverTimestamp()};
  try{
    await S.fireFns.setDoc(S.fireFns.doc(S.db,'travel_maps','world_travel','regions',id),rec);
    if(!S.registeredRegions.some(r=>r.id===id))S.registeredRegions.push(rec);
    // If another city was selected while saving, do not change that city's form.
    if($('fieldTrip').value===tripId){
      updateRegionChoicesForTrip(tripId);$('fieldRegion').value=name;renderRegionChoiceGrid();renderChips();updateSaveState();
      feedback.textContent=`「${name}」을 등록하고 선택했습니다.`;
    }
  }catch(e){feedback.textContent='세부지역 저장 실패: '+saveErrorDetails(e,'regions');}
}
function bindRegionSearch(){
  const input=$('regionSearch'),results=$('regionSuggestions'),feedback=$('regionSearchFeedback');
  let seq=0,timer=null,token=null;
  function clearResults(){results.replaceChildren();results.classList.add('hidden');}
  input.addEventListener('input',()=>{
    clearTimeout(timer);seq++;const thisSeq=seq,tripId=$('fieldTrip').value;
    const q=input.value.trim();clearResults();
    if(q.length<2){feedback.textContent='검색어를 2글자 이상 입력해 주세요.';return;}
    if(!tripId){feedback.textContent='먼저 도시를 선택해 주세요.';return;}
    feedback.textContent='Google 지역 검색 중…';
    timer=setTimeout(async()=>{
      try{
        if(!window.google?.maps?.importLibrary)throw Error('Google 지도 API가 연결되지 않았습니다.');
        const lib=S.placesLib||await google.maps.importLibrary('places');S.placesLib=lib;
        if(!token)token=new lib.AutocompleteSessionToken();
        const trip=tripInfo(tripId),city=$('fieldCity').value.trim(),country=$('fieldCountry').value;
        const request={input:city?`${q}, ${city}`:q,includedPrimaryTypes:['(regions)'],language:'ko',sessionToken:token};
        if(country)request.includedRegionCodes=[country.toLowerCase()];
        if(trip&&Number.isFinite(Number(trip.lat))&&Number.isFinite(Number(trip.lng)))request.locationBias={center:{lat:Number(trip.lat),lng:Number(trip.lng)},radius:45000};
        const {suggestions=[]}=await lib.AutocompleteSuggestion.fetchAutocompleteSuggestions(request);
        if(thisSeq!==seq||tripId!==$('fieldTrip').value)return;
        clearResults();let count=0;
        for(const suggestion of suggestions.slice(0,8)){
          const pred=suggestion.placePrediction;if(!pred)continue;
          const button=document.createElement('button');button.type='button';button.setAttribute('role','option');
          button.textContent=pred.text.toString();
          button.addEventListener('click',async()=>{
            clearResults();feedback.textContent='선택한 지역을 확인하고 있습니다…';
            try{
              const place=pred.toPlace();await place.fetchFields({fields:['displayName','formattedAddress','location']});
              if(tripId!==$('fieldTrip').value){feedback.textContent='도시가 변경되었습니다. 다시 검색해 주세요.';return;}
              const name=String(place.displayName||pred.text.toString().split(',')[0]).trim();
              if(!name)throw Error('지역 이름을 확인할 수 없습니다.');
              input.value=name;token=null;
              await addSearchedRegion(name,tripId);
            }catch(e){feedback.textContent='지역 선택 실패: '+e.message;}
          });
          results.appendChild(button);count++;
        }
        if(count){results.classList.remove('hidden');feedback.textContent='검색 결과에서 세부지역을 선택하세요.';}
        else feedback.textContent='검색 결과가 없습니다. 위의 + 세부지역 등록으로 직접 추가할 수 있습니다.';
      }catch(e){if(thisSeq!==seq)return;clearResults();feedback.textContent='Google 지역 검색 오류: '+e.message+' · Places API (New)와 도메인 설정을 확인해 주세요.';}
    },400);
  });
  $('fieldTrip').addEventListener('change',()=>{clearTimeout(timer);seq++;token=null;input.value='';clearResults();feedback.textContent='현재 도시의 세부지역을 검색할 수 있습니다.';});
  $('fieldCountry').addEventListener('change',()=>{clearTimeout(timer);seq++;token=null;input.value='';clearResults();});
}
function updateRegionChoicesForTrip(tripId){const list=$('fieldRegion');if(!list)return;const chosen=list.value;const options=tripId?regionOptionsForTrip(tripId):[];list.innerHTML='<option value="">세부지역을 선택해 주세요</option>'+options.map(r=>`<option value="${esc(r)}">${esc(r)}</option>`).join('');if(options.includes(chosen))list.value=chosen;else list.value=options[0]||'';renderRegionChoiceGrid();}
function refreshCategorySelect(){const el=$('fieldCategory');const keep=el.value,legacy=[...el.querySelectorAll('option[data-legacy]')].find(o=>o.value===keep);[...el.querySelectorAll('option[data-custom],option[data-legacy]')].forEach(o=>o.remove());for(const c of S.customCategories){const o=document.createElement('option');o.dataset.custom='yes';o.value=c.name;o.textContent=`${c.icon||'🍽️'} ${c.name}`;el.append(o)}if(legacy&&![...el.options].some(o=>o.value===keep))el.append(legacy);if([...el.options].some(o=>o.value===keep))el.value=keep;}
function syncCategories(records){S.customCategories=records.filter(c=>typeof c.name==='string'&&typeof c.icon==='string').sort((a,b)=>a.name.localeCompare(b.name,'ko'));refreshCategorySelect();renderChips();renderPlaceIcon();}
async function saveCategory(){const input=$('newCategoryName'),name=input.value.trim(),icon=$('newCategoryIcon').value;const msg=$('categoryFeedback');
if(!S.editor||!S.db||!S.serverConnected){msg.textContent='관리자로 로그인하고 Firebase 서버를 연결해야 추가할 수 있습니다.';return}
if(name.length<1||name.length>30){msg.textContent='음식 종류 이름은 1~30자로 입력해 주세요.';return}
if([...$('fieldCategory').options].some(o=>o.value.toLocaleLowerCase()===name.toLocaleLowerCase())){msg.textContent='이미 등록된 음식 종류입니다.';return}
$('createCategory').disabled=true;msg.textContent='서버에 추가하고 있습니다…';try{const id='cat'+crypto.randomUUID().replaceAll('-','');const record={id,name,icon,createdAt:S.fireFns.serverTimestamp(),updatedAt:S.fireFns.serverTimestamp()};await S.fireFns.setDoc(S.fireFns.doc(S.db,'travel_maps','world_travel','categories',id),record);S.customCategories.push(record);refreshCategorySelect();renderChips();$('fieldCategory').value=name;renderPlaceIcon();$('categoryAddPanel').classList.add('hidden');input.value='';msg.textContent='음식 종류가 등록되었습니다.';}catch(e){msg.textContent='추가 실패: '+e.message+' (Firestore categories 규칙 확인)'}finally{$('createCategory').disabled=false}}

function rating(p){
 const live=liveRatings.get(String(p.id));const googleRating=live&&live.slot===slotFor(p)?live:null;
 const saved=Number(p.rating),hasSaved=p.rating!==null&&p.rating!==undefined&&p.rating!==''&&Number.isFinite(saved)&&saved>=0&&saved<=5;
 const n=googleRating?googleRating.rating:(hasSaved?saved:null);
 if(n===null)return `<a class="place-rating rating-review-link" href="${esc(reviewLink(p))}" data-review-id="${esc(p.id)}" target="_blank" rel="noopener noreferrer" title="Google 지도에서 평점과 후기 확인">☆ Google 평점 확인 ↗</a>`;
 const label=googleRating?'Google 평점':'저장 평점 · Google 후기 확인';
 const count=googleRating&&googleRating.count?`<span class="rating-count">(${esc(googleRating.count.toLocaleString('ko-KR'))})</span>`:'';
 return `<a class="place-rating rating-review-link" href="${esc(reviewLink(p))}" data-review-id="${esc(p.id)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(p.name)} ${label} ${esc(n.toFixed(1))}점. Google 후기 열기" title="${label}"><span class="rating-star" aria-hidden="true">★</span><strong>${esc(n.toFixed(1))}</strong>${count}<span class="rating-source">${esc(label)}</span><span class="rating-external" aria-hidden="true">↗</span></a>`;
}
function personalFor(id){return S.personal.get(String(id))||{favorite:false,memo:''}}
function favoriteInline(p){
 const yes=personalFor(p.id).favorite===true;
 return `<button type="button" class="favorite-inline ${yes?'is-favorite':''}" data-act="favorite" data-id="${esc(p.id)}" aria-pressed="${yes}" aria-label="${yes?'즐겨찾기 해제':'즐겨찾기에 추가'}: ${esc(p.name)}" title="${yes?'즐겨찾기 해제':'즐겨찾기 추가'}">${yes?'★':'☆'}</button>`;
}
function personalButtons(p){
 const v=personalFor(p.id),hasMemo=!!String(v.memo||'').trim();
 const preview=hasMemo?`<span class="personal-memo-snippet">${esc(String(v.memo).replace(/\s+/g,' ').slice(0,45))}${String(v.memo).length>45?'…':''}</span>`:'';
 return `<div class="personal-memo-line"><button type="button" class="memo-inline ${hasMemo?'has-memo':''}" data-act="memo" data-id="${esc(p.id)}" aria-label="${esc(p.name)} 방문 메모 ${hasMemo?'수정':'작성'}" title="방문 메모 ${hasMemo?'수정':'작성'}">📝 <span>${hasMemo?'메모 보기':'메모 남기기'}</span></button>${preview}</div>`;
}
let personalSavePending=false;
async function savePersonal(id,patch){
 if(!S.editor||!S.db||!S.fireFns)throw Error('관리자 Google 로그인 후 이용할 수 있습니다.');
 const old=personalFor(id),next={favorite:patch.favorite===undefined?!!old.favorite:!!patch.favorite,memo:patch.memo===undefined?String(old.memo||''):String(patch.memo)};
 if(next.memo.length>2000)throw Error('메모는 최대 2,000자까지 작성할 수 있습니다.');
 const ref=S.fireFns.doc(S.db,'travel_maps','world_travel','user_notes',String(id));
 // Use the stable place id as document id; only the authenticated administrator can read/write.
 await S.fireFns.setDoc(ref,{id:String(id),favorite:next.favorite,memo:next.memo,updatedAt:S.fireFns.serverTimestamp()});
 S.personal.set(String(id),next);refresh(false);
}
async function toggleFavorite(id){
 if(!S.editor){openAuth();return}
 if(personalSavePending)return;personalSavePending=true;
 try{await savePersonal(id,{favorite:!personalFor(id).favorite})}catch(e){await siteNotice('즐겨찾기 저장 실패: '+e.message+' · Firebase 규칙을 확인해 주세요.')}finally{personalSavePending=false}
}
function setPersonalMemoMode(mode){
 const viewing=mode==='view';
 $('personalMemoViewer').classList.toggle('hidden',!viewing);
 $('personalMemoForm').classList.toggle('hidden',viewing);
 $('personalMemoTitle').textContent=viewing?'📝 방문 메모 보기':($('personalMemoOverlay').dataset.hasMemo==='yes'?'📝 방문 메모 수정':'📝 방문 메모 등록');
 if(!viewing)$('personalMemoInput').focus();
}
function openPersonalMemo(id){
 if(!S.editor){openAuth();return}
 const place=lookup(id);if(!place)return;
 const memo=String(personalFor(id).memo||'');
 $('personalMemoPlace').textContent=place.name;
 $('personalMemoText').textContent=memo;
 $('personalMemoInput').value=memo;
 $('personalMemoFeedback').textContent='';
 $('personalMemoOverlay').dataset.placeId=String(id);
 $('personalMemoOverlay').dataset.hasMemo=memo.trim()?'yes':'no';
 $('personalMemoOverlay').classList.add('open');document.body.style.overflow='hidden';
 setPersonalMemoMode(memo.trim()?'view':'edit');
}
function closePersonalMemo(){
 $('personalMemoOverlay').classList.remove('open');$('personalMemoOverlay').dataset.placeId='';
 document.body.style.overflow='';
}
function cancelPersonalMemoEdit(){
 if($('personalMemoOverlay').dataset.hasMemo==='yes'){
   $('personalMemoInput').value=$('personalMemoText').textContent;
   $('personalMemoFeedback').textContent='';
   setPersonalMemoMode('view');
 }else closePersonalMemo();
}
async function submitPersonalMemo(e){
 e.preventDefault();const id=$('personalMemoOverlay').dataset.placeId;if(!id)return;
 const btn=$('personalMemoSave');btn.disabled=true;$('personalMemoFeedback').textContent='저장 중…';
 try{await savePersonal(id,{memo:$('personalMemoInput').value.trim()});closePersonalMemo()}
 catch(e){$('personalMemoFeedback').textContent='저장 실패: '+e.message+' · Firebase 규칙을 확인해 주세요.'}
 finally{btn.disabled=false}
}
function subscribePersonal(){
 if(S.personalUnsub){S.personalUnsub();S.personalUnsub=null}
 S.personal.clear();S.personalLoaded=false;S.favoritesOnly=false;S.memosOnly=false;
 const fav=$('favoritesOnly');if(fav)fav.checked=false;const mm=$('memosOnly');if(mm)mm.checked=false;
 if(!S.editor||!S.db||!S.fireFns){refresh(false);return}
 const col=S.fireFns.collection(S.db,'travel_maps','world_travel','user_notes');
 S.personalUnsub=S.fireFns.onSnapshot(col,snap=>{S.personal=new Map(snap.docs.map(doc=>[doc.id,doc.data()]));S.personalLoaded=true;refresh(false)},err=>{
  S.personalLoaded=false;console.error('개인 메모/즐겨찾기 조회 실패:',err);$('favoriteFilterHint').textContent='개인 기록 읽기 실패 · Firestore 보안 규칙 확인';refresh(false);
 });
}
function card(p){return `<article class="place-card" data-id="${esc(p.id)}"><div class="place-upper"><div class="place-info"><div class="place-title"><span class="title-icon" aria-hidden="true">${esc(p.icon||'📍')}</span><button type="button" class="place-name-focus" data-act="map" data-id="${esc(p.id)}" aria-label="${esc(p.name)} 지도에서 확대">${esc(p.name)}</button>${favoriteInline(p)}</div><div class="place-sub">${esc(regionKey(p))} · ${esc(p.category||'식당')}${p.jp?' · '+esc(p.jp):''}</div><div class="place-meta"><div class="rating-line">${rating(p)}${p.price?`<span class="price-inline"> · ${esc(p.price)}</span>`:''}</div>${p.menu?'<div>🍽️ '+esc(p.menu)+'</div>':''}</div><div class="place-extra">${statusText(p)}<span class="hours-details"> 🕒 ${esc(effectiveHoursDisplay(p)||String(p.hours||'영업시간 확인 필요').split(/\s+\/\s+/)[0])}</span>${holidayText(p)?`<div class="closed-day-alert">⛔ 휴무 안내: ${esc(holidayText(p))}</div>`:''}</div>${p.note&&/정기휴무|방문 불가|휴무 공지|예약 불가/.test(p.note)?`<div class="closed-day-alert">⚠ ${esc(p.note)}</div>`:''}</div></div>${personalButtons(p)}<div class="btn-row"><button type="button" class="small-action strong" data-act="map" data-id="${esc(p.id)}">📍 지도 보기</button><a class="small-action" href="${esc(directions(p))}" target="_blank" rel="noopener noreferrer">↗ 길찾기</a></div>${S.editor?`<button type="button" class="edit-mini" data-act="edit" data-id="${esc(p.id)}">✎ 정보 수정</button>`:''}</article>`}
function stayCard(p){return `<article class="stay-card" data-id="${esc(p.id)}"><div class="stay-title">🏠 <button type="button" class="place-name-focus" data-act="map" data-id="${esc(p.id)}" aria-label="${esc(p.name)} 지도에서 확대">${esc(p.name)}</button></div><div class="stay-days">📅 ${esc(p.day||'숙박 일정 미정')}</div><div class="stay-address">📍 ${esc(p.address||p.query||'주소 확인 필요')}</div><div class="btn-row"><button type="button" class="small-action strong" data-act="map" data-id="${esc(p.id)}">지도 보기</button><a class="small-action" href="${esc(directions(p))}" target="_blank" rel="noopener noreferrer">↗ 길찾기</a></div>${S.editor?`<button type="button" class="edit-mini" data-act="edit" data-id="${esc(p.id)}">✎ 숙소 수정</button>`:''}</article>`}
// Compact lists are for browsing; full cards remain available in the details popup.
function compactCard(p){
 const stay=isHotel(p), id=esc(p.id), name=esc(p.name);
 const title='<div class="place-title"><span class="title-icon" aria-hidden="true">'+esc(stay?'🏠':(p.icon||'📍'))+'</span><button type="button" class="place-name-focus" data-act="map" data-id="'+id+'" aria-label="'+name+' 지도에서 확대">'+name+'</button>'+(!stay?favoriteInline(p):'')+'</div>';
 const hours=effectiveHoursDisplay(p)||String(p.hours||'영업시간 확인 필요').split(/\s+\/\s+/)[0];
 const info=stay?'<div class="place-sub">'+esc(regionKey(p)||p.city||'숙소')+'</div><div class="stay-days">📅 '+esc(p.day||'숙박 일정 미정')+'</div>':
 '<div class="place-sub">'+esc(regionKey(p))+' · '+esc(p.category||'식당')+'</div><div class="place-meta"><div class="rating-line">'+rating(p)+(p.price?' <span class="price-inline"> · '+esc(p.price)+'</span>':'')+'</div>'+(p.menu?'<div>🍽️ '+esc(p.menu)+'</div>':'')+'</div><div class="place-extra">'+statusText(p)+'<span class="hours-details"> 🕒 '+esc(hours)+'</span>'+(holidayText(p)?'<div class="closed-day-alert">⛔ '+esc(holidayText(p))+'</div>':'')+'</div>';
 return '<article class="'+(stay?'stay-card':'place-card')+' compact-place" data-id="'+id+'">'+title+info+'<div class="btn-row"><button type="button" class="small-action strong" data-act="map" data-id="'+id+'">📍 지도 보기</button><button type="button" class="small-action" data-act="details" data-id="'+id+'">상세정보 ›</button></div></article>';
}
function renderLists(){
 // Render list without photo network requests.
 const rs=restaurants(),hs=hotels();$('listContent').innerHTML=rs.length?rs.map(compactCard).join(''):'<div class="none">검색 결과가 없습니다.<br>지역·음식 필터를 변경해 보세요.</div>';$('stayContent').innerHTML=hs.length?hs.map(compactCard).join(''):'<div class="none">조건에 맞는 숙소가 없습니다.</div>';
if($('mobileListContent')){
 $('mobileStayContent').innerHTML=hs.length?hs.map(compactCard).join(''):'';
 $('mobileStaySection').hidden=true;
 $('mobileListContent').innerHTML=S.view==='stays'?(hs.length?hs.map(compactCard).join(''):'<div class="none">등록된 숙소가 없습니다.</div>'):(rs.length?rs.map(compactCard).join(''):'<div class="none">표시할 식당이 없습니다. 필터를 변경해 보세요.</div>');
 $('sheetCount').textContent=(S.view==='stays'?hs.length:rs.length)+'곳';
 if(S.mapFocusId){const selected=[...$('mobileListContent').querySelectorAll('.compact-place')].find(x=>x.dataset.id===S.mapFocusId);if(selected)selected.classList.add('selected')}
}
$('listCount').textContent=rs.length+'곳';$('stayCount').textContent=hs.length+'곳';$('countSummary').textContent=S.view==='stays'?`숙소 ${hs.length}곳 표시`:`전체 ${rs.length+(!S.openOnly&&S.showHotels?hs.length:0)}곳 표시`;$('filterSummary').textContent=(S.favoritesOnly?'★ 즐겨찾기 · ':'')+(S.memosOnly?'📝 메모 있음 · ':'')+(S.openOnly?`영업 가능 식당 ${rs.length} · 확인 필요 포함 · 숙소 제외`:`식당 ${rs.length} · 숙소 ${S.showHotels?hs.length:0}`);$('mapCount').textContent=S.view==='stays'?`숙소 ${hs.length}곳`:`핀 ${rs.length+(!S.openOnly&&S.showHotels?hs.length:0)}곳`;
if($('spotCard').classList.contains('open'))renderSpot();maybeRefreshHoursSlot();$('loginBtn').textContent=S.editor?'관리자 ✓':'관리자 로그인';$('deleteCity').classList.toggle('hidden',!(S.editor&&S.trip!=='okinawa'));$('showAddCategory').classList.toggle('hidden',!S.editor);}
function refresh(refit=false){updateMapClock();updateTripSelect();renderChips();const open=$('openNowOnly');if(open)open.checked=S.openOnly;const favorite=$('favoritesOnly');if(favorite)favorite.checked=S.favoritesOnly;const memo=$('memosOnly');if(memo)memo.checked=S.memosOnly;const info=$('openFilterHint');if(info)info.textContent='Google 영업시간 우선 · 현지시간 05:00/17:00 기준 앱 접속 시 갱신 · 실패 시 저장된 시간표 사용';renderLists();$('mapNoResults').classList.toggle('hidden',!(S.query&&!mapItems().length));if(S.map)drawMarkers(refit);}
function showView(view){
 if(!['map','list','stays'].includes(view))return;
 const previous=S.view;if(previous!==view)hideSpot();S.view=view;document.body.dataset.view=view;
 if(window.innerWidth<=900){
  setMobileNavActive(view);
  const title=$('mobileListTitle');
  if(title)title.textContent=view==='stays'?'🛏️ 주변 숙소 목록':view==='list'?'🍽️ 식당 목록':'🍽️ 주변 식당 목록';
 }
 document.querySelectorAll('[data-view].nav-btn').forEach(b=>{let yes=b.dataset.view===view;b.classList.toggle('active',yes);b.setAttribute('aria-current',yes?'page':'false')});
 if(window.innerWidth<=900)window.scrollTo({top:0,behavior:'instant'});
 if(previous!==view)renderLists();
 if((view==='map'||view==='stays')&&S.map){requestAnimationFrame(()=>{if(S.view!==view)return;google.maps.event.trigger(S.map,'resize');if(S.focusPending){const id=S.focusPending;S.focusPending=null;focusMap(id)}else drawMarkers(previous!==view)})}
}
function fitVisible(){if(!S.map)return;const items=mapItems();if(!items.length){const t=tripInfo();S.map.setCenter({lat:Number(t.lat)||26.42,lng:Number(t.lng)||127.77});S.map.setZoom(t.isArea?9:12);return}const bounds=new google.maps.LatLngBounds();items.forEach(p=>bounds.extend({lat:Number(p.lat),lng:Number(p.lng)}));if(items.length===1){S.map.setCenter(bounds.getCenter());S.map.setZoom(14)}else{S.map.fitBounds(bounds,60);google.maps.event.addListenerOnce(S.map,'idle',()=>{if(S.map&&!S.mapFocusId&&!S.focusPending&&S.map.getZoom()>14)S.map.setZoom(14)})}}
function markerIcon(p,focused=false,expanded=false){
 const stay=isHotel(p);
 return {path:google.maps.SymbolPath.CIRCLE,scale:focused?(expanded?30:25):20,fillColor:focused?'#fff1c2':stay?'#ffedd1':'#ffffff',fillOpacity:1,strokeColor:focused?'#d24b18':stay?'#d99b41':'#177b8d',strokeWeight:focused?4:2};
}
function stopFocusPulse(){if(S.focusPulse!==null){clearInterval(S.focusPulse);S.focusPulse=null}}
function updateFocusBanner(){
 const p=lookup(S.mapFocusId), banner=$('mapFocusBanner');
 if(!banner)return;
 banner.classList.toggle('hidden',!p);
 if(p)$('mapFocusName').textContent=p.name;
}
function clearMapFocus(){
 stopFocusPulse();
 const old=S.markers.find(m=>m.id===S.mapFocusId),p=lookup(S.mapFocusId);
 if(old&&p){old.pin.setIcon(markerIcon(p));old.pin.setZIndex(isHotel(p)?100:1)}
 S.mapFocusId=null;updateFocusBanner();
 document.querySelectorAll('.compact-place.selected').forEach(x=>x.classList.remove('selected'));
}
function closeListsForFocus(){
 setMobileSheet('peek');document.body.classList.add('map-focused');
}
function applyFocusedMarker(id,pulse=false){
 const p=lookup(id),hit=S.markers.find(m=>m.id===String(id));
 if(!p||!hit)return;
 hit.pin.setIcon(markerIcon(p,true));hit.pin.setZIndex(10000);
 if(!pulse||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
 stopFocusPulse();let ticks=0;
 S.focusPulse=setInterval(()=>{
  const current=S.markers.find(m=>m.id===String(id));
  if(S.mapFocusId!==String(id)||!current){stopFocusPulse();return}
  ticks++;current.pin.setIcon(markerIcon(p,true,ticks%2===1));
  if(ticks>=6)stopFocusPulse();
 },350);
}
function drawMarkers(refit=true){
 if(!S.map||!window.google?.maps)return;
 const items=mapItems();
 if(S.mapFocusId&&!items.some(x=>String(x.id)===S.mapFocusId))clearMapFocus();
 S.markers.forEach(x=>x.pin.setMap(null));S.markers=[];
 for(const p of items){
  const stay=isHotel(p),focused=String(p.id)===S.mapFocusId;
  const pin=new google.maps.Marker({map:S.map,position:{lat:Number(p.lat),lng:Number(p.lng)},title:p.name,zIndex:focused?10000:stay?100:1,label:{text:stay?'🏠':(p.icon||'📍'),fontSize:'18px'},icon:markerIcon(p,focused)});
  pin.addListener('click',()=>showSpot(p));S.markers.push({id:String(p.id),pin});
 }
 if(refit&&!S.mapFocusId&&!S.focusPending)fitVisible();
 if(S.selectedId&&!items.some(x=>String(x.id)===S.selectedId))hideSpot();
 updateFocusBanner();
}
function hideSpot(){S.selectedId=null;$('spotCard').classList.remove('open')}
function renderSpot(){const p=lookup(S.selectedId);if(!p){hideSpot();return}$('spotTitle').textContent=isHotel(p)?'숙소 상세정보':'식당 상세정보';const body=$('spotBody');const top=body.scrollTop;body.innerHTML=(isHotel(p)?stayCard(p):card(p))+( !isHotel(p)&&p.address?'<div class="spot-field">📍 '+esc(p.address)+'</div>':'')+(p.note?'<div class="spot-field">📝 '+esc(p.note)+'</div>':'')+(p.accuracy==='approximate'?'<div class="hint">⚠ 대략 핀 위치입니다. 길찾기에서 실제 장소를 확인하세요.</div>':'');body.scrollTop=top;}
function showSpot(p){if(!lookup(p.id))return;S.selectedId=String(p.id);renderSpot();$('spotCard').classList.add('open');$('spotBody').scrollTop=0;$('spotClose').focus({preventScroll:true});}
function focusMap(id){
 const p=lookup(id);if(!p||!S.map)return;
 clearMapFocus();S.mapFocusId=String(id);
 // A view change (e.g. restaurant -> hotel) must rebuild markers before selecting.
 drawMarkers(false);
 if(!S.markers.some(m=>m.id===String(id))){
  S.trip=placeTripId(p);S.region='all';S.food='all';S.query='';S.openOnly=false;S.favoritesOnly=false;S.memosOnly=false;S.showHotels=true;
  $('search').value='';$('showHotels').checked=true;S.mapFocusId=String(id);refresh(false);
 }
 if(!S.markers.some(m=>m.id===String(id))){clearMapFocus();return}
 S.mapFocusId=String(id);updateFocusBanner();applyFocusedMarker(id,true);
 S.map.setCenter({lat:Number(p.lat),lng:Number(p.lng)});S.map.setZoom(16);hideSpot();
}
function placeOnMap(id){
 const p=lookup(id);if(!p)return;
 hideSpot();closeListsForFocus();S.focusPending=String(id);showView(isHotel(p)?'stays':'map');
}
function showMapProblem(text){$('mapPlaceholderText').textContent=text;$('mapPlaceholder').classList.remove('hidden')}
function startMap(){const saved=(()=>{try{return localStorage.getItem('okinawaMapMobileKey')||localStorage.getItem('okinawaMapTestKey')||''}catch(_){return''}})();const key=(CONFIG.mapsKey||saved).trim();
if(!key){showMapProblem('구글지도 API 키가 아직 배포 파일에 등록되지 않았습니다. 동봉된 설정 도구로 키를 넣고 테스트 URL을 다시 게시하면 모든 기기에서 지도가 열립니다.');return}
window.__travelMapReady=()=>{try{S.map=new google.maps.Map($('map'),{center:{lat:26.43,lng:127.79},zoom:9,gestureHandling:'greedy',mapTypeControl:false,streetViewControl:false,fullscreenControl:false,clickableIcons:false});$('mapPlaceholder').classList.add('hidden');drawMarkers(true);if(S.focusPending){const id=S.focusPending;S.focusPending=null;focusMap(id)}maybeRefreshHoursSlot()}catch(e){showMapProblem('지도 초기화 오류: '+e.message)}};
window.gm_authFailure=()=>showMapProblem('API 인증에 실패했습니다. Google Cloud에서 지도 API, 결제 계정, 현재 웹사이트 도메인 허용 설정을 확인해 주세요.');
const js=document.createElement('script');js.async=true;js.src='https://maps.googleapis.com/maps/api/js?key='+encodeURIComponent(key)+'&callback=__travelMapReady&v=weekly&loading=async&libraries=places&language=ko';js.onerror=()=>showMapProblem('Google Maps 서버에 연결하지 못했습니다. 인터넷 연결 및 API 설정을 확인해 주세요.');document.head.append(js);
}
function initFirebase(){if(!hasFirebase()){setStatus('서버 저장 미연결 · 데모 데이터');$('editorIntro').textContent='현재는 화면 검토용입니다. 실시간 공동 저장을 사용하려면 Firebase 연결 설정을 완료해야 합니다. 미연결 상태에서는 저장할 수 없습니다.';syncTrips([]);return}
setStatus('서버 연결 중');(async()=>{try{
const root='https://www.gstatic.com/firebasejs/13.4.0/';const [appSdk,dbSdk,authSdk]=await Promise.all([import(root+'firebase-app.js'),import(root+'firebase-firestore.js'),import(root+'firebase-auth.js')]);
const app=appSdk.initializeApp(CONFIG.firebase),db=dbSdk.getFirestore(app),auth=authSdk.getAuth(app);
S.db=db;S.auth=auth;S.fireFns=dbSdk;S.authFns=authSdk;authSdk.onAuthStateChanged(auth,user=>{S.user=user;S.editor=!!(user&&user.email&&CONFIG.ownerEmail&&user.email.toLowerCase()===CONFIG.ownerEmail.toLowerCase()&&user.emailVerified);subscribePersonal();refresh(true);$('authNotice').className=S.editor?'verified':'warning';$('authNotice').textContent=S.editor?'관리자 계정으로 로그인되었습니다: '+user.email:user?'로그인: '+user.email+' · 등록 권한은 관리자로 지정된 계정에만 있습니다.':'현재 방문자 모드입니다. 장소 조회는 가능하지만 등록하려면 관리자 로그인이 필요합니다.';$('signOut').classList.toggle('hidden',!user);$('googleSignIn').classList.toggle('hidden',!!user);updateSaveState();});
const cref=dbSdk.collection(db,'travel_maps','world_travel','categories');dbSdk.onSnapshot(cref,snapshot=>{syncCategories(snapshot.docs.map(d=>({...d.data(),id:d.id})))},e=>{setStatus('음식 종류 읽기 권한 확인 필요');console.error('categories 권한 오류',e)});
const regionsRef=dbSdk.collection(db,'travel_maps','world_travel','regions');
dbSdk.onSnapshot(regionsRef,snapshot=>{S.registeredRegions=snapshot.docs.map(d=>({...d.data(),id:d.id}));renderChips();},e=>{console.error('세부지역 읽기 오류',e);$('regionCreateFeedback').textContent='세부지역 목록 읽기 실패: '+e.message;});
const tref=dbSdk.collection(db,'travel_maps','world_travel','trips');dbSdk.onSnapshot(tref,snapshot=>{syncTrips(snapshot.docs.map(d=>({...d.data(),id:d.id})))},e=>{setStatus('여행 목록 권한 확인 필요');$('tripIntro').textContent='여행 목록 읽기 오류: '+e.message+' · 새 firestore.rules를 Firebase에 다시 적용하세요.';if(!S.tripListReady)syncTrips([]);});
const ref=dbSdk.collection(db,'travel_maps','world_travel','places');dbSdk.onSnapshot(ref,snapshot=>{S.overrides=new Map(snapshot.docs.map(d=>[d.id,d.data()]));S.serverConnected=true;setStatus('실시간 서버 연결됨','ok');allMerged();},e=>{S.serverConnected=false;setStatus('서버 읽기 오류');$('editorIntro').textContent='서버 접근 오류입니다. Firestore 데이터베이스와 보안 규칙을 확인해 주세요: '+e.message;updateSaveState()});
}catch(e){setStatus('서버 연결 실패');$('editorIntro').textContent='Firebase 연결에 실패했습니다: '+e.message;updateSaveState();if(!S.tripListReady)syncTrips([]);}})();}
function siteDialog(title,detail,confirmMode=true,requiredText=''){return new Promise(resolve=>{
  const overlay=$('confirmOverlay'),ok=$('confirmAccept'),cancel=$('confirmCancel');
  $('confirmTitle').textContent=title;$('confirmDetail').textContent=detail||'';
  cancel.classList.toggle('hidden',!confirmMode);ok.textContent=confirmMode?'삭제하기':'확인';
  $('confirmTypedWrap').classList.toggle('hidden',!requiredText);$('confirmExpected').textContent=requiredText;
  $('confirmTyped').value='';ok.disabled=!!requiredText;
  const onType=()=>{ok.disabled=$('confirmTyped').value.trim()!==requiredText;};$('confirmTyped').addEventListener('input',onType);
  const previouslyOpen=document.querySelector('.modal-overlay.open:not(#confirmOverlay)');
  function finish(value){overlay.classList.remove('open');ok.removeEventListener('click',yes);cancel.removeEventListener('click',no);$('confirmTyped').removeEventListener('input',onType);$('confirmClose').removeEventListener('click',no);document.body.style.overflow=previouslyOpen?'hidden':'';resolve(value);}
  function yes(){finish(true)}function no(){finish(false)}
  ok.addEventListener('click',yes);cancel.addEventListener('click',no);$('confirmClose').addEventListener('click',no);
  overlay.classList.add('open');document.body.style.overflow='hidden';
});}
function siteConfirm(title,detail,requiredText=''){return siteDialog(title,detail,true,requiredText)}
function siteNotice(message){return siteDialog('안내',message,false)}
function openAuth(){$('authOverlay').classList.add('open');document.body.style.overflow='hidden'}
function closeAuth(){$('authOverlay').classList.remove('open');document.body.style.overflow=''}
async function googleLogin(){if(!S.auth||!S.authFns){$('authNotice').textContent='Firebase 연결 설정을 먼저 완료해 주세요.';return}try{const provider=new S.authFns.GoogleAuthProvider();await S.authFns.signInWithPopup(S.auth,provider);closeAuth();if(S.user?.email?.toLowerCase()===String(CONFIG.ownerEmail||'').toLowerCase()){S.editor=true;} }catch(e){$('authNotice').className='alert';$('authNotice').textContent='로그인 실패: '+e.message+' (Firebase Authentication의 승인된 도메인을 확인하세요.)'}}
function openEditor(id=null){editorSession++;resetAddressVerification();S.justSaved=false;S.formId=id?String(id):null;const p=id?lookup(id):null;const form=$('placeForm');form.reset();$('savePlace').dataset.busy='no';
$('editorTitle').textContent=p?'✏ 장소 수정':'+ 장소 추가';$('fieldKind').value=p?.kind||'restaurant';
updateTripSelect();$('fieldTrip').value=p?placeTripId(p):S.trip;
const preset=tripInfo($('fieldTrip').value);$('fieldName').value=p?.name||'';
const currentCountry=p?.countryCode||(window.TRAVEL_COUNTRIES||[]).find(c=>c.name===p?.country||c.english===p?.country)?.code||preset?.countryCode||'JP';
$('fieldCountry').value=currentCountry;
const fixedCity=!!preset?.city;
$('fieldCountry').disabled=false;
syncEditorCityChoices($('fieldTrip').value);
$('fieldRegion').value=p?regionKey(p):(S.region==='all'?'':S.region);if(p&&regionKey(p)&&!$('fieldRegion').value){const opt=new Option(regionKey(p),regionKey(p));$('fieldRegion').add(opt);$('fieldRegion').value=regionKey(p)}renderRegionChoiceGrid();$('regionCreatePanel').classList.add('hidden');$('regionCreateFeedback').textContent='';$('regionSearch').value='';$('regionSuggestions').replaceChildren();$('regionSuggestions').classList.add('hidden');$('regionSearchFeedback').textContent='';
$('fieldCity').dataset.verified=$('fieldTrip').value?'yes':'no';$('fieldRegion').dataset.verified='yes';
$('fieldCategory').querySelectorAll('option[data-legacy]').forEach(o=>o.remove());refreshCategorySelect();$('categoryAddPanel').classList.add('hidden');$('categoryFeedback').textContent='';$('newCategoryName').value='';if(p?.category&&![...$('fieldCategory').options].some(o=>o.value===p.category)){const o=document.createElement('option');o.dataset.legacy='yes';o.value=p.category;o.textContent=(p.icon||'🍽️')+' '+p.category;$('fieldCategory').append(o)}$('fieldCategory').value=p?.category||'기타';resetPlaceIconPicker(p);
$('fieldAddress').value=p?.address||p?.query||'';$('fieldMenu').value=p?.menu||'';$('fieldPrice').value=p?.price||'';$('fieldHours').value=p?.hours||'';$('fieldRating').value=p?.rating??'';$('fieldDay').value=p?.day||'';$('fieldNote').value=p?.note||'';
if(p&&(p.address||p.query)&&p.lat!=null&&p.lng!=null&&Number.isFinite(Number(p.lat))&&Math.abs(Number(p.lat))<=90&&Number.isFinite(Number(p.lng))&&Math.abs(Number(p.lng))<=180&&$('fieldTrip').value===placeTripId(p)) {S.verified={lat:Number(p.lat),lng:Number(p.lng),address:p.address||p.query,query:p.query||p.address,accuracy:p.accuracy||'approximate',placeId:p.placeId||null,key:addressKey(),legacy:true};renderAddressResult('기존 주소와 좌표를 유지합니다. 주소를 변경하면 저장 시 다시 확인합니다.');}
else{$('addressResult').classList.add('hidden');$('addressResult').innerHTML=''}
$('saveMessage').className='hidden';$('saveMessage').textContent='';$('deletePlace').classList.toggle('hidden',!p);$('editorIntro').className=S.editor?'verified':'warning';$('editorIntro').textContent=!hasFirebase()?'서버 연결 전에는 저장할 수 없는 테스트 화면입니다.':!S.editor?'장소를 서버에 등록하려면 관리자 계정으로 로그인해야 합니다.':`관리자 로그인 확인 · 저장 시 다른 휴대폰에도 반영됩니다.`;
if(hasFirebase()&&!S.editor){$('editorIntro').innerHTML='장소를 서버에 등록하려면 관리자 로그인이 필요합니다. <button type="button" id="editorSignIn" class="outline-btn" style="margin-left:8px;min-height:35px">Google 로그인</button>';$('editorSignIn').addEventListener('click',()=>{closeEditor();openAuth()})}
updateKind();updateSaveState();$('editorOverlay').classList.add('open');document.body.style.overflow='hidden';}
function closeEditor(){if($('savePlace').dataset.busy==='yes'&&!S.justSaved)return;editorSession++;resetAddressVerification();$('editorOverlay').classList.remove('open');document.body.style.overflow='';if(S.focusPending)placeOnMap(S.focusPending);}
function updateKind(){let hotel=$('fieldKind').value==='hotel';$('restaurantFields').classList.toggle('hidden',hotel);$('hotelFields').classList.toggle('hidden',!hotel);$('categoryField').classList.toggle('hidden',hotel);$('placeIconField').classList.toggle('hidden',hotel)}
// Address verification is independent of restaurant/POI searches. A saved address may be retained for non-address edits.
let editorSession=0,addressRequestSeq=0,addressChecking=false;
function addressKey(){return JSON.stringify([$('fieldCountry').value,$('fieldTrip').value,$('fieldAddress').value.trim()]);}
function verifiedAddressIsCurrent(){return !!S.verified&&S.verified.key===addressKey();}
function resetAddressVerification(){addressRequestSeq++;addressChecking=false;S.verified=null;$('verifyAddress').disabled=false;}
function renderAddressResult(note=''){const p=S.verified;if(!p)return;$('addressResult').className='verified';$('addressResult').innerHTML=`✓ ${p.legacy?'기존 저장 주소':'확인된 주소'}: ${esc(p.address)}<br>📍 ${Number(p.lat).toFixed(6)}, ${Number(p.lng).toFixed(6)}${note?'<br>'+esc(note):''}`;}
function invalidateAddress(){resetAddressVerification();if($('savePlace').dataset.busy!=='yes'){$('saveMessage').className='hidden';$('saveMessage').textContent='';}$('addressResult').className='warning';$('addressResult').textContent='주소를 확인한 후 저장할 수 있습니다. 저장 시 자동으로 확인합니다.';updateSaveState();}
function placeFormReady(){return !!(S.db&&S.editor&&S.serverConnected&&$('fieldName').value.trim()&&$('fieldAddress').value.trim()&&S.trips.has($('fieldTrip').value)&&$('fieldCountry').value&&$('fieldCity').dataset.verified==='yes'&&$('fieldRegion').value);}
function updateSaveState(){$('savePlace').disabled=!!(S.justSaved||addressChecking||$('savePlace').dataset.busy==='yes'||!placeFormReady());}
function saveErrorDetails(error, collection='places'){
 const code=String(error?.code||'').toLowerCase();
 const message=String(error?.message||error||'알 수 없는 오류');
 if(code.includes('permission-denied')||/missing or insufficient permissions/i.test(message)){
  const signed=S.user?.email||'로그인 계정 확인 안 됨';
  const configured=CONFIG.ownerEmail||'설정되지 않음';
  return `권한 거부: Firestore ${collection} 쓰기 권한이 없습니다. 로그인 계정: ${signed} / 관리자 설정: ${configured}. Firebase Console → Firestore Database → 규칙에서 최신 규칙을 Publish했는지 확인해 주세요. (기존 데이터 삭제 및 전체 공개 규칙 적용 금지)`;
 }
 if(code.includes('unauthenticated'))return 'Google 관리자 로그인이 만료되었습니다. 다시 로그인한 후 시도해 주세요.';
 return `${message} · 연결과 입력 항목을 확인해 주세요.`;
}
// Geocoding cannot prove legal address existence. Fail closed on incomplete, ambiguous, wrong-country or non-building-level results.
const normalizeGeo=s=>String(s??'').normalize('NFKC').toLocaleLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
function evaluateAddressResult(result,addr,country,trip){
 const types=result?.types||[],components=result?.address_components||[],geo=result?.geometry;
 if(!geo?.location||result.partial_match===true||geo.location_type!=='ROOFTOP')return null;
 const component=type=>components.find(c=>(c.types||[]).includes(type));
 const resultCountry=component('country')?.short_name;
 if(!resultCountry||String(resultCountry).toUpperCase()!==country.toUpperCase())return null;
 const preciseType=types.some(t=>['street_address','premise','subpremise'].includes(t));
 if(!preciseType&&!(component('street_number')&&component('route')))return null;
 const official=String(result.formatted_address||'').trim();
 if(!official)return null;
 const localParts=components.filter(c=>(c.types||[]).some(t=>/^(locality|postal_town|sublocality|administrative_area_level_)/.test(t))).flatMap(c=>[c.long_name,c.short_name]);
 const city=normalizeGeo(trip?.city||trip?.name||'');
 const cityAliases=trip?.id==='okinawa'?['오키나와','沖縄','Okinawa']:[];
 const matchCity=[city,...cityAliases.map(normalizeGeo)].filter(Boolean).some(name=>[...localParts,official].map(normalizeGeo).some(part=>part.includes(name)));
 if(city&&!matchCity)return null;
 // Catch wrong/missing building numbers where Google silently suggests a different address.
 const inputNumbers=String(addr).normalize('NFKC').match(/\d+/g)||[];
 const resultNumbers=new Set([official,...components.map(c=>c.long_name||'')].join(' ').normalize('NFKC').match(/\d+/g)||[]);
 if(inputNumbers.some(n=>!resultNumbers.has(n)))return null;
 const lat=typeof geo.location.lat==='function'?geo.location.lat():geo.location.lat;
 const lng=typeof geo.location.lng==='function'?geo.location.lng():geo.location.lng;
 if(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>90||Math.abs(lng)>180)return null;
 return {lat,lng,address:official,query:addr,accuracy:'geocoded',placeId:null};
}
async function verifyAddress(){
 if(addressChecking)return false;
 const addr=$('fieldAddress').value.trim(),country=$('fieldCountry').value,trip=S.trips.get($('fieldTrip').value),key=addressKey();
 const previous=verifiedAddressIsCurrent()?S.verified:null,previousName=$('fieldName').value.trim();
 const seq=++addressRequestSeq;S.verified=null;
 const showError=message=>{if(seq===addressRequestSeq){$('addressResult').className='alert';$('addressResult').textContent=message;}return false;};
 if(!window.google?.maps?.Geocoder){updateSaveState();return showError('지도 서비스가 준비되지 않았습니다. 연결을 확인한 후 다시 시도해 주세요.');}
 if(!addr||addr.length<3||!country||!trip||trip.countryCode!==country){updateSaveState();return showError('국가와 도시를 선택하고 상세 주소를 입력해 주세요.');}
 addressChecking=true;$('verifyAddress').disabled=true;updateSaveState();
 $('addressResult').className='warning';$('addressResult').textContent='입력한 주소를 확인하고 있습니다…';
 try{
  const geocoder=new google.maps.Geocoder();
  const response=await geocoder.geocode({address:addr,componentRestrictions:{country}});
  if(seq!==addressRequestSeq||key!==addressKey()||!$('editorOverlay').classList.contains('open'))return false;
  const matched=(response.results||[]).map(r=>evaluateAddressResult(r,addr,country,trip)).filter(Boolean);
  const unique=[...new Map(matched.map(r=>[`${r.lat.toFixed(6)},${r.lng.toFixed(6)}`,r])).values()];
  if(unique.length!==1)return showError(unique.length?'여러 위치가 확인됩니다. 도시·도로명·번지까지 정확히 입력해 주세요.':'일치하는 상세 주소를 확인하지 못했습니다. 도로명·건물번호와 선택한 국가·도시를 확인해 주세요. 저장되지 않습니다.');
  S.verified={...unique[0],key,placeId:previousName===$('fieldName').value.trim()?(previous?.placeId||null):null};
  if($('savePlace').dataset.busy!=='yes'){$('saveMessage').className='hidden';$('saveMessage').textContent='';}
  renderAddressResult('주소 확인 완료 · 입력한 주소와 지도 위치를 사용합니다.');
  return true;
 }catch(e){
  const error=String(e?.message||e||'');
  return showError(/ZERO_RESULTS/i.test(error)?'일치하는 주소가 없습니다. 상세 주소를 다시 확인해 주세요.':'주소 확인 서비스에 연결하지 못했습니다. 인터넷 또는 Google 지도 설정을 확인한 후 다시 시도해 주세요.');
 }finally{if(seq===addressRequestSeq){addressChecking=false;$('verifyAddress').disabled=false;updateSaveState();}}
}
async function savePlace(ev){
 ev.preventDefault();if($('savePlace').dataset.busy==='yes'||addressChecking||S.justSaved)return;
 if(!placeFormReady()){$('saveMessage').className='alert';$('saveMessage').textContent='관리자 로그인 및 필수 입력 항목을 확인해 주세요.';return;}
 const session=editorSession;
 $('savePlace').dataset.busy='yes';updateSaveState();
 try{
  if(!verifiedAddressIsCurrent()){
   $('saveMessage').className='warning';$('saveMessage').textContent='저장 전 주소를 확인하고 있습니다…';
   if(!await verifyAddress()||!verifiedAddressIsCurrent()){
    if(session===editorSession){$('saveMessage').className='alert';$('saveMessage').textContent='상세 주소가 확인되지 않아 저장하지 않았습니다. 주소 입력란을 확인해 주세요.';}
    return;
   }
  }
  if(session!==editorSession||!placeFormReady()||!verifiedAddressIsCurrent())return;
  const trip=S.trips.get($('fieldTrip').value);
  const f={name:$('fieldName').value.trim(),trip:trip.name,tripId:trip.id,country:selectedCountryName(),countryCode:$('fieldCountry').value,city:$('fieldCity').value.trim(),region:$('fieldRegion').value.trim(),address:$('fieldAddress').value.trim()};
  const enteredRating=$('fieldRating').value.trim();
  if($('fieldKind').value==='restaurant'&&enteredRating&&(!Number.isFinite(Number(enteredRating))||Number(enteredRating)<0||Number(enteredRating)>5||!/^\d+(?:\.\d)?$/.test(enteredRating))){
   $('saveMessage').className='alert';$('saveMessage').textContent='평점은 0.0~5.0 사이의 숫자로, 소수점 첫째 자리까지 입력해 주세요.';$('fieldRating').focus();return;
  }
  const kind=$('fieldKind').value,id=S.formId||'c'+crypto.randomUUID().replaceAll('-',''),origin=S.formId?lookup(S.formId):null;
  const payload={id,kind,name:f.name,trip:f.trip,tripId:f.tripId,country:f.country,countryCode:f.countryCode,city:f.city,region:regionKey({region:f.region}),address:f.address,lat:S.verified.lat,lng:S.verified.lng,query:S.verified.query||f.address,accuracy:S.verified.accuracy,placeId:kind==='restaurant'?(S.verified.placeId||null):null,icon:kind==='hotel'?'🏠':selectedPlaceIcon(),category:kind==='hotel'?'숙소':$('fieldCategory').value,day:kind==='hotel'?$('fieldDay').value.trim():(origin?.day||''),menu:kind==='restaurant'?$('fieldMenu').value.trim():'',price:kind==='restaurant'?$('fieldPrice').value.trim():'',hours:kind==='restaurant'?$('fieldHours').value.trim():'',rating:kind==='restaurant'&&enteredRating?Number(enteredRating):null,note:$('fieldNote').value.trim(),jp:origin?.jp||'',deleted:false,updatedAt:S.fireFns.serverTimestamp()};
  $('saveMessage').className='warning';$('saveMessage').textContent='서버에 저장하고 있습니다…';
  await S.fireFns.setDoc(S.fireFns.doc(S.db,'travel_maps','world_travel','places',id),payload);
  S.overrides.set(id,payload);allMerged();S.formId=id;S.justSaved=true;$('deletePlace').classList.remove('hidden');$('saveMessage').className='verified';$('saveMessage').textContent='저장했습니다.';S.trip=f.tripId;S.region='all';S.food='all';S.openOnly=false;S.query='';S.showHotels=true;$('search').value='';$('showHotels').checked=true;S.focusPending=id;refresh(true);closeEditor();
 }catch(e){$('saveMessage').className='alert';$('saveMessage').textContent='저장 실패: '+saveErrorDetails(e,'places');}
 finally{$('savePlace').dataset.busy='no';updateSaveState();}
}
async function deletePlace(id=S.formId){if($('deletePlace').dataset.busy==='yes')return;id=(typeof id==='string'||typeof id==='number')?String(id):S.formId;const p=lookup(id);if(!id||!p||!S.editor||!S.db)return;if(!await siteConfirm('이 장소를 삭제하시겠습니까?', '삭제 후 다른 기기에서도 목록에서 사라집니다.'))return;
$('deletePlace').dataset.busy='yes';$('deletePlace').disabled=true;try{const ref=S.fireFns.doc(S.db,'travel_maps','world_travel','places',id);if(BASE.some(x=>String(x.id)===id))await S.fireFns.setDoc(ref,{id:String(id),deleted:true,updatedAt:S.fireFns.serverTimestamp()});else await S.fireFns.deleteDoc(ref);S.overrides.set(id,{...(S.overrides.get(id)||p),deleted:true});allMerged();hideSpot();S.formId=null;S.focusPending=null;S.justSaved=true;$('deletePlace').classList.add('hidden');$('saveMessage').className='verified';$('saveMessage').textContent='장소가 삭제되었습니다.';updateSaveState();closeEditor();}catch(e){$('saveMessage').className='alert';$('saveMessage').textContent='삭제 실패: '+saveErrorDetails(e,'places');}finally{$('deletePlace').dataset.busy='no';$('deletePlace').disabled=false;}}

async function deleteRegion(){
  const region=S.region,items=current().filter(p=>regionKey(p)===region);
  if(region==='all')return;
  if(!S.editor||!S.db||!S.serverConnected){await siteNotice('관리자 로그인과 Firebase 연결이 필요합니다.');return;}
  const label=regionLabel(region);
  if(!await siteConfirm(`'${label}' 지역을 삭제하시겠습니까?`, `이 지역의 식당·숙소 ${items.length}곳도 함께 삭제됩니다.`,label))return;
  if(items.length>450){await siteNotice('장소가 450곳을 초과합니다. 먼저 장소 수를 줄여 주세요.');return;}
  const button=$('deleteRegion');button.disabled=true;
  try{
    const lib=S.fireFns,batch=lib.writeBatch(S.db);
    for(const place of items){
      const ref=lib.doc(S.db,'travel_maps','world_travel','places',String(place.id));
      if(BASE.some(seed=>String(seed.id)===String(place.id))){
        batch.set(ref,{id:String(place.id),deleted:true,updatedAt:lib.serverTimestamp()});
      }else batch.delete(ref);
    }
    for(const rec of S.registeredRegions.filter(x=>x.tripId===S.trip&&registeredRegionKey(x)===region)){
      batch.delete(lib.doc(S.db,'travel_maps','world_travel','regions',rec.id));
    }
    await batch.commit();
    for(const place of items)S.overrides.set(String(place.id),{...place,deleted:true});
    S.registeredRegions=S.registeredRegions.filter(x=>!(x.tripId===S.trip&&registeredRegionKey(x)===region));
    S.region='all';hideSpot();allMerged();
    await siteNotice(`'${label}' 지역과 장소 ${items.length}곳을 삭제했습니다.`);
  }catch(e){await siteNotice('지역 삭제 실패: '+e.message+' · Firestore 저장 권한을 확인해 주세요.');}
  finally{button.disabled=false;}
}
async function deleteCity(){const id=S.trip,t=S.trips.get(id);if(!S.editor||!S.db||!S.serverConnected){await siteNotice('관리자 로그인과 Firebase 연결이 필요합니다.');return}if(!t||id==='okinawa'){await siteNotice('기본 오키나와 광역권은 삭제할 수 없습니다.');return}
const count=current().length;if(!await siteConfirm('도시를 삭제하시겠습니까?', `${t.country} · ${t.city||t.name}에 등록된 장소 ${count}곳도 삭제되며 되돌릴 수 없습니다.`,t.city||t.name))return;
$('deleteCity').disabled=true;try{const lib=S.fireFns;const ref=lib.collection(S.db,'travel_maps','world_travel','places');const snapshot=await lib.getDocs(lib.query(ref,lib.where('tripId','==',id)));
if(snapshot.size+S.registeredRegions.filter(x=>x.tripId===id).length>450)throw Error('삭제 대상이 450건을 초과합니다. 먼저 장소를 줄인 후 도시를 삭제해 주세요.');
const batch=lib.writeBatch(S.db);snapshot.docs.forEach(doc=>batch.delete(doc.ref));for(const reg of S.registeredRegions.filter(x=>x.tripId===id)){batch.delete(lib.doc(S.db,'travel_maps','world_travel','regions',reg.id))}batch.delete(lib.doc(S.db,'travel_maps','world_travel','trips',id));await batch.commit();S.registeredRegions=S.registeredRegions.filter(x=>x.tripId!==id);S.trips.delete(id);S.trip='okinawa';S.savedCity='';forgetCity();S.welcomeHandled=false;S.region='all';S.food='all';S.query='';$('search').value='';refresh(true);maybeShowWelcome();await siteNotice('도시와 해당 도시의 등록 장소를 삭제했습니다. 다른 도시를 선택해 주세요.');
}catch(e){await siteNotice('도시 삭제 실패: '+e.message+' · Firestore 도시 삭제 권한을 확인해 주세요.')}finally{$('deleteCity').disabled=false}}
// Administrator-only import of prepared restaurant data. Never updates existing documents.
let bulkData=null,bulkPlan=[],bulkBusy=false,bulkFingerprint='';
const bulkNorm=v=>String(v??'').normalize('NFKC').toLowerCase().replace(/[\p{P}\p{Z}\s]/gu,'');
function bulkDistance(a,b){
 const x=Number(a.lat),y=Number(a.lng),u=Number(b.lat),v=Number(b.lng);
 if(![x,y,u,v].every(Number.isFinite))return Infinity;
 return Math.hypot((x-u)*111320,(y-v)*111320*Math.cos(x*Math.PI/180));
}
function bulkMatch(p,q){
 if(p.id===String(q.id))return '동일 등록 ID';
 if(q.kind==='hotel'||placeTripId(q)!==p.tripId)return '';
 const names=[p.name,p.jp].map(bulkNorm).filter(Boolean),other=[q.name,q.jp].map(bulkNorm).filter(Boolean);
 const namesSame=names.some(n=>other.includes(n)),addressSame=!!bulkNorm(p.address)&&bulkNorm(p.address)===bulkNorm(q.address);
 const d=bulkDistance(p,q);
 if(namesSame&&(addressSame||d<150||regionKey(q)===p.region))return '같은 상호';
 if(addressSame||d<12)return '주소 또는 인접 좌표 확인';
 if(namesSame)return '같은 상호(다른 지점 가능)';
 return '';
}
function validateBulk(data){
 if(data?.schema!=='matjip-restaurant-import-v1'||!Array.isArray(data.rows)||!data.rows.length||data.rows.length>200)throw Error('등록용 JSON 파일 형식이 아닙니다.');
 const ids=new Set();
 for(const p of data.rows){
  if(!p||p.kind!=='restaurant'||!/^bulk[a-f0-9]{24}$/.test(p.id)||ids.has(p.id)||p.tripId!=='okinawa'||p.countryCode!=='JP'||p.country!=='일본'||p.city!=='오키나와'||p.trip!=='오키나와'||!['나하','차탄'].includes(p.region))throw Error('지원하지 않는 도시·지역 또는 중복 ID가 있습니다.');
  ids.add(p.id);
  for(const [k,max,req] of [['name',120,true],['category',30,true],['address',300,true],['jp',120,false],['menu',160,false],['price',80,false],['hours',160,false],['note',500,false],['query',500,true]]){
   if(typeof p[k]!=='string'||p[k].length>max||(req&&!p[k].trim()))throw Error('엑셀 '+p.row+'행: '+k+' 값이 올바르지 않습니다.');
  }
  if(!validCustomIcon(p.icon)||typeof p.lat!=='number'||typeof p.lng!=='number'||p.lat<26||p.lat>27||p.lng<127||p.lng>128||(!Number.isFinite(p.rating)&&p.rating!==null)||(p.rating!==null&&(p.rating<0||p.rating>5)))throw Error('엑셀 '+p.row+'행 위치·아이콘·평점을 확인하세요.');
  if(p.accuracy!=='user-supplied'||typeof p.sourceUrl!=='string'||!/^https:\/\/www\.google\.com\/maps\//.test(p.sourceUrl))throw Error('지도 출처를 확인하세요.');
  const coords=[...p.sourceUrl.matchAll(/!3d(-?[\d.]+)!4d(-?[\d.]+)/g)];
  if(!coords.length||coords.some(m=>Number(m[1])!==p.lat||Number(m[2])!==p.lng))throw Error('지도 링크와 좌표 불일치: '+p.name);
 }
 return data;
}
const bulkCol=name=>S.fireFns.collection(S.db,'travel_maps','world_travel',name);
function bulkAuthorized(){return !!(S.editor&&S.db&&S.serverConnected&&S.auth?.currentUser?.emailVerified&&S.auth.currentUser.email?.toLowerCase()===String(CONFIG.ownerEmail||'').toLowerCase())}
async function bulkRead(){
 if(!bulkAuthorized())throw Error('관리자 로그인 및 서버 연결을 확인해 주세요.');
 const [ps,cs]=await Promise.all(['places','categories'].map(n=>S.fireFns.getDocsFromServer(bulkCol(n))));
 const original=new Map(BASE.map(p=>[String(p.id),{...p}]));
 const history=new Map(original);
 for(const d of ps.docs){const rec=d.data();history.set(d.id,{...(original.get(d.id)||{}),...rec,id:d.id});}
 return {places:[...history.values()],categories:cs.docs.map(d=>({...d.data(),id:d.id}))};
}
function bulkFileMatch(p,q){
 const why=bulkMatch(p,q);
 const token=x=>String(x.sourceUrl||'').match(/!1s(0x[0-9a-f]+:0x[0-9a-f]+)/i)?.[1];
 const a=token(p),b=token(q);
 // Different Google Maps feature tokens and names distinguish neighboring shops.
 if(why==='주소 또는 인접 좌표 확인'&&a&&b&&a!==b&&bulkNorm(p.name)!==bulkNorm(q.name))return '';
 return why;
}
function bulkBuild(data,live){
 const result=[];
 for(const p of data.rows){
  const matches=live.places.map(q=>({q,why:bulkMatch(p,q)})).filter(x=>x.why);
  const earlier=result.filter(r=>bulkFileMatch(p,r.p)).map(r=>({q:r.p,why:'파일 내 중복 의심'}));
  const hard=matches.find(x=>x.why==='동일 등록 ID'||(x.why==='같은 상호'&&!x.q.deleted));
  const review=[...matches,...earlier];
  // Deleted places are also protected: never silently restore them.
  const blocked=!!hard||matches.some(x=>x.q.deleted);
  result.push({p,blocked,review:review.length>0,match:review.map(x=>x.why+': '+(x.q.name||x.q.id)+(x.q.deleted?' (삭제 이력)':'')).join(' / ')});
 }
 return result;
}
function bulkSelected(){return [...$('bulkRows').querySelectorAll('input[data-bulk-id]:checked')].map(n=>n.dataset.bulkId)}
function bulkSummary(){
 const n=bulkSelected().length;
 $('bulkCommit').disabled=bulkBusy||!n;
 $('bulkCount').textContent='등록 선택 '+n+'곳 · 기존/삭제 이력 '+bulkPlan.filter(x=>x.blocked).length+'곳 · 확인 필요 '+bulkPlan.filter(x=>!x.blocked&&x.review).length+'곳';
}
function bulkRender(plan){
 bulkPlan=plan;
 $('bulkRows').innerHTML=plan.map(({p,blocked,review,match})=>'<label class="bulk-row"><input type="checkbox" data-bulk-id="'+esc(p.id)+'" '+(blocked?'disabled':review?'':'checked')+'><span><strong>'+esc(p.icon+' '+p.name)+'</strong><small>'+esc(p.region+' · '+p.category+' · '+p.hours)+'</small>'+(match?'<small class="bulk-review">'+esc(match)+'</small>':'')+'<small>'+esc(p.address)+'</small></span><b>'+ (blocked?'제외':review?'확인':'신규')+'</b></label>').join('');
 bulkSummary();
}
function bulkFingerprintFor(plan,live){return JSON.stringify([plan.map(x=>[x.p.id,x.blocked,x.review,x.match]),live.categories.map(c=>[c.id,c.name,c.icon]).sort()]);}
function bulkSetBusy(b){bulkBusy=b;$('bulkFile').disabled=b;$('bulkClose').disabled=b;bulkSummary();}
function openBulk(){
 closeAction();
 if(!bulkAuthorized()){openAuth();return}
 bulkData=null;bulkPlan=[];bulkFingerprint='';$('bulkFile').value='';$('bulkRows').replaceChildren();$('bulkMessage').className='hint';$('bulkMessage').textContent='제공된 JSON 파일을 선택해 주세요.';$('bulkOverlay').classList.add('open');document.body.style.overflow='hidden';bulkSummary();
}
function closeBulk(){if(bulkBusy)return;$('bulkOverlay').classList.remove('open');document.body.style.overflow='';}
async function bulkPreview(){
 if(bulkBusy)return;
 bulkData=null;bulkPlan=[];$('bulkRows').replaceChildren();
 const file=$('bulkFile').files?.[0];if(!file){bulkSummary();return;}
 bulkSetBusy(true);
 try{
  if(file.size>2000000)throw Error('파일 크기가 너무 큽니다.');
  bulkData=validateBulk(JSON.parse(await file.text()));
  const live=await bulkRead(),plan=bulkBuild(bulkData,live);
  bulkFingerprint=bulkFingerprintFor(plan,live);bulkRender(plan);
  $('bulkMessage').className='warning';$('bulkMessage').textContent='신규 항목만 기본 선택했습니다. 확인 필요 항목은 직접 비교 후 선택하세요. 지도 좌표는 제공 링크 기준입니다.';
 }catch(e){bulkData=null;bulkPlan=[];$('bulkMessage').className='alert';$('bulkMessage').textContent=e.message}
 finally{bulkSetBusy(false)}
}
async function bulkCommit(){
 const picked=new Set(bulkSelected());if(bulkBusy||!bulkData||!picked.size)return;
 if(!window.confirm('선택한 '+picked.size+'곳을 Firebase에 신규 등록하시겠습니까? 기존 장소는 수정하지 않습니다.'))return;
 bulkSetBusy(true);
 try{
  const live=await bulkRead(),plan=bulkBuild(bulkData,live);
  if(bulkFingerprint!==bulkFingerprintFor(plan,live)){
   bulkFingerprint=bulkFingerprintFor(plan,live);bulkRender(plan);throw Error('서버 데이터가 변경되었습니다. 새로 표시된 목록을 확인 후 다시 등록하세요.');
  }
  const rows=plan.filter(r=>picked.has(r.p.id)&&!r.blocked).map(r=>r.p);
  if(rows.length!==picked.size)throw Error('등록 대상이 변경되었습니다.');
  // Never import two rows with possible duplicate names/addresses together.
  for(let i=0;i<rows.length;i++)for(let j=0;j<i;j++)if(bulkFileMatch(rows[i],rows[j]))throw Error('파일 내 중복 의심 항목은 한 곳만 선택해 주세요: '+rows[i].name+' / '+rows[j].name);
  const catsToCreate=[...new Set(rows.map(p=>p.category))].filter(n=>!builtinCategoryIcons[n]&&!live.categories.some(c=>c.name===n)).map(n=>({id:'bulkcat_'+Array.from(n).map(x=>x.codePointAt(0).toString(16)).join('_'),name:n,icon:rows.find(p=>p.category===n).icon}));
  const db=S.db,f=S.fireFns,ref=(col,id)=>f.doc(db,'travel_maps','world_travel',col,id);
  const records=rows.map(p=>{
   const {id,kind,name,trip,tripId,country,countryCode,city,region,category,icon,address,jp,menu,price,rating,hours,note,lat,lng,query,accuracy}=p;
   return {id,kind,name,trip,tripId,country,countryCode,city,region,category,icon,address,jp,menu,price,rating,hours,note,lat,lng,query,accuracy,day:'',deleted:false,updatedAt:f.serverTimestamp()};
  });
  if(!bulkAuthorized())throw Error('관리자 로그인 만료');
  await f.runTransaction(db,async tx=>{
   const refs=[...records.map(r=>ref('places',r.id)),...catsToCreate.map(c=>ref('categories',c.id))];
   const snaps=await Promise.all(refs.map(r=>tx.get(r)));
   if(snaps.some(s=>s.exists()))throw Error('등록 대상이 이미 존재합니다. 파일을 다시 선택해 확인해 주세요.');
   records.forEach((r,i)=>tx.set(refs[i],r));
   catsToCreate.forEach((c,i)=>tx.set(refs[records.length+i],{...c,createdAt:f.serverTimestamp(),updatedAt:f.serverTimestamp()}));
  });
  $('bulkRows').replaceChildren();bulkPlan=[];bulkData=null;$('bulkFile').value='';
  $('bulkMessage').className='verified';$('bulkMessage').textContent=records.length+'곳 등록 완료 · 신규 음식 종류 '+catsToCreate.length+'개. 오키나와 지도에서 확인하세요.';
  S.trip='okinawa';S.food='all';S.region='all';S.query='';S.openOnly=false;S.favoritesOnly=false;S.memosOnly=false;$('search').value='';try{refresh(true)}catch(e){console.warn('등록 후 화면 갱신 필요',e)}
 }catch(e){$('bulkMessage').className='alert';$('bulkMessage').textContent='등록 보류/실패: '+e.message;}
 finally{bulkSetBusy(false)}
}

function openAction(){$('bulkFromAction').classList.toggle('hidden',!bulkAuthorized());$('actionOverlay').classList.add('open');document.body.style.overflow='hidden'}
function closeAction(){$('actionOverlay').classList.remove('open');document.body.style.overflow=''}
function openTrip(){closeAction();$('tripForm').reset();$('saveTrip').disabled=false;$('tripCountry').value='KR';S.tripGeo=null;$('tripCity').dataset.verified='no';$('tripCitySuggestions').replaceChildren();$('tripCitySuggestions').classList.add('hidden');$('tripMessage').className='hidden';$('tripIntro').textContent=S.editor&&S.serverConnected?'국가를 고르고 실제 도시를 검색하여 선택하세요. 등록한 도시는 다른 기기에서도 표시됩니다.':'도시를 검색해 보는 것은 가능하지만 실제 저장하려면 Firebase 서버 연결과 관리자 로그인이 필요합니다.';$('tripOverlay').classList.add('open');document.body.style.overflow='hidden';}
function closeTrip(){$('tripOverlay').classList.remove('open');document.body.style.overflow=''}
async function saveTrip(ev){ev.preventDefault();const code=$('tripCountry').value,chosen=S.tripGeo;
if(!code||!chosen||$('tripCity').dataset.verified!=='yes'){$('tripMessage').className='alert';$('tripMessage').textContent='먼저 국가를 선택하고 Google 검색 결과에서 도시를 눌러 확정해 주세요.';return}
const name=chosen.name,country=(window.TRAVEL_COUNTRIES||[]).find(c=>c.code===code)?.name||code;
const same=Array.from(S.trips.values()).some(t=>t.countryCode===code&&((t.cityPlaceId&&t.cityPlaceId===chosen.placeId)||String(t.city||t.name).trim().toLocaleLowerCase()===name.toLocaleLowerCase()));
if(same){$('tripMessage').className='alert';$('tripMessage').textContent='이미 등록된 도시입니다. 상단의 국가·도시 선택에서 이용해 주세요.';return}
if(!S.editor||!S.serverConnected||!S.db){$('tripMessage').className='alert';$('tripMessage').textContent='실제 도시 저장은 Firebase 서버 연결 및 관리자 Google 로그인이 필요합니다.';return}
const id='t'+crypto.randomUUID().replaceAll('-','');
const record={id,name,city:name,cityPlaceId:chosen.placeId,country,countryCode:code,lat:chosen.lat,lng:chosen.lng,createdAt:S.fireFns.serverTimestamp(),updatedAt:S.fireFns.serverTimestamp()};
$('saveTrip').disabled=true;$('tripMessage').className='warning';$('tripMessage').textContent='도시를 등록하고 있습니다…';
try{await S.fireFns.setDoc(S.fireFns.doc(S.db,'travel_maps','world_travel','trips',id),record);S.trips.set(id,record);chooseCity(id);closeWelcome();$('tripMessage').className='verified';$('tripMessage').textContent='도시가 등록되었습니다.';closeTrip();}
catch(err){$('tripMessage').className='alert';$('tripMessage').textContent='도시 저장 실패: '+err.message+' · Firestore 규칙을 새 버전으로 적용했는지 확인해 주세요.';}
finally{$('saveTrip').disabled=$('tripMessage').className==='verified'}
}
function bindTripCityAutocomplete(){const input=$('tripCity'),container=$('tripCitySuggestions');let seq=0,timer=null,token=null;
$('tripCountry').addEventListener('change',()=>{S.tripGeo=null;input.value='';input.dataset.verified='no';container.classList.add('hidden');container.replaceChildren();seq++;clearTimeout(timer);token=null});
input.addEventListener('input',()=>{input.dataset.verified='no';S.tripGeo=null;seq++;clearTimeout(timer);const q=input.value.trim(),mySeq=seq;if(q.length<2){container.classList.add('hidden');container.replaceChildren();return}
timer=setTimeout(async()=>{try{if(!window.google?.maps?.importLibrary)throw Error('Google 지도 연결이 필요합니다');const lib=S.placesLib||await google.maps.importLibrary('places');S.placesLib=lib;if(!token)token=new lib.AutocompleteSessionToken();
const req={input:q,includedPrimaryTypes:['(cities)'],includedRegionCodes:[$('tripCountry').value.toLowerCase()],language:'ko',sessionToken:token};const res=await lib.AutocompleteSuggestion.fetchAutocompleteSuggestions(req);if(mySeq!==seq)return;container.replaceChildren();
for(const item of (res.suggestions||[]).slice(0,7)){const pred=item.placePrediction;if(!pred)continue;const btn=document.createElement('button');btn.type='button';btn.textContent=pred.text.toString();btn.addEventListener('click',async()=>{try{const place=pred.toPlace();await place.fetchFields({fields:['id','displayName','formattedAddress','location']});const loc=place.location;if(!loc)throw Error('도시 좌표를 가져오지 못했습니다');S.tripGeo={name:place.displayName||pred.text.toString().split(',')[0],placeId:place.id||'',lat:loc.lat(),lng:loc.lng()};input.value=S.tripGeo.name;input.dataset.verified='yes';container.classList.add('hidden');container.replaceChildren();token=null;$('tripMessage').className='verified';$('tripMessage').textContent=`선택 완료: ${S.tripGeo.name} · ${place.formattedAddress||''}`;}catch(e){$('tripMessage').className='alert';$('tripMessage').textContent='도시 확인 실패: '+e.message}});container.append(btn)}
if(!container.childElementCount){container.textContent='검색된 도시가 없습니다. 다른 이름으로 입력해 주세요.'}container.classList.remove('hidden');
}catch(e){if(mySeq!==seq)return;container.classList.remove('hidden');container.textContent='도시 검색 오류: '+e.message+' · Places API (New)를 확인해 주세요.'}},350)});
}
function regionAutocomplete(fieldName,containerName,type){const input=$(fieldName),container=$(containerName);let seq=0,timer=null,token=null;
input.addEventListener('input',()=>{input.dataset.verified='no';updateSaveState();clearTimeout(timer);const q=input.value.trim();seq++;if(q.length<2){container.replaceChildren();container.classList.add('hidden');return}
const mySeq=seq;timer=setTimeout(async()=>{try{if(!window.google?.maps?.importLibrary)throw Error('지도 연결이 필요합니다');
const lib=S.placesLib||await google.maps.importLibrary('places');S.placesLib=lib;if(!token)token=new lib.AutocompleteSessionToken();
const req={input:type==='region'&&$('fieldCity').value?`${q}, ${$('fieldCity').value}`:q,includedPrimaryTypes:[type==='city'?'(cities)':'(regions)'],language:'ko',sessionToken:token};const code=$('fieldCountry').value;if(code)req.includedRegionCodes=[code.toLowerCase()];
const res=await lib.AutocompleteSuggestion.fetchAutocompleteSuggestions(req);if(mySeq!==seq)return;container.replaceChildren();
for(const item of (res.suggestions||[]).slice(0,6)){const pred=item.placePrediction;if(!pred)continue;const button=document.createElement('button');button.type='button';button.textContent=pred.text.toString();button.addEventListener('click',async()=>{try{const place=pred.toPlace();await place.fetchFields({fields:['displayName','formattedAddress','location']});input.value=place.displayName||pred.text.toString().split(',')[0];input.dataset.verified='yes';container.classList.add('hidden');container.replaceChildren();token=null;updateSaveState();if(type==='city'){$('fieldRegion').value='';$('fieldRegion').dataset.verified='no';} }catch(e){container.textContent='선택한 장소 확인 실패: '+e.message}});container.append(button)}
if(!container.childElementCount){const msg=document.createElement('div');msg.className='hint';msg.style.padding='10px';msg.textContent='일치하는 후보가 없습니다. 다른 이름으로 검색해 주세요.';container.append(msg)}container.classList.remove('hidden')
}catch(e){if(mySeq!==seq)return;container.classList.remove('hidden');container.textContent='지역 검색 오류: '+e.message+' · Places API (New) 활성화 여부를 확인하세요.';}},350)});
input.addEventListener('focus',()=>{if(container.childElementCount)container.classList.remove('hidden')});
}
function setMobileNavActive(name){const ids={map:'mobileMapNav',list:'mobileListNav',stays:'mobileManageNav'};document.querySelectorAll('.bottom-nav .nav-btn').forEach(btn=>{const active=btn.id===ids[name];btn.classList.toggle('active',active);btn.setAttribute('aria-current',active?'page':'false')})}
function setMobileSheet(size){
 const sheet=$('mobileSheet');if(!sheet)return;
 if(!['peek','half','full'].includes(size))size='peek';
 sheet.dataset.size=size;
 // Sheet height changes do not switch navigation pages.
 if(S.view==='map'||S.view==='stays')setMobileNavActive(S.view);
 const buttons=sheet.querySelectorAll('[data-sheet]');buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.sheet===size)));
}
function initMobileNavLayout(){
 const nav=document.querySelector('.bottom-nav');if(!nav)return;
 const sync=()=>{const h=nav.getBoundingClientRect().height;if(h>0)document.documentElement.style.setProperty('--mobile-nav-height',`${Math.ceil(h)}px`);};
 sync();if(typeof ResizeObserver!=='undefined')new ResizeObserver(sync).observe(nav);
 window.addEventListener('resize',sync,{passive:true});
 window.visualViewport?.addEventListener('resize',sync,{passive:true});
}
function initMobileSheet(){
 const grab=$('sheetGrab'),sheet=$('mobileSheet');if(!grab||!sheet)return;
 sheet.querySelectorAll('[data-sheet]').forEach(b=>b.addEventListener('click',()=>{
  if(S.view!=='map'&&S.view!=='stays')return;
  const sizes=['peek','half','full'];
  const current=Math.max(0,sizes.indexOf(sheet.dataset.size));
  const next=b.dataset.sheet==='full'?Math.min(2,current+1):Math.max(0,current-1);
  setMobileSheet(sizes[next]);
 }));
 let startY=0,startSize='peek',active=false;
 grab.addEventListener('pointerdown',e=>{if(e.button!==0||S.view==='list')return;active=true;startY=e.clientY;startSize=sheet.dataset.size||'half';grab.setPointerCapture(e.pointerId);});
 grab.addEventListener('pointerup',e=>{if(!active)return;active=false;const dy=e.clientY-startY;if(Math.abs(dy)<28){setMobileSheet(startSize==='peek'?'half':startSize==='half'?'full':'half');return}const sizes=['peek','half','full'];const idx=sizes.indexOf(startSize);setMobileSheet(sizes[Math.max(0,Math.min(2,idx+(dy<0?1:-1)))]);});
 grab.addEventListener('pointercancel',()=>{active=false});
 grab.addEventListener('keydown',e=>{if(S.view==='list')return;if(e.key==='ArrowUp'||e.key==='ArrowDown'||e.key==='Enter'||e.key===' '){e.preventDefault();const sizes=['peek','half','full'];const idx=sizes.indexOf(sheet.dataset.size);setMobileSheet(sizes[Math.max(0,Math.min(2,idx+((e.key==='ArrowDown')?-1:1)))])}});
 // Card and map controls are delegated to the app's existing document-level handler.
}
function initEvents(){
initPlaceIconPicker();
$('bulkFromAction').addEventListener('click',openBulk);
$('bulkClose').addEventListener('click',closeBulk);
$('bulkFile').addEventListener('change',bulkPreview);
$('bulkRows').addEventListener('change',bulkSummary);
$('bulkCommit').addEventListener('click',bulkCommit);
$('welcomeCountry').addEventListener('change',fillWelcomeCities);
$('welcomeStart').addEventListener('click',()=>{const id=$('welcomeCity').value;if(!S.trips.has(id))return;chooseCity(id);closeWelcome()});
$('welcomeClose').addEventListener('click',closeWelcome);
document.querySelectorAll('.nav-btn[data-view]').forEach(b=>b.addEventListener('click',()=>{clearMapFocus();document.body.classList.remove('map-focused');S.focusPending=null;showView('map');setMobileSheet('peek');setMobileNavActive('map');$('mobileListTitle').textContent='🍽️ 주변 식당 목록'}));
if($('mobileListNav'))$('mobileListNav').addEventListener('click',()=>{clearMapFocus();document.body.classList.remove('map-focused');S.focusPending=null;showView('list');renderLists();setMobileNavActive('list');const list=$('listContent');if(list)list.scrollTop=0;});
if($('mobileManageNav'))$('mobileManageNav').addEventListener('click',()=>{clearMapFocus();document.body.classList.remove('map-focused');S.focusPending=null;showView('stays');setMobileSheet('half');setMobileNavActive('stays');});
initMobileSheet();initMobileNavLayout();
function toggleMobileFilter(open){
 const bar=document.querySelector('.bar');if(!bar)return;
 bar.classList.toggle('filters-expanded',open);
 $('mobileFiltersToggle').setAttribute('aria-expanded',String(open));
 if(open){bar.setAttribute('role','dialog');bar.setAttribute('aria-modal','true');bar.setAttribute('aria-label','식당 필터');$('mobileFilterClose').focus();}
 else{bar.removeAttribute('role');bar.removeAttribute('aria-modal');bar.removeAttribute('aria-label');$('mobileFiltersToggle').focus();}
}
if($('mobileFiltersToggle'))$('mobileFiltersToggle').addEventListener('click',()=>toggleMobileFilter(true));
$('mobileFilterClose').addEventListener('click',()=>toggleMobileFilter(false));
$('mobileFilterApply').addEventListener('click',()=>toggleMobileFilter(false));
$('mobileFilterReset').addEventListener('click',()=>{S.region='all';S.food='all';S.openOnly=false;S.favoritesOnly=false;S.memosOnly=false;clearMapFocus();refresh(true);});
$('regions').addEventListener('click',e=>{const b=e.target.closest('[data-region]');if(b){S.region=b.dataset.region;hideSpot();clearMapFocus();refresh(true)}});$('foods').addEventListener('click',e=>{const b=e.target.closest('[data-food]');if(b){S.food=b.dataset.food;hideSpot();clearMapFocus();refresh(true)}});
$('tripSelect').addEventListener('change',e=>chooseCity(e.target.value));
function runPlaceSearch(){
 const q=$('search').value.trim().toLocaleLowerCase();
 S.query=q;S.region='all';S.food='all';hideSpot();clearMapFocus();refresh(true);
 const matches=mapItems();
 if(q&&matches.length===1&&S.map&&S.view==='map')focusMap(matches[0].id);
}
$('search').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();runPlaceSearch();$('search').blur();}});
$('runSearch').addEventListener('click',runPlaceSearch);
$('clearSearch').addEventListener('click',()=>{$('search').value='';runPlaceSearch();});
$('favoritesOnly').addEventListener('change',e=>{if(e.target.checked&&!S.editor){e.target.checked=false;openAuth();return}S.favoritesOnly=e.target.checked;hideSpot();clearMapFocus();refresh(true)});
$('memosOnly').addEventListener('change',e=>{if(e.target.checked&&!S.editor){e.target.checked=false;openAuth();return}S.memosOnly=e.target.checked;hideSpot();clearMapFocus();refresh(true)});
$('openNowOnly').addEventListener('change',e=>{S.openOnly=e.target.checked;visibleOpenSignature=restaurants().map(p=>p.id).join('|');hideSpot();clearMapFocus();refresh(true);if(S.openOnly){syncServerClock();maybeRefreshHoursSlot();}});
let visibleOpenSignature='';updateMapClock();setInterval(updateMapClock,1000);setInterval(()=>{{const d=Math.floor((Date.now()+S.clockOffsetMs)/60000);if(d!==lastMinute){lastMinute=d;if(S.openOnly){visibleOpenSignature=restaurants().map(p=>p.id).join('|');refresh(false);}maybeRefreshHoursSlot();}}},15000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){syncServerClock();maybeRefreshHoursSlot();}});
syncServerClock().then(maybeRefreshHoursSlot);
$('deleteCity').addEventListener('click',deleteCity);$('deleteRegion').addEventListener('click',deleteRegion);$('reset').addEventListener('click',()=>{S.region='all';S.food='all';S.openOnly=false;S.favoritesOnly=false;S.memosOnly=false;S.query='';S.trip=S.trip;S.showHotels=true;$('search').value='';$('showHotels').checked=true;hideSpot();clearMapFocus();refresh(true)});
$('showHotels').addEventListener('change',e=>{S.showHotels=e.target.checked;clearMapFocus();refresh(true)});
// A cached deep link opens immediately. Otherwise resolve Google review URL on demand.
// Open the new tab synchronously to avoid mobile popup blocking during an async request.
document.addEventListener('click',e=>{
 const a=e.target.closest('a[data-review-id]');if(!a)return;
 const p=lookup(a.dataset.reviewId);if(!p)return;
 const current=liveRatings.get(String(p.id));
 if(current?.slot===slotFor(p)&&current.reviewsURI)return;
 if(!window.google?.maps?.importLibrary)return;
 e.preventDefault();
 const fallback=a.href;
 const tab=window.open('about:blank','_blank');
 if(tab){tab.opener=null;try{tab.document.title='Google 후기 연결 중';tab.document.body.textContent='Google 후기 페이지로 연결 중입니다…';}catch(_){}}
 openReviewTab(p,tab,fallback);
});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');
 if(!b){const card=e.target.closest('.compact-place');if(card&&!e.target.closest('a,button,input,select,textarea'))placeOnMap(card.dataset.id);return}
 const act=b.dataset.act,id=b.dataset.id;
 if(act==='map')placeOnMap(id);
 if(act==='details'){const p=lookup(id);if(p)showSpot(p)}
 if(act==='edit'){hideSpot();openEditor(id)}
 if(act==='favorite'){if(!S.editor)hideSpot();toggleFavorite(id)}
 if(act==='memo'){hideSpot();openPersonalMemo(id)}
});
$('mapFocusDetails').addEventListener('click',()=>{const p=lookup(S.mapFocusId);if(p)showSpot(p)});
$('mapFocusClose').addEventListener('click',()=>clearMapFocus());
$('reopenDesktopLists').addEventListener('click',()=>{document.body.classList.remove('map-focused');if(S.map)requestAnimationFrame(()=>{google.maps.event.trigger(S.map,'resize');const p=lookup(S.mapFocusId);if(p)S.map.setCenter({lat:Number(p.lat),lng:Number(p.lng)})})});
$('addBtn').addEventListener('click',openAction);$('loginBtn').addEventListener('click',openAuth);
$('actionClose').addEventListener('click',closeAction);$('makeTripFromAction').addEventListener('click',openTrip);$('makePlaceFromAction').addEventListener('click',()=>{closeAction();openEditor()});

$('tripClose').addEventListener('click',closeTrip);$('tripForm').addEventListener('submit',saveTrip);bindTripCityAutocomplete();
$('fieldTrip').addEventListener('change',()=>{changeEditorCity();invalidateAddress();});
$('fieldCountry').addEventListener('change',()=>{syncEditorCityChoices('',true);$('regionSearch').value='';$('regionSuggestions').replaceChildren();$('regionSuggestions').classList.add('hidden');invalidateAddress();});
$('addCityFromEditor').addEventListener('click',()=>{closeEditor();openTrip();$('tripCountry').value=$('fieldCountry').value||'JP';});
$('regionChoiceGrid').addEventListener('click',e=>{const btn=e.target.closest('[data-region-pick]');if(!btn)return;$('fieldRegion').value=btn.dataset.regionPick;renderRegionChoiceGrid();updateSaveState();});
$('showRegionCreate').addEventListener('click',()=>{$('regionCreatePanel').classList.toggle('hidden');$('regionCreateFeedback').textContent='';});
$('createRegion').addEventListener('click',registerRegion);
// City selection now uses registered-city dropdown; autocomplete remains in city-registration dialog.
bindRegionSearch();

$('editorClose').addEventListener('click',closeEditor);$('fieldKind').addEventListener('change',updateKind);$('showAddCategory').addEventListener('click',()=>{$('categoryAddPanel').classList.toggle('hidden');});$('createCategory').addEventListener('click',saveCategory);$('fieldAddress').addEventListener('input',invalidateAddress);$('fieldName').addEventListener('input',()=>{if(S.verified?.placeId)S.verified.placeId=null;updateSaveState()});$('fieldRegion').addEventListener('change',updateSaveState);$('placeForm').addEventListener('submit',savePlace);$('verifyAddress').addEventListener('click',verifyAddress);$('deletePlace').addEventListener('click',()=>deletePlace(S.formId));
$('personalMemoClose').addEventListener('click',closePersonalMemo);$('personalMemoViewClose').addEventListener('click',closePersonalMemo);$('personalMemoEdit').addEventListener('click',()=>setPersonalMemoMode('edit'));$('personalMemoCancel').addEventListener('click',cancelPersonalMemoEdit);$('personalMemoForm').addEventListener('submit',submitPersonalMemo);
$('authClose').addEventListener('click',closeAuth);$('googleSignIn').addEventListener('click',googleLogin);$('signOut').addEventListener('click',async()=>{if(S.auth)await S.authFns.signOut(S.auth);closeAuth()});
$('spotClose').addEventListener('click',hideSpot);
$('spotCard').addEventListener('click',e=>{if(e.target===$('spotCard'))hideSpot()});
// Suppress browser pinch zoom only for gestures starting on the map.
const stopMapPageZoom=e=>{if(e.cancelable)e.preventDefault()};
$('map').addEventListener('touchstart',e=>{if(e.touches.length>1)stopMapPageZoom(e)},{passive:false});
$('map').addEventListener('touchmove',e=>{if(e.touches.length>1)stopMapPageZoom(e)},{passive:false});
for(const event of ['gesturestart','gesturechange'])$('map').addEventListener(event,stopMapPageZoom,{passive:false});
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.querySelector('.bar.filters-expanded')){toggleMobileFilter(false);return}if(e.key==='Escape'&&!document.querySelector('.modal-overlay.open'))hideSpot()});
}
fillCountries();initEvents();refresh(true);startMap();initFirebase();
})();
