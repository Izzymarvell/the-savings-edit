const DB_NAME="savings-edit-db", STORE="state";
let state={goals:[],transactions:[],checkins:[],dream:"",challengeStart:null,selectedGoal:null};
const $=id=>document.getElementById(id);
const money=n=>new Intl.NumberFormat("en-GB",{style:"currency",currency:"GBP"}).format(n||0);
const today=()=>new Date().toISOString().slice(0,10);
function dbOpen(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB_NAME,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function load(){try{const db=await dbOpen();const val=await new Promise((res,rej)=>{const r=db.transaction(STORE).objectStore(STORE).get("main");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});if(val)state=val;else{state.goals=[{id:1,name:"Emergency Fund",target:5000,opening:0,emoji:"🛡️"},{id:2,name:"Dream Holiday",target:2500,opening:0,emoji:"✈️"},{id:3,name:"Future Home",target:15000,opening:0,emoji:"🏡"}];state.selectedGoal=1;await save()} }catch(e){alert("Could not open local storage. Please use Safari and try again.")}}
async function save(){const db=await dbOpen();return new Promise((res,rej)=>{const tx=db.transaction(STORE,"readwrite");tx.objectStore(STORE).put(state,"main");tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error)})}
function bal(g){return g.opening+state.transactions.filter(t=>t.goalId===g.id).reduce((s,t)=>s+t.amount,0)}
function pct(g){return g.target?Math.min(100,bal(g)/g.target*100):0}
function notify(msg){$("notice").textContent=msg;$("notice").classList.remove("hidden");setTimeout(()=>$("notice").classList.add("hidden"),4200)}
function setTab(name){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("hidden",v.id!==name));document.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("active",b.dataset.tab===name));if(name==="jars")renderJars();if(name==="activity")renderActivity()}
function render(){
 const total=state.goals.reduce((s,g)=>s+bal(g),0),target=state.goals.reduce((s,g)=>s+g.target,0);
 $("total").textContent=money(total);$("targetLabel").textContent=`Combined target ${money(target)}`;$("overallPct").textContent=(target?total/target*100:0).toFixed(1)+"%";$("overallBar").style.width=Math.min(100,target?total/target*100:0)+"%";
 const now=new Date(),start=new Date(now);start.setDate(now.getDate()-((now.getDay()+6)%7));const week=start.toISOString().slice(0,10),month=today().slice(0,7);
 $("weekTotal").textContent=money(state.transactions.filter(t=>t.date>=week).reduce((s,t)=>s+t.amount,0));
 $("monthTotal").textContent=money(state.transactions.filter(t=>t.date.slice(0,7)===month).reduce((s,t)=>s+t.amount,0));
 $("goalList").innerHTML=state.goals.map(g=>`<article class="goal" data-open="${g.id}"><div class="row"><h3>${g.emoji} ${esc(g.name)}</h3><span class="badge">${pct(g).toFixed(0)}%</span></div><div class="amount">${money(bal(g))}</div><div class="bar"><div class="fill" style="width:${pct(g)}%"></div></div><p class="small">${money(Math.max(0,g.target-bal(g)))} remaining · target ${money(g.target)}</p></article>`).join("")||'<p class="muted">Create your first savings jar to get started.</p>';
 $("goalList").querySelectorAll("[data-open]").forEach(el=>el.onclick=()=>{state.selectedGoal=Number(el.dataset.open);setTab("jars")});
 const achieved=state.goals.flatMap(g=>[25,50,75,100].map(m=>({g,m,ok:pct(g)>=m}))).filter(x=>x.ok);
 $("badges").innerHTML=[25,50,75,100].map(m=>`<div class="milestone">${achieved.some(x=>x.m===m)?"🏆":"🔒"}<br>${m}%</div>`).join("");
 const wk=today(),checked=state.checkins.includes(wk);$("checkin").disabled=checked;$("checkin").textContent=checked?"Check-in completed ✓":"Complete this week's check-in";$("checkinText").textContent=checked?"You've checked in today. Lovely work.":"No deposit required — just show up for your goals.";
 renderJars();renderActivity();renderDreams();
}
function renderJars(){
 $("jarChooser").innerHTML=state.goals.map(g=>`<button data-pick="${g.id}" class="${state.selectedGoal===g.id?"primary":""}" style="margin:0 5px 8px 0">${g.emoji} ${esc(g.name)}</button>`).join("");
 $("jarChooser").querySelectorAll("[data-pick]").forEach(b=>b.onclick=()=>{state.selectedGoal=Number(b.dataset.pick);renderJars()});
 const g=state.goals.find(x=>x.id===state.selectedGoal);if(!g){$("jarDetail").innerHTML='<p class="muted">Choose or create a savings jar.</p>';return}
 $("jarDetail").innerHTML=`<section class="panel" style="text-align:center"><h3>${g.emoji} ${esc(g.name)}</h3><div class="amount">${money(bal(g))}</div><div class="small">of ${money(g.target)}</div><div class="jar-visual"><div class="jar-liquid" style="height:${pct(g)}%">${pct(g).toFixed(0)}%</div></div><div class="milestones">${[25,50,75,100].map(m=>`<div class="milestone">${pct(g)>=m?"🏅":"🔒"}<br>${m}%</div>`).join("")}</div><label>Update target (£)</label><input id="editTarget" type="number" min="0.01" step="0.01" value="${g.target}"><button id="updateTarget" style="margin-top:8px">Update target</button><button class="danger" id="deleteGoal" style="margin:8px 0 0 8px">Delete jar</button></section>`;
 $("updateTarget").onclick=async()=>{const n=Number($("editTarget").value);if(n>0){g.target=n;await save();render();notify("Savings target updated.")}};
 $("deleteGoal").onclick=async()=>{if(confirm(`Delete ${g.name} and its transaction history?`)){state.goals=state.goals.filter(x=>x.id!==g.id);state.transactions=state.transactions.filter(t=>t.goalId!==g.id);state.selectedGoal=state.goals[0]?.id||null;await save();render();notify("Savings jar deleted.")}};
 $("depositGoal").innerHTML=state.goals.map(g=>`<option value="${g.id}">${esc(g.name)}</option>`).join("");if(g)$("depositGoal").value=String(g.id);
}
function renderActivity(){
 $("depositDate").value=$("depositDate").value||today();
 const tx=[...state.transactions].sort((a,b)=>b.date.localeCompare(a.date));
 $("history").innerHTML=tx.map(t=>{const g=state.goals.find(x=>x.id===t.goalId);return `<div class="entry"><div><strong>${esc(g?.name||"Savings")}</strong><div class="small">${t.date}${t.note?" · "+esc(t.note):""}</div></div><div style="text-align:right"><div class="positive">+${money(t.amount)}</div><button class="small danger" data-remove="${t.id}" style="padding:4px 7px;margin-top:4px">Remove</button></div></div>`}).join("")||'<p class="small">Your first deposit will appear here.</p>';
 $("history").querySelectorAll("[data-remove]").forEach(b=>b.onclick=async()=>{if(confirm("Remove this deposit?")){state.transactions=state.transactions.filter(t=>t.id!==Number(b.dataset.remove));await save();render();notify("Deposit removed and balance recalculated.")}});
 const buckets=[];for(let i=5;i>=0;i--){const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-i);const key=d.toISOString().slice(0,7);buckets.push({key,label:d.toLocaleDateString("en-GB",{month:"short"}),value:state.transactions.filter(t=>t.date.slice(0,7)===key).reduce((s,t)=>s+t.amount,0)})}
 const max=Math.max(1,...buckets.map(x=>x.value));$("monthlyChart").innerHTML=`<div style="display:flex;align-items:end;gap:8px;height:145px">${buckets.map(x=>`<div style="flex:1;text-align:center"><div style="height:${Math.max(3,x.value/max*105)}px;background:#86a891;border-radius:6px 6px 0 0"></div><div class="small">${x.label}</div><div class="small">${Math.round(x.value)}</div></div>`).join("")}</div>`;
}
function renderDreams(){$("dreamNote").value=state.dream||"";const n=state.challengeStart===null?0:Math.max(0,state.transactions.filter(t=>t.date>=state.challengeStart.date).reduce((s,t)=>s+t.amount,0));$("challengeAmount").textContent=money(n)+" / £100";$("challengeBar").style.width=Math.min(100,n)+"%"}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>setTab(b.dataset.tab)));
$("homeAdd").onclick=()=>setTab("activity");
$("saveDeposit").onclick=async()=>{const amount=Number($("depositAmount").value),goalId=Number($("depositGoal").value),date=$("depositDate").value;if(!amount||amount<=0||!goalId||!date){notify("Choose a jar, enter a positive amount and select a date.");return}state.transactions.push({id:Date.now(),goalId,amount,date,note:$("depositNote").value.trim()});await save();$("depositAmount").value="";$("depositNote").value="";render();notify("Deposit recorded. Every little step counts! ✨")};
$("createGoal").onclick=async()=>{const name=$("newName").value.trim(),target=Number($("newTarget").value);if(!name||target<=0){notify("Enter a name and a target greater than zero.");return}const id=Math.max(0,...state.goals.map(g=>g.id))+1;state.goals.push({id,name,target,opening:0,emoji:"💎"});state.selectedGoal=id;$("newName").value="";$("newTarget").value="";await save();render();notify("Your new savings jar is ready!")};
$("checkin").onclick=async()=>{state.checkins.push(today());await save();render();notify("Weekly check-in complete. Well done for showing up!")};
$("saveDream").onclick=async()=>{state.dream=$("dreamNote").value;await save();notify("Your motivation note is saved.")};
$("startChallenge").onclick=async()=>{state.challengeStart={date:today()};await save();renderDreams();notify("Your £100 challenge has started!")};
$("exportData").onclick=()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="savings-edit-backup.json";a.click();URL.revokeObjectURL(url);$("backupStatus").textContent="Backup exported. Store it somewhere safe."};
$("importFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());if(!Array.isArray(data.goals)||!Array.isArray(data.transactions))throw Error();state=data;await save();render();$("backupStatus").textContent="Backup restored successfully."}catch{ $("backupStatus").textContent="That file doesn't look like a valid Savings Edit backup."}};
$("resetData").onclick=async()=>{if(confirm("Permanently delete all goals and transactions from this device? Export a backup first if you may need it.")){state={goals:[],transactions:[],checkins:[],dream:"",challengeStart:null,selectedGoal:null};await save();render();notify("All app data deleted.")}};
(async()=>{await load();if(navigator.storage?.persist)await navigator.storage.persist();render();if("serviceWorker"in navigator)navigator.serviceWorker.register("./sw.js").catch(()=>{});})();
