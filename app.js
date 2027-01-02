/* The page and this code must be the same version. Raise it in four places together: here, twice in index.html (data-v and app.js?v=), and in sw.js.
   If the device kept an older page, fetch the new one and reload once instead of running the wrong pair. */
const APPV='19';
if(document.documentElement.dataset.v!==APPV){let first=false;try{first=sessionStorage.getItem('tn:reload')!==APPV;sessionStorage.setItem('tn:reload',APPV)}catch{}
 if(first&&navigator.onLine!==false){fetch('./',{cache:'reload'}).catch(()=>{}).finally(()=>location.reload());throw new Error('Updating the app: reloading')}}
{
const SHEET='1dJAGo7-Nv0ImTc_pFN2v76ikosYuxWIj3zLav17Kq40';
let NOTES='',PERM='',ABOUT='',LONG='',HL='',HF=[],HABITS=[],SCORED=[],HN={},CNT=null,MED=null,DOCS={perm:['','Permanent notes'],about:['','About me']};
const GS='Google Sheets',GD='Google Docs',GDR='Google Drive';
const STATUSES=['To do','In progress','Waiting on someone','Done'],PRIS=['P1','P2','P3','P4'],AREAS=['Clinical','Research','Education','Admin','Personal','Family'],LABELS=['Work','Personal'],SOURCES=['Manual','Voice','WhatsApp','Outlook'];
const PCOL={P1:'var(--p1)',P2:'var(--p2)',P3:'var(--p3)',P4:'var(--p4)'};
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],WDL=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
const MONL=['January','February','March','April','May','June','July','August','September','October','November','December'];
const S={tasks:[],base:[],ver:0,loaded:false,lastLoad:0,view:'tasks',tab:'open',notes:null,docs:{},docTab:'perm',longFiles:null,longId:null,dupDone:{}};
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ls={get(k,d){try{return JSON.parse(localStorage.getItem('tn:'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('tn:'+k,JSON.stringify(v))}catch{}}};

/* choices made on the Settings page, for this device only */
const PREF0={photos:'in',size:'s',text:'n',open:'pad',theme:'auto',keep:'on'};let pref={...PREF0,...ls.get('pref',{})};
function applyPref(){const b=document.body.classList,d=document.documentElement;b.toggle('ph-m',pref.size==='m');b.toggle('tx-s',pref.text==='s');b.toggle('tx-l',pref.text==='l');if(pref.theme==='auto')delete d.dataset.theme;else d.dataset.theme=pref.theme;
 document.querySelectorAll('meta[name=theme-color]').forEach(m=>{m.content=pref.theme==='auto'?(m.media.includes('dark')?'#1c1310':'#fff6f0'):pref.theme==='dark'?'#1c1310':'#fff6f0'})}
applyPref();
/* the unsaved quick note, kept on the device until it is saved */
const ss={get(){try{return localStorage.getItem('tn:draft')||sessionStorage.getItem('tn:draft')||''}catch{return ''}},set(v){try{sessionStorage.removeItem('tn:draft');v&&pref.keep==='on'?localStorage.setItem('tn:draft',v):localStorage.removeItem('tn:draft')}catch{}}};

/* ---------- Qatar time ---------- */
function qParts(d=new Date()){const o={};for(const p of new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Qatar',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d))o[p.type]=p.value;return o}
function qNow(){const p=qParts();return `${p.year}-${p.month}-${p.day} ${p.hour==='24'?'00':p.hour}:${p.minute}`}
const qToday=()=>qNow().slice(0,10);
function ymd2utc(s){const [y,m,d]=s.split('-').map(Number);return Date.UTC(y,m-1,d)}
function utc2ymd(t){const d=new Date(t);return `${d.getUTCFullYear()}-${String(d.getUTCMonth()+1).padStart(2,'0')}-${String(d.getUTCDate()).padStart(2,'0')}`}
const addDays=(s,n)=>utc2ymd(ymd2utc(s)+n*864e5);
const wday=s=>new Date(ymd2utc(s)).getUTCDay();
function lbl(s){const [y,m,d]=s.split('-').map(Number);return `${d} ${MON[m-1]} ${y}`}
function dayLbl(s){const [,m,d]=s.split('-').map(Number);return `${WD[wday(s)]} ${d} ${MON[m-1]}`}
const dm=s=>{const [,m,d]=s.split('-').map(Number);return `${d} ${MON[m-1]}`};
function normDate(v){v=String(v??'').trim();if(!v)return '';if(/^\d+(\.\d+)?$/.test(v)){const n=parseFloat(v);if(n>20000&&n<80000){const ms=Date.UTC(1899,11,30)+n*864e5;const d=new Date(Math.round(ms/6e4)*6e4);const s=utc2ymd(d.getTime());const hm=`${String(d.getUTCHours()).padStart(2,'0')}:${String(d.getUTCMinutes()).padStart(2,'0')}`;return hm==='00:00'?s:`${s} ${hm}`}}
 const m=v.match(/^(\d{4}-\d{2}-\d{2})(?:[ T](\d{1,2}):(\d{2}))?/);if(m){const hm=m[2]?`${m[2].padStart(2,'0')}:${m[3]}`:'';return hm&&hm!=='00:00'?`${m[1]} ${hm}`:m[1]}return v}
const dD=t=>/^\d{4}-\d{2}-\d{2}/.test(t.due)?t.due.slice(0,10):'';
const dT=t=>t.due.length>10?t.due.slice(11,16):'';
function realStart(t){const a=t.task.match(/\bat (\d{1,2}(?::\d{2})?\s*(?:AM|PM)?)/i);if(/^meeting:/i.test(t.task)&&a)return a[1].replace(/\s+/g,' ');const b=t.task.match(/(\d{1,2}:\d{2})\s*[–-]/);if(/^on-call:/i.test(t.task)&&b)return b[1];return dT(t)}

/* ---------- Google sign-in and direct access (no server, no Claude) ---------- */
const CLIENT='702261165382-cokj0594hpjcsgegkmam4cpm0kebe8kd.apps.googleusercontent.com';
const GA='https://www.googleapis.com/auth/',SCOPES=['spreadsheets','documents','drive.readonly','drive.file'].map(s=>GA+s);
const T={get(){const t=ls.get('tok',null);return t&&t.exp>Date.now()+30e3?t.t:null},set(t,sec){ls.set('tok',{t,exp:Date.now()+sec*1000})},clear(){ls.set('tok',null)}};
const online=()=>navigator.onLine!==false;
let gLib=null,signing=false,signP=null,signEnd=null,autoAt=0;
function loadGis(){return gLib=gLib||new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=res;s.onerror=()=>{gLib=null;s.remove();rej({code:'offline'})};document.head.append(s)})}
async function signIn(){
 if(signing)return;if(!online()){toast('You are offline. Changes to tasks and shopping are kept here and sync later.');return}
 signing=true;signP=new Promise(res=>signEnd=res);const end=()=>{signing=false;connUI()},done=signEnd;
 try{if(!window.google?.accounts?.oauth2)await loadGis();
  google.accounts.oauth2.initTokenClient({client_id:CLIENT,scope:SCOPES.join(' '),login_hint:ls.get('hint','')||undefined,
   callback:async r=>{end();if(r.error){done();toast('Google sign-in: '+(r.error_description||r.error),{err:1});return}
    if(!google.accounts.oauth2.hasGrantedAllScopes(r,...SCOPES))toast('Some access boxes were left unticked, so parts of the app may not work. Connect again and tick them all.',{err:1});
    T.set(r.access_token,+r.expires_in||3600);done();connUI();
    if(!ls.get('hint',''))gfetch('https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)',{},GDR).then(a=>ls.set('hint',a?.user?.emailAddress||'')).catch(()=>{});
    await loadSettings();refreshView()},
   error_callback:e=>{end();done();if(e?.type!=='popup_closed')toast(e?.type==='popup_failed_to_open'?'The sign-in window was blocked. Tap Connect again.':'Sign-in failed. Try again.',{err:1})}}).requestAccessToken({prompt:''})}
 catch(e){end();done();toast(errText(e),{err:1})}}
/* Google's pass lasts about an hour and only a tap may renew it. So when it has run out, the next tap on the app renews it,
   except while typing, in an open sheet, or on buttons that need the screen to themselves. At most one try every 5 minutes. */
const canAuto=()=>!signing&&online()&&!T.get()&&!!ls.get('hint','')&&!!window.google?.accounts?.oauth2&&Date.now()-autoAt>3e5;
document.addEventListener('click',e=>{if(!e.isTrusted||!canAuto()||!(e.target instanceof Element))return;
 if(e.target.closest('input,textarea,select,label,a,summary,#pCam,#pGal,#longEdit,[data-ns],#pPhotos,#pRest,#pThumbs,#toast,#connBtn,#refreshBtn')||document.activeElement?.matches('input,textarea,select')||!$('#ov').classList.contains('hide'))return;
 autoAt=Date.now();signIn()});
/* a read or save started by the same tap waits for the renewal instead of failing */
async function getPass(){let t=T.get();if(t)return t;await sleep(0);if(signing)await Promise.race([signP,sleep(6e4)]);return T.get()}
function connUI(){const n=qGet().length+padDirty()+hqN(),on=online(),t=T.get(),b=$('#conn'),w=n?`${n} change${n===1?'':'s'} waiting to sync`:'';
 b.classList.toggle('hide',!!t&&on);$('#connBtn').classList.toggle('hide',!on);
 $('#connTxt').textContent=on?(w||(canAuto()?'Tap anywhere to reconnect':'Not connected to Google')):('Offline'+(w?' · '+w:''))}
async function gfetch(url,opt,server){
 if(!online())throw {code:'offline',server};const t=await getPass();if(!t){connUI();throw {code:'signin',server}}
 let r;try{r=await fetch(url,{...opt,headers:{Authorization:'Bearer '+t,...(opt?.body&&!opt.raw?{'Content-Type':'application/json'}:{}),...(opt?.headers||{})}})}catch{throw {code:'offline',server,retryable:true}}
 if(r.ok)return opt?.as?r[opt.as]():r.json();
 let m='';try{m=(await r.json())?.error?.message||''}catch{}
 if(r.status===401){T.clear();connUI();throw {code:'signin',server}}
 if(r.status===403&&/has not been used|is disabled/i.test(m))throw {code:'api_off',server};
 if(r.status===403&&/insufficient/i.test(m)){T.clear();connUI();throw {code:'scope',server}}
 if(r.status===429||r.status>=500)throw {code:'server_unavailable',server,retryable:true};
 throw {code:'tool_error',server,message:m||('error '+r.status),status:r.status}}
const SH='https://sheets.googleapis.com/v4/spreadsheets/',DV='https://www.googleapis.com/drive/v3/files',GDOCM='application/vnd.google-apps.document';
const enc=encodeURIComponent,J=JSON.stringify,b64=async b=>{const u=new Uint8Array(b);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
const API={
 get_values:i=>gfetch(`${SH}${i.spreadsheetId}/values/${enc(i.range)}`,{},GS),
 append_values:i=>gfetch(`${SH}${i.spreadsheetId}/values/${enc(i.range)}:append?valueInputOption=USER_ENTERED`,{method:'POST',body:J({values:i.values})},GS),
 update_values:i=>gfetch(`${SH}${i.spreadsheetId}/values/${enc(i.range)}?valueInputOption=USER_ENTERED`,{method:'PUT',body:J({values:i.values})},GS),
 batch_values:i=>gfetch(`${SH}${i.spreadsheetId}/values:batchUpdate`,{method:'POST',body:J({valueInputOption:'USER_ENTERED',data:i.data})},GS),
 read_doc:i=>gfetch(`https://docs.googleapis.com/v1/documents/${i.documentId}?includeTabsContent=true`,{},GD),
 update_doc:i=>gfetch(`https://docs.googleapis.com/v1/documents/${i.documentId}:batchUpdate`,{method:'POST',body:J({requests:i.requests})},GD),
 async search_files(i){const p=new URLSearchParams({q:i.query,pageSize:String(i.pageSize||100),fields:'files(id,name,mimeType,modifiedTime,isAppAuthorized)'});if(i.orderBy)p.set('orderBy',i.orderBy);const r=await gfetch(`${DV}?${p}`,{},GDR);return {files:(r.files||[]).map(f=>({...f,title:f.name}))}},
 async read_file_content(i){return {fileContent:await gfetch(`${DV}/${i.fileId}/export?mimeType=text%2Fplain`,{as:'text'},GDR)}},
 async download_file_content(i){return b64(await gfetch(`${DV}/${i.fileId}/export?mimeType=${enc(i.exportMimeType)}`,{as:'arrayBuffer'},GDR))},
 async create_file(i){const go=parents=>{const B='tn'+uid(),body=`--${B}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${J({name:i.title,mimeType:GDOCM,...(parents?{parents}:{})})}\r\n--${B}\r\nContent-Type: ${i.contentMimeType}; charset=UTF-8\r\n\r\n${i.textContent}\r\n--${B}--`;
   return gfetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name',{method:'POST',body,raw:true,headers:{'Content-Type':'multipart/related; boundary='+B}},GDR)};
  try{return await go([i.parentId])}catch(e){if(e.status!==403&&e.status!==404)throw e;const r=await go(null);return {...r,outside:true}}}};
const mcp={callTool:async(server,tool,input)=>({payload:await API[tool](input)})};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
async function call(server,tool,input,retry=true){
 try{return (await mcp.callTool(server,tool,input)).payload}
 catch(e){if(retry&&e?.retryable&&(READS.includes(tool))){await sleep(900+Math.random()*800);return call(server,tool,input,false)}throw e}}
const READS=['get_values','read_doc','search_files','read_file_content'];
function errText(e){const s=e?.server||'Google';switch(e?.code){
 case 'offline':return 'You are offline, or Google cannot be reached.';
 case 'signin':return 'Tap Connect at the top to sign in to Google.';
 case 'scope':return 'Google access is incomplete. Tap Connect and tick every box.';
 case 'api_off':return `Turn on the ${s} API once in your Google Cloud project, then try again.`;
 case 'no_settings':return 'The App settings tab in your Tasks sheet could not be read.';
 case 'server_unavailable':return `${s} isn't answering right now. Try again in a moment.`;
 case 'tool_error':return `${s}: ${String(e.message||'request failed').slice(0,160)}`;
 case 'changed':return 'The doc changed since it loaded. Refreshed: please try again.';
 case 'has_pic':return 'This line has a picture, so it is protected here. Edit it in Google Docs.';
 case 'moved':return 'That row changed since the app loaded, so nothing was written. Refreshed: please try again.';
 default:return `Couldn't reach ${s}${e?.message?': '+String(e.message).slice(0,120):''}.`}}
function setSync(state,e){$('#sync').className='sdot'+(state==='busy'?' busy':state==='err'?' err':'');const t=state==='busy'?'Syncing…':state==='err'?errText(e):`Synced ${S.syncedAt?.slice(11)||''} · tap to refresh`;const b=$('#refreshBtn');b.title=t;b.setAttribute('aria-label','Refresh. '+t)}
/* one message: what it is about in bold, and what happened below it. "Done · Task · next date" and "Problem. What to do" are split into those two lines */
const OKMSG=/^(added|done|saved|reopened|renamed|copied|created|cancelled|undone|moved|back on the list|note (saved|deleted|restored)|photo (saved|removed|\d+ was removed)|line deleted|machine added|set (updated|removed)|\d+ added)/i;
const TICON={ok:'<path d="M8 12.3l2.8 2.8L16 9.6"/>',err:'<path d="M12 7.5v5.5M12 16.4v.1"/>',info:'<path d="M12 11v5.5M12 7.6v.1"/>'};
function toast(msg,opt={}){msg=String(msg);const t=$('#toast'),lab=opt.undo?'Undo':opt.act?.[0],p=msg.split(' · ');let a=msg,b='';
 if(p.length>1&&!opt.err){a=p[1];b=[p[0],...p.slice(2)].join(' · ')}else{const m=!/[“"]/.test(msg)&&msg.match(/^(.+?)\. (\S.*)$/s);if(m){a=m[1];b=m[2]}}
 t.className='toast'+(opt.err?' err':'');t.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/>${TICON[opt.err?'err':OKMSG.test(msg)?'ok':'info']}</svg><div class="tx"><div class="ta${p.length>1&&!opt.err?' cut':''}">${esc(a)}</div>${b?`<div class="tm">${esc(b)}</div>`:''}</div>${lab?`<button>${esc(lab)}</button>`:''}`;
 if(lab)t.querySelector('button').onclick=()=>{t.classList.add('hide');(opt.undo||opt.act[1])()};clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.add('hide'),opt.ms||(opt.err||lab?7000:4500))}
/* personal settings (file IDs, habit list) live in the private Tasks sheet, never in this public code */
function applySettings(c){if(!c?.files)return false;({notes:NOTES,perm:PERM,about:ABOUT,long:LONG,health:HL}=c.files);
 DOCS={perm:[PERM,'Permanent notes'],about:[ABOUT,'About me']};const h=c.health||{};HF=h.fields||[];HABITS=h.habits||[];SCORED=HABITS.filter(x=>x.rule).map(x=>x.k);HN=Object.fromEntries(HABITS.map(x=>[x.k,x.l]));CNT=h.count||null;MED=h.med||null;
 $('#cntT').textContent=CNT?.title||'';$('#cntBox').classList.toggle('hide',!CNT);$('#medT').textContent=MED?.short||'';$('#medBox').classList.toggle('hide',!MED);return true}
async function loadSettings(){try{const p=await call(GS,'get_values',{spreadsheetId:SHEET,range:"'App settings'!A1"});const c=JSON.parse(p?.values?.[0]?.[0]||'null');if(!c?.files)throw {code:'no_settings'};const old=J(ls.get('cfg',null));if(J(c)!==old){ls.set('cfg',c);applySettings(c)}return true}
 catch(e){if(!NOTES)toast(errText(e?.code?e:{code:'no_settings'}),{err:1});return false}}

/* ---------- tasks data: every change is saved on this device first, then sent to the sheet ---------- */
const F=['task','status','priority','due','project','area','labels','source','repeat','est','link','details','created','completed'],COL='ABCDEFGHIJKLMN';
const unq=v=>String(v??'').trim().replace(/^'(?=[=+\-@])/,'');
function rowToTask(r,row){const t={row};F.forEach((k,i)=>t[k]=unq(r[i]));t.due=normDate(t.due);t.created=normDate(t.created);return t}
const guard=v=>/^[=+\-@]/.test(v)?"'"+v:v;
const taskToRow=t=>F.map(k=>k==='due'||k==='created'||k==='completed'?(t[k]||''):guard(t[k]||''));
const isOpen=t=>t.status!=='Done';
const isShop=t=>/^shopping$/i.test(String(t.project||'').trim());
const qGet=()=>ls.get('q',[]);
function qSet(v){try{localStorage.setItem('tn:q',J(v))}catch{throw {code:'tool_error',server:'This device',message:'storage is full, so the change was not saved'}}}
const setCols=(t,set)=>{for(const [c,v] of Object.entries(set)){const k=F[COL.indexOf(c)];t[k]=k==='due'||k==='created'?normDate(v):unq(v)}};
function overlay(){const a=S.base.map(t=>({...t}));for(const o of qGet()){if(o.k==='a')a.push(rowToTask(o.vals,o.key));else{const t=a.find(x=>String(x.row)===String(o.row));if(t)setCols(t,o.set)}}S.tasks=a}
const saveBase=()=>ls.set('base',{rows:S.base,at:S.syncedAt});
const KEY={};
function commit(ops){const q=qGet();for(const o of ops)q.push({...o,id:uid(),...(KEY[o.row]?{row:KEY[o.row]}:{})});qSet(q);S.ver++;overlay();renderTasksAll();connUI();flush()}
const editOp=(t,set)=>({k:'e',row:t.row,task:t.task,created:t.created,set});
const appendRows=async ts=>commit(ts.map(t=>({k:'a',key:'n'+uid(),vals:taskToRow(t)})));
const same=(r,o)=>{const t=rowToTask(r||[],0);return t.task===o.task&&t.created===o.created};
async function findRow(o){const p=await call(GS,'get_values',{spreadsheetId:SHEET,range:'Tasks!A2:N'});const hit=(p?.values||[]).map((r,i)=>same(r,o)?i+2:0).filter(Boolean);return hit}
async function runOp(o){
 if(o.k==='a'){const t=rowToTask(o.vals,0);let row=0;
  if(o.tried)row=(await findRow(t)).pop()||0;/* an earlier try may have reached the sheet */
  if(!row){const q=qGet(),x=q.find(y=>y.id===o.id);if(x){x.tried=1;qSet(q)}
   const p=await call(GS,'append_values',{spreadsheetId:SHEET,range:'Tasks!A:N',values:[o.vals]});row=+(String(p?.updates?.updatedRange||'').match(/![A-Z]+(\d+)/)||[])[1]||(await findRow(t)).pop()||0}
  if(!row)throw {code:'server_unavailable',server:GS};
  KEY[o.key]=row;const q=qGet();q.forEach(y=>{if(y.row===o.key)y.row=row});qSet(q);S.base.push({...t,row});return}
 let row=o.row;if(!/^\d+$/.test(String(row)))throw {code:'gone'};
 const p=await call(GS,'get_values',{spreadsheetId:SHEET,range:`Tasks!A${row}:N${row}`});
 if(!same(p?.values?.[0],o)){const h=await findRow(o);if(h.length!==1)throw {code:'gone'};row=h[0];S.stale=true}
 await call(GS,'batch_values',{spreadsheetId:SHEET,data:Object.entries(o.set).map(([c,v])=>({range:`Tasks!${c}${row}`,values:[[v]]}))});
 const b=S.base.find(x=>x.row==row);if(b)setCols(b,o.set)}
function flush(){if(S.fl)return S.fl;if(!online()||!T.get()||!qGet().length)return Promise.resolve();
 const work=async()=>{for(;;){const o=qGet()[0];if(!o)break;setSync('busy');
   try{await runOp(o)}catch(e){if(e?.code!=='gone'){setSync('err',e);connUI();if(!['offline','signin'].includes(e?.code))toast('Saved here, not synced yet. '+errText(e),{err:1});return}
    toast(`Couldn't find “${o.task}” in the sheet any more, so that change was skipped.`,{err:1});S.stale=true}
   qSet(qGet().filter(x=>x.id!==o.id));S.ver++}
  S.syncedAt=qNow();saveBase();setSync('ok');overlay();renderTasksAll();connUI()};
 S.fl=(navigator.locks?navigator.locks.request('tn-q',work):work()).catch(e=>setSync('err',e)).finally(()=>{S.fl=null;if(S.stale){S.stale=false;loadTasks(true)}});return S.fl}
async function loadTasks(quiet){connUI();if(!online()||!T.get()){if(!quiet&&!online())toast(errText({code:'offline'}));return}
 await flush();flushHab();setSync('busy');
 try{for(let n=0;n<3;n++){const v=S.ver,p=await call(GS,'get_values',{spreadsheetId:SHEET,range:'Tasks!A2:N'});if(S.ver!==v){await flush();continue}
   S.base=(p?.values||[]).map((r,i)=>rowToTask(r,i+2)).filter(t=>t.task);break}
  S.loaded=true;S.lastLoad=Date.now();S.syncedAt=qNow();saveBase();overlay();setSync('ok');$('#banner').classList.add('hide');renderTasksAll()}
 catch(e){setSync('err',e);if(!quiet){if(!S.loaded)showBanner(errText(e));else toast(errText(e),{err:1})}}
}
function showBanner(m){const b=$('#banner');b.textContent=m;b.classList.remove('hide')}
const norm=s=>s.toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
function findDup(n){const a=norm(n.task),aw=new Set(a.split(' ').filter(w=>w.length>2));const nd=(n.due||'').slice(0,10);
 return S.tasks.find(t=>{if(!isOpen(t))return false;const b=norm(t.task);if(a===b)return true;if(!nd||dD(t)!==nd)return false;const bw=b.split(' ').filter(w=>w.length>2);const hit=bw.filter(w=>aw.has(w)).length;return hit>=Math.max(2,Math.ceil(Math.min(aw.size,bw.length)*.6))})}

/* ---------- task row UI ---------- */
/* on screen only: a meeting without "Meeting:" and its time, which is shown on the right */
function shortTitle(t){if(!/^meeting:/i.test(t.task))return t.task;const m=realStart(t);let x=t.task.replace(/^meeting:\s*/i,'');if(m){const e=x.replace(/\s+at (\d{1,2}(?::\d{2})?\s*(?:AM|PM)?)\s*$/i,(a,b)=>b.replace(/\s+/g,' ').trim()===m.trim()?'':a);x=e}x=x.trim();return x?x.charAt(0).toUpperCase()+x.slice(1):t.task}
/* inToday: the row is under the Today heading, so only the time is needed */
function whenTxt(t,inToday){if(!isOpen(t))return t.completed?whenDay(t.completed.slice(0,10)):'';const d=dD(t);if(!d)return '';const td=qToday(),tm=realStart(t).trim();const day=d===td?(inToday?'':'Today'):d===addDays(td,1)?'Tomorrow':d>td&&d<=addDays(td,7)?WD[wday(d)]:whenDay(d);return [day,d>addDays(td,7)?'':tm].filter(Boolean).join(' ')}
const whenDay=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)?dm(d)+(d.slice(0,4)===qToday().slice(0,4)?'':' '+d.slice(0,4)):'';
function taskHTML(t,inToday){const w=whenTxt(t,inToday),late=isOpen(t)&&dD(t)&&dD(t)<qToday(),p=/^P[123]$/.test(t.priority)?', '+t.priority:'';return `<div class="t${isOpen(t)?'':' done'}" data-h="task" data-hv="${esc(t.row)}" style="--pc:${PCOL[t.priority]||'var(--p4)'}"><button class="chk" data-chk="${t.row}" aria-label="${isOpen(t)?'Complete':'Reopen'} ${esc(shortTitle(t))}${p}"><span></span></button><button class="tb" data-edit="${t.row}"><span class="tt">${esc(shortTitle(t))}</span><span class="tw${late?' late':''}">${esc(w)}${t.repeat&&isOpen(t)?`<span class="rp" title="${esc(t.repeat)}" aria-label="Repeats">↻</span>`:''}</span></button></div>`}
const byDue=(a,b)=>{const da=dD(a)||'9999',db=dD(b)||'9999';if(da!==db)return da<db?-1:1;const ta=dT(a)||'99:99',tb=dT(b)||'99:99';if(ta!==tb)return ta<tb?-1:1;return (a.priority||'P4').localeCompare(b.priority||'P4')};
document.addEventListener('click',e=>{const c=e.target.closest('[data-chk]');if(c){const t=S.tasks.find(x=>x.row==c.dataset.chk);if(t)isOpen(t)?complete(t):reopen(t);return}
 const ed=e.target.closest('[data-edit]');if(ed){const t=S.tasks.find(x=>x.row==ed.dataset.edit);if(t)openEditor(t);return}
 const g=e.target.closest('[data-go]');if(g)go(g.dataset.go)});

/* ---------- Tasks view ---------- */
const TABS=[['open','Open'],['shop','Shopping'],['done','Done']];
function fillSel(id,first,arr){const el=$(id),v=el.value;el.innerHTML=`<option value="">${first}</option>`+arr.map(a=>`<option>${esc(a)}</option>`).join('');el.value=arr.includes(v)?v:''}
function inTab(k,t){if(k==='shop')return isShop(t)&&isOpen(t);if(isShop(t))return false;return k==='done'?!isOpen(t):isOpen(t)}
function renderTasks(){
 {$('#tTabs').innerHTML=TABS.map(([k,l])=>{const n=S.loaded&&k!=='done'?S.tasks.filter(t=>inTab(k,t)).length:'';return `<button data-tab="${k}" aria-pressed="${S.tab===k}">${l}${n!==''?`<span class="tc">${n}</span>`:''}</button>`}).join('')}
 const shop=S.tab==='shop';$('#askBox').classList.toggle('hide',shop);$('#fBtn').classList.toggle('hide',shop);if(shop){$('#fPanel').classList.add('hide');$('#fBtn').setAttribute('aria-expanded','false');renderShop();return}
 const td=qToday(),q=norm($('#fq').value||''),fa=$('#fArea').value,fp=$('#fPri').value,fl=$('#fLab').value,so=$('#fSort').value;
 let a=S.tasks.filter(t=>inTab(S.tab,t));
 if(q)a=a.filter(t=>norm(t.task+' '+t.details+' '+t.project).includes(q));if(fa)a=a.filter(t=>t.area===fa);if(fp)a=a.filter(t=>t.priority===fp);if(fl)a=a.filter(t=>t.labels===fl);
 fState();let older=0;if(S.tab==='done'&&!q&&!S.showOld){const cut=addDays(td,-30),n0=a.length;a=a.filter(t=>isOpen(t)||(t.completed||t.created||'').slice(0,10)>=cut);older=n0-a.length}
 const more=older?`<button class="btn sm more" id="showOld">Show ${older} older done task${older===1?'':'s'}</button>`:'';
 if(so==='pri')a.sort((x,y)=>(x.priority||'P4').localeCompare(y.priority||'P4')||byDue(x,y));else if(so==='new')a.sort((x,y)=>y.row-x.row);else if(S.tab==='done')a.sort((x,y)=>(y.completed||'').localeCompare(x.completed||''));else a.sort(byDue);
 if(!S.loaded){$('#tList').innerHTML='<div class="empty">Loading…</div>';return}
 if(!a.length){$('#tList').innerHTML=(older?'<div class="empty">Nothing done in the last 30 days.</div>':'<div class="empty">No tasks here.</div>')+more;return}
 const box=(x,f)=>`<div class="slist">${x.map(t=>taskHTML(t,f)).join('')}</div>`;
 if(so==='due'&&S.tab!=='done'){const d7=addDays(td,7),find=!!(q||fa||fp||fl);
  /* undated P1 and P2 count as today. Later and No date stay folded, except while searching or filtering */
  const G=[['Overdue',t=>dD(t)&&dD(t)<td],['Today',t=>dD(t)?dD(t)===td:/^P[12]$/.test(t.priority)],['Next 7 days',t=>dD(t)>td&&dD(t)<=d7],['Later',t=>dD(t)>d7,'later'],['No date',t=>!dD(t),'nodate']];const used=new Set();let near=0;
  const h=G.map(([g,f,k])=>{const x=a.filter(t=>!used.has(t)&&f(t));x.forEach(t=>used.add(t));if(!x.length)return '';
   if(k&&!find)return `<details class="tfold" data-fold="${k}"${S.tfold?.[k]?' open':''}><summary>${g}<span class="n">${x.length}</span></summary>${box(x)}</details>`;near+=x.length;return `<div class="grp${g==='Overdue'?' late':''}">${g}</div>${box(x,g==='Today')}`}).join('');
  $('#tList').innerHTML=(near?'':'<div class="empty">Nothing due in the next 7 days.</div>')+h+more}
 else $('#tList').innerHTML=`<div style="margin-top:10px">${box(a)}</div>`+more;
}
$('#tList').addEventListener('toggle',e=>{const k=e.target.dataset?.fold;if(k)(S.tfold||={})[k]=e.target.open},true);
function renderTasksAll(){fillSel('#fArea','All areas',AREAS);fillSel('#fPri','All priorities',PRIS);fillSel('#fLab','All labels',LABELS);renderTasks()}
$('#tTabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(b){S.tab=b.dataset.tab;S.showOld=false;ls.set('tab',S.tab);renderTasks()}});
$('#tList').addEventListener('click',e=>{if(e.target.closest('#showOld')){S.showOld=true;renderTasks()}});

/* ---------- Shopping (Tasks sheet rows with Project "Shopping") ---------- */
const shopNew=(name,extra)=>({task:name,status:'To do',priority:'P4',due:'',project:'Shopping',area:'Personal',labels:'Personal',source:'Manual',repeat:'',est:'',link:'',details:'',created:qNow(),completed:'',...(extra||{})});
const shopOpenKeys=()=>new Set(S.tasks.filter(t=>isShop(t)&&isOpen(t)).map(t=>norm(t.task)));
function shopRecent(){const td=qToday(),cut=addDays(td,-21),openK=shopOpenKeys(),seen=new Set(),out=[];
 S.tasks.filter(t=>isShop(t)&&!isOpen(t)&&!/cancelled/i.test(t.details)).sort((a,b)=>(b.completed||'').localeCompare(a.completed||'')||b.row-a.row).forEach(t=>{const k=norm(t.task);if(openK.has(k)||seen.has(k))return;seen.add(k);if((t.completed||'').slice(0,10)>=cut)out.push(t)});return out}
function renderShop(){const box=$('#tList');if(!S.loaded){box.innerHTML='<div class="empty">Loading…</div>';return}
 const at=t=>normDate(t.created),open=S.tasks.filter(t=>isShop(t)&&isOpen(t)).sort((a,b)=>at(b).localeCompare(at(a))||a.row-b.row),recent=shopRecent();
 const was=$('#shopIn'),pos=was&&document.activeElement===was?was.selectionStart:-1;
 const item=t=>`<div class="si"><button class="chk" data-chk="${t.row}" aria-label="Bought ${esc(t.task)}"><span></span></button><button class="tb" data-edit="${t.row}"><span class="tt">${esc(t.task)}</span>${t.details?`<span class="small muted">${esc(t.details)}</span>`:''}</button>${MB('task',t.row)}</div>`;
 const rec=t=>{const c=(t.completed||'').length>=10?dm(t.completed.slice(0,10)):'';return `<div class="si got"><button class="tb" data-edit="${t.row}"><span class="tt">${esc(t.task)}</span>${c?`<span class="small muted">${esc(c)}</span>`:''}</button><button class="btn sm" data-again="${t.row}">Buy again</button>${MB('task',t.row)}</div>`};
 box.innerHTML=`<div class="row" style="margin-top:12px;flex-wrap:nowrap;align-items:stretch"><textarea id="shopIn" rows="1" style="flex:1;min-height:44px" placeholder="Add items: milk, eggs 30">${esc(S.shopDraft||'')}</textarea><button class="btn pri" id="shopAdd">Add</button></div>
 <div class="grp">To buy<span class="muted">${open.length}</span></div>${open.length?`<div class="slist">${open.map(item).join('')}</div>`:'<div class="empty">Nothing to buy.</div>'}
 ${recent.length?`<details class="sfold" id="shopFold"${S.shopFold?' open':''}><summary>Bought recently (${recent.length})</summary><div class="slist">${recent.map(rec).join('')}</div></details>`:''}`;
 const fd=$('#shopFold');if(fd)fd.addEventListener('toggle',()=>{S.shopFold=fd.open});
 if(pos>=0){const n=$('#shopIn');n.focus();n.setSelectionRange(pos,pos)}}
async function addShop(){const ta=$('#shopIn');if(!ta)return;const items=ta.value.split(/[\n,;]+/).map(s=>s.trim()).filter(Boolean);if(!items.length){ta.focus();return}const b=$('#shopAdd');b.disabled=true;
 const openK=shopOpenKeys(),adds=[],skip=[];
 for(const it of items){const name=it.charAt(0).toUpperCase()+it.slice(1),k=norm(name);if(openK.has(k)){skip.push(name);continue}openK.add(k);adds.push(shopNew(name))}
 try{if(adds.length)ta.value='';S.shopDraft='';keepDrafts();await appendRows(adds);toast(adds.length?`Added to Shopping · ${adds.map(a=>a.task).join(', ')}${skip.length?` · already on the list: ${skip.join(', ')}`:''}`:`Already on the list: ${skip.join(', ')}`)}
 catch(e){toast(errText(e),{err:1})}finally{const bb=$('#shopAdd');if(bb)bb.disabled=false}}
async function shopAgain(list){const openK=shopOpenKeys(),adds=list.filter(t=>!openK.has(norm(t.task))).map(t=>shopNew(t.task));if(!adds.length){toast('Already on the list');return}
 try{await appendRows(adds);toast(`Back on the list · ${adds.map(a=>a.task).join(', ')}`)}catch(e){toast(errText(e),{err:1})}}
$('#tList').addEventListener('click',e=>{if(S.tab!=='shop')return;if(e.target.closest('#shopAdd')){addShop();return}
 const a=e.target.closest('[data-again]');if(a){const t=S.tasks.find(x=>x.row==a.dataset.again);if(t)shopAgain([t])}});
$('#tList').addEventListener('keydown',e=>{if(e.target.id==='shopIn'&&e.key==='Enter'&&!e.shiftKey){e.preventDefault();addShop()}});
$('#tList').addEventListener('input',e=>{if(e.target.id==='shopIn')S.shopDraft=e.target.value});
function fState(){const on=!!($('#fq').value.trim()||$('#fArea').value||$('#fPri').value||$('#fLab').value||$('#fSort').value!=='due');$('#fBtn').classList.toggle('on',on)}
$('#fBtn').onclick=()=>{const open=!$('#fPanel').classList.toggle('hide');$('#fBtn').setAttribute('aria-expanded',String(open));if(open)$('#fq').focus()};
['#fq','#fArea','#fPri','#fLab','#fSort'].forEach(id=>$(id).addEventListener('input',renderTasks));

/* ---------- complete / reopen / repeat ---------- */
async function complete(t){
 if(t.repeat&&!isShop(t))return openRepeat(t);
 try{commit([editOp(t,{B:'Done',N:qNow()})]);toast(`Done · ${t.task}`,{undo:()=>reopen(t)})}catch(e){toast(errText(e),{err:1})}
}
async function reopen(t){try{commit([editOp(t,{B:'To do',N:''})]);toast(`Reopened · ${t.task}`)}catch(e){toast(errText(e),{err:1})}}
function nextOcc(rule,due){const r=rule.toLowerCase(),base=(due||qToday()).slice(0,10),time=due&&due.length>10?due.slice(10):'';let n='';
 const days=WDL.map((w,i)=>r.includes(w)||r.includes(w.slice(0,3)+' ')?i:-1).filter(i=>i>=0);
 let m;if(m=r.match(/every (\d+) days?/))n=addDays(base,+m[1]);else if(/every day|daily/.test(r))n=addDays(base,1);else if(m=r.match(/every (\d+) weeks?/)){n=addDays(base,7*m[1]);/* a named day wins over one date moved by hand */if(days.length===1)n=addDays(n,(days[0]-wday(n)+10)%7-3)}else if(days.length){for(let i=1;i<=7;i++){const c=addDays(base,i);if(days.includes(wday(c))){n=c;break}}}else if(/every week|weekly/.test(r))n=addDays(base,7);else if(m=r.match(/every month|monthly|every (\d+) months?/)){const [y,mo,d]=base.split('-').map(Number),step=+m[1]||1;const len=k=>new Date(Date.UTC(y,k,0)).getUTCDate(),on=+(r.match(/on day (\d+)/)||[])[1]||0,want=on||+(r.match(/starting \d{4}-\d{2}-(\d{2})/)||[])[1]||0;
  /* a month too short for the 29th to 31st moves only its own date: the next one goes back to the wanted day */
  const at=(k,x)=>utc2ymd(Date.UTC(y,k-1,Math.min(x,len(k))));
  /* "on day 25" stays on the 25th even when one date was moved by hand, a little early or late */
  if(on){let k=mo+step-1;while(ymd2utc(at(k,on))-ymd2utc(base)<14*864e5)k++;n=step>1?at(mo+step,on):at(k,on)}
  else n=at(mo+step,d===len(mo)&&want>d?want:d)}else if(/every year|yearly|annual/.test(r)){const [y,mo,d]=base.split('-').map(Number);n=utc2ymd(Date.UTC(y+1,mo-1,Math.min(d,new Date(Date.UTC(y+1,mo,0)).getUTCDate())))}
 return n?n+time:''}
/* the wanted day is noted in the rule the first time a short month would lose it */
function keepDay(rule,due,nd){const a=+(due||'').slice(8,10),b=+nd.slice(8,10);return /every month|monthly/i.test(rule)&&!/on day \d|starting \d{4}-/i.test(rule)&&a>28&&b<a?rule.trim()+' on day '+a:''}
function openRepeat(t){const nx=nextOcc(t.repeat,t.due),end=(t.repeat.match(/ending (\d{4}-\d{2}-\d{2})/)||[])[1],over=end&&nx&&nx.slice(0,10)>end;
 sheet(`<h2>Complete repeating task</h2><p style="margin-top:0"><b>${esc(t.task)}</b><br><span class="small muted">${esc(t.repeat)}</span></p>
 ${over?`<p>The series ends ${esc(end)}, so the whole task will be marked Done.</p>`:`<p class="small muted">This occurrence is logged as Done, and the task moves to its next date.</p><div class="fgrid"><label class="f">Next date<input type="date" id="rpD" value="${esc(nx.slice(0,10))}"></label><label class="f">Time<input type="time" id="rpT" value="${esc(nx.slice(11,16))}"></label></div>`}
 <div class="row" style="margin-top:14px"><button class="btn" data-close>Cancel</button><span class="grow"></span><button class="btn pri" id="rpGo">${over?'Mark Done':'Log and move'}</button></div>`);
 $('#rpGo').onclick=async()=>{const now=qNow();let undo=()=>reopen(t),next='';const b=$('#rpGo');b.disabled=true;
  try{if(over)commit([editOp(t,{B:'Done',N:now})]);
   else{const d=$('#rpD').value;if(!d){toast('Pick the next date first',{err:1});b.disabled=false;return}const nd=d+($('#rpT').value?' '+$('#rpT').value:''),key='n'+uid(),log='Occurrence of: '+t.task;next=' · next '+dayLbl(d);
    /* rows are never deleted: the history row stays, marked as cancelled */
    undo=()=>{try{commit([editOp(t,{D:t.due,I:guard(t.repeat)}),{k:'e',row:key,task:t.task,created:now,set:{L:guard(log+' · Cancelled (undone)')}}]);toast(`Undone · ${t.task}${t.due?' · due '+dayLbl(t.due.slice(0,10)):''}`)}catch(e){toast(errText(e),{err:1})}};
    commit([{k:'a',key,vals:taskToRow({...t,status:'Done',repeat:'',details:log,created:now,completed:now})},editOp(t,{D:nd,...(d===nx.slice(0,10)&&keepDay(t.repeat,t.due,d)?{I:keepDay(t.repeat,t.due,d)}:{})})])}
   closeSheet();toast(`Done · ${t.task}${next}`,{undo})}catch(e){b.disabled=false;toast(errText(e),{err:1})}}}

/* ---------- repeat picker: the rule is chosen from a list and written to the sheet in words nextOcc can read ---------- */
const REPS=[['','Does not repeat'],['day','Every day'],['week','Every week'],['2w','Every 2 weeks'],['month','Every month'],['3m','Every 3 months'],['year','Every year']];
const cap=w=>w[0].toUpperCase()+w.slice(1);
/* k: one of REPS, or 'own' for wording that is not in the list, which is kept as it is */
function readRule(rule,due){const s=String(rule||'').trim(),start=(s.match(/starting (\d{4}-\d{2}-\d{2})/i)||[])[1]||'',end=(s.match(/ending (\d{4}-\d{2}-\d{2})/i)||[])[1]||'',base=(due||start||qToday()).slice(0,10);
 const c=s.toLowerCase().replace(/\s*(starting|ending) \d{4}-\d{2}-\d{2}/g,'').trim(),o={k:'own',days:[wday(base)],dom:+base.slice(8),start,end};let m;
 if(!c)o.k='';else if(/^(every day|daily)$/.test(c))o.k='day';else if(/^(every week|weekly)$/.test(c))o.k='week';else if(m=c.match(/^every 2 weeks(?: on ([a-z]+))?$/)){const i=WDL.indexOf(m[1]);if(!m[1]||i>=0){o.k='2w';if(i>=0)o.days=[i]}}else if(/^(every year|yearly)$/.test(c))o.k='year';
 else if(m=c.match(/^(every month|monthly|every 3 months)(?: on day (\d+))?$/)){o.k=m[1]==='every 3 months'?'3m':'month';o.dom=+m[2]||+start.slice(8)||o.dom}
 else if(m=c.match(/^every (.+)$/)){const d=m[1].split(/\s*(?:,|and)\s*/).filter(Boolean).map(x=>WDL.indexOf(x));if(d.length&&!d.includes(-1)){o.k='week';o.days=[...new Set(d)].sort()}}
 return o}
function ruleText(o,date){if(!o.k)return '';const core={day:'every day',week:'every '+o.days.map(i=>cap(WDL[i])).join(' and '),'2w':'every 2 weeks on '+cap(WDL[o.days[0]]),month:'every month on day '+o.dom,'3m':'every 3 months on day '+o.dom,year:'every year'}[o.k];
 return `${core}${date||o.start?' starting '+(o.start||date):''}${o.end?' ending '+o.end:''}`}
/* box: where it is drawn. get and set: the date it belongs to. ends: also offer an end date. live: the rule follows the date (a new task) */
function repPicker(box,{rule='',get,set,ends,live}){let o=readRule(rule,get()),dirty=false,from=get();/* from: the date he picked, which the next chosen day is counted from */
 const text=()=>o.k==='own'||!dirty&&rule?rule:ruleText(o,get());
 const note=()=>{const d=get(),r=text();if(!r)return '';const t=d&&nextOcc(r,d);if(!t)return o.k==='own'?'The app cannot work out the next date from this wording. Choose one from the list.':'';return o.end&&t>o.end?'This is the last one':'After that: '+dayLbl(t)+(t.slice(0,4)===qToday().slice(0,4)?'':' '+t.slice(0,4))};
 const draw=()=>{box.innerHTML=`<select data-r="k" aria-label="Repeat">${o.k==='own'?`<option value="own" selected>${esc(rule)}</option>`:''}${REPS.map(([k,l])=>`<option value="${k}"${k===o.k?' selected':''}>${l}</option>`).join('')}</select>
  ${o.k==='month'||o.k==='3m'?`<select data-r="dom" aria-label="Day of the month">${Array.from({length:31},(_,i)=>`<option value="${i+1}"${i+1===o.dom?' selected':''}>${i<30?'On day '+(i+1):'On the last day'}</option>`).join('')}</select>`:''}${o.k==='week'||o.k==='2w'?`<div class="wds" role="group" aria-label="${o.k==='week'?'Days':'Day'}">${WD.map((w,i)=>`<button type="button" data-d="${i}" aria-pressed="${o.days.includes(i)}" aria-label="${cap(WDL[i])}">${w.slice(0,2)}</button>`).join('')}</div>`:''}
  ${ends&&o.k&&o.k!=='own'?`<label class="f">Ends (optional)<input type="date" data-r="end" value="${esc(o.end)}"></label>`:''}<div class="small muted rnote" aria-live="polite">${esc(note())}</div>`};
 const fromDate=()=>{const d=get();if(!d)return;const i=wday(d);if(!o.days.includes(i))o.days=o.k==='week'&&o.days.length>1?[...o.days,i].sort():[i];if(!(o.dom>+d.slice(8)&&addDays(d,1).slice(8)==='01'))o.dom=+d.slice(8)};
 const first=()=>{if(!get())set(qToday());from=from||get()};
 const toDom=()=>{let d=from;while(+d.slice(8)!==o.dom&&!(+d.slice(8)<o.dom&&addDays(d,1).slice(8)==='01'))d=addDays(d,1);if(d!==get())set(d)};
 box.onchange=e=>{const r=e.target.dataset.r;if(r==='k'){dirty=true;o.k=e.target.value;if(o.k){first();o.days=[wday(get())];o.dom=+get().slice(8)}draw();box.querySelector('select').focus()}else if(r==='dom'){dirty=true;o.dom=+e.target.value;first();toDom();draw();box.querySelector('[data-r=dom]').focus()}else if(r==='end'){dirty=true;o.end=e.target.value;draw()}box.dispatchEvent(new Event('input',{bubbles:true}))};
 box.onclick=e=>{const b=e.target.closest('[data-d]');if(!b)return;const i=+b.dataset.d;if(o.k==='2w')o.days=[i];else if(o.days.includes(i)){if(o.days.length===1)return;o.days=o.days.filter(x=>x!==i)}else o.days=[...o.days,i].sort();dirty=true;first();
  /* the first date moves to the next chosen day */
  let d=o.k==='2w'?from:get();while(!o.days.includes(wday(d)))d=addDays(d,1);if(d!==get())set(d);draw();box.querySelector(`[data-d="${i}"]`).focus();box.dispatchEvent(new Event('input',{bubbles:true}))};
 draw();return {text,moved(){from=get();if(live&&!get())o.k='';if(live||dirty)fromDate();if(live)o.start='';draw()},clear(){rule='';from='';dirty=false;o=readRule('',get());draw()}}}

/* ---------- editor ---------- */
const sel=(id,arr,v,blank)=>`<select id="${id}">${blank?'<option value=""></option>':''}${arr.map(a=>`<option${a===v?' selected':''}>${esc(a)}</option>`).join('')}${v&&!arr.includes(v)?`<option selected>${esc(v)}</option>`:''}</select>`;
const diff=(a,b)=>{const x=taskToRow(a),y=taskToRow(b),o={};y.forEach((v,i)=>{if(v!==x[i])o[COL[i]]=v});return o};
function openEditor(t,pre){const isNew=!t;t=t||{row:null,task:'',status:'To do',priority:'P4',due:'',project:'Inbox',area:'',labels:'',source:'Manual',repeat:'',est:'',link:'',details:'',created:'',completed:'',...(pre||{})};
 const projects=[...new Set(S.tasks.map(x=>x.project).filter(Boolean))];
 const link=t.link&&/^https:\/\//.test(t.link);
 sheet(`<div class="row eh"><h2 class="grow">${isNew?'New task':'Edit task'}</h2>${isNew?'':'<button class="mb" id="eDots" aria-label="More actions" aria-expanded="false">⋮</button>'}</div>
 ${isNew?'':'<div class="menu hide" id="eActs"><button id="eDupl">Duplicate</button><button id="eCancelTask">Cancel task</button></div>'}
 <div class="fgrid two">
 <label class="f full">Task<textarea id="eTask" rows="2">${esc(t.task)}</textarea></label>
 <label class="f">Date<input type="date" id="eDate" value="${esc(dD(t))}"></label><label class="f">Time<input type="time" id="eTime" value="${esc(dT(t))}"></label>
 <div class="f full"><span id="ePriL">Priority</span><div class="pris" role="group" aria-labelledby="ePriL">${PRIS.map(p=>`<button type="button" data-pri="${p}" class="${p}" aria-pressed="${p===(t.priority||'P4')}">${p}</button>`).join('')}</div><input type="hidden" id="ePri" value="${esc(t.priority||'P4')}"></div>
 <label class="f full">Details<textarea id="eDet" rows="3" placeholder="Add details">${esc(t.details)}</textarea></label></div>
 ${link?`<p class="small" style="margin:8px 0 0"><a href="${esc(t.link)}" target="_blank" rel="noopener">Open link</a></p>`:''}
 <details class="tfold" id="eMore"${t.repeat?' open':''}><summary>More options<span class="n sum" id="eSum"></span></summary><div class="fgrid two">
 <label class="f">Area${sel('eArea',AREAS,t.area,1)}</label><label class="f">Label${sel('eLab',LABELS,t.labels,1)}</label>
 <label class="f">Project<input type="text" id="eProj" list="projList" value="${esc(t.project)}"><datalist id="projList">${projects.map(p=>`<option value="${esc(p)}">`).join('')}</datalist></label><label class="f">Status${sel('eStatus',STATUSES,t.status)}</label>
 ${isShop(t)?`<input type="hidden" id="eRep" value="${esc(t.repeat)}">`:`<div class="f full">Repeat<div class="rep" id="eRepBox"></div><input type="hidden" id="eRep" value="${esc(t.repeat)}"></div>`}
 <label class="f">Estimate (min)<input type="number" id="eEst" value="${esc(t.est)}"></label><label class="f">Link<input type="url" id="eLink" value="${esc(t.link)}"></label>
 <label class="f">Source${sel('eSrc',SOURCES,t.source,1)}</label><label class="f">Created on<input type="text" id="eCr" value="${esc(isNew?qNow():t.created)}"></label>
 <label class="f full">Completed on<input type="text" id="eCo" value="${esc(t.completed)}" placeholder="YYYY-MM-DD HH:MM"></label></div></details>
 <div class="row" style="margin-top:14px"><span class="grow"></span><button class="btn" data-close>Close</button><button class="btn pri" id="eSave">${isNew?'Add task':'Save'}</button></div>`);
 $$('#sheet [data-pri]').forEach(b=>b.onclick=()=>{$('#ePri').value=b.dataset.pri;$$('#sheet [data-pri]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))});
 if($('#eRepBox')){const rp=repPicker($('#eRepBox'),{rule:t.repeat,get:()=>$('#eDate').value,set:d=>{$('#eDate').value=d},ends:true,live:isNew}),put=()=>{$('#eRep').value=rp.text()};$('#eRepBox').addEventListener('input',put);$('#eDate').addEventListener('input',()=>{rp.moved();put();sum()})}
 const sum=()=>{const pj=$('#eProj').value.trim(),st=$('#eStatus').value;$('#eSum').textContent=[$('#eArea').value,$('#eLab').value,pj==='Inbox'?'':pj,st==='To do'?'':st,$('#eRep').value.trim()?'repeats':''].filter(Boolean).join(' · ')};sum();$('#eMore').addEventListener('input',sum);
 if(!isNew)$('#eDots').onclick=()=>$('#eDots').setAttribute('aria-expanded',String(!$('#eActs').classList.toggle('hide')));
 const read=()=>{const n={...t,task:$('#eTask').value.trim(),status:$('#eStatus').value,priority:$('#ePri').value,due:$('#eDate').value?($('#eDate').value+($('#eTime').value?' '+$('#eTime').value:'')):'',area:$('#eArea').value,labels:$('#eLab').value,project:$('#eProj').value.trim(),source:$('#eSrc').value,repeat:$('#eRep').value.trim(),est:$('#eEst').value,link:$('#eLink').value.trim(),details:$('#eDet').value.trim()};n.created=$('#eCr').value.trim();n.completed=$('#eCo').value.trim();if(n.status==='Done'&&!n.completed)n.completed=qNow();return n};
 $('#eSave').onclick=async()=>{const n=read();if(!n.task){toast('Write the task first',{err:1});return}const b=$('#eSave');b.disabled=true;
  try{if(isNew){const d=findDup(n);if(d&&!S.dupDone[n.task]){S.dupDone[n.task]=1;b.disabled=false;toast(`Looks like a duplicate of “${d.task}”. Tap Add again to add anyway.`,{err:1});return}n.created=n.created||qNow();await appendRows([n]);toast(`Added · ${n.task}${n.due?' · '+n.due:''} · ${n.priority}`)}
   else{const prev={...t},set=diff(prev,n);if(Object.keys(set).length)commit([editOp(prev,set)]);const t2={...n};toast(`Saved · ${n.task}`,{undo:()=>{const u=diff(t2,prev);if(Object.keys(u).length)commit([editOp(t2,u)])}})}
   closeSheet()}catch(e){b.disabled=false;toast(errText(e),{err:1})}};
 if(!isNew){$('#eCancelTask').onclick=async()=>{const n={...t,status:'Done',completed:qNow(),details:(t.details?t.details+' · ':'')+'Cancelled'};try{commit([editOp(t,diff(t,n))]);closeSheet();toast('Cancelled (kept in history)')}catch(e){toast(errText(e),{err:1})}};
  $('#eDupl').onclick=()=>{const n=read();closeSheet();openEditor(null,{task:n.task,priority:n.priority,area:n.area,labels:n.labels,project:n.project,details:n.details})}}
 if(isNew)setTimeout(()=>$('#eTask').focus(),50)}
const sheetVals=()=>J($$('#sheet input,#sheet select,#sheet textarea').map(x=>x.value));let sheet0='';
function sheet(html){$('#sheet').innerHTML=html;$('#ov').classList.remove('hide');sheet0=sheetVals();$$('#sheet [data-close]').forEach(b=>b.onclick=closeSheet)}
/* the menu of one item, opened by its ⋮ button or by press and hold (right-click on a computer). Items: [label, action, 'del' to ask twice, 'stay' to keep the menu open, or 'ns' when the tap must not start a sign-in] */
const MB=(k,v)=>`<button class="mb" data-m="${k}" data-mv="${esc(v)}" aria-label="More options">⋮</button>`;
function menu(title,items,note=''){sheet(`<h2 class="mt">${esc(title)}</h2><div class="menu">${items.map(([l,,d],i)=>`<button data-mi="${i}"${d==='del'?' class="del"':d?' data-ns':''}>${esc(l)}</button>`).join('')}</div>${note?`<p class="small muted">${esc(note)}</p>`:''}<div class="row" style="margin-top:12px"><span class="grow"></span><button class="btn" data-close>Close</button></div>`);
 $$('#sheet [data-mi]').forEach(b=>b.onclick=()=>{const [,f,d]=items[+b.dataset.mi];if(d==='del'&&b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Tap again to '+b.textContent.toLowerCase();return}if(d==='stay'){f();return}closeSheet();f()})}
const copyText=(t,done='Copied')=>{if(!t){toast('Nothing to copy');return}navigator.clipboard.writeText(t).then(()=>toast(done),()=>toast('Tap Copy to finish',{act:['Copy',()=>navigator.clipboard.writeText(t).then(()=>toast(done),()=>toast('Copying did not work here.',{err:1}))]}))};
const MENUS={
 task(row){const t=S.tasks.find(x=>x.row==row);if(!t)return;const shop=isShop(t),tm=addDays(qToday(),1),it=[];
  if(isOpen(t)){it.push([shop?'Bought':'Done',()=>complete(t)]);
   if(!shop&&dD(t)!==tm)it.push(['Move to tomorrow',()=>{const due=tm+(dT(t)?' '+dT(t):'');try{commit([editOp(t,{D:due})]);toast(`Moved to tomorrow · ${t.task}`,{undo:()=>commit([editOp(t,{D:t.due})])})}catch(e){toast(errText(e),{err:1})}}])}
  else it.push(shop?['Buy again',()=>shopAgain([t])]:['Reopen',()=>reopen(t)]);
  it.push(['Edit',()=>openEditor(t)]);menu(t.task,it)},
 note(i){const p=S.notes?.paras[+i];if(!p)return;const txt=showT(p.text).trim(),first=txt.split(NL)[0].trim();
  menu(first||'Note',[['Edit',()=>{const k=S.notes.paras.map((x,j)=>[x,j]).filter(([x])=>x.text===p.text).sort(([x],[y])=>Math.abs(x.start-p.start)-Math.abs(y.start-p.start))[0]?.[1];if(k>=0)editNote(k)}],
   ['Copy',()=>copyText(txt),'ns'],...(navigator.share?[['Share',()=>navigator.share({text:txt}).catch(e=>{if(e?.name!=='AbortError')toast('Sharing did not work here. Use Copy instead.',{err:1})}),'ns']]:[]),
   ['Delete',async()=>{try{await delPara(NOTES,p);toast('Note deleted')}catch(e){toast(errText(e),{err:1})}loadNotes()},'del']])},
 long(id){const f=(S.longFiles||[]).find(x=>x.id===id),own=!!f?.isAppAuthorized,it=[];if(own)it.push(['Rename',()=>renameLong(f)]);
  it.push(['Copy text',async()=>{try{copyText(String((await call(GDR,'read_file_content',{fileId:id}))?.fileContent||'').replace(/^\uFEFF/,'').replace(/\r\n/g,NL).trim())}catch(e){toast(errText(e),{err:1})}}],['Quick fix here',()=>quickFix(id)]);it.unshift(['Edit in Google Docs',()=>openGdoc(id),'ns']);
  if(own)it.push(['Delete',()=>binLong(f),'del']);
  menu(f?.title||$('#longTitle').textContent||'Long note',it,own?'':"This note wasn't made in this app, so rename or delete it in Google Drive.")},
 photo(m){const n=+m,x=padGet(P.id)?.photos.find(y=>y.n===n);if(!x)return;menu(capLine(x.cap).slice(0,60)||'Photo',[['Open',()=>viewPhoto(n)],['Move up',()=>movePhoto(n,-1),'stay'],['Move down',()=>movePhoto(n,1),'stay'],['Crop or rotate',()=>cropPhoto(n),'ns'],...(navigator.share?[['Share',()=>sharePhoto(n),'ns']]:[]),['Remove',()=>removePhoto(n),'ns']])},
 pad(id){const p=padGet(id);if(!p)return;if(P.id!==id)openPad(id);const it=[];
  if(!padEmpty(p)){it.push(['Copy',padCopy,'ns']);if(navigator.share)it.push(['Share',padShare,'ns']);
   if(padText(p))it.push(['Save as quick note',()=>{toNoteBox(padText(p));toast(p.photos.length?'Text only: photos stay in the pad. Check it, then tap Save note':'Check it, then tap Save note')}])}
  it.push(['Clear',padClear]);menu(padTitle(p).slice(0,60),it)}};
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-m]');if(b)MENUS[b.dataset.m](b.dataset.mv||P.id)});
/* press and hold: the item's own ⋮ button says which menu; the tap that ends the hold does nothing.
   Timed here because browsers differ in what they report for a long press */
const holdEl=t=>{const el=t instanceof Element&&!t.closest('input,textarea,.mb')&&t.closest('.t,.si,.note,.lrow,.pin,#pTabs [data-pad]');return el&&(el.dataset.pad||el.dataset.h||el.querySelector('[data-m]'))?el:null};
const holdMenu=el=>{getSelection()?.removeAllRanges();if(el.dataset.h){MENUS[el.dataset.h](el.dataset.hv);return}const b=el.querySelector('[data-m]');b?MENUS[b.dataset.m](b.dataset.mv):MENUS.pad(el.dataset.pad)};
let held=false,hold=null;const holdOff=()=>{clearTimeout(hold?.t);hold=null};
document.addEventListener('pointerdown',e=>{holdOff();held=false;if(e.pointerType==='mouse'||!e.isPrimary)return;const el=holdEl(e.target);if(!el)return;
 hold={x:e.clientX,y:e.clientY,t:setTimeout(()=>{hold=null;if(!el.isConnected||!$('#ov').classList.contains('hide'))return;held=true;holdMenu(el)},500)}},true);
document.addEventListener('pointermove',e=>{if(hold&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>10)holdOff()},true);
for(const n of ['pointerup','pointercancel','scroll'])document.addEventListener(n,holdOff,true);
document.addEventListener('contextmenu',e=>{if(held){e.preventDefault();return}const el=holdEl(e.target);if(!el)return;e.preventDefault();if(!hold)holdMenu(el)});
document.addEventListener('click',e=>{if(held){held=false;e.preventDefault();e.stopPropagation()}},true);
function closeSheet(){$('#ov').classList.add('hide');$('#sheet').innerHTML=''}
$('#ov').addEventListener('click',e=>{if(e.target.id==='ov')closeSheet()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#ov').classList.contains('hide'))closeSheet()});

/* ---------- add box: the text is the task title, exactly as typed. Date, time, repeat and priority are chosen below it ---------- */
const nlRep=repPicker($('#nlRep'),{get:()=>$('#nlDate').value,set:d=>{$('#nlDate').value=d;nlUI()},live:true});
const nlSet=()=>!!($('#nlDate').value||$('#nlTime').value||$('#nlPri').value!=='P4'||nlRep.text());
function nlUI(){const d=$('#nlDate').value,td=qToday();$$('#nlOpts [data-day]').forEach(b=>b.setAttribute('aria-pressed',String(d===addDays(td,+b.dataset.day))));$('#nlClear').classList.toggle('hide',!nlSet())}
function nlOpen(on){$('#nlOpts').classList.toggle('hide',!on)}
function nlReset(){$('#nlDate').value='';$('#nlTime').value='';$('#nlPri').value='P4';nlRep.clear();nlUI()}
async function addTyped(text){const due=$('#nlDate').value?$('#nlDate').value+($('#nlTime').value?' '+$('#nlTime').value:''):'',adds=[];
 for(const l of text.split('\n').map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean)){const t={task:cap(l),status:'To do',priority:$('#nlPri').value,due,project:'Inbox',area:'',labels:'',source:'Manual',repeat:nlRep.text(),est:'',link:'',details:'',created:qNow(),completed:''};
  const d=findDup(t);if(d&&!S.dupDone[t.task]){S.dupDone[t.task]=1;toast(`Looks like a duplicate of “${d.task}”. Tap Add again to add anyway.`,{err:1});return}adds.push(t)}
 if(!adds.length)return;
 try{await appendRows(adds)}catch(e){toast(errText(e),{err:1});return}
 $('#nlText').value='';nlReset();grow();keepDrafts();const a=adds[0],one=adds.length===1,last=S.tasks[S.tasks.length-1];
 toast(one?`Added · ${a.task}${a.due?' · '+dayLbl(a.due.slice(0,10))+a.due.slice(10):''}${a.repeat?' · repeats':''}${a.priority!=='P4'?' · '+a.priority:''}`:`${adds.length} added`,one?{act:['Edit',()=>openEditor(S.tasks.find(t=>t.row===(KEY[last.row]||last.row))||last)]}:{})}
$('#nlGo').onclick=()=>{const v=$('#nlText').value;if(v.trim())addTyped(v);else openEditor(null)};
$('#nlText').addEventListener('focus',()=>nlOpen(true));
$('#nlDate').addEventListener('input',()=>{if(!$('#nlDate').value)$('#nlTime').value='';nlRep.moved();nlUI()});
$('#nlTime').addEventListener('input',()=>{const t=$('#nlTime').value;if(t&&!$('#nlDate').value){$('#nlDate').value=t>qNow().slice(11)?qToday():addDays(qToday(),1);nlRep.moved()}nlUI()});
$('#nlPri').addEventListener('input',nlUI);$('#nlRep').addEventListener('input',nlUI);$('#nlClear').onclick=nlReset;
$('#nlOpts').addEventListener('click',e=>{const b=e.target.closest('[data-day]');if(!b)return;const d=addDays(qToday(),+b.dataset.day);$('#nlDate').value=$('#nlDate').value===d&&!nlRep.text()?'':d;$('#nlDate').dispatchEvent(new Event('input',{bubbles:true}))});
document.addEventListener('click',e=>{if(e.target.isConnected&&!e.target.closest('#askBox')&&!$('#nlText').value.trim()&&!nlSet())nlOpen(false)});
function grow(){const t=$('#nlText');t.style.height='auto';t.style.height=Math.min(200,Math.max(48,t.scrollHeight+2))+'px'}
$('#nlText').addEventListener('input',grow);
$('#nlText').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();$('#nlGo').click()}});


/* ---------- Google Docs helpers ---------- */
function parseDoc(p){const c=p?.content||p||{},tab=c.tabs?.[0]?.documentTab,body=tab?.body||c.body,out=[];let tn=0,np=0;
 const io=tab?.inlineObjects||c.inlineObjects||{},po=tab?.positionedObjects||c.positionedObjects||{};
 const picOf=(id,o)=>({n:np++,id,alt:String(o?.description||o?.title||'')});
 const picsOf=g=>[...(g.positionedObjectIds||[]).map(id=>picOf(id,po[id]?.positionedObjectProperties?.embeddedObject)),...(g.elements||[]).filter(x=>x.inlineObjectElement).map(x=>picOf(x.inlineObjectElement.inlineObjectId,io[x.inlineObjectElement.inlineObjectId]?.inlineObjectProperties?.embeddedObject))];
 const walk=(arr,tb)=>{for(const el of arr||[]){if(el.paragraph){const text=(el.paragraph.elements||[]).map(x=>x.textRun?.content||'').join('');out.push({start:el.startIndex??1,end:el.endIndex,text:text.replace(/\n$/,''),style:el.paragraph.paragraphStyle?.namedStyleType||'NORMAL_TEXT',bullet:!!el.paragraph.bullet,tb,pics:picsOf(el.paragraph)})}else if(el.table){const T={n:++tn};(el.table.tableRows||[]).forEach((r,ri)=>(r.tableCells||[]).forEach((cell,ci)=>walk(cell.content,{t:T.n,r:ri,c:ci})))}}};
 walk(body?.content,false);const last=out.filter(x=>!x.tb).pop();if(last)last.last=true;return {paras:out,title:c.title||'',npic:np,tabs:c.tabs?.length||1}}
async function readDoc(id){return parseDoc(await call(GD,'read_doc',{documentId:id}))}
async function docUpdate(id,requests){return call(GD,'update_doc',{documentId:id,requests})}
const nPics=p=>p.pics?.length||0,noPic=p=>{if(nPics(p))throw {code:'has_pic'}};
function locate(doc,old){const c=doc.paras.filter(p=>p.text===old.text&&p.style===old.style&&nPics(p)===nPics(old));if(!c.length)throw {code:'changed'};return c.sort((a,b)=>Math.abs(a.start-old.start)-Math.abs(b.start-old.start))[0]}
async function editPara(id,old,text){noPic(old);const d=await readDoc(id),p=locate(d,old),req=[];if(p.end-1>p.start)req.push({deleteContentRange:{range:{startIndex:p.start,endIndex:p.end-1}}});if(text)req.push({insertText:{location:{index:p.start},text}});if(req.length)await docUpdate(id,req)}
async function addAfter(id,old,text){const d=await readDoc(id),p=locate(d,old),t='\n'+text,s=p.end,e=p.end+t.length;const req=[{insertText:{location:{index:p.end-1},text:t}}];if(/HEADING|TITLE/.test(p.style))req.push({updateParagraphStyle:{range:{startIndex:s,endIndex:e},paragraphStyle:{namedStyleType:'NORMAL_TEXT'},fields:'namedStyleType'}},{updateTextStyle:{range:{startIndex:s,endIndex:e-1},textStyle:{bold:false},fields:'bold'}});await docUpdate(id,req)}
async function delPara(id,old){noPic(old);const d=await readDoc(id),p=locate(d,old);const r=p.last?{startIndex:p.start-1,endIndex:p.end-1}:{startIndex:p.start,endIndex:p.end};await docUpdate(id,[{deleteContentRange:{range:r}}])}
/* ---------- pictures: Google's image links can't load in this app, so they come from a Word export of the doc ---------- */
const PX={cache:new Map()},IMGT={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',bmp:'image/bmp'},DOCX='application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const gdoc=id=>`https://docs.google.com/document/d/${id}/edit`;
function findZip(v){if(typeof v==='string'){const t=v.trim();if(t.startsWith('UEsD'))return t;if(t[0]==='{'||t[0]==='['){try{return findZip(JSON.parse(t))}catch{}}return null}if(v&&typeof v==='object')for(const x of Object.values(v)){const f=findZip(x);if(f)return f}return null}
async function exportDocx(id){const r=await mcp.callTool(GDR,'download_file_content',{fileId:id,exportMimeType:DOCX},{cache:false}),b=findZip(r);if(!b)throw {code:'no_file',server:GDR,message:'the export came back without the file'};
 const s=atob(b.replace(/\s+/g,'').replace(/-/g,'+').replace(/_/g,'/')),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return unzip(u)}
function unzip(u){const v=new DataView(u.buffer),td=new TextDecoder();let e=u.length-22;while(e>=0&&v.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw {code:'no_file',message:'unreadable export'};
 const m=new Map();let o=v.getUint32(e+16,true);for(let n=v.getUint16(e+10,true);n>0;n--){const nl=v.getUint16(o+28,true);m.set(td.decode(u.subarray(o+46,o+46+nl)),{how:v.getUint16(o+10,true),size:v.getUint32(o+20,true),at:v.getUint32(o+42,true)});o+=46+nl+v.getUint16(o+30,true)+v.getUint16(o+32,true)}
 return async(name,type)=>{const f=m.get(name);if(!f)return null;const a=f.at+30+v.getUint16(f.at+26,true)+v.getUint16(f.at+28,true),raw=new Blob([u.subarray(a,a+f.size)]);const rs=f.how?raw.stream().pipeThrough(new DecompressionStream('deflate-raw')):raw.stream();return new Blob([await new Response(rs).arrayBuffer()],{type})}}
async function docxParts(id){const get=await exportDocx(id),xml=async n=>{const b=await get(n);return b?new DOMParser().parseFromString(await b.text(),'application/xml'):null},x=await xml('word/document.xml'),rl=await xml('word/_rels/document.xml.rels');if(!x)throw {code:'no_file',message:'unreadable export'};
 const rels={};if(rl)for(const e of rl.getElementsByTagName('Relationship'))rels[e.getAttribute('Id')]=e.getAttribute('Target');
 /* one entry per picture, in reading order; a drawing and its fallback copy count once */
 const seen=new Set(),pics=[];for(const d of [...x.getElementsByTagNameNS('*','drawing'),]){let k=d;for(let q=d.parentNode;q;q=q.parentNode)if(q.localName==='AlternateContent')k=q;if(seen.has(k))continue;seen.add(k);const b=k.getElementsByTagNameNS('*','blip')[0],pr=k.getElementsByTagNameNS('*','docPr')[0];
  pics.push({node:d,alt:pr?.getAttribute('descr')||'',rid:b?(b.getAttribute('r:embed')||''):''})}
 const url=async p=>{const t=rels[p.rid]||'',ty=IMGT[t.split('.').pop().toLowerCase()];if(!ty)return '';const b=await get('word/'+t.replace(/^\/?(word\/)?/,''),ty);return b?URL.createObjectURL(b):''};
 return {x,pics,urls:await Promise.all(pics.map(url))}}
const picKey=doc=>doc.paras.flatMap(p=>(p.pics||[]).map(x=>x.id)).join('|');
function docPics(id,doc){const k=picKey(doc),c=PX.cache.get(id);if(c&&c.k===k)return c.p;
 const p=docxParts(id).then(r=>{const n=r.urls.length;if(doc.tabs>1?n<doc.npic:n!==doc.npic){r.urls.forEach(u=>u&&URL.revokeObjectURL(u));throw {code:'pic_count'}}return r.urls});
 PX.cache.set(id,{k,p});p.catch(()=>{if(PX.cache.get(id)?.p===p)PX.cache.delete(id)});return p}
const picHTML=(p,id)=>(p.pics||[]).map(x=>`<div class="pic" data-pic="${x.n}" data-alt="${esc(x.alt)}"><div class="ph"><span>Picture${x.alt?': '+esc(x.alt):''}</span><span class="pst">Loading…</span><a href="${gdoc(esc(id))}" target="_blank" rel="noopener">Open in Google Docs</a></div></div>`).join('');
function fillPics(box,id,doc){if(!doc.npic)return;const tok=box._pt={},els=()=>[...box.querySelectorAll('[data-pic]')];if(!els().length)return;
 (doc.urls?Promise.resolve(doc.urls):docPics(id,doc)).then(us=>{if(box._pt!==tok)return;for(const el of els()){const u=us[+el.dataset.pic],st=el.querySelector('.pst');if(!u){if(st)st.textContent="This picture type can't be shown here.";continue}
   const b=document.createElement('button'),im=new Image();b.type='button';b.setAttribute('aria-label','Enlarge picture'+(el.dataset.alt?': '+el.dataset.alt:''));im.alt=el.dataset.alt||'Picture';im.onload=()=>{if(box._pt===tok)el.replaceChildren(b)};im.onerror=()=>{if(st)st.textContent="This picture can't be shown here."};im.src=u;b.append(im);
   b.onclick=ev=>{ev.stopPropagation();sheet(`<div class="zoomw"></div><div class="row" style="margin-top:12px"><span class="grow small muted">${esc(el.dataset.alt)}</span><button class="btn pri" data-close>Close</button></div>`);const z=new Image();z.alt=im.alt;z.src=u;$('#sheet .zoomw').append(z)}}})
 .catch(e=>{if(box._pt!==tok)return;const t=e?.code==='pic_count'?"Couldn't match this doc's pictures safely.":e?.code==='response_too_large'?'The pictures are too large to load here.':errText(e?.code?e:{message:e?.message});els().forEach(el=>{const st=el.querySelector('.pst');if(st)st.textContent=t})})}
/* read-only copy of a doc built from the Word export, for docs too large to read the normal way */
async function docxDoc(id){const r=await docxParts(id),out=[],tbls=new Map();let n=0;const up=(e,t)=>{for(let q=e.parentNode;q;q=q.parentNode)if(q.localName===t)return q;return null};
 for(const e of r.x.getElementsByTagNameNS('*','p')){if(e.prefix!=='w'||up(e,'txbxContent')||up(e,'Fallback'))continue;const st=e.getElementsByTagNameNS('*','pStyle')[0]?.getAttribute('w:val')||'';let text='';
  for(const q of e.getElementsByTagNameNS('*','*')){if(q.prefix!=='w')continue;if(q.localName==='t')text+=q.textContent;else if(q.localName==='br')text+=VT;else if(q.localName==='tab'&&q.parentNode.localName==='r')text+=' '}
  const pics=r.pics.map((p,i)=>({p,i})).filter(({p})=>up(p.node,'p')===e).map(({p,i})=>({n:i,id:'x'+i,alt:p.alt}));n+=pics.length;
  const tc=up(e,'tc'),tr=tc&&tc.parentNode,tb=tr&&up(tr,'tbl');if(tb&&!tbls.has(tb))tbls.set(tb,tbls.size+1);const idx=(q,t)=>[...q.parentNode.childNodes].filter(y=>y.localName===t).indexOf(q);
  out.push({text,style:/^Heading\d$/.test(st)?'HEADING_'+st.slice(7):st==='Title'?'TITLE':'NORMAL_TEXT',bullet:!!e.getElementsByTagNameNS('*','numPr').length,tb:tb?{t:tbls.get(tb),r:idx(tr,'tr'),c:idx(tc,'tc')}:false,pics})}
 return {paras:out,title:'',npic:n,tabs:1,urls:r.urls,ro:true}}
const pcls=p=>p.tb?'tb':p.style==='TITLE'?'title':p.style.startsWith('HEADING_')?'h'+p.style.slice(8):p.bullet?'b':'';
const VT=String.fromCharCode(11),showT=t=>String(t).split(VT).join(NL),saveT=t=>String(t).split(NL).join(VT);
function renderDocInto(box,id,doc,q,reload,opt={}){const qq=(q||'').toLowerCase(),P=doc.paras,H=p=>/HEADING|TITLE/.test(p.style);
 const fi=P.findIndex(p=>p.text.trim()),hideI=opt.docs&&fi>=0&&!H(P[fi])&&!P[fi].tb?fi:-1;
 const cellTxt=(t,r,c)=>P.filter(x=>x.tb&&x.tb.t===t&&x.tb.r===r&&x.tb.c===c).map(x=>showT(x.text)).join(' ').trim();
 let html='';
 for(let i=0;i<P.length;i++){const p=P[i];if(i===hideI)continue;
  if(opt.docs&&p.tb){const {t,r}=p.tb;let j=i;while(j+1<P.length&&P[j+1].tb&&P[j+1].tb.t===t&&P[j+1].tb.r===r)j++;
   if(r>0){const cells=[];for(let k=i;k<=j;k++){const c=P[k].tb.c;if(!cells.some(x=>x.c===c))cells.push({c,i:k})}
    const head=c=>cellTxt(t,0,c),rowTxt=cells.map(x=>cellTxt(t,r,x.c)).join(' ');
    if(!qq||rowTxt.toLowerCase().includes(qq)){const [k0,...rest]=cells;
     html+=`<div class="para trow"><span class="tk" data-p="${k0.i}">${esc(cellTxt(t,r,k0.c))||'…'}</span>${rest.map(x=>`<span class="tv" data-p="${x.i}">${rest.length>1&&head(x.c)?`<span class="th">${esc(head(x.c))}:</span> `:''}${esc(cellTxt(t,r,x.c))||'<span class="muted">tap to add</span>'}</span>`).join('')}</div>`}}
   i=j;continue}
  if(!opt.docs&&p.tb){const t=p.tb.t;let j=i;while(j+1<P.length&&P[j+1].tb&&P[j+1].tb.t===t)j++;
   const rows={};for(let k=i;k<=j;k++){const {r,c}=P[k].tb;rows[r]=rows[r]||{};if(!rows[r][c])rows[r][c]={i:k,tx:[],px:''};const w=rows[r][c];w.px+=picHTML(P[k],id);if(nPics(P[w.i])&&!nPics(P[k]))w.i=k;w.tx.push(showT(P[k].text))}
   const rk=Object.keys(rows).map(Number).sort((a,b)=>a-b);
   const trs=rk.map(r=>{const cs=Object.keys(rows[r]).map(Number).sort((a,b)=>a-b),txt=cs.map(c=>rows[r][c].tx.join(' ')).join(' '),head=r===rk[0]&&rk.length>1;if(qq&&!head&&!txt.toLowerCase().includes(qq))return '';const tag=head?'th':'td';return '<tr>'+cs.map(c=>`<${tag} data-p="${rows[r][c].i}">${esc(rows[r][c].tx.join(NL).trim())}${rows[r][c].px}</${tag}>`).join('')+'</tr>'}).join('');
   html+=`<div class="dtw"><table class="dt">${trs}</table></div>`;i=j;continue}
  if(qq&&!(p.text+' '+(p.pics||[]).map(x=>x.alt).join(' ')).toLowerCase().includes(qq))continue;
  if(nPics(p)){html+=(p.text.trim()?`<div class="para ${pcls(p)} lock">${esc(showT(p.text))}</div>`:'')+picHTML(p,id);continue}
  const lock=doc.ro||opt.read||(opt.docs&&H(p)),meta=opt.read&&i===fi&&!H(p)&&!p.bullet&&p.text.includes(' · ');
  html+=p.text?`<div class="para ${pcls(p)}${lock?' lock':''}${meta?' small muted':''}"${lock?'':` data-p="${i}"`}>${esc(showT(p.text))}</div>`:(qq?'':`<div class="para empty"${lock?'':` data-p="${i}"`}></div>`)}
 box.innerHTML=(doc.ro?'<p class="small muted">Read-only here: this note is too large to edit in the app. Use the Google icon at the top to edit it.</p>':'')+(html||'<div class="empty">Nothing matches.</div>');fillPics(box,id,doc);
 box.onclick=e=>{if(doc.ro||opt.read||e.target.closest('[data-pic]'))return;const el=e.target.closest('[data-p]');if(!el||box.querySelector('.pedit'))return;const p=P[+el.dataset.p];if(opt.docs&&H(p))return;if(nPics(p)){toast(errText({code:'has_pic'}));return}
  const host=el.closest('.trow')||el,cur=showT(p.text);
  const ed=document.createElement('div');ed.className='pedit';ed.innerHTML=`<textarea rows="${Math.min(10,Math.max(2,Math.ceil(cur.length/60)+(cur.split(NL).length-1)))}">${esc(cur)}</textarea>${p.tb?'':'<textarea rows="2" placeholder="New line to add below (optional)" class="addb"></textarea>'}<div class="row">${p.tb?'':'<button class="btn sm" data-a="del">Delete line</button>'}<span class="grow"></span><button class="btn sm" data-a="x">Close</button><button class="btn sm pri" data-a="ok">Save</button></div>`;
  const tw=el.closest('.dtw');if(tw)tw.after(ed);else host.replaceWith(ed);ed.querySelector('textarea').focus();
  ed.onclick=async ev=>{const a=ev.target.closest('[data-a]')?.dataset.a;if(!a)return;ev.stopPropagation();if(a==='x')return reload(false);
   const btns=ed.querySelectorAll('button');btns.forEach(b=>b.disabled=true);
   try{if(a==='del'){if(ev.target.dataset.sure!=='1'){ev.target.dataset.sure='1';ev.target.textContent='Tap again to delete';btns.forEach(b=>b.disabled=false);return}await delPara(id,p);toast('Line deleted')}
    else{const nt=saveT(ed.querySelector('textarea').value.replace(/\n+$/,'')),add=(ed.querySelector('.addb')?.value||'').trim();if(nt!==p.text)await editPara(id,p,nt);if(add){const d2=await readDoc(id);const p2=nt!==p.text?d2.paras.filter(x=>x.text===nt).sort((x,y)=>Math.abs(x.start-p.start)-Math.abs(y.start-p.start))[0]:locate(d2,p);if(p2)await addAfter(id,p2,add)}toast('Saved to Google Docs')}
    reload(true)}catch(err){toast(errText(err),{err:1});reload(true)}}}}

/* ---------- Notes ---------- */
async function loadNotes(){const box=$('#notesList');
 try{S.notes=await readDoc(NOTES);renderNotes()}catch(e){box.innerHTML=`<div class="empty">${esc(errText(e))}</div>`}}
function renderNotes(){const d=S.notes;if(!d)return;$('#noteDate').textContent=lbl(qToday());const q=($('#nq').value||'').toLowerCase();let html='',cur=null,items=[];
 const flush=()=>{const vis=items.filter(({p})=>!q||p.text.toLowerCase().includes(q)||(cur&&cur.text.toLowerCase().includes(q)));if(cur&&vis.length)html+=vis.map(({p,i})=>`<div class="note" data-n="${i}"><div><p>${esc(showT(p.text))}</p><div class="ndate">${esc(cur.text)}</div></div>${MB('note',i)}</div>`).join('')};
 d.paras.forEach((p,i)=>{if(/HEADING/.test(p.style)){flush();cur=p;items=[]}else if(cur&&p.text.trim())items.push({p,i})});flush();
 $('#notesList').innerHTML=html||'<div class="empty">No notes yet.</div>'}
function editNote(i){const p=S.notes.paras[i],el=$(`#notesList [data-n="${i}"]`);if(!p||!el)return;
 el.innerHTML=`<div class="ed"><textarea rows="${Math.min(12,Math.max(3,showT(p.text).split(NL).length+1))}">${esc(showT(p.text))}</textarea><div class="row"><button class="btn sm" data-a="del">Delete</button><span class="grow"></span><button class="btn sm" data-a="x">Close</button><button class="btn sm pri" data-a="ok">Save</button></div></div>`;
 el.querySelector('textarea').focus();
 el.onclick=async ev=>{const a=ev.target.closest('[data-a]')?.dataset.a;if(!a)return;if(a==='x')return renderNotes();const bs=el.querySelectorAll('button');
  if(a==='del'&&ev.target.dataset.sure!=='1'){ev.target.dataset.sure='1';ev.target.textContent='Tap again to delete';return}bs.forEach(x=>x.disabled=true);
  try{if(a==='del'){await delPara(NOTES,p);toast('Note deleted')}else{const v=el.querySelector('textarea').value,nt=v===showT(p.text)?p.text:noteBody(v);if(nt!==p.text)await editPara(NOTES,p,nt);toast('Note saved')}await loadNotes()}catch(err){toast(errText(err),{err:1});loadNotes()}}}
$('#nq').addEventListener('input',renderNotes);
const NL=String.fromCharCode(10);
function isDay(p){return /HEADING/.test(p.style)&&/^[0-9]{1,2} [A-Z][a-z]{2} [0-9]{4}$/.test(p.text.trim())}
/* a blank line starts a new note; single line breaks stay inside the note */
const noteBody=text=>String(text).replace(/\r\n?/g,NL).split(/\n[^\S\n]*\n\s*/).map(n=>saveT(n.split(NL).map(l=>l.trimEnd()).join(NL).trim())).filter(Boolean).join(NL);
async function addNote(text){return appendDay(NOTES,text)}
async function appendDay(DOC,text){const body=noteBody(text);if(!body)return;const label=lbl(qToday());
 const d=await readDoc(DOC),hi=d.paras.findIndex(isDay),head=d.paras[hi];let req;
 if(head&&head.text.trim()===label){let ni=d.paras.findIndex((p,k)=>k>hi&&isDay(p));if(ni<0)ni=d.paras.length;let ei=d.paras.findIndex((p,k)=>k>hi&&k<ni&&/HEADING/.test(p.style));if(ei<0)ei=ni;let nb=null;for(let k=ei-1;k>hi;k--){if(d.paras[k].text.trim()&&!d.paras[k].tb){nb=d.paras[k];break}}
  if(nb&&nb.bullet&&!/HEADING/.test(nb.style))req=[{insertText:{location:{index:nb.end-1},text:NL+body}}];
  else{const t='\n'+body,s=head.end;req=[{insertText:{location:{index:head.end-1},text:t}},{updateParagraphStyle:{range:{startIndex:s,endIndex:s+t.length},paragraphStyle:{namedStyleType:'NORMAL_TEXT'},fields:'namedStyleType'}},{updateTextStyle:{range:{startIndex:s,endIndex:s+t.length-1},textStyle:{bold:false},fields:'bold'}},{createParagraphBullets:{range:{startIndex:s+1,endIndex:s+t.length},bulletPreset:'BULLET_DISC_CIRCLE_SQUARE'}}]}}
 else{const intro=hi>0?d.paras[hi-1]:d.paras[0];const t='\n'+label+'\n'+body,s=intro.end,he=s+label.length+1;
  req=[{insertText:{location:{index:intro.end-1},text:t}},{updateParagraphStyle:{range:{startIndex:s,endIndex:he},paragraphStyle:{namedStyleType:'HEADING_2'},fields:'namedStyleType'}},{updateTextStyle:{range:{startIndex:s,endIndex:he-1},textStyle:{bold:true},fields:'bold'}},{createParagraphBullets:{range:{startIndex:he,endIndex:s+t.length},bulletPreset:'BULLET_DISC_CIRCLE_SQUARE'}}]}
 await docUpdate(DOC,req)}
$('#saveNote').onclick=async()=>{const ta=$('#noteText'),raw=ta.value,txt=raw.trim(),b=$('#saveNote');if(!txt)return ta.focus();b.disabled=true;b.textContent='Saving…';
 try{await addNote(txt);ta.value=ta.value.startsWith(raw)?ta.value.slice(raw.length).trim():ta.value;ss.set(ta.value);toast(`Note saved under ${lbl(qToday())}`);loadNotes()}catch(e){toast(errText(e),{err:1})}finally{b.disabled=false;b.textContent='Save note'}};
$('#noteText').addEventListener('input',e=>ss.set(e.target.value));
$('#noteText').addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();$('#saveNote').click()}});
/* ---------- Docs (permanent notes, about me) ---------- */
function docTabs(){$('#dTabs').innerHTML=Object.entries(DOCS).map(([k,[,l]])=>`<button data-dt="${k}" aria-pressed="${S.docTab===k}">${l}</button>`).join('');0}
async function loadDoc(refetch=true){const k=S.docTab,[id]=DOCS[k],box=$('#docBody');docTabs();
 if(refetch||!S.docs[k]){if(!S.docs[k])box.innerHTML='<div class="empty">Loading…</div>';try{S.docs[k]=await readDoc(id)}catch(e){box.innerHTML=`<div class="empty">${esc(errText(e))}</div>`;return}}
 if(S.docTab===k)renderDocInto(box,id,S.docs[k],$('#dq').value,r=>loadDoc(r),{docs:true})}
$('#dTabs').addEventListener('click',e=>{const b=e.target.closest('[data-dt]');if(b){S.docTab=b.dataset.dt;loadDoc(false)}});
$('#dq').addEventListener('input',()=>loadDoc(false));

/* ---------- Long notes ---------- */
async function loadLong(){const box=$('#longList');const q=$('#lq').value.trim().replace(/'/g,"\\'");if(!S.longFiles)box.innerHTML='<div class="empty">Loading…</div>';const no=S.longNo=(S.longNo||0)+1;
 try{const p=await call(GDR,'search_files',{query:`'${LONG}' in parents and trashed = false`+(q?` and fullText contains '${q}'`:''),excludeContentSnippets:true,pageSize:100,orderBy:q?undefined:'modifiedTime desc'});
  const fs=(p?.files||[]).filter(f=>/document/.test(f.mimeType));if(no!==S.longNo)return;S.longFiles=fs;
  const td=qToday(),wk=addDays(td,-6),ym=td.slice(0,7),day=f=>{const o=qParts(new Date(f.modifiedTime));return `${o.year}-${o.month}-${o.day}`};
  const grp=d=>d>=wk?'Last 7 days':d.slice(0,7)===ym?'Earlier this month':MONL[+d.slice(5,7)-1]+(d.slice(0,4)===td.slice(0,4)?'':' '+d.slice(0,4)),when=d=>d===td?'today':d===addDays(td,-1)?'yesterday':d>=wk?dayLbl(d):d.slice(0,4)===td.slice(0,4)?dm(d):lbl(d);let g='';
  box.innerHTML=fs.length?fs.map(f=>{const d=f.modifiedTime?day(f):td,h=q?'':grp(d),top=h!==g?`<div class="grp">${esc(h)}</div>`:'';g=h;return top+`<div class="lrow"><button class="tb" data-lid="${esc(f.id)}"><span class="tt">${esc(f.title)}</span><span class="small muted">Edited ${esc(when(d))}</span></button>${MB('long',f.id)}</div>`}).join(''):`<div class="empty">${q?'No long note matches.':'No long notes yet.'}</div>`}
 catch(e){box.innerHTML=`<div class="empty">${esc(errText(e))}</div>`}}
async function openLong(id,refetch=true){const f=(S.longFiles||[]).find(x=>x.id===id);if(S.longId!==id){S.longEdit=false;window.scrollTo(0,0)}S.longId=id;$('#longMenu').innerHTML=MB('long',id);longBtn(false);$('#longTop').classList.add('hide');$('#longList').classList.add('hide');$('#longDoc').classList.remove('hide');
 $('#longTitle').textContent=f?.title||'';const box=$('#longBody');
 if(refetch||!S.docs[id]){box.innerHTML='<div class="empty">Loading…</div>';
  try{S.docs[id]=await readDoc(id);$('#longTitle').textContent=S.docs[id].title||f?.title||''}
  catch(e){if(e?.code==='response_too_large'){try{const x=await docxDoc(id);if(S.longId===id)renderDocInto(box,id,x,'',()=>{});return}catch{}}
   try{const r=await call(GDR,'read_file_content',{fileId:id});box.innerHTML=`<p class="small muted">Read-only here (${esc(errText(e))})</p><div class="para" style="cursor:default">${esc(r?.fileContent||'')}</div>`}catch(e2){box.innerHTML=`<div class="empty">${esc(errText(e2))}</div>`}return}}
 if(S.longId!==id)return;longBtn(!S.docs[id].ro);renderDocInto(box,id,S.docs[id],'',r=>openLong(id,r),{read:!S.longEdit})}
/* a long note opens for reading; Edit opens it in Google Docs, and a quick fix makes its lines tappable here */
function longBtn(on){const b=$('#longEdit'),q=on&&S.longEdit;b.textContent=q?'Done':'Edit';b.classList.toggle('pri',!!q);$('#longHint').classList.toggle('hide',!q)}
$('#longEdit').onclick=()=>{if(!S.longEdit){openGdoc(S.longId);return}if($('#longBody .pedit')){toast('Save or close the open line first');return}S.longEdit=false;openLong(S.longId,false)};
async function quickFix(id){if(S.longId!==id||!S.docs[id])await openLong(id);if(S.longId!==id)return;if(!S.docs[id]||S.docs[id].ro){toast('This note can only be edited in Google Docs.');return}S.longEdit=true;openLong(id,false)}
const dmeta=(id,m)=>dget(`${DF}/${id}?fields=id`,{method:'PATCH',body:J(m)});
function renameLong(f){sheet(`<h2>Rename</h2><label class="f">Title<input type="text" id="rnT" value="${esc(f.title)}"></label><div class="row" style="margin-top:12px"><span class="grow"></span><button class="btn" data-close>Cancel</button><button class="btn pri" id="rnGo">Save</button></div>`);const i=$('#rnT');i.focus();
 $('#rnGo').onclick=async()=>{const t=i.value.trim();if(!t){toast('Give it a title',{err:1});return}const b=$('#rnGo');b.disabled=true;try{await dmeta(f.id,{name:t});f.title=t;if(S.docs[f.id])S.docs[f.id].title=t;if(S.longId===f.id)$('#longTitle').textContent=t;closeSheet();toast('Renamed');loadLong()}catch(e){b.disabled=false;toast(errText(e),{err:1})}}}
/* to Drive's bin, where it stays for 30 days */
async function binLong(f){try{await dmeta(f.id,{trashed:true});if(S.longId===f.id)$('#longBack').onclick();delete S.docs[f.id];toast('Moved to Drive\'s bin',{undo:async()=>{try{await dmeta(f.id,{trashed:false});toast('Note restored')}catch(e){toast(errText(e),{err:1})}loadLong()},ms:7000})}catch(e){toast(errText(e),{err:1})}loadLong()}
$('#longList').addEventListener('click',e=>{const b=e.target.closest('[data-lid]');if(b)openLong(b.dataset.lid)});
$('#longBack').onclick=()=>{S.longId=null;S.longEdit=false;$('#longTop').classList.remove('hide');$('#longDoc').classList.add('hide');$('#longList').classList.remove('hide')};
let lqT;$('#lq').addEventListener('input',()=>{clearTimeout(lqT);lqT=setTimeout(loadLong,450)});
/* long notes are Google Docs, written in Google Docs: the app makes the doc and opens it there */
function openGdoc(id){S.longAway=id;const w=window.open(gdoc(id),'_blank');if(w)w.opener=null;return !!w}
$('#newLong').onclick=()=>{const opt=a=>'<option value="">—</option>'+a.map(x=>`<option>${x}</option>`).join('');
 sheet(`<h2>New long note</h2><div class="fgrid two"><label class="f full">Title<input type="text" id="lnT" placeholder="Title"></label>
 <label class="f">Category (optional)<select id="lnC">${opt(['Study','Research','Work','Personal','Family','Other'])}</select></label><label class="f">Type (optional)<select id="lnY">${opt(['Session summary','Journal club','Board review','Guideline','Meeting','Reference','Plan','Other'])}</select></label></div>
 <p class="small muted">The note opens in Google Docs to write.</p>
 <div class="row" style="margin-top:12px"><span class="grow"></span><button class="btn" data-close>Cancel</button><button class="btn pri" id="lnGo">Create</button></div>`);$('#lnT').focus();
 $('#lnGo').onclick=async()=>{const t=$('#lnT').value.trim();if(!t){toast('Give it a title',{err:1});return}const b=$('#lnGo');b.disabled=true;b.textContent='Creating…';
  const meta=[$('#lnC').value,$('#lnY').value,lbl(qToday())].filter(Boolean).join(' · ');
  try{const r=await call(GDR,'create_file',{title:t,parentId:LONG,contentMimeType:'text/markdown',textContent:meta+'\n\n'});if(!r?.id)throw {code:'server_unavailable',server:GDR};
   closeSheet();if(r.outside)toast('Created in My Drive. Move it to your long notes folder to see it here.',{ms:7000});
   /* a slow connection can make the browser block the new window: then a button opens it */
   if(!openGdoc(r.id)){menu(t,[['Write in Google Docs',()=>openGdoc(r.id),'ns']],'The note is created.')}
   await loadLong();openLong(r.id)}catch(e){b.disabled=false;b.textContent='Create';toast(errText(e),{err:1})}}};
/* back from Google Docs: show what was written there */
document.addEventListener('visibilitychange',async()=>{const id=S.longAway;if(document.visibilityState!=='visible'||!id||!online()||!T.get())return;S.longAway=null;delete S.docs[id];if(S.view!=='long'||editing())return;loadLong();if(S.longId===id){const y=scrollY;await openLong(id);window.scrollTo(0,y)}});

/* ---------- Health (habits, gym, body weight) ---------- */
const GF=['date','time','ex','set','w','reps','setting','notes','src','at'];
const YES=v=>v==='Yes'?1:v==='No'?0:null,HMRE=/^\d{2}:\d{2}$/;
const RULE={yes:YES,session:YES,gym:(v,wd)=>v==='Strength'||v==='Light'?1:v==='Rest'?(wd===5||wd===6?1:0):0,
 midnight:v=>HMRE.test(v)?(v>='12:00'||v==='00:00'?1:0):null,min:(v,wd,h)=>isNaN(+v)?null:(+v>=h.goal?1:0),before:(v,wd,h)=>HMRE.test(v)?(v<=h.goal?1:0):null,onDays:(v,wd,h)=>h.days.includes(wd)?YES(v):null};
function pass(k,v,date){v=String(v??'').trim();const h=HABITS.find(x=>x.k===k);if(!v||!RULE[h?.rule])return null;return RULE[h.rule](v,wday(date),h)}
function dayScore(d){if(!d)return null;let a=0,p=0;for(const k of SCORED){const r=pass(k,d[k],d.date);if(r===null)continue;a++;p+=r}return a?{a,p}:null}
const H={loaded:false,tab:'today',day:null,hab:[],sets:[],mach:[],bw:[],meds:[],range:7,ex:''};
const num=v=>{const n=parseFloat(String(v).replace(',','.'));return isNaN(n)?'':n};
const fmtW=w=>w===''||w==null?'':String(+(+w).toFixed(2));
const hm=v=>{v=String(v??'').trim();const m=v.match(/^(\d{1,2}):(\d{2})/);return m?`${m[1].padStart(2,'0')}:${m[2]}`:v};
async function loadHealth(quiet,again=0){if(!HL){$('#hForm').innerHTML=`<div class="empty">${esc(errText({code:'signin'}))}</div>`;return}
 try{await flushHab();const v0=hV;const [a,b,c,d,m]=await Promise.all(["Habits!A2:P","'Gym sets'!A2:J","Machines!A2:E","'Body weight'!A2:C","Medications!A2:I"].map(r=>call(GS,'get_values',{spreadsheetId:HL,range:r}).catch(e=>r.startsWith('Med')?{values:[]}:Promise.reject(e))));
  if(hV!==v0&&again<3)return loadHealth(quiet,again+1);/* a habit was changed or saved meanwhile */
  H.meds=(m?.values||[]).map((r,i)=>({row:i+2,date:normDate(r[0]).slice(0,10),time:String(r[1]??'').trim(),med:String(r[2]??'').trim(),dose:num(r[3]),site:String(r[4]??'').trim(),fx:String(r[5]??'').trim(),notes:String(r[6]??'').trim(),src:String(r[7]??'').trim()})).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&x.src!=='Removed');
  H.hab=(a?.values||[]).map((r,i)=>{const o={row:i+2};HF.forEach((k,j)=>o[k]=String(r[j]??'').trim());o.date=normDate(o.date).slice(0,10);o.bed=hm(o.bed);o.wake=hm(o.wake);return o}).filter(o=>/^\d{4}-\d{2}-\d{2}$/.test(o.date));
  H.sets=(b?.values||[]).map((r,i)=>{const o={row:i+2};GF.forEach((k,j)=>o[k]=String(r[j]??'').trim());o.date=normDate(o.date).slice(0,10);o.w=num(o.w);o.reps=num(o.reps);return o}).filter(o=>o.ex&&o.src!=='Removed');
  H.mach=(c?.values||[]).map((r,i)=>({row:i+2,name:String(r[0]??'').trim(),group:String(r[1]??'').trim(),setting:String(r[2]??'').trim(),notes:String(r[3]??'').trim(),added:String(r[4]??'').trim()})).filter(m=>m.name);
  H.bw=(d?.values||[]).map(r=>({date:normDate(r[0]).slice(0,10),w:num(r[1]),notes:String(r[2]??'').trim()})).filter(x=>x.date&&x.w!=='');
  hOverlay();H.loaded=true;renderHealth()}
 catch(e){if(!H.loaded)$('#hForm').innerHTML=`<div class="empty">${esc(errText(e))}</div>`;if(!quiet)toast(errText(e),{err:1})}}
function renderHealth(){$('#hTabs').innerHTML=[['today','Today'],['gym','Gym'],['progress','Progress']].map(([k,l])=>`<button data-ht="${k}" aria-pressed="${H.tab===k}">${l}</button>`).join('');
 $('#hToday').classList.toggle('hide',H.tab!=='today');$('#hGym').classList.toggle('hide',H.tab!=='gym');$('#hProg').classList.toggle('hide',H.tab!=='progress');
 if(H.tab==='today')renderDay();else if(H.tab==='gym')renderGym();else renderProg()}
$('#hTabs').addEventListener('click',e=>{const b=e.target.closest('[data-ht]');if(b){H.tab=b.dataset.ht;ls.set('htab',H.tab);renderHealth()}});

/* Today */
const habOf=d=>H.hab.find(x=>x.date===d);
function renderDay(){const td=qToday();if(!H.day)H.day=td;const d=H.day,o=habOf(d)||{date:d},wd=wday(d);
 $('#hDay').textContent=d===td?`Today · ${dayLbl(d)}`:d===addDays(td,-1)?`Yesterday · ${dayLbl(d)}`:dayLbl(d);$('#hNext').disabled=d>=td;
 const sc=dayScore(o);$('#hScore').textContent=sc?`${sc.p}/${sc.a}`:'–';$('#hScore').title=sc?`${sc.p} of ${sc.a} logged rules met`:'Nothing logged yet';
 const start=addDays(td,-6);$('#hWeek').innerHTML=[0,1,2,3,4,5,6].map(i=>{const x=addDays(start,i),s=dayScore(habOf(x));return `<button data-hd="${x}" aria-pressed="${x===d}"><span>${WD[wday(x)]}</span><b>${+x.slice(8)}</b><i>${s?Math.round(100*s.p/s.a)+'%':'·'}</i></button>`}).join('');
 if(!H.loaded){$('#hForm').innerHTML='<div class="empty">Loading…</div>';return}
 $('#hForm').innerHTML=HABITS.filter(h=>!h.days||h.days.includes(wd)||o[h.k]).map(h=>{const v=o[h.k]||'',p=SCORED.includes(h.k)?pass(h.k,v,d):undefined,dot=p===undefined?'':`<span class="pd${p===1?' y':p===0?' n':''}"></span>`;
  let c='';if(h.t==='seg')c=`<div class="seg" role="group" aria-label="${esc(h.l)}">${h.o.map(x=>`<button data-hk="${h.k}" data-hv="${esc(x)}" aria-pressed="${v===x}">${esc(x)}</button>`).join('')}</div>`;
  else if(h.t==='num')c=`<input type="number" inputmode="decimal" min="0" data-hi="${h.k}" value="${esc(v)}" aria-label="${esc(h.l)}" placeholder="${h.u||''}">`;
  else if(h.t==='time')c=`<input type="time" data-hi="${h.k}" value="${esc(v)}" aria-label="${esc(h.l)}">`;
  else return `<div class="hb wide"><label class="f">Notes<textarea data-hi="notes" rows="2" placeholder="Anything about today">${esc(v)}</textarea></label></div>`;
  return `<div class="hb"><div><div class="hl">${dot||'<span class="pd" style="visibility:hidden"></span>'}${esc(h.l)}</div>${h.h?`<div class="hh">${esc(h.h)}</div>`:''}</div>${c}</div>`}).join('')}
$('#hWeek').addEventListener('click',e=>{const b=e.target.closest('[data-hd]');if(b){H.day=b.dataset.hd;renderDay()}});
$('#hPrev').onclick=()=>{H.day=addDays(H.day||qToday(),-1);renderDay()};
$('#hNext').onclick=()=>{const n=addDays(H.day||qToday(),1);if(n<=qToday()){H.day=n;renderDay()}};
$('#hForm').addEventListener('click',e=>{const b=e.target.closest('[data-hk]');if(!b)return;const o=habOf(H.day)||{},k=b.dataset.hk,v=o[k]===b.dataset.hv?'':b.dataset.hv;setHab(H.day,{[k]:v},true);renderDay()});
$('#hForm').addEventListener('change',e=>{const i=e.target.closest('[data-hi]');if(!i)return;setHab(H.day,{[i.dataset.hi]:i.value.trim()},true);const f=document.activeElement?.dataset?.hi;renderDay();if(f)$(`#hForm [data-hi="${f}"]`)?.focus()});
/* every habit change is kept on this device until the sheet has it: {date:{field:value}} */
let hT=null,hV=0,hBusy=null;const hqGet=()=>ls.get('hq',{}),hqN=()=>Object.keys(hqGet()).length;
const hqSet=q=>{try{localStorage.setItem('tn:hq',J(q));return true}catch{return false}};
function hOverlay(){for(const [date,c] of Object.entries(hqGet())){let o=habOf(date);if(!o){o={date};H.hab.push(o)}Object.assign(o,c)}}
function setHab(date,patch,clear){let o=habOf(date);if(!o){o={date};H.hab.push(o)}const q=hqGet(),c=q[date]||(q[date]={});for(const [k,v] of Object.entries(patch)){if(v===''&&!clear)continue;c[k]=o[k]=String(v)}hV++;
 if(!hqSet(q))toast('This device is out of storage, so this change could not be kept.',{err:1});$('#hSaved').textContent='Saving…';clearTimeout(hT);hT=setTimeout(flushHab,900);connUI();return o}
function flushHab(){clearTimeout(hT);if(hBusy)return hBusy.then(()=>hqN()&&!hErr?flushHab():0);if(!hqN())return Promise.resolve();
 const el=$('#hSaved');if(!online()||!T.get()){el.textContent='Saved here · syncs when connected';connUI();return Promise.resolve()}
 hErr=null;const work=async()=>{for(const date of Object.keys(hqGet())){const c=hqGet()[date];if(!c)continue;await saveHabRow(date,c);const q=hqGet(),now=q[date]||{};for(const k in c)if(now[k]===c[k])delete now[k];if(!Object.keys(now).length)delete q[date];hqSet(q);hV++}};
 hBusy=(navigator.locks?navigator.locks.request('tn-hq',work):work()).then(()=>{el.textContent=hqN()?'Saving…':`Saved ${qNow().slice(11)}`},e=>{hErr=e;el.textContent='Saved here · not in the sheet yet';if(!['offline','signin'].includes(e?.code))toast('Saved here, not synced yet. '+errText(e),{err:1})}).finally(()=>{hBusy=null;connUI()});return hBusy}
let hErr=null;
/* finds the day's row and writes only the changed cells, so changes made elsewhere stay */
async function saveHabRow(date,c){if(!HF.length||!HL)throw {code:'no_settings'};const set={...c,upd:qNow()},val=k=>k==='notes'?guard(set[k]||''):(set[k]||'');
 const p=await call(GS,'get_values',{spreadsheetId:HL,range:'Habits!A2:A'}),i=(p?.values||[]).findIndex(x=>normDate(x[0]).slice(0,10)===date);
 if(i<0){await call(GS,'append_values',{spreadsheetId:HL,range:'Habits!A:P',values:[HF.map(k=>k==='date'?date:val(k))]});return}
 await call(GS,'batch_values',{spreadsheetId:HL,data:HF.map((k,n)=>k!=='date'&&k in set?{range:`Habits!${String.fromCharCode(65+n)}${i+2}`,values:[[val(k)]]}:0).filter(Boolean)})}

/* Gym */
const exKey=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const setsOf=(ex,date)=>H.sets.filter(s=>exKey(s.ex)===exKey(ex)&&(!date||s.date===date)).sort((a,b)=>(+a.set||0)-(+b.set||0));
function lastSession(ex,before){const ds=[...new Set(H.sets.filter(s=>exKey(s.ex)===exKey(ex)&&s.date<before).map(s=>s.date))].sort();const d=ds.pop();return d?{date:d,sets:setsOf(ex,d)}:null}
const setTxt=s=>`${fmtW(s.w)!==''?fmtW(s.w)+' kg':'bodyweight'} × ${s.reps||'?'}`;
const allEx=()=>{const m=new Map();H.mach.forEach(x=>m.set(exKey(x.name),x.name));H.sets.forEach(s=>{if(!m.has(exKey(s.ex)))m.set(exKey(s.ex),s.ex)});return [...m.values()].sort((a,b)=>a.localeCompare(b))};
const best=ex=>Math.max(0,...setsOf(ex).map(s=>+s.w||0));
function renderGym(){const td=qToday();$('#gDate').textContent=`Saved to ${dayLbl(td)}`;$('#gExList').innerHTML=allEx().map(n=>`<option value="${esc(n)}">`).join('');showLast();
 const today=H.sets.filter(s=>s.date===td),exs=[...new Set(today.map(s=>s.ex))];
 $('#gToday').innerHTML=exs.length?exs.map(ex=>{const ss=setsOf(ex,td),st=ss.find(s=>s.setting)?.setting;return `<div class="exb"><div class="row"><b class="grow">${esc(ex)}</b>${st?`<span class="chip">${esc(st)}</span>`:''}<button class="btn sm" data-gl="${esc(ex)}">+ set</button></div><div class="sets">${ss.map(s=>`<button class="set" data-gs="${s.row}">${esc(setTxt(s))}</button>`).join('')}</div></div>`}).join(''):'<div class="empty">No sets yet today.</div>';
 const names=allEx();$('#gMach').innerHTML=names.length?names.map(n=>{const m=H.mach.find(x=>exKey(x.name)===exKey(n)),l=lastSession(n,addDays(td,1)),b=best(n);
  return `<button class="mach" data-gl="${esc(n)}"><span class="tt">${esc(n)}</span>${m?.group||m?.setting?`<span class="small muted">${esc([m.group,m.setting].filter(Boolean).join(' · '))}</span>`:''}<span class="small">${l?`Last ${esc(dm(l.date))}: ${esc(l.sets.map(s=>`${fmtW(s.w)}×${s.reps}`).join(', '))}`:'Not logged yet'}</span>${b?`<span class="small muted">Best ${esc(fmtW(b))} kg</span>`:''}</button>`}).join(''):'<div class="empty">No machines yet.</div>';
 const days=[...new Set(H.sets.filter(s=>s.date<td).map(s=>s.date))].sort().reverse().slice(0,12);
 $('#gHist').innerHTML=days.length?days.map(d=>{const exs=[...new Set(H.sets.filter(s=>s.date===d).map(s=>s.ex))];return `<details class="exb"><summary><b>${esc(dayLbl(d))}</b> <span class="small muted">· ${exs.length} exercise${exs.length>1?'s':''}</span></summary>${exs.map(ex=>`<div style="margin-top:8px"><div class="small" style="font-weight:700">${esc(ex)}</div><div class="sets">${setsOf(ex,d).map(s=>`<span class="set">${esc(setTxt(s))}</span>`).join('')}</div></div>`).join('')}</details>`}).join(''):'<div class="empty">Your past sessions will show here.</div>'}
function showLast(){const ex=$('#gEx').value.trim(),box=$('#gLast');if(!ex){box.innerHTML='';return}const td=qToday(),l=lastSession(ex,td),now=setsOf(ex,td),m=H.mach.find(x=>exKey(x.name)===exKey(ex)),st=now.find(s=>s.setting)?.setting||l?.sets.find(s=>s.setting)?.setting||m?.setting||'';
 box.innerHTML=`<div class="last">${l?`<b>Last time</b> (${esc(dayLbl(l.date))}): ${esc(l.sets.map(s=>`${fmtW(s.w)}×${s.reps}`).join(', '))}`:'<b>First time</b> on this one.'}${st?` · <b>${esc(st)}</b>`:''}${now.length?`<br><b>Today so far</b>: ${esc(now.map(s=>`${fmtW(s.w)}×${s.reps}`).join(', '))}`:''}${best(ex)?` · best ${esc(fmtW(best(ex)))} kg`:''}</div>`;
 const ref=now[now.length-1]||l?.sets[l.sets.length-1];if(ref&&!$('#gW').value)$('#gW').value=fmtW(ref.w);if(ref&&!$('#gR').value)$('#gR').value=ref.reps;if(st&&!$('#gS').value)$('#gS').value=st}
$('#gEx').addEventListener('input',()=>{$('#gW').value='';$('#gR').value='';$('#gS').value='';showLast()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-gl]');if(!b)return;$('#gEx').value=b.dataset.gl;$('#gW').value='';$('#gR').value='';$('#gS').value='';showLast();$('#gEx').scrollIntoView({behavior:'smooth',block:'center'});setTimeout(()=>$('#gR').focus(),250)});
async function addSets(list,date,src){const now=qNow(),rows=[],count={};
 for(const s of list){const k=exKey(s.ex)+'|'+date;if(count[k]==null)count[k]=setsOf(s.ex,date).length;const n=Math.max(1,Math.min(20,parseInt(s.n)||1));
  for(let i=0;i<n;i++){count[k]++;rows.push([date,now.slice(11),guard(s.ex),count[k],s.w===''||s.w==null?'':+s.w,s.reps===''||s.reps==null?'':+s.reps,guard(s.setting||''),guard(s.notes||''),src,now])}}
 if(!rows.length)return 0;await call(GS,'append_values',{spreadsheetId:HL,range:"'Gym sets'!A:J",values:rows});
 const known=new Set(H.mach.map(m=>exKey(m.name))),add=[];for(const s of list){const k=exKey(s.ex);if(!known.has(k)){known.add(k);add.push([guard(s.ex),'',guard(s.setting||''),'',qToday()])}}
 if(add.length)await call(GS,'append_values',{spreadsheetId:HL,range:'Machines!A:E',values:add});return rows.length}
$('#gAdd').onclick=async()=>{const ex=$('#gEx').value.trim(),w=num($('#gW').value),r=num($('#gR').value);if(!ex){toast('Choose a machine or exercise',{err:1});return}if(r===''){toast('Add the reps',{err:1});return}
 const b=$('#gAdd');b.disabled=true;try{await addSets([{ex,w,reps:r,setting:$('#gS').value.trim(),n:1}],qToday(),'App');gymTyped=false;keepDrafts();toast(`Saved · ${ex} · ${fmtW(w)||'bodyweight'}${w!==''?' kg':''} × ${r}`);await loadHealth(true);$('#gEx').value=ex;showLast()}catch(e){toast(errText(e),{err:1})}finally{b.disabled=false}};
$('#gToday').addEventListener('click',e=>{const b=e.target.closest('[data-gs]');if(!b)return;const s=H.sets.find(x=>x.row==b.dataset.gs);if(!s)return;
 sheet(`<h2>${esc(s.ex)} · set ${esc(s.set)}</h2><div class="fgrid"><label class="f">Weight (kg)<input type="number" id="seW" step="0.5" value="${esc(fmtW(s.w))}"></label><label class="f">Reps<input type="number" id="seR" value="${esc(s.reps)}"></label><label class="f full">Setting<input type="text" id="seS" value="${esc(s.setting)}"></label></div>
 <div class="row" style="margin-top:14px"><button class="btn sm" id="seDel">Remove set</button><span class="grow"></span><button class="btn" data-close>Cancel</button><button class="btn pri" id="seGo">Save</button></div>`);
 const chk=async()=>{const p=await call(GS,'get_values',{spreadsheetId:HL,range:`'Gym sets'!C${s.row}`});if(String(p?.values?.[0]?.[0]??'').trim()!==s.ex){await loadHealth(true);throw {code:'moved'}}};
 $('#seGo').onclick=async()=>{try{await chk();await call(GS,'update_values',{spreadsheetId:HL,range:`'Gym sets'!E${s.row}:G${s.row}`,values:[[num($('#seW').value),num($('#seR').value),guard($('#seS').value.trim())]]});closeSheet();toast('Set updated');loadHealth(true)}catch(e){toast(errText(e),{err:1})}};
 $('#seDel').onclick=async()=>{try{await chk();await call(GS,'update_values',{spreadsheetId:HL,range:`'Gym sets'!I${s.row}`,values:[['Removed']]});closeSheet();toast('Set removed');loadHealth(true)}catch(e){toast(errText(e),{err:1})}}});
$('#gNewM').onclick=()=>{sheet(`<h2>Add machine</h2><div class="fgrid"><label class="f full">Name<input type="text" id="mN" placeholder="Seated row machine"></label><label class="f">Muscle group<input type="text" id="mG" placeholder="Back"></label><label class="f">Setting<input type="text" id="mS" placeholder="seat 4, chest pad 2"></label><label class="f full">Notes<input type="text" id="mO"></label></div><div class="row" style="margin-top:14px"><span class="grow"></span><button class="btn" data-close>Cancel</button><button class="btn pri" id="mGo">Add</button></div>`);
 $('#mGo').onclick=async()=>{const n=$('#mN').value.trim();if(!n){toast('Give it a name',{err:1});return}if(H.mach.some(m=>exKey(m.name)===exKey(n))){toast('That machine is already on your list',{err:1});return}
  try{await call(GS,'append_values',{spreadsheetId:HL,range:'Machines!A:E',values:[[guard(n),guard($('#mG').value.trim()),guard($('#mS').value.trim()),guard($('#mO').value.trim()),qToday()]]});closeSheet();toast('Machine added');loadHealth(true)}catch(e){toast(errText(e),{err:1})}}};

/* Progress */
const figs=new Map();
function lineFig(id,pts,unit){const box=$('#'+id);if(!pts.length){box.innerHTML='<div class="empty" style="height:100%;display:grid;place-items:center">Not enough data yet</div>';const o=figs.get(id);if(o){o.disconnect();figs.delete(id)}return}
 const draw=()=>{const W=box.clientWidth,Hh=box.clientHeight;if(!W)return;const L=44,R=14,T=14,B=28,ys=pts.map(p=>p.y);let lo=Math.min(...ys),hi=Math.max(...ys);if(lo===hi){lo-=1;hi+=1}const pad=(hi-lo)*.12;lo-=pad;hi+=pad;
  const X=i=>pts.length===1?L+(W-L-R)/2:L+i*(W-L-R)/(pts.length-1),Y=v=>T+(hi-v)*(Hh-T-B)/(hi-lo);const ticks=[0,1,2,3].map(i=>lo+(hi-lo)*i/3);
  const every=Math.max(1,Math.ceil(pts.length/(W<520?4:8)));
  box.innerHTML=`<svg role="img" aria-label="${esc(unit)} trend"><g font-size="12" fill="currentColor" opacity=".6">${ticks.map(t=>`<line x1="${L}" x2="${W-R}" y1="${Y(t)}" y2="${Y(t)}" stroke="currentColor" stroke-opacity=".15"/><text x="${L-6}" y="${Y(t)+4}" text-anchor="end">${esc(String(+t.toFixed(1)))}</text>`).join('')}${pts.map((p,i)=>i%every===0||i===pts.length-1?`<text x="${X(i)}" y="${Hh-8}" text-anchor="middle">${esc(p.x)}</text>`:'').join('')}</g>
  <polyline fill="none" stroke="var(--brand)" stroke-width="2.5" stroke-linejoin="round" points="${pts.map((p,i)=>`${X(i)},${Y(p.y)}`).join(' ')}"/>${pts.map((p,i)=>`<circle cx="${X(i)}" cy="${Y(p.y)}" r="4" fill="var(--panel)" stroke="var(--brand)" stroke-width="2"><title>${esc(p.x)}: ${esc(String(p.y))} ${esc(unit)}</title></circle>`).join('')}</svg>`};
 draw();if(!figs.has(id)){const ro=new ResizeObserver(draw);ro.observe(box);figs.set(id,ro)}else{const o=figs.get(id);o.disconnect();const ro=new ResizeObserver(draw);ro.observe(box);figs.set(id,ro)}}
function renderProg(){const td=qToday(),from=addDays(td,-(H.range-1));$$('#pRange button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.r===H.range));
 const days=H.hab.filter(o=>o.date>=from&&o.date<=td);
 $('#pHab').innerHTML=days.length?SCORED.map(k=>{let a=0,p=0;days.forEach(o=>{const r=pass(k,o[k],o.date);if(r!==null){a++;p+=r}});const pc=a?Math.round(100*p/a):0;return `<div class="bar"><span>${esc(HN[k])}</span><span class="tr"><span class="fl" style="width:${pc}%"></span></span><span class="pc">${a?pc+'%':'–'}</span></div>`}).join('')+`<p class="small muted" style="margin:8px 0 0">${days.length} day${days.length>1?'s':''} logged in this range.</p>`:'<div class="empty">Log a few days on the Today tab to see your habits here.</div>';
 const names=allEx().filter(n=>setsOf(n).length);if(!names.some(n=>n===H.ex))H.ex=names[0]||'';$('#pEx').innerHTML=names.length?names.map(n=>`<option${n===H.ex?' selected':''}>${esc(n)}</option>`).join(''):'<option>No sets logged yet</option>';
 const ds=[...new Set(setsOf(H.ex).map(s=>s.date))].sort(),pts=ds.map(d=>({x:dm(d),y:Math.max(...setsOf(H.ex,d).map(s=>+s.w||0))}));lineFig('pExFig',H.ex?pts:[],'kg');
 if(pts.length>1){const ch=+(pts[pts.length-1].y-pts[0].y).toFixed(2);$('#pExNote').textContent=`Heaviest set per session · ${ch>=0?'+':''}${ch} kg since ${ds[0]?dm(ds[0]):''}`}else $('#pExNote').textContent=pts.length?'Heaviest set per session. One session so far.':'';
 const vd=[];for(let i=H.range-1;i>=0;i--){const d=addDays(td,-i),o=habOf(d);vd.push({d,v:o&&CNT&&o[CNT.k]!==''&&o[CNT.k]!=null?+o[CNT.k]:null})}const mx=Math.max(1,...vd.map(x=>x.v||0)),logged=vd.filter(x=>x.v!==null);
 $('#pCnt').innerHTML=logged.length?`<div class="vbars" role="img" aria-label="${esc(CNT?.title||'')}">${vd.map(x=>`<span class="${x.v?'':'z'}" style="height:${x.v===null?2:Math.max(3,100*x.v/mx)}%" title="${esc(dm(x.d))}: ${x.v===null?'not logged':x.v}"></span>`).join('')}</div><p class="small muted" style="margin:8px 0 0">Average ${(logged.reduce((a,x)=>a+x.v,0)/logged.length).toFixed(1)} a day over ${logged.length} logged day${logged.length>1?'s':''}.</p>`:'<div class="empty">Nothing logged yet.</div>';
 const bw=[...H.bw].sort((a,b)=>a.date<b.date?-1:1);lineFig('bwFig',bw.map(x=>({x:dm(x.date),y:+x.w})),'kg');renderMj();$('#bwNote').textContent=bw.length>1?`${fmtW(bw[bw.length-1].w)} kg now · ${(bw[bw.length-1].w-bw[0].w>=0?'+':'')+(+(bw[bw.length-1].w-bw[0].w).toFixed(1))} kg since ${dm(bw[0].date)}`:bw.length?`${fmtW(bw[0].w)} kg on ${dm(bw[0].date)}`:''}
/* Weight + medicine doses */
const mjDoses=()=>H.meds.filter(x=>MED&&x.med===MED.name&&x.dose!=='').sort((a,b)=>a.date<b.date?-1:1);
function wdFig(bw,ds){const id='bwFig',box=$('#'+id);if(!bw.length&&!ds.length){box.innerHTML='<div class="empty" style="height:100%;display:grid;place-items:center">Not enough data yet</div>';return}
 const draw=()=>{const W=box.clientWidth,Hh=box.clientHeight;if(!W)return;const L=44,R=14,T=26,B=28,td=qToday();
  const all=[...bw.map(x=>x.date),...ds.map(x=>x.date)].sort();let t0=ymd2utc(all[0]),t1=Math.max(ymd2utc(all[all.length-1]),ymd2utc(td));if(t1-t0<6*864e5)t0=t1-6*864e5;const sp=(t1-t0)*.04;t0-=sp;t1+=sp;
  const X=d=>L+(ymd2utc(d)-t0)*(W-L-R)/(t1-t0);
  let lo,hi;if(bw.length){const ys=bw.map(p=>+p.w);lo=Math.min(...ys);hi=Math.max(...ys);if(hi-lo<2){const c=(hi+lo)/2;lo=c-1;hi=c+1}const pad=(hi-lo)*.12;lo-=pad;hi+=pad}else{lo=0;hi=1}
  const Y=v=>T+(hi-v)*(Hh-T-B)/(hi-lo),ticks=bw.length?[0,1,2,3].map(i=>lo+(hi-lo)*i/3):[];
  const nx=W<520?4:7,xt=[];for(let i=0;i<nx;i++){const t=t0+sp+(t1-t0-2*sp)*i/(nx-1);xt.push(utc2ymd(Math.round(t/864e5)*864e5))}
  let prev=null;const dm1=ds.map(x=>{const ch=x.dose!==prev;prev=x.dose;return {...x,ch}});
  box.innerHTML=`<svg role="img" aria-label="Weight trend with doses"><g font-size="12" fill="currentColor" opacity=".6">${ticks.map(t=>`<line x1="${L}" x2="${W-R}" y1="${Y(t)}" y2="${Y(t)}" stroke="currentColor" stroke-opacity=".15"/><text x="${L-6}" y="${Y(t)+4}" text-anchor="end">${esc(String(+t.toFixed(1)))}</text>`).join('')}${[...new Set(xt)].map(d=>`<text x="${X(d)}" y="${Hh-8}" text-anchor="middle">${esc(dm(d))}</text>`).join('')}</g>
  ${dm1.map(x=>`<g><line x1="${X(x.date)}" x2="${X(x.date)}" y1="${T-4}" y2="${Hh-B}" stroke="var(--acc)" stroke-opacity=".35" stroke-dasharray="3 4"/><rect x="${X(x.date)-5}" y="${Hh-B-5}" width="10" height="10" rx="2" fill="var(--acc)" transform="rotate(45 ${X(x.date)} ${Hh-B})"><title>${esc(dm(x.date))}: ${esc(MED.short)} ${esc(fmtW(x.dose))} mg${x.site?' · '+esc(x.site):''}</title></rect>${x.ch?`<text x="${X(x.date)}" y="${T-10}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--acc)">${esc(fmtW(x.dose))} mg</text>`:''}</g>`).join('')}
  ${bw.length>1?`<polyline fill="none" stroke="var(--brand)" stroke-width="2.5" stroke-linejoin="round" points="${bw.map(p=>`${X(p.date)},${Y(+p.w)}`).join(' ')}"/>`:''}${bw.map(p=>`<circle cx="${X(p.date)}" cy="${Y(+p.w)}" r="4" fill="var(--panel)" stroke="var(--brand)" stroke-width="2"><title>${esc(dm(p.date))}: ${esc(fmtW(p.w))} kg</title></circle>`).join('')}</svg>`};
 draw();const o=figs.get(id);if(o)o.disconnect();const ro=new ResizeObserver(draw);ro.observe(box);figs.set(id,ro)}
function renderMj(){if(!MED)return;const ds=mjDoses(),td=qToday(),last=ds[ds.length-1],sel=$('#mjDose'),cur=last?+last.dose:2.5;
 if(!sel.dataset.set){sel.innerHTML=MED.doses.map(d=>`<option value="${d}"${d===cur?' selected':''}>${d} mg</option>`).join('');sel.dataset.set=1}
 if(!$('#mjDate').value)$('#mjDate').value=td;$('#mjDate').max=td;
 if(!last){$('#mjSum').innerHTML='<div class="empty">No doses logged yet.</div>';$('#mjList').innerHTML='';return}
 const next=addDays(last.date,7),late=Math.round((ymd2utc(td)-ymd2utc(next))/864e5),st=late>0?`Overdue ${late} day${late>1?'s':''}`:late===0?'Due today':dayLbl(next),
  since=ds.filter(x=>x.dose===last.dose)[0].date,wk=Math.floor((ymd2utc(td)-ymd2utc(since))/(7*864e5))+1;
 $('#mjSum').innerHTML=`<div class="mjs"><div><span>Current dose</span><b>${esc(fmtW(last.dose))} mg</b><span>week ${wk} on this dose</span></div><div><span>Last injection</span><b>${esc(dm(last.date))}</b><span>${esc(last.site||dayLbl(last.date).split(" ")[0])}</span></div><div><span>Next injection</span><b${late>0?' style="color:var(--p1)"':''}>${esc(st)}</b><span>${ds.length} dose${ds.length>1?'s':''} logged</span></div></div>`;
 $('#mjList').innerHTML=[...ds].reverse().slice(0,8).map(x=>`<div class="mjr"><b>${esc(fmtW(x.dose))} mg</b><span class="grow">${esc(dayLbl(x.date))}</span><span class="muted">${esc(x.site)}</span></div>`).join('')}
$('#mjAdd').onclick=async()=>{const d=+$('#mjDose').value,dt=$('#mjDate').value||qToday();if(!d){toast('Pick a dose',{err:1});return}
 if(mjDoses().some(x=>x.date===dt)){toast(`A dose is already logged on ${dm(dt)}`,{err:1});return}
 const b=$('#mjAdd');b.disabled=true;try{await call(GS,'append_values',{spreadsheetId:HL,range:'Medications!A:I',values:[[dt,'',MED.name,d,guard($('#mjSite').value),'','','App',qNow()]]});$('#mjSite').value='';$('#mjDate').value='';toast(`Saved · ${MED.short} ${d} mg · ${dm(dt)}`);await loadHealth(true)}catch(e){toast(errText(e),{err:1})}finally{b.disabled=false}};
$('#pRange').addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(b){H.range=+b.dataset.r;renderProg()}});
$('#pEx').addEventListener('change',e=>{H.ex=e.target.value;renderProg()});
$('#bwAdd').onclick=async()=>{const w=num($('#bwIn').value);if(w===''){toast('Type your weight in kg',{err:1});return}try{await call(GS,'append_values',{spreadsheetId:HL,range:"'Body weight'!A:C",values:[[qToday(),w,'']]});$('#bwIn').value='';keepDrafts();toast(`Saved · ${w} kg`);loadHealth(true)}catch(e){toast(errText(e),{err:1})}};

/* ---------- Scratch pad: saved on this device at every keystroke, then copied to Drive ---------- */
/* text lives in localStorage (one key per pad), photos in IndexedDB, Drive gets one text file per pad with its photos beside it */
const PD='tn:pad:',SEP='\n\n--- Photos ---\n',DF='https://www.googleapis.com/drive/v3/files',UF='https://www.googleapis.com/upload/drive/v3/files';
const P={id:null,urls:new Map(),undo:null,t:0,sync:null,again:false};
let pdb=null;
function padDB(){return pdb=pdb||new Promise((res,rej)=>{const r=indexedDB.open('tn-pads',1);r.onupgradeneeded=()=>{r.result.createObjectStore('photos');r.result.createObjectStore('shared',{autoIncrement:true})};r.onsuccess=()=>res(r.result);r.onerror=()=>{pdb=null;rej(r.error)}})}
async function idb(store,mode,f){const d=await padDB();return new Promise((res,rej)=>{const t=d.transaction(store,mode),q=f(t.objectStore(store));t.oncomplete=()=>res(q?.result);t.onerror=t.onabort=()=>rej(t.error)})}
const phKey=(p,n)=>p+'/'+n,phGet=(p,n)=>idb('photos','readonly',s=>s.get(phKey(p,n))),phPut=(p,n,b)=>idb('photos','readwrite',s=>s.put(b,phKey(p,n))),phDel=(p,n)=>idb('photos','readwrite',s=>s.delete(phKey(p,n)));
const padGet=id=>{try{return JSON.parse(localStorage.getItem(PD+id))}catch{return null}};
function padPut(p){try{localStorage.setItem(PD+p.id,JSON.stringify(p));return true}catch{toast('This device is out of storage, so the pad could not be saved. Copy your text somewhere safe.',{err:1});return false}}
const padEd=p=>p.ed||p.at;/* last edited */
const padAll=()=>Object.keys(localStorage).filter(k=>k.startsWith(PD)).map(k=>padGet(k.slice(PD.length))).filter(Boolean).sort((a,b)=>padEd(b)-padEd(a));
/* a photo's description may have several lines; its first line stands in where only one fits */
const capLine=c=>String(c||'').split('\n').map(s=>s.trim()).find(Boolean)||'';
const padEmpty=p=>!p.text.trim()&&!p.photos.length;
const padTitle=p=>(p.text.split('\n').map(s=>s.replace(/\[Photo \d+\]/g,'').trim()).find(Boolean)||p.photos.map(x=>capLine(x.cap)).find(Boolean)||(p.photos.length?'Photos':'New pad'));
const padDirty=()=>padAll().filter(p=>p.dirty&&(p.rev||!padEmpty(p))).length+ls.get('paddel',[]).length;
function padNew(text='',photos=[]){const now=Date.now(),q=qParts(),s=String(new Date().getSeconds()).padStart(2,'0');const p={id:uid(),at:now,ed:now,code:`${q.year}-${q.month}-${q.day} ${q.hour}${q.minute}${s}`,text,photos,next:photos.length+1,v:1,dirty:true,rev:'',file:'',gone:[]};padPut(p);return p}
/* change one pad: always from the stored copy, so a sync running meanwhile is never overwritten */
function padEdit(id,f){const p=padGet(id);if(!p)return null;f(p);delete p.auto;p.ed=Date.now();p.v++;p.dirty=true;padPut(p);padSoon();return p}
function padSoon(ms=3000){clearTimeout(P.t);P.t=setTimeout(syncPads,ms);padStat()}
/* the pad's own state: the dot beside the title, with a word only when it is not saved everywhere. The title says it in full */
function padStat(m){const el=$('#pStat'),p=padGet(P.id);if(!el||!p)return;const [k,t,l]=m?['err','Not synced',m]:padEmpty(p)&&!p.rev?['ok','','']:!p.dirty?['ok','','Saved here and in Drive']:!online()?['off','Offline','Saved here · offline']:P.sync?['busy','Syncing…','Copying to Drive…']:!T.get()?['off','Not synced','Saved here · connect to copy to Drive']:['busy','Syncing…','Saved here, copying to Drive soon'];
 if(el.textContent!==t)el.textContent=t;el.title=l;$('#refreshBtn').dataset.pad=k}
$('#pStat').onclick=()=>{const l=$('#pStat').title;if(l)toast(l)};
function padUrl(id,n,b){const k=phKey(id,n);if(P.urls.has(k))return P.urls.get(k);const u=URL.createObjectURL(b);P.urls.set(k,u);return u}
function padUnUrl(id,n){const k=phKey(id,n),u=P.urls.get(k);if(u){URL.revokeObjectURL(u);P.urls.delete(k)}}
function padTabs(){$('#pTabs').innerHTML=padAll().map(p=>`<button data-pad="${esc(p.id)}" aria-pressed="${p.id===P.id}">${esc(padTitle(p).slice(0,22))}</button>`).join('')}
const padWhen=p=>new Date(padEd(p)).toLocaleString('en-GB',{timeZone:'Asia/Qatar',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
/* search: every word must be in the pad's text or its photo descriptions */
const padSrchOff=()=>{$('#pq').value='';$('#pqRow').classList.add('hide');padSearch();srchSync()};
function padSearch(){const q=$('#pq').value.toLowerCase().split(/\s+/).filter(Boolean),box=$('#pRes');$('#v-pad').classList.toggle('srch',!!q.length);if(!q.length){box.innerHTML='';return}
 const hits=padAll().filter(p=>{const t=(p.text+'\n'+p.photos.map(x=>x.cap).join('\n')).toLowerCase();return q.every(w=>t.includes(w))});
 box.innerHTML=hits.length?hits.map(p=>{const ls=[...p.text.split('\n').map(l=>[l,'']),...p.photos.flatMap(x=>x.cap.split('\n').map(l=>[l,`Photo ${x.n}: `]))].filter(([l])=>l.trim()),m=ls.find(([l])=>q.every(w=>l.toLowerCase().includes(w)))||ls.find(([l])=>q.some(w=>l.toLowerCase().includes(w)))||['',''],at=Math.max(0,m[0].toLowerCase().indexOf(q.find(w=>m[0].toLowerCase().includes(w))||'')-40);
  return `<button class="btn shp" data-ps="${esc(p.id)}"><b>${esc(padTitle(p).slice(0,50))}</b><span class="small">${esc(m[1]+(at?'…':'')+m[0].slice(at,at+140).trim())}</span><span class="small muted">${esc(padWhen(p))}</span></button>`}).join(''):'<div class="empty">No pad matches.</div>'}
/* each pad opens where it was left */
let padScr=ls.get('padscr',{}),scrT;
$('#pScroll').addEventListener('scroll',e=>{if(!P.id||S.view!=='pad'||e.target.offsetParent===null)return;padScr[P.id]=Math.round(e.target.scrollTop);clearTimeout(scrT);scrT=setTimeout(()=>{const ids=new Set(padAll().map(p=>p.id));for(const k in padScr)if(!ids.has(k))delete padScr[k];ls.set('padscr',padScr)},300)});
function openPad(id,focus){const top=padScr[id]||0;if($('#pq').value||!$('#pqRow').classList.contains('hide'))padSrchOff();P.id=id;ls.set('padid',id);const p=padGet(id);$('#pText').value=p.text;padTabs();padPhotos();padStat();$('#pScroll').scrollTop=top;$('#pTabs [aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});if(focus){const t=$('#pText');t.focus({preventScroll:true});t.setSelectionRange(t.value.length,t.value.length)}}
function renderPad(focus){let id=P.id||ls.get('padid','');if(!id||!padGet(id))id=padAll()[0]?.id;if(!id){const p=padNew();p.auto=1;padPut(p);id=p.id}openPad(id,focus)}
/* Photos sit in the text where their [Photo N] tag is, or at the end without one. On screen the text is then one box
   before, between and after the photos; what is saved stays one text with tags, so both layouts read the same pad */
const inl=()=>pref.photos==='in',tagOf=n=>`[Photo ${n}]`,ptAll=()=>[...$('#pScroll').querySelectorAll('.pt')];
function padParts(p){const has=new Set(p.photos.map(x=>x.n)),segs=[],ns=[];let at=0;for(const m of p.text.matchAll(/\[Photo (\d+)\]/g)){const n=+m[1];if(!has.has(n)||ns.includes(n))continue;segs.push(p.text.slice(at,m.index));ns.push(n);at=m.index+m[0].length}
 segs.push(p.text.slice(at));for(const x of p.photos)if(!ns.includes(x.n)){ns.push(x.n);segs.push('')}
 return {segs:segs.map((t,i)=>{if(i<ns.length)t=t.replace(/\n$/,'');return i?t.replace(/^\n/,''):t}),ns}}
const padJoin=(segs,ns)=>segs.flatMap((t,i)=>[...(t===''?[]:[t]),...(i<ns.length?[tagOf(ns[i])]:[])]).join('\n');
const readText=()=>inl()?padJoin(ptAll().map(t=>t.value),$$('#pRest .pin').map(c=>+c.dataset.ph)):$('#pText').value;
/* older browsers do not size a text box to its text by themselves */
const fits=window.CSS?.supports?.('field-sizing','content'),fit=t=>{if(fits||!inl())return;t.style.height='auto';t.style.height=t.scrollHeight+'px'};
function padBody(p){const on=inl()&&p.photos.length>0,{segs,ns}=on?padParts(p):{segs:[p.text],ns:[]},a=document.activeElement,old=ptAll(),k=old.indexOf(a),sel=k<0?0:a.selectionStart;
 $('#pScroll').classList.toggle('has',on);if($('#pText').value!==segs[0])$('#pText').value=segs[0];$('#pText').placeholder=on?'':'Write anything…';
 const cap=n=>p.photos.find(x=>x.n===n).cap;
 $('#pRest').innerHTML=ns.map((n,i)=>`<figure class="pin" data-ph="${n}"><div class="pinp"><button class="pimg" data-pv="${n}" aria-label="Open photo ${n}"><span>…</span></button><div class="pinb"><button class="mb" data-m="photo" data-mv="${n}" aria-label="Photo options">⋮</button><button class="mb" data-pv="${n}" aria-label="Enlarge"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg></button></div></div><textarea rows="1" data-pc="${n}" placeholder="Add a caption" aria-label="Caption">\n${esc(cap(n))}</textarea></figure><textarea class="pt" rows="1" aria-label="Text after the photo">\n${esc(segs[i+1])}</textarea>`).join('');
 if(!fits){ptAll().forEach(fit);$$('#pRest [data-pc]').forEach(fit)}
 if(k>0||(k===0&&a!==document.activeElement)){const t=ptAll()[Math.min(k,segs.length-1)];t.focus({preventScroll:true});t.setSelectionRange(Math.min(sel,t.value.length),Math.min(sel,t.value.length))}}
/* the photos, and small ones in the bar for those out of sight */
async function padPhotos(){const id=P.id,p=padGet(id),box=$('#pPhotos'),th=$('#pThumbs');if(!p)return;const on=inl();padBody(p);const more=th.childElementCount&&th.dataset.id===id&&p.photos.length>th.childElementCount;th.dataset.id=id;
 const inOrder=on?padParts(p).ns.map(n=>p.photos.find(x=>x.n===n)):p.photos;th.innerHTML=inOrder.map(x=>`<button class="pth" data-pv="${x.n}" aria-label="${on?'Go to':'Open'} photo ${x.n}"></button>`).join('');if(more)th.scrollLeft=1e6;box.classList.toggle('hide',on||!p.photos.length);
 box.innerHTML=on?'':p.photos.map(x=>`<div class="pcard" data-ph="${x.n}"><button class="pimg" data-pv="${x.n}" aria-label="Open photo ${x.n}"><span>…</span></button><div class="pmeta"><div class="row" style="flex-wrap:nowrap"><button class="chipb" data-pi="${x.n}" title="Add [Photo ${x.n}] to the text">Photo ${x.n}</button><span class="grow"></span><button class="mb" data-m="photo" data-mv="${x.n}" aria-label="Photo options">⋮</button></div><textarea rows="2" data-pc="${x.n}" placeholder="Describe this photo…" aria-label="Description of photo ${x.n}">\n${esc(x.cap)}</textarea></div></div>`).join('');
 pinSeen.disconnect();$$('#pRest .pin').forEach(c=>pinSeen.observe(c));
 const show=(x,src)=>{const el=$('#pScroll').querySelector(`.pimg[data-pv="${x.n}"]`),t=th.querySelector(`[data-pv="${x.n}"]`);if(el){const im=new Image();im.alt=x.cap||'Photo '+x.n;im.src=src;el.replaceChildren(im)}if(t){const im=new Image();im.alt='';im.src=src;t.replaceChildren(im)}},rest=[];
 for(const x of p.photos){const u=P.urls.get(phKey(id,x.n));u?show(x,u):rest.push(x)}
 for(const x of rest){const b=await phGet(id,x.n).catch(()=>null);if(P.id!==id)return;if(!b){const el=$('#pScroll').querySelector(`.pimg[data-pv="${x.n}"]`);if(el)el.innerHTML='<span>Not on this device yet</span>';continue}show(x,padUrl(id,x.n,b))}}
const pinSeen=new IntersectionObserver(es=>{for(const e of es)$(`#pThumbs [data-pv="${e.target.dataset.ph}"]`)?.classList.toggle('on',e.isIntersecting)},{root:$('#pScroll'),threshold:.4});
new IntersectionObserver(([e])=>$('#pThumbs').classList.toggle('seen',e.isIntersecting),{root:$('#pScroll'),rootMargin:'0px 0px -24px 0px'}).observe($('#pPhotos'));
const toPhoto=(n,how='smooth')=>$(`#pRest [data-ph="${n}"]`)?.scrollIntoView({block:'center',behavior:how});
$('#pThumbs').addEventListener('click',e=>{const b=e.target.closest('[data-pv]');if(b)inl()?toPhoto(b.dataset.pv):viewPhoto(+b.dataset.pv)});
/* to the next empty line, which stays, below the paragraph above it; or up to the next photo. Without either, one line at a time.
   With no text in between, past the photo next to it */
function movePhoto(n,dir){let moved=false;const p=padEdit(P.id,q=>{const {segs,ns}=padParts(q),k=ns.indexOf(n);if(k<0)return;const up=dir<0,src=segs[up?k:k+1].split('\n'),one=up?src.findLastIndex(l=>l.trim()):src.findIndex(l=>l.trim()),gap=(l,j)=>j>0&&!l.trim()&&!!src[j-1].trim();
  let i=one;if(one>=0){const g=up?src.findLastIndex((l,j)=>j<one&&gap(l,j)):src.findIndex(gap)-1;if(g>=0)i=g;else if(up&&k>0)i=0;else if(!up&&k+1<ns.length)i=src.length-1}
  if(i<0){const o=k+dir;if(o<0||o>=ns.length)return;[ns[k],ns[o]]=[ns[o],ns[k]]}
  else if(up){const l=src.splice(i).join('\n');segs[k]=src.join('\n');segs[k+1]=l+(segs[k+1]?'\n'+segs[k+1]:'')}
  else{const l=src.splice(0,i+1).join('\n');segs[k]=(segs[k]?segs[k]+'\n':'')+l;segs[k+1]=src.join('\n')}
  q.text=padJoin(segs,ns);moved=true});if(!moved){toast(dir<0?'Already at the top':'Already at the end');return}if(!inl())$('#pText').value=p.text;padPhotos();padTabs();toPhoto(n,'auto')}
/* a changed or restored photo gets a new number, so every device sees it as a new file; the old file goes to Drive's bin */
async function swapPhoto(id,n,blob){const p=padGet(id);if(!p?.photos.some(x=>x.n===n))return 0;const m=p.next;await phPut(id,m,blob);
 padEdit(id,q=>{const i=q.photos.findIndex(x=>x.n===n);if(i<0)return;const {segs,ns}=padParts(q);if(inl())q.text=padJoin(segs,ns);q.text=q.text.replaceAll(tagOf(n),tagOf(m));const x=q.photos[i];if(x.file)q.gone.push(x.file);q.photos[i]={n:m,cap:x.cap,file:''};q.next=m+1});
 phDel(id,n).catch(()=>{});padUnUrl(id,n);if(P.id===id){if(!inl())$('#pText').value=padGet(id).text;padPhotos()}return m}
async function removePhoto(n){const id=P.id,blob=await phGet(id,n).catch(()=>null);let was,now,x;padEdit(id,q=>{x=q.photos.find(y=>y.n===n);if(!x)return;const {segs,ns}=padParts(q),k=ns.indexOf(n);was=inl()?padJoin(segs,ns):q.text;if(inl()){segs.splice(k,2,[segs[k],segs[k+1]].filter(t=>t!=='').join('\n'));ns.splice(k,1);q.text=padJoin(segs,ns)}now=q.text;if(x.file)q.gone.push(x.file);q.photos=q.photos.filter(y=>y.n!==n)});
 if(!x)return;phDel(id,n).catch(()=>{});padUnUrl(id,n);if(P.id===id){padPhotos();padTabs()}
 toast('Photo removed',blob?{ms:7000,undo:async()=>{const p=padGet(id);if(!p)return;const m=p.next;await phPut(id,m,blob);padEdit(id,q=>{if(q.text===now)q.text=was.replaceAll(tagOf(n),tagOf(m));q.photos.push({n:m,cap:x.cap,file:''});q.next=m+1});if(P.id===id){if(!inl())$('#pText').value=padGet(id).text;padPhotos();padTabs();toPhoto(m)}}}:{})}
async function sharePhoto(n){const x=padGet(P.id)?.photos.find(y=>y.n===n),b=await phGet(P.id,n).catch(()=>null);if(!x||!b){toast('This photo is not on this device yet.');return}const d={files:[new File([b],'Photo.jpg',{type:'image/jpeg'})]};if(x.cap.trim())d.text=x.cap.trim();
 try{if(!navigator.canShare?.(d))throw 0;await navigator.share(d)}catch(e){if(e?.name!=='AbortError')toast('Sharing did not work here.',{err:1})}}
async function shrink(file){let bm;try{bm=await createImageBitmap(file,{imageOrientation:'from-image'})}catch{throw new Error('This photo type cannot be read here.')}
 const k=Math.min(1,2200/Math.max(bm.width,bm.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(bm.width*k));c.height=Math.max(1,Math.round(bm.height*k));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(bm,0,0,c.width,c.height);bm.close();
 return new Promise((r,j)=>c.toBlob(b=>b?r(b):j(new Error('The photo could not be saved.')),'image/jpeg',.86))}
/* at: where the cursor was, as {i: which text box, pos}; without it the photos go to the end */
async function addPhotos(id,files,caps=[],at=null){let ok=0;const fresh=[];for(const [i,f] of [...files].entries()){try{const b=await shrink(f),p=padGet(id);if(!p)return ok;const n=p.next;await phPut(id,n,b);padEdit(id,q=>{q.photos.push({n,cap:caps[i]||'',file:''});q.next=n+1});fresh.push(n);ok++}catch(e){toast(e?.message||'The photo could not be added.',{err:1})}}
 if(inl()&&at&&fresh.length)padEdit(id,q=>{const {segs,ns}=padParts({text:q.text,photos:q.photos.filter(x=>!fresh.includes(x.n))}),t=segs[at.i];if(t===undefined)return;segs.splice(at.i,1,t.slice(0,at.pos).replace(/\n$/,''),...fresh.slice(1).map(()=>''),t.slice(at.pos).replace(/^\n/,''));ns.splice(at.i,0,...fresh);q.text=padJoin(segs,ns)});
 if(P.id===id){padPhotos();padTabs();if(inl()&&fresh.length)toPhoto(fresh.at(-1))}return ok}
const cursorAt=()=>{const i=ptAll().indexOf(document.activeElement);return i<0?null:{i,pos:document.activeElement.selectionStart}};
$('#pScroll').addEventListener('input',e=>{if(!e.target.matches('.pt'))return;fit(e.target);const v=readText(),a=padGet(P.id);if(!a){P.id=padNew(v).id;ls.set('padid',P.id);padTabs();return}const t0=padTitle(a),p=padEdit(P.id,q=>{q.text=v});if(padTitle(p)!==t0)padTabs()});
$('#pq').addEventListener('input',padSearch);
$('#pRes').addEventListener('click',e=>{const b=e.target.closest('[data-ps]');if(!b)return;const q=$('#pq').value.toLowerCase().split(/\s+/).filter(Boolean),id=b.dataset.ps;if(!padGet(id)){padSearch();return}openPad(id);window.scrollTo(0,0);
 /* show the match: marked in the text, or the photo whose description has it */
 for(const t of ptAll()){const v=t.value.toLowerCase(),w=q.find(x=>v.includes(x));if(!w)continue;const i=v.indexOf(w);t.focus();t.setSelectionRange(i,i+w.length);seeCaret();return}
 const x=padGet(id).photos.find(y=>q.some(z=>y.cap.toLowerCase().includes(z)));if(x)$(`#pScroll [data-ph="${x.n}"]`)?.scrollIntoView({block:'center'})});
$('#pTabs').addEventListener('click',e=>{const b=e.target.closest('[data-pad]');if(b)openPad(b.dataset.pad)});
function newPad(){const e=padAll().find(padEmpty);openPad((e||padNew()).id,true)}
$('#pNew').onclick=newPad;
let camAt=null;for(const k of ['#pCam','#pGal'])$(k).addEventListener('pointerdown',()=>{camAt=cursorAt()});
$('#pCam').onclick=()=>$('#pCamIn').click();$('#pGal').onclick=()=>$('#pGalIn').click();
for(const k of ['#pCamIn','#pGalIn'])$(k).addEventListener('change',async e=>{const fs=[...e.target.files];e.target.value='';const at=camAt;camAt=null;if(fs.length)await addPhotos(P.id,fs,[],at)});
$('#pScroll').addEventListener('paste',e=>{if(!e.target.matches('.pt'))return;const fs=[...(e.clipboardData?.files||[])].filter(f=>f.type.startsWith('image/'));if(fs.length){e.preventDefault();addPhotos(P.id,fs,[],cursorAt())}});
/* the arrow keys pass a photo */
$('#pScroll').addEventListener('keydown',e=>{const t=e.target,d=e.key==='ArrowDown'||e.key==='ArrowRight'?1:e.key==='ArrowUp'||e.key==='ArrowLeft'?-1:0;if(!d||e.shiftKey||!t.matches('.pt')||t.selectionStart!==t.selectionEnd||t.selectionStart!==(d>0?t.value.length:0))return;const a=ptAll(),n=a[a.indexOf(t)+d];if(n){e.preventDefault();n.focus();const c=d>0?0:n.value.length;n.setSelectionRange(c,c)}});
/* the whole pad as text: what was written, then the photo descriptions */
const padText=p=>[p.text.trimEnd(),p.photos.filter(x=>x.cap.trim()).map(x=>`Photo ${x.n}: ${x.cap.trim()}`).join('\n')].filter(x=>x.trim()).join('\n\n');
function padCopy(){const p=padGet(P.id),t=p?padText(p):'';if(!t){toast('Nothing to copy');return}navigator.clipboard.writeText(t).then(()=>toast(p.photos.some(x=>x.cap.trim())?'Text and photo descriptions copied':'Text copied'),()=>{$('#pText').select();toast('Select the text and copy it.')})}
async function padShare(){const p=padGet(P.id);if(!p||padEmpty(p)){toast('Nothing to share');return}
 const files=[];for(const x of p.photos){const b=await phGet(p.id,x.n).catch(()=>null);if(b)files.push(new File([b],`Photo ${x.n}.jpg`,{type:'image/jpeg'}))}
 const d={title:padTitle(p)},t=padText(p),ok=files.length&&navigator.canShare?.({files});if(t)d.text=t;if(ok)d.files=files;const miss=p.photos.length-(ok?files.length:0);
 if(!t&&!ok){toast('The photos cannot be shared from this device.',{err:1});return}
 if(miss)toast(`${miss} photo${miss>1?'s':''} could not be included`);
 try{await navigator.share(d)}catch(e){if(e?.name!=='AbortError')toast('Sharing did not work here. Use Copy instead.',{err:1})}}
function insertAt(s){const t=$('#pText'),a=t.selectionStart,b=t.selectionEnd,v=t.value,pre=a&&!/\s$/.test(v.slice(0,a))?' ':'';t.setRangeText(pre+s+(/^\s/.test(v.slice(b))?'':' '),a,b,'end');t.dispatchEvent(new Event('input'));t.focus()}
/* photo zoom: pinch, tap, Ctrl + wheel or the buttons; one finger moves the photo */
function zoomPhoto(box,im,btns){let k=1,base=0,pin=null;
 const to=(nk,cx,cy)=>{if(!base)base=im.getBoundingClientRect().width;if(!base)return;nk=Math.min(8,Math.max(1,nk));const b=box.getBoundingClientRect(),r=im.getBoundingClientRect();cx??=b.left+b.width/2;cy??=b.top+b.height/2;const fx=(cx-r.left)/r.width,fy=(cy-r.top)/r.height;
  k=nk;box.classList.toggle('z',k>1);im.style.maxWidth=k>1?'none':'';im.style.width=k>1?base*k+'px':'';if(k===1)base=0;const c=box.getBoundingClientRect(),q=im.getBoundingClientRect();box.scrollLeft+=q.left+fx*q.width-Math.min(c.right,Math.max(c.left,cx));box.scrollTop+=q.top+fy*q.height-Math.min(c.bottom,Math.max(c.top,cy));im.style.cursor=k>1?'zoom-out':'zoom-in';btns[0].disabled=k<=1;btns[1].disabled=k>=8};
 const two=e=>{const [a,b]=e.touches;return {d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2}};
 box.addEventListener('touchstart',e=>{if(e.touches.length===2){e.preventDefault();pin={d:two(e).d||1,k}}},{passive:false});
 box.addEventListener('touchmove',e=>{if(pin&&e.touches.length===2){e.preventDefault();const t=two(e);to(pin.k*t.d/pin.d,t.x,t.y)}},{passive:false});
 for(const n of ['touchend','touchcancel'])box.addEventListener(n,e=>{if(e.touches.length<2)pin=null});
 box.addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();to(k*Math.exp(-e.deltaY/300),e.clientX,e.clientY)}},{passive:false});
 im.addEventListener('click',e=>to(k>1?1:3,e.clientX,e.clientY));btns[0].onclick=()=>to(k/1.6);btns[1].onclick=()=>to(k*1.6);btns[0].disabled=true;im.style.cursor='zoom-in'}
async function viewPhoto(n){const id=P.id,p=padGet(id),x=p?.photos.find(y=>y.n===n);if(!x){toast(`Photo ${n} was removed`);return}const b=await phGet(id,n);if(!b){toast('This photo is not on this device yet. Connect to load it.');return}
 sheet(`<div class="pfull"></div><textarea id="pvCap" rows="2" placeholder="Describe this photo…" aria-label="Description of photo ${n}">\n${esc(x.cap)}</textarea><div class="row" style="margin-top:12px"><span class="grow small muted">${inl()?`${padParts(p).ns.indexOf(n)+1} of ${p.photos.length}`:'Photo '+n}</span><button class="ib" id="pzO" aria-label="Zoom out">−</button><button class="ib" id="pzI" aria-label="Zoom in">+</button><button class="btn" id="pvCrop" data-ns>Crop</button><button class="btn pri" data-close>Close</button></div>`);const im=new Image();im.alt=x.cap||'Photo '+n;im.src=padUrl(id,n,b);$('#sheet .pfull').append(im);zoomPhoto($('#sheet .pfull'),im,[$('#pzO'),$('#pzI')]);
 /* saved as it is typed, like the list below the pad */
 $('#pvCap').oninput=e=>{const v=e.target.value;padEdit(id,q=>{const y=q.photos.find(z=>z.n===n);if(y)y.cap=v});if(P.id===id){const c=$(`#pScroll [data-pc="${n}"]`);if(c){c.value=v;fit(c)}}};
 $('#pvCrop').onclick=()=>cropPhoto(n)}
$('#pScroll').addEventListener('click',e=>{const g=k=>e.target.closest(`[data-${k}]`);let b;if(b=g('pv'))viewPhoto(+b.dataset.pv);else if(b=g('pi'))insertAt(tagOf(b.dataset.pi))});
$('#pScroll').addEventListener('input',e=>{const i=e.target.closest('[data-pc]');if(!i)return;fit(i);padEdit(P.id,p=>{const x=p.photos.find(y=>y.n===+i.dataset.pc);if(x)x.cap=i.value});padTabs()});
/* ---- crop and rotate: a frame over the photo, in fractions of its size ---- */
async function cropPhoto(n){const id=P.id,b=await phGet(id,n).catch(()=>null);if(!b){toast('This photo is not on this device yet. Connect to load it.');return}let bm;try{bm=await createImageBitmap(b)}catch{toast('This photo could not be opened.',{err:1});return}
 sheet(`<h2 class="mt">Crop or rotate</h2><div id="crop"><div class="cwrap"><canvas></canvas><div class="cclip"><div class="cshade"></div></div><div class="cbox" tabindex="0" role="group" aria-label="Crop frame. Arrow keys move it, Shift and arrow keys resize it">${['nw','n','ne','e','se','s','sw','w'].map(h=>`<i class="ch ${h}" data-h="${h}"></i>`).join('')}</div></div></div><div class="row" style="margin-top:14px;flex-wrap:nowrap"><button class="btn sm" id="cRot">Rotate</button><button class="btn sm" id="cRes">Reset</button><span class="grow"></span><button class="btn" id="cNo">Cancel</button><button class="btn pri" id="cGo">Save</button></div>`);
 const cv=$('#crop canvas'),box=$('#crop .cbox'),wrap=$('#crop .cwrap');let turn=0,c=[0,0,1,1];
 const draw=()=>{const side=turn%2;cv.width=side?bm.height:bm.width;cv.height=side?bm.width:bm.height;const x=cv.getContext('2d');x.translate(cv.width/2,cv.height/2);x.rotate(turn*Math.PI/2);x.drawImage(bm,-bm.width/2,-bm.height/2);x.setTransform(1,0,0,1,0,0)};
 const put=()=>{for(const e of [box,$('#crop .cshade')])Object.assign(e.style,{left:c[0]*100+'%',top:c[1]*100+'%',width:c[2]*100+'%',height:c[3]*100+'%'});$('#crop').dataset.ch=turn||c[2]<.999||c[3]<.999?'1':''};
 /* edges of the frame: left, top, right, bottom; never smaller than about a finger */
 const set=(h,s0,dx,dy)=>{const r=wrap.getBoundingClientRect(),mw=Math.min(1,44/r.width),mh=Math.min(1,44/r.height),k=(v,a,z)=>Math.min(z,Math.max(a,v));let l=s0[0],t=s0[1],R=l+s0[2],B=t+s0[3];
  if(h==='m'){l=k(l+dx,0,1-s0[2]);t=k(t+dy,0,1-s0[3]);R=l+s0[2];B=t+s0[3]}else{if(h.includes('w'))l=k(l+dx,0,R-mw);if(h.includes('e'))R=k(R+dx,l+mw,1);if(h.includes('n'))t=k(t+dy,0,B-mh);if(h.includes('s'))B=k(B+dy,t+mh,1)}c=[l,t,R-l,B-t];put()};
 draw();put();let drag=null;
 box.addEventListener('pointerdown',e=>{if(!e.isPrimary)return;e.preventDefault();box.focus();const r=wrap.getBoundingClientRect();drag={h:e.target.dataset.h||'m',x:e.clientX,y:e.clientY,w:r.width,t:r.height,c:c.slice()};box.setPointerCapture(e.pointerId)});
 box.addEventListener('pointermove',e=>{if(drag&&e.isPrimary)set(drag.h,drag.c,(e.clientX-drag.x)/drag.w,(e.clientY-drag.y)/drag.t)});for(const k of ['pointerup','pointercancel'])box.addEventListener(k,()=>{drag=null});
 box.addEventListener('keydown',e=>{const d={ArrowLeft:[-.02,0],ArrowRight:[.02,0],ArrowUp:[0,-.02],ArrowDown:[0,.02]}[e.key];if(d){e.preventDefault();set(e.shiftKey?'se':'m',c.slice(),...d)}});
 $('#cRot').onclick=()=>{turn=(turn+1)%4;c=[1-c[1]-c[3],c[0],c[3],c[2]];draw();put()};$('#cRes').onclick=()=>{turn=0;c=[0,0,1,1];draw();put()};$('#cNo').onclick=()=>viewPhoto(n);
 $('#cGo').onclick=async()=>{if(!$('#crop').dataset.ch){viewPhoto(n);return}const g=$('#cGo');g.disabled=true;g.textContent='Saving…';
  try{const W=Math.max(1,Math.round(c[2]*cv.width)),H=Math.max(1,Math.round(c[3]*cv.height)),o=document.createElement('canvas');o.width=W;o.height=H;o.getContext('2d').drawImage(cv,Math.round(c[0]*cv.width),Math.round(c[1]*cv.height),W,H,0,0,W,H);
   const out=await new Promise((y,j)=>o.toBlob(v=>v?y(v):j(new Error('The photo could not be saved.')),'image/jpeg',.9)),m=await swapPhoto(id,n,out);closeSheet();if(m)toast('Photo saved',{ms:7000,undo:async()=>{await swapPhoto(id,m,b)}})}
  catch(e){g.disabled=false;g.textContent='Save';toast(e?.message||'The photo could not be saved.',{err:1})}}}
/* a tap on [Photo 2] or a link while not typing opens it */
{let quiet=false;const sc=$('#pScroll');sc.addEventListener('pointerdown',e=>{const t=e.target;if(!t.matches('.pt'))return;const vv=window.visualViewport,kb=vv&&vv.height<innerHeight*.8;quiet=document.activeElement!==t||(e.pointerType==='touch'&&!kb)});
 sc.addEventListener('click',e=>{const t=e.target;if(!t.matches('.pt')||!quiet||t.selectionStart!==t.selectionEnd)return;const c=t.selectionStart;for(const m of t.value.matchAll(/\[Photo (\d+)\]|https?:\/\/[^\s<>"]+/g)){if(c<=m.index||c>=m.index+m[0].length)continue;if(m[1]){t.blur();viewPhoto(+m[1])}else{const u=m[0].replace(/[).,;:!?'\]]+$/,'');toast(u.length>60?u.slice(0,57)+'…':u,{act:['Open link',()=>window.open(u,'_blank','noopener')]})}return}})}
/* clear: gone from this device and Drive, with a short Undo for a wrong tap */
async function wipePad(p){for(const x of p.photos){padUnUrl(p.id,x.n);await phDel(p.id,x.n).catch(()=>{})}}
function endUndo(){const u=P.undo;if(!u)return;P.undo=null;clearTimeout(u.t);wipePad(u.p);padSoon(100)}
function padClear(){endUndo();const p=padGet(P.id);if(!p)return;if(padEmpty(p)&&!p.rev){if(padAll().length>1){localStorage.removeItem(PD+p.id);P.id=null;renderPad()}return}
 ls.set('paddel',[...ls.get('paddel',[]),{id:p.id,at:Date.now()+5500,ph:p.photos.map(x=>x.n)}]);localStorage.removeItem(PD+p.id);P.id=null;renderPad();
 P.undo={p,t:setTimeout(endUndo,5500)};toast(p.file?'Pad cleared · its Drive copy goes to the bin':'Pad cleared',{undo:()=>{if(!P.undo||P.undo.p.id!==p.id)return;clearTimeout(P.undo.t);P.undo=null;ls.set('paddel',ls.get('paddel',[]).filter(x=>x.id!==p.id));padPut(p);openPad(p.id)},ms:5000})}

/* ---------- pads in Drive ---------- */
const dget=(u,o)=>gfetch(u,o||{},GDR);
/* to Drive's bin, where it can be restored for 30 days; a restored pad comes back at the next sync */
async function ddel(id){try{await dget(`${DF}/${id}?fields=id`,{method:'PATCH',body:JSON.stringify({trashed:true})})}catch(e){if(e.status!==404)throw e}}
function dput(meta,blob,id){const B='tn'+uid(),body=new Blob([`--${B}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${B}\r\nContent-Type: ${blob.type}\r\n\r\n`,blob,`\r\n--${B}--`]);
 return dget(`${UF}${id?'/'+id:''}?uploadType=multipart&fields=id`,{method:id?'PATCH':'POST',body,raw:true,headers:{'Content-Type':'multipart/related; boundary='+B}})}
async function dlist(q){const out=[];let pt='';do{const s=new URLSearchParams({q,pageSize:'1000',spaces:'drive',fields:'nextPageToken,files(id,name,createdTime,modifiedTime,appProperties)'});if(pt)s.set('pageToken',pt);const r=await dget(`${DF}?${s}`);out.push(...(r.files||[]));pt=r.nextPageToken||''}while(pt);return out}
async function padFolder(acct){const c=ls.get('padfolder',null);if(c?.acct===acct){try{const f=await dget(`${DF}/${c.id}?fields=id,trashed`);if(!f.trashed)return c.id}catch(e){if(e.status!==404)throw e}}
 const f=(await dlist("mimeType='application/vnd.google-apps.folder' and trashed=false and appProperties has {key='tnpads' and value='1'}")).sort((a,b)=>a.createdTime<b.createdTime?-1:1)[0]||await dget(DF+'?fields=id',{method:'POST',body:JSON.stringify({name:'Scratch pads',mimeType:'application/vnd.google-apps.folder',appProperties:{tnpads:'1'}})});
 ls.set('padfolder',{id:f.id,acct});return f.id}
const fname=s=>s.replace(/[\\/:*?"<>|\n\r\t]+/g,' ').trim().slice(0,60);
const phName=(p,n)=>`${p.code} - Photo ${n}.jpg`;
/* further lines of a description are indented by two spaces, so they are never read as the next photo or as pad text */
const padFile=p=>p.text+(p.photos.length?SEP+p.photos.map(x=>`Photo ${x.n}: ${x.cap.replace(/\n/g,'\n  ')}`).join('\n')+`\n(Photo files are named "${p.code} - Photo N.jpg")\n`:'');
function padParse(s,has){if(!has)return {text:s,caps:{}};const i=s.lastIndexOf(SEP);if(i<0)return {text:s,caps:{}};const caps={};let k=null;for(const l of s.slice(i+SEP.length).split('\n')){const m=l.match(/^Photo (\d+): ?([^]*)$/);if(m)caps[k=m[1]]=m[2];else if(k!==null&&l.startsWith('  '))caps[k]+='\n'+l.slice(2);else k=null}return {text:s.slice(0,i),caps}}
async function pullPad(id,rf,phs){const ap=rf.appProperties||{},raw=await dget(`${DF}/${rf.id}?alt=media`,{as:'text'}),{text,caps}=padParse(raw,ap.ph==='1'),old=padGet(id),photos=[];
 for(const f of phs.filter(x=>caps[x.appProperties.n]!==undefined).sort((a,b)=>a.appProperties.n-b.appProperties.n)){const n=+f.appProperties.n,had=old?.photos.find(x=>x.n===n);if(had?.file!==f.id||!(await phGet(id,n))){const b=await dget(`${DF}/${f.id}?alt=media`,{as:'blob'});padUnUrl(id,n);await phPut(id,n,b)}photos.push({n,cap:caps[n],file:f.id})}
 const now=padGet(id);if(now&&(now.dirty||now.v!==old?.v))return false;/* edited while loading: next round decides */
 for(const x of old?.photos||[])if(!photos.some(y=>y.n===x.n)){padUnUrl(id,x.n);await phDel(id,x.n)}
 padPut({id,at:+ap.at||Date.parse(rf.createdTime)||Date.now(),ed:+ap.ed||Date.parse(rf.modifiedTime)||+ap.at||Date.now(),code:ap.code||'',text,photos,next:Math.max(+ap.next||1,...photos.map(x=>x.n+1)),v:(old?.v||0)+1,dirty:false,rev:ap.rev||'',file:rf.id,gone:[],acct:P.acct});
 if(P.id===id&&S.view==='pad'){if(!inl()){const t=$('#pText'),a=t.selectionStart,foc=document.activeElement===t;t.value=text;if(foc)t.setSelectionRange(Math.min(a,text.length),Math.min(a,text.length))}padPhotos()}return true}
async function pushPad(id,folder,phs){let p=padGet(id);if(!p)return;const v=p.v;
 for(const g of p.gone)await ddel(g);
 for(const x of p.photos){if(x.file)continue;let f=phs.find(y=>+y.appProperties.n===x.n)?.id;if(!f){const b=await phGet(id,x.n);if(!b)continue;f=(await dput({name:phName(p,x.n),parents:[folder],appProperties:{pad:id,n:String(x.n),kind:'photo'}},new Blob([b],{type:'image/jpeg'}))).id}const c=padGet(id);if(!c)return;const y=c.photos.find(z=>z.n===x.n);if(y)y.file=f;else c.gone.push(f);padPut(c)}
 p=padGet(id);if(!p)return;const rev=uid(),has=p.photos.length||p.text.includes(SEP),meta={name:`${p.code} - ${fname(padTitle(p))}.txt`,appProperties:{pad:id,kind:'text',rev,at:String(p.at),ed:String(padEd(p)),code:p.code,next:String(p.next),ph:has?'1':'0'}};
 const body=has&&!p.photos.length?p.text+SEP:padFile(p),sent=p.v,gone=p.gone.slice();if(!p.file)meta.parents=[folder];
 {const c=padGet(id);if(!c)return;c.tries=[...(c.tries||[]),rev].slice(-20);padPut(c)}/* noted before sending: if the answer is lost, the next sync knows this upload was ours */
 const r=await dput(meta,new Blob([body],{type:'text/plain;charset=UTF-8'}),p.file);const c=padGet(id);
 if(!c)return;/* cleared meanwhile: the clear list removes the Drive copy */
 c.file=r.id;c.rev=rev;c.tries=[];c.acct=P.acct;c.gone=c.gone.filter(g=>!gone.includes(g)||v!==sent);c.dirty=c.v!==sent;padPut(c)}
async function sameAsDrive(p,rf){const ap=rf.appProperties||{},{text,caps}=padParse(await dget(`${DF}/${rf.id}?alt=media`,{as:'text'}),ap.ph==='1');return text===p.text&&Object.keys(caps).length===p.photos.length&&p.photos.every(x=>caps[x.n]===x.cap)}
async function forkPad(id){/* same pad changed here and on another device: this version becomes its own pad */
 const p=padGet(id),q=padNew(p.text,[]);for(const x of p.photos){const b=await phGet(id,x.n);if(b)await phPut(q.id,x.n,b)}
 const now=padGet(id);const c=padGet(q.id);Object.assign(c,{text:now.text,at:p.at+1,ed:padEd(now),photos:now.photos.map(x=>({n:x.n,cap:x.cap,file:''})),next:now.next});padPut(c);for(const x of p.photos){padUnUrl(id,x.n);await phDel(id,x.n)}localStorage.removeItem(PD+id);
 if(P.id===id){P.id=c.id;ls.set('padid',c.id);if(S.view==='pad')padPhotos()}toast('This pad was also changed on another device, so both versions are kept.')}
async function doSync(){
 if(!P.acct||P.acctTok!==T.get()){P.acct=(await dget('https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)'))?.user?.emailAddress||'';P.acctTok=T.get()}if(!P.acct)return;
 const mine=padAll().filter(p=>!p.acct||p.acct===P.acct),dels=ls.get('paddel',[]);
 const folder=await padFolder(P.acct);
 for(const d of dels.filter(x=>x.at<=Date.now())){for(const f of await dlist(`trashed=false and appProperties has {key='pad' and value='${d.id}'}`))await ddel(f.id);for(const n of d.ph||[])await phDel(d.id,n).catch(()=>{});ls.set('paddel',ls.get('paddel',[]).filter(x=>x.id!==d.id))}
 const files=await dlist(`'${folder}' in parents and trashed=false`),texts=new Map(),ph=new Map();
 for(const f of files){const a=f.appProperties||{};if(!a.pad)continue;if(a.kind==='text')texts.set(a.pad,f);else if(a.kind==='photo'){if(!ph.has(a.pad))ph.set(a.pad,[]);ph.get(a.pad).push(f)}}
 const cleared=()=>new Set(ls.get('paddel',[]).map(x=>x.id));
 for(const p0 of mine){const p=padGet(p0.id);if(!p)continue;const rf=texts.get(p.id),phs=ph.get(p.id)||[];
  if(!rf){if(p.file){let there=false;try{const g=await dget(`${DF}/${p.file}?fields=id,trashed`);there=!g.trashed}catch(e){if(e.status!==404)throw e}if(there)continue;
    if(!p.dirty){if(P.id===p.id&&document.activeElement?.matches('.pt')&&S.view==='pad')P.id=null;localStorage.removeItem(PD+p.id);await wipePad(p);continue}
    const c=padGet(p.id);Object.assign(c,{file:'',rev:'',gone:[]});c.photos.forEach(x=>x.file='');padPut(c)}
   if(!padEmpty(p))await pushPad(p.id,folder,phs);continue}
  if((rf.appProperties.rev||'')===p.rev||(!p.rev&&!p.file&&false)){if(!p.ed&&!p.dirty){const c=padGet(p.id);if(c&&!c.ed){c.ed=+rf.appProperties.ed||Date.parse(rf.modifiedTime)||c.at;padPut(c)}}if(p.dirty)await pushPad(p.id,folder,phs);continue}
  if(!p.dirty){await pullPad(p.id,rf,phs);continue}
  if(!p.rev){const c=padGet(p.id);c.file=rf.id;padPut(c);await pushPad(p.id,folder,phs);continue}/* first upload was cut off before it was noted */
  if(p.tries?.includes(rf.appProperties.rev)||await sameAsDrive(p,rf)){const c=padGet(p.id);if(!c)continue;c.file=rf.id;c.rev=rf.appProperties.rev||'';c.tries=[];padPut(c);await pushPad(p.id,folder,phs);continue}/* our own upload, not another device */
  await forkPad(p.id);await pullPad(p.id,rf,phs)}
 for(const [id,rf] of texts)if(!padGet(id)&&!cleared().has(id))await pullPad(id,rf,ph.get(id)||[])}
function syncPads(){clearTimeout(P.t);if(!online()||!T.get()){padStat();connUI();return Promise.resolve()}if(P.sync){P.again=true;return P.sync}
 let err=null;P.sync=(navigator.locks?navigator.locks.request('tn-pads',doSync):doSync()).catch(e=>{err=e}).finally(()=>{P.sync=null;P.last=Date.now();connUI();
  const cur=padGet(P.id);if(cur?.auto&&padEmpty(cur)&&padAll().length>1){localStorage.removeItem(PD+cur.id);P.id=null}/* the blank pad a new device starts with */
  if(S.view==='pad'){if(!P.id||!padGet(P.id)){P.id=null;renderPad()}else{padTabs();if($('#pq').value)padSearch()}padStat(err&&!['offline','signin'].includes(err.code)?'Saved here · Drive copy failed: '+errText(err?.code?err:{message:err?.message,server:GDR}):'')}
  const wait=ls.get('paddel',[]).map(x=>x.at-Date.now()).filter(x=>x>0);if(P.again){P.again=false;padSoon(500)}else if(!err&&(padAll().some(p=>p.dirty&&(p.rev||!padEmpty(p)))||wait.length))padSoon(Math.max(3000,...wait))});padStat();return P.sync}
/* ---------- things shared from other apps ---------- */
/* what was shared stays in the store until a place is chosen, so closing the app never loses it */
let shBusy=false;
async function takeShared(){if(shBusy)return;const open=!$('#ov').classList.contains('hide');if(open&&!$('#shNew'))return;
 let keys,all;try{keys=await idb('shared','readonly',s=>s.getAllKeys());all=await idb('shared','readonly',s=>s.getAll())}catch{return}
 if(!all.length||shBusy)return;
 const pads=padAll().filter(p=>!padEmpty(p)),txt=all.map(sharedText).filter(Boolean).join('\n\n');
 const n=all.reduce((a,h)=>a+(h.files||[]).length,0),what=n?(n===1?'photo':`${n} photos`):'text';
 const last=p=>{const l=p.text.split('\n').map(x=>x.trim()).filter(Boolean);return l.length>1?'… '+l.at(-1).slice(0,60):''};
 document.activeElement?.blur?.();
 sheet(`<h2>Add the ${what} to…</h2><div class="shl">${txt?`<div class="shprev"><div>${esc(txt.slice(0,300))}</div></div>`:''}<div class="shtop">${!n&&txt?`<button class="btn pri" id="shNote"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/></svg>Quick note</button>`:''}<button class="btn pri" id="shNew"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/></svg>New pad</button></div>${pads.length?'<div class="small muted shor">Or add to a pad</div>':''}${pads.map(p=>`<button class="btn shp" data-sh="${esc(p.id)}"><b>${esc(padTitle(p).slice(0,50))}</b><span class="small muted">${esc([padWhen(p),p.photos.length?`${p.photos.length} photo${p.photos.length>1?'s':''}`:'',last(p)].filter(Boolean).join(' · '))}</span></button>`).join('')}<button class="btn" id="shNo">Don't save it</button></div>`);
 $('#shNew').onclick=()=>{closeSheet();putShared(keys,all,null)};
 if($('#shNote'))$('#shNote').onclick=()=>{closeSheet();noteShared(keys,txt)};
 $$('#sheet [data-sh]').forEach(b=>b.onclick=()=>{closeSheet();putShared(keys,all,b.dataset.sh)});
 $('#shNo').onclick=async()=>{closeSheet();await dropShared(keys).catch(()=>{});toast('Not saved')}}
function sharedText(h){let text=(h.text||'').trim(),title=(h.title||'').trim(),url=(h.url||'').trim();if((h.files||[]).length)title='';if(url&&text.includes(url))url='';if(title&&text.includes(title))title='';return [title,text,url].filter(Boolean).join('\n')}
/* into the quick note box, to check before saving; below anything not saved yet, as a separate note */
function toNoteBox(txt){const ta=$('#noteText'),a=ta.value.trimEnd();ta.value=(a?a+'\n\n':'')+txt;ss.set(ta.value);go('note')}
async function noteShared(keys,txt){if(shBusy)return;shBusy=true;try{toNoteBox(txt);await dropShared(keys);toast('Check it, then tap Save note')}
 catch(e){toast('The shared item could not be added: '+(e?.message||'unknown error'),{err:1})}finally{shBusy=false}}
const dropShared=keys=>idb('shared','readwrite',s=>{keys.forEach(k=>s.delete(k))});
async function putShared(keys,all,to){if(shBusy)return;shBusy=true;try{
 let id=to&&padGet(to)?to:null;const old=!!id;if(!id)id=(padAll().find(padEmpty)||padNew()).id;P.id=id;ls.set('padid',id);
 for(const [i,h] of all.entries()){let text=(h.text||'').trim(),title=(h.title||'').trim(),url=(h.url||'').trim();const files=h.files||[],one=files.length===1;if(url&&text.includes(url))url='';if(/\.\w{2,4}$|^(img|image|photo|dsc)[\W_\d]*/i.test(title)&&files.length)title='';if(title&&text.includes(title))title='';
  let cap='',body='';if(one){const links=[...text.matchAll(/https?:\/\/\S+/g)].map(m=>m[0]);const rest=text.replace(/https?:\/\/\S+/g,' ').replace(/[^\S\n]+/g,' ').replace(/ ?\n ?/g,'\n').replace(/\n{3,}/g,'\n\n').trim();if(rest.length<=300){cap=rest||title;body=[...links,url].filter(Boolean).join('\n')}else body=[text,url].filter(Boolean).join('\n')}else body=[title,text,url].filter(Boolean).join('\n');
  const add=t=>padEdit(id,q=>{const a=q.text.replace(/\s+$/,'');q.text=(a?a+'\n\n':'')+t+'\n'});
  if(body)add(body);await dropShared([keys[i]]);
  if(files.length){const n=await addPhotos(id,files,one?[cap]:[]);if(!n&&cap)add(cap)}}
 go('pad');toast(old?`Added to "${padTitle(padGet(id)).slice(0,30)}"`:'Added to a new pad')
 }catch(e){toast('The shared item could not be added: '+(e?.message||'unknown error'),{err:1})}finally{shBusy=false}}
window.addEventListener('storage',e=>{if(e.key&&e.key.startsWith(PD)&&S.view==='pad'&&!$('#pScroll').contains(document.activeElement))renderPad()});
window.addEventListener('pagehide',()=>{if(P.undo)endUndo()});

/* ---------- routing ---------- */
const TITLES={pad:'Pad',tasks:'Tasks',notes:'Notes',long:'Notes',docs:'Notes',health:'Health',settings:'Settings'},NAVG={long:'notes',docs:'notes'};
const NTABS=[['notes','Quick'],['long','Long'],['perm','Permanent'],['about','About me']];
function renderNTabs(h){const on=k=>k===h||(h==='docs'&&k===S.docTab);$('#nTabs').innerHTML=NTABS.map(([k,l])=>`<button data-go="${k}" aria-pressed="${on(k)}">${l}</button>`).join('');$('#nTabs').classList.toggle('hide',!['notes','long','docs'].includes(h))}
function route(){let h=(location.hash||'').slice(1);S.hash=h;let focus=false;if(h==='note'){h='notes';focus=true}if(h==='shop'){S.tab='shop';h='tasks'}if(h==='perm'||h==='about'){S.docTab=h;h='docs'}let np=false;if(h==='newpad'){h='pad';np=true}if(!TITLES[h])h=TITLES[pref.open]?pref.open:'pad';if(h!=='settings'){S.prevView=h;S.prev=h==='docs'?S.docTab:h}else if(!S.prev){S.prev=S.prevView='pad'}S.view=h;document.body.classList.toggle('vpad',h==='pad');renderNTabs(h);
 $$('.view').forEach(v=>v.classList.toggle('hide',v.id!=='v-'+h));$$('.nav button').forEach(b=>{if(b.dataset.v===(NAVG[h]||h))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 $('#vtitle').textContent=TITLES[h];srchSync();
 if(h==='notes'){if(!S.notes)loadNotes();else renderNotes();if(focus)setTimeout(()=>{const t=$('#noteText');t.focus();t.setSelectionRange(t.value.length,t.value.length)},80)}
 if(h==='docs')loadDoc(!S.docs[S.docTab]);if(h==='long'&&!S.longFiles)loadLong();if(h==='tasks'){renderTasksAll();grow()}if(h==='pad'){np?newPad():renderPad();if(Date.now()-(P.last||0)>20e3)syncPads()}$('#docBtn').classList.toggle('hide',h==='settings');if(h==='settings')renderSettings();if(h==='health'){renderHealth();if(!H.loaded)loadHealth()}}
$$('.nav button').forEach(b=>b.onclick=()=>{const same=(NAVG[S.view]||S.view)===b.dataset.v;go(b.dataset.v);if(same||Date.now()-S.lastLoad>20e3)setTimeout(()=>refreshView(true),0)});
/* ---------- settings page ---------- */
const SETS=[['Scratch pad',[['photos','Photos',[['in','In the text'],['below','Below the text']]],['size','Photo size in the text',[['s','Small'],['m','Medium']]],['text','Text size',[['s','Small'],['n','Normal'],['l','Large']]]]],
 ['App',[['open','Open on',[['pad','Pad'],['tasks','Tasks'],['notes','Notes']]],['theme','Colours',[['auto','Same as device'],['light','Light'],['dark','Dark']]],['keep','Keep unsaved text on this device',[['on','On'],['off','Off']],'Unfinished quick notes, and the Tasks, Shopping and gym boxes. Off: that text is lost when the app closes. Scratch pads are always kept.']]]];
function renderSettings(){$('#setBody').innerHTML=SETS.map(([g,rows])=>`<div class="grp">${g}</div><div class="slist">${rows.map(([k,l,o,note])=>`<div class="setr"><span id="set-${k}">${l}</span><div class="sgm" role="group" aria-labelledby="set-${k}">${o.map(([v,t])=>`<button data-set="${k}" data-val="${v}" aria-pressed="${pref[k]===v}">${t}</button>`).join('')}</div>${note?`<span class="small muted">${note}</span>`:''}</div>`).join('')}</div>`).join('')+`<p class="small muted" style="text-align:center">These choices are for this device only.<br>Version ${APPV} · ${!online()?'Offline':T.get()?'Connected':'Not connected'}</p>`}
$('#setBody').addEventListener('click',e=>{const b=e.target.closest('[data-set]');if(!b)return;const {set:k,val:v}=b.dataset;pref[k]=v;ls.set('pref',pref);applyPref();renderSettings();$(`#setBody [data-set="${k}"][data-val="${v}"]`)?.focus();if(k==='keep'){ss.set($('#noteText').value);keepDrafts()}});
$('#setBtn').onclick=()=>{if(S.view==='settings')go(S.prev);else go('settings')};
window.addEventListener('hashchange',()=>{if(location.hash.slice(1)!==S.hash)route()});
function refreshView(quiet){loadTasks(quiet);syncPads();if(editing())return;if(S.view==='notes')loadNotes();if(S.view==='docs')loadDoc(true);if(S.view==='long')S.longId?openLong(S.longId):loadLong();if(S.view==='health')loadHealth(quiet)}
$('#refreshBtn').onclick=()=>T.get()?refreshView():signIn();
$('#connBtn').onclick=signIn;
function docUrl(){if(S.view==='pad'){const f=ls.get('padfolder',null);return f?`https://drive.google.com/drive/folders/${f.id}`:'https://drive.google.com/drive/my-drive'}const v=S.view,d=id=>`https://docs.google.com/document/d/${id}/edit`;
 if(v==='notes')return d(NOTES);if(v==='docs')return d(DOCS[S.docTab][0]);
 if(v==='long')return S.longId&&!$('#longDoc').classList.contains('hide')?d(S.longId):`https://drive.google.com/drive/folders/${LONG}`;
 if(v==='health')return `https://docs.google.com/spreadsheets/d/${HL}/edit`;return `https://docs.google.com/spreadsheets/d/${SHEET}/edit`}
$('#docBtn').addEventListener('click',()=>{$('#docBtn').href=docUrl()});
const SROW={pad:'pqRow',notes:'nqRow',docs:'dqRow'},SIN={pad:'pq',notes:'nq',docs:'dq'};
function srchSync(){const r=SROW[S.view];$('#srchBtn').classList.toggle('hide',!r);$('#srchBtn').setAttribute('aria-expanded',String(!!r&&!$('#'+r).classList.contains('hide')))}
$('#srchBtn').onclick=()=>{const r=SROW[S.view];if(!r)return;const row=$('#'+r),open=row.classList.toggle('hide')===false;srchSync();if(open)$('#'+SIN[S.view]).focus();else if(S.view==='pad')padSrchOff()};

/* ---------- back button ---------- */
/* Main pages add nothing to the browser history, so back leaves the app. Whatever is open on top, and the pages
   under Quick notes, each hold one history step, so back closes them one at a time, the newest first */
function go(h){history.replaceState(history.state,'','#'+h);route()}
const shown=e=>!!e&&e.offsetParent!==null,openEd=()=>$$('#notesList .ed,.pedit').find(shown);
function layers(){const L=[],v=S.view==='settings'?S.prevView:S.view,add=(close,dirty)=>L.push({close,dirty});
 if(v==='long'||v==='docs')add(()=>go('notes'));
 if(v==='long'&&S.longId)add(()=>$('#longBack').onclick());
 if(v==='long'&&!S.longId&&$('#lq').value)add(()=>{$('#lq').value='';loadLong()});
 if(v==='tasks'&&!$('#fPanel').classList.contains('hide'))add(()=>$('#fBtn').onclick());
 if(SROW[v]&&!$('#'+SROW[v]).classList.contains('hide'))add(()=>{if(v==='pad')return padSrchOff();$('#'+SIN[v]).value='';$('#'+SROW[v]).classList.add('hide');srchSync();v==='notes'?renderNotes():loadDoc(false)});
 if(S.view==='settings')add(()=>go(S.prev));
 const ed=openEd();if(ed)add(()=>ed.querySelector('[data-a=x]').click(),()=>[...ed.querySelectorAll('textarea')].some(t=>t.value!==t.defaultValue));
 if(!$('#ov').classList.contains('hide'))add(closeSheet,()=>$('#crop')?$('#crop').dataset.ch==='1':!$('#rpGo')&&!$('#pvCap')&&sheetVals()!==sheet0);
 return L}
const bk={wait:false,armed:0,due:false};
/* wait: a history step made here, not by the person, is on its way */
/* every step is stamped, so one without a stamp is an address opened from outside, such as a home screen shortcut */
function syncBack(){bk.due=false;if(bk.wait)return;if(!history.state)history.replaceState({d:0},'');const want=layers().length,cur=history.state?.d||0;
 if(want>cur)for(let d=cur+1;d<=want;d++)history.pushState({d},'','#'+S.hash);
 else if(want<cur){bk.wait=true;history.go(want-cur)}}
const backSoon=()=>{if(!bk.due){bk.due=true;setTimeout(syncBack,0)}};
window.addEventListener('popstate',e=>{const at=()=>history.replaceState(history.state,'','#'+S.hash);
 if(!e.state){bk.wait=false;backSoon();return}/* hashchange opens it */
 if(bk.wait){bk.wait=false;at();syncBack();return}
 const to=e.state?.d||0;for(let n=layers().length-to;n>0;n--){const top=layers().pop();if(!top)break;
  if(top.dirty?.()&&Date.now()-bk.armed>5000){bk.armed=Date.now();toast('Press back again to discard',{ms:5000});bk.wait=true;history.go(n);return}
  bk.armed=0;top.close()}
 at();syncBack()});
document.addEventListener('input',()=>{bk.armed=0;backSoon()});

/* ---------- unfinished text on the main pages ---------- */
/* kept on the device, as the quick note is, because back leaves the app from there. Health entries only for the same day */
let gymTyped=false;const GYM=['gEx','gW','gR','gS'];
function keepDrafts(){if(pref.keep!=='on'){localStorage.removeItem('tn:drafts');return}ls.set('drafts',{day:qToday(),nl:$('#nlText').value,shop:S.shopDraft||'',gym:gymTyped?GYM.map(k=>$('#'+k).value):null,bw:$('#bwIn').value})}
document.addEventListener('input',e=>{const k=e.target.id;if(GYM.includes(k))gymTyped=true;if(GYM.includes(k)||['nlText','shopIn','bwIn'].includes(k))keepDrafts()});
function restoreDrafts(){const d=ls.get('drafts',null);if(!d)return;$('#nlText').value=d.nl||'';if(d.nl)nlOpen(true);S.shopDraft=d.shop||'';if(d.day!==qToday())return;$('#bwIn').value=d.bw||'';if(d.gym){gymTyped=true;GYM.forEach((k,i)=>$('#'+k).value=d.gym[i]||'')}}
/* a health box saves when it is left: leaving the app counts too */
document.addEventListener('visibilitychange',()=>{const i=document.activeElement;if(document.visibilityState==='hidden'&&i?.matches?.('#hForm [data-hi]')&&(habOf(H.day)?.[i.dataset.hi]||'')!==i.value.trim())setHab(H.day,{[i.dataset.hi]:i.value.trim()},true)});

/* ---------- phone keyboard ---------- */
/* a keyboard that covers the page: the pad and open boxes take only the part that is still visible */
const vv=window.visualViewport;let kbWas=false;
function vvSync(){if(!vv||vv.scale>1.05)return;const kb=innerHeight-vv.height>120&&!!document.activeElement?.matches('input,textarea,select'),st=document.documentElement.style;
 st.setProperty('--vvh',Math.round(vv.height)+'px');st.setProperty('--vtop',Math.round(vv.offsetTop)+'px');document.body.classList.toggle('kb',kb);if(kb&&!kbWas)setTimeout(seeCaret,60);kbWas=kb}
/* the line being written may end up under the edge when the pad gets shorter */
function seeCaret(){const a=document.activeElement,box=$('#pScroll');if(!a?.matches('.pt')){if(box.contains(a)||$('#sheet').contains(a))a.scrollIntoView({block:'nearest'});return}
 const m=document.createElement('div'),c=getComputedStyle(a);m.style.cssText=`position:absolute;visibility:hidden;left:0;top:0;white-space:pre-wrap;overflow-wrap:break-word;box-sizing:border-box;width:${a.clientWidth}px;padding:${c.padding};font:${c.font};line-height:${c.lineHeight}`;
 m.textContent=a.value.slice(0,a.selectionEnd)+'\u200b';document.body.append(m);const y=a.getBoundingClientRect().top-box.getBoundingClientRect().top+box.scrollTop+m.offsetHeight-parseFloat(c.paddingBottom),lh=parseFloat(c.lineHeight);m.remove();
 if(y>box.scrollTop+box.clientHeight-10)box.scrollTop=y-box.clientHeight+14;else if(y-lh<box.scrollTop)box.scrollTop=Math.max(0,y-lh*2)}
$('#pScroll').addEventListener('input',()=>requestAnimationFrame(seeCaret));
if(vv){vv.addEventListener('resize',vvSync);vv.addEventListener('scroll',vvSync)}
document.addEventListener('focusout',()=>setTimeout(vvSync,50));

/* ---------- refresh loop ---------- */
const editing=()=>!!document.querySelector('#notesList .ed,.pedit');
setInterval(()=>{connUI();const vis=document.visibilityState==='visible',age=Date.now()-S.lastLoad;if(vis&&age>60e3&&T.get()){loadTasks(true);syncPads();if(S.view==='notes'&&!editing())loadNotes()}},30e3);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){connUI();if(document.visibilityState==='visible')takeShared();if(T.get()&&Date.now()-S.lastLoad>20e3){loadTasks(true);syncPads();if(S.view==='notes'&&!editing())loadNotes();if(S.view==='health'&&H.loaded)loadHealth(true)}}});
window.addEventListener('online',()=>{connUI();loadGis().catch(()=>{});loadTasks(true);syncPads()});window.addEventListener('offline',()=>{connUI();padStat()});

/* ---------- boot ---------- */
S.tab=ls.get('tab','open');H.tab=ls.get('htab','today');if(!['today','gym','progress'].includes(H.tab))H.tab='today';if(!TABS.some(([k])=>k===S.tab))S.tab='open';$('#noteText').value=ss.get();restoreDrafts();$('#noteDate').textContent=lbl(qToday());
{const c=ls.get('base',null);if(c?.rows){S.base=c.rows;S.syncedAt=c.at;S.loaded=true}overlay();if(qGet().length)S.loaded=true}
applySettings(ls.get('cfg',null));setSync('ok');connUI();route();new MutationObserver(backSoon).observe(document.querySelector('.app'),{subtree:true,childList:true,attributes:true,attributeFilter:['class']});new MutationObserver(backSoon).observe($('#ov'),{attributes:true,attributeFilter:['class']});syncBack();takeShared();navigator.storage?.persist?.().catch(()=>{});
if(!S.loaded){$('#tList').innerHTML='<div class="empty" style="margin-top:14px">Tap Connect to load your tasks.</div>'}
if(online())loadGis().then(connUI,()=>{});
if(T.get())(async()=>{if(!NOTES)await loadSettings();else loadSettings();await loadTasks();if(!['tasks','pad'].includes(S.view))route()})();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
