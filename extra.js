import {getApp} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {getAuth,onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {getFirestore,collection,doc,onSnapshot,updateDoc} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const app=getApp(),auth=getAuth(app),db=getFirestore(app);
const $=i=>document.getElementById(i);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const fmt=n=>(Math.round(n*100)/100).toLocaleString("ro-RO")+" MDL";
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const ro=d=>d?d.split("-").reverse().join("."):"";
const sum=(a,k)=>(a||[]).reduce((s,x)=>s+(x[k]||0),0);
const STG=["De filmat","Filmat","În montaj","Predat"];
let uid,P=[],S={},un=[],view=new Date(),day="";

document.head.insertAdjacentHTML("beforeend",`<link rel="manifest" href="manifest.json"><link rel="apple-touch-icon" href="icon-192.png"><meta name="theme-color" content="#0c1218"><style>
.xp{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:20px}.xc{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;min-width:0}
.xh{display:flex;justify-content:space-between;align-items:center;font-weight:800;margin-bottom:8px}
.cal{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;text-align:center}.cal small{color:var(--mut)}.cal button{padding:5px 0;border-color:transparent}
.cal .has{background:var(--warnbg);color:var(--warn)}.cal .dbl{background:var(--badbg);color:var(--bad)}.cal .now{border-color:var(--ink)}
.ch{display:flex;align-items:flex-end;gap:4px;height:150px}.ch div{flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;text-align:center;font-size:.68rem;color:var(--mut)}.ch i{background:var(--acc);border-radius:4px 4px 0 0}
.xb{margin-top:16px;padding-top:14px;border-top:1px dashed var(--line);display:grid;gap:8px}.xr{display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end}.xr>*{flex:1;min-width:120px}.xr>button{flex:0;min-width:auto;white-space:nowrap}.late{color:var(--bad);font-weight:700}
.xb .xr>label{flex:1 1 140px;min-width:0;max-width:100%}.xb input[type=date]{-webkit-appearance:none;appearance:none;display:block;width:100%;min-width:0;max-width:100%;height:44px;padding:8px 10px}.xb input[type=date]::-webkit-date-and-time-value{text-align:left;margin:0}#list .job{min-width:0;overflow:hidden}#fo input[type=date]{min-width:0;max-width:100%}
@media(max-width:700px){.xp{grid-template-columns:1fr}}</style>`);
document.querySelector(".stats").insertAdjacentHTML("afterend",'<div class="xp"><div class="xc" id="xcal"></div><div class="xc" id="xch"></div></div>');
$("fo").querySelector(".btns").insertAdjacentHTML("beforebegin",'<div class="f late" id="xwarn" role="alert"></div>');

const outs=()=>P.flatMap(j=>(j.out||[]).map(o=>({...o,n:j.name})));
function warn(){const l=outs().filter(o=>o.date===$("od").value);$("xwarn").textContent=l.length?"Atenție, în ziua aceasta ai deja: "+l.map(o=>o.n).join(", "):""}
$("od").addEventListener("input",warn);
$("list").addEventListener("click",e=>{if(e.target.closest('[data-a="ao"]'))setTimeout(warn)});

function panel(){
  const y=view.getFullYear(),m=view.getMonth(),all=outs(),t=iso(new Date());
  let g=["L","Ma","Mi","J","V","S","D"].map(d=>`<small>${d}</small>`).join("")+"<span></span>".repeat((new Date(y,m,1).getDay()+6)%7);
  for(let d=1;d<=new Date(y,m+1,0).getDate();d++){const k=iso(new Date(y,m,d)),n=all.filter(o=>o.date===k).length;g+=`<button data-d="${k}" class="${n>1?"dbl":n?"has":""} ${k===t?"now":""}">${d}</button>`}
  const l=all.filter(o=>day?o.date===day:o.date>=t).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,5);
  const late=P.filter(j=>j.deadline&&j.deadline<t&&j.stage!=="Predat").length;
  $("xcal").innerHTML=`<div class="xh"><button data-m="-1" aria-label="Luna anterioară">‹</button>${view.toLocaleDateString("ro-RO",{month:"long",year:"numeric"})}<button data-m="1" aria-label="Luna următoare">›</button></div><div class="cal">${g}</div><div class="meta">${l.map(o=>`${ro(o.date)}: ${esc(o.n)}${o.place?", "+esc(o.place):""}`).join("<br>")||"Nicio filmare."}</div>${late?`<div class="late">Proiecte întârziate: ${late}</div>`:""}`;
  const now=new Date(),ms=[...Array(12)].map((_,i)=>new Date(now.getFullYear(),now.getMonth()-11+i,1));
  const v=ms.map(d=>sum(P.flatMap(j=>(j.pay||[]).filter(p=>p.d.startsWith(iso(d).slice(0,7)))),"a")),max=Math.max(1,...v);
  const profit=P.reduce((s,j)=>s+(j.price||0)-sum(j.exp,"a"),0);
  $("xch").innerHTML=`<div class="xh">Încasări pe luni</div><div class="ch">${ms.map((d,i)=>`<div title="${fmt(v[i])}"><i style="height:${v[i]/max*85}%"></i>${d.toLocaleDateString("ro-RO",{month:"short"})}</div>`).join("")}</div><p class="meta">Total 12 luni: ${fmt(v.reduce((a,b)=>a+b,0))}<br>Profit estimat din toate proiectele: ${fmt(profit)}</p>`;
}
$("app").addEventListener("click",e=>{const b=e.target.closest("#xcal button");if(!b)return;
  if(b.dataset.m){view=new Date(view.getFullYear(),view.getMonth()+ +b.dataset.m,1);day=""}else day=day===b.dataset.d?"":b.dataset.d;panel()});

const save=(j,o)=>updateDoc(doc(db,"users",uid,"projects",j.id),o).catch(e=>alert("Nu s-a salvat: "+e.code));
function decorate(){
  document.querySelectorAll("#list .job").forEach(c=>{
    const j=P.find(x=>x.id===c.dataset.id);if(!j)return;c.querySelector(".xb")?.remove();
    const ex=sum(j.exp,"a"),late=j.deadline&&j.deadline<iso(new Date())&&j.stage!=="Predat";
    const b=document.createElement("div");b.className="xb";
    b.innerHTML=`<div class="xr"><label>Stadiu<select data-k="stage">${STG.map(s=>`<option ${s===j.stage?"selected":""}>${s}</option>`).join("")}</select></label><label class="${late?"late":""}">Termen de predare${late?" (întârziat)":""}<input type="date" data-k="deadline" value="${esc(j.deadline)}"></label></div>
<b>Cheltuieli: ${fmt(ex)}. Profit: ${fmt((j.price||0)-ex)}</b>${(j.exp||[]).map((x,i)=>`<div class="meta">${esc(x.t)}: ${fmt(x.a)} <button class="x" data-rm="${i}" aria-label="Șterge">×</button></div>`).join("")}
<div class="xr"><input class="et" placeholder="Transport, asistent, chirie"><input class="ea" type="number" min="0" step="any" placeholder="MDL"><button data-x="exp">Adaugă cheltuiala</button></div>
<div class="xr"><input type="url" data-k="video" placeholder="Link cu materialul gata" value="${esc(j.video)}"><button data-x="send">Videoul e gata</button><button data-x="pdf">Deviz PDF</button></div>`;
    b.onchange=e=>{const k=e.target.dataset.k;if(k)save(j,{[k]:e.target.value.trim()})};
    b.onclick=e=>{e.stopPropagation();const t=e.target.closest("button");if(!t)return;
      if(t.dataset.rm!=null){if(confirm("Ștergi cheltuiala?"))save(j,{exp:j.exp.filter((_,i)=>i!=t.dataset.rm)})}
      else if(t.dataset.x==="exp"){const a=+b.querySelector(".ea").value;if(a>0)save(j,{exp:[...(j.exp||[]),{t:b.querySelector(".et").value.trim()||"Cheltuială",a}]})}
      else if(t.dataset.x==="send"){const link=b.querySelector('[data-k="video"]').value.trim();if(!link)return alert("Pune mai întâi linkul cu materialul.");
        let n=(j.phone||"").replace(/\D/g,"");if(n.length===9&&n[0]==="0")n="373"+n.slice(1);else if(n.length===8)n="373"+n;
        window.open("https://wa.me/"+n+"?text="+encodeURIComponent(`Bună ziua, ${j.client}! Videoul pentru „${j.name}” e gata: ${link}`),"_blank")}
      else deviz(j)};
    c.querySelector(".act").before(b);
  });
}
function deviz(j){
  const w=window.open("","_blank");if(!w)return alert("Permite ferestrele pop-up pentru deviz.");
  const p=sum(j.pay,"a");
  w.document.write(`<meta charset="utf-8"><title>Deviz ${esc(j.name)}</title><body style="font:15px system-ui;max-width:600px;margin:30px auto;line-height:1.7"><h1>Deviz</h1><p>Data: ${ro(iso(new Date()))}<br>Client: ${esc(j.client)} ${esc(j.phone)}<br>Proiect: ${esc(j.name)}</p><h3>Filmări</h3><p>${(j.out||[]).map(o=>ro(o.date)+" "+esc(o.place)).join("<br>")||"De stabilit"}</p><p>Preț total: <b>${fmt(j.price||0)}</b><br>Avans și plăți primite: ${fmt(p)}<br>Rest de plată: <b>${fmt(Math.max(0,(j.price||0)-p))}</b></p>${S.iban?`<p>Beneficiar: ${esc(S.bn)}<br>IBAN: ${esc(S.iban)}<br>${esc(S.bank)}</p>`:""}</body>`);
  w.document.close();setTimeout(()=>w.print(),300);
}
new MutationObserver(decorate).observe($("list"),{childList:true});
onAuthStateChanged(auth,u=>{un.forEach(f=>f());un=[];P=[];S={};if(!u)return;uid=u.uid;
  un.push(onSnapshot(collection(db,"users",uid,"projects"),s=>{P=s.docs.map(d=>d.data());panel();decorate()}));
  un.push(onSnapshot(doc(db,"users",uid,"meta","settings"),s=>{S=s.data()||{}}));
});
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js");
