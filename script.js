/* ============ 1. YOUR DATA — edit this list ============
   Each subject: [name, level (FE/SE/TE/BE), semester number]
   file: put the path or link of your PDF, e.g. "pdfs/dbms-2023.pdf"  */
const BRANCHES = {
  "First Year (Common)": [["Engineering Mathematics-I","FE",1],["Engineering Physics-I","FE",1],["Engineering Chemistry-I","FE",1],["Basic Electrical Engineering","FE",1],["Engineering Mathematics-II","FE",2],["Engineering Physics-II","FE",2],["Engineering Mechanics","FE",2],["Engineering Graphics","FE",2]],
  "Computer Engineering": [["Engineering Mathematics-III","SE",3],["Data Structures","SE",3],["Discrete Structures","SE",3],["Engineering Mathematics-IV","SE",4],["Analysis of Algorithms","SE",4],["Database Management System","SE",4],["Operating System","SE",4],["Computer Networks","TE",5],["Theoretical Computer Science","TE",5],["Software Engineering","TE",5],["System Programming & Compiler Construction","TE",6],["Cryptography & System Security","TE",6],["Artificial Intelligence","TE",6],["Machine Learning","BE",7],["Big Data Analytics","BE",7],["Distributed Computing","BE",7],["Deep Learning","BE",8],["Blockchain Technology","BE",8]],
  "Information Technology": [["Engineering Mathematics-III","SE",3],["Data Structures & Analysis","SE",3],["Engineering Mathematics-IV","SE",4],["Computer Network Technology","SE",4],["Operating System","SE",4],["Internet Programming","TE",5],["Information Security","TE",5],["Automata Theory","TE",5],["Data Mining & Business Intelligence","TE",6],["Software Engineering","TE",6],["AI & DS-I","BE",7],["Internet of Everything","BE",7],["AI & DS-II","BE",8],["Infrastructure Security","BE",8]],
  "Mechanical Engineering": [["Engineering Mathematics-III","SE",3],["Thermodynamics","SE",3],["Strength of Materials","SE",3],["Engineering Mathematics-IV","SE",4],["Fluid Mechanics","SE",4],["Kinematics of Machinery","SE",4],["Heat Transfer","TE",5],["Dynamics of Machinery","TE",5],["Machine Design","TE",6],["Finite Element Analysis","TE",6],["CAD/CAM/CIM","BE",7],["Power Plant Engineering","BE",7],["Industrial Engineering","BE",8],["Energy Management","BE",8]],
  "Civil Engineering": [["Engineering Mathematics-III","SE",3],["Strength of Materials","SE",3],["Engineering Mathematics-IV","SE",4],["Structural Analysis-I","SE",4],["Geotechnical Engineering-I","SE",4],["Structural Analysis-II","TE",5],["Applied Hydraulics","TE",5],["Design of Steel Structures","TE",6],["Transportation Engineering","TE",6],["Design of Concrete Structures-II","BE",7],["Water Resources Engineering","BE",7],["Quantity Surveying","BE",8],["Construction Management","BE",8]],
  "Electrical Engineering": [["Engineering Mathematics-III","SE",3],["Electrical Circuit Analysis","SE",3],["Engineering Mathematics-IV","SE",4],["Electrical Machines-I","SE",4],["Power System-I","SE",4],["Electrical Machines-II","TE",5],["Power Electronics","TE",5],["Control System","TE",5],["Power System-II","TE",6],["Electrical Machine Design","TE",6],["Switchgear & Protection","BE",7],["Drives & Control","BE",7],["High Voltage Engineering","BE",8],["Energy Audit & Management","BE",8]],
  "EXTC": [["Engineering Mathematics-III","SE",3],["Electronic Devices & Circuits","SE",3],["Engineering Mathematics-IV","SE",4],["Signals & Systems","SE",4],["Microcontrollers","SE",4],["Digital Communication","TE",5],["Electromagnetic Engineering","TE",5],["Discrete Time Signal Processing","TE",5],["Antenna & Wave Propagation","TE",6],["Image Processing","TE",6],["Mobile Communication","BE",7],["Optical Communication","BE",7],["Wireless Networks","BE",8],["Satellite Communication","BE",8]],
  "AI & Data Science": [["Engineering Mathematics-III","SE",3],["Data Structures","SE",3],["Engineering Mathematics-IV","SE",4],["Analysis of Algorithms","SE",4],["Machine Learning","TE",5],["Computer Networks","TE",5],["Data Analytics & Visualization","TE",6],["Natural Language Processing","TE",6],["Deep Learning","BE",7],["Computer Vision","BE",7],["Generative AI","BE",8],["Cloud Computing","BE",8]]
};
const YEARS=[2025,2024,2023,2022,2021,2020,2019];
const papers=[];
let id=1;
for(const [course,subs] of Object.entries(BRANCHES)){
  subs.forEach(([s,level,sem],si)=>{
    YEARS.forEach((y,yi)=>{
      if((si+yi)%4===3) return; // keeps the sample list varied
      const type = yi===5 ? "ATKT" : "Regular";
      const session = sem%2 ? "Dec" : "May"; // odd sems: Nov/Dec exam, even sems: May/June exam
      papers.push({
        id:id++, course, subject:s, level, sem, year:y, type, session,
        marks: 80,
        hours: 3,
        downloads: 120+((id*97)%880),
        file: "#"            // <-- replace with your PDF path
      });
    });
  });
}

/* ============ 2. STATE ============ */
const PAGE=9;
const st={q:"",course:"All",level:"",year:"",type:"",sort:"new",saved:false,shown:PAGE};
let bookmarks=[];
try{bookmarks=JSON.parse(localStorage.getItem("pv-saved")||"[]")}catch(e){}
const $=s=>document.querySelector(s);
const grid=$("#grid");

/* ============ 3. SETUP ============ */
const courses=["All",...Object.keys(BRANCHES)];
$("#chips").innerHTML=courses.map(c=>`<button class="chip" aria-pressed="${c==="All"}" data-c="${c}">${c}</button>`).join("");
$("#year").insertAdjacentHTML("beforeend",YEARS.map(y=>`<option>${y}</option>`).join(""));

function countUp(el,to){
  if(matchMedia("(prefers-reduced-motion:reduce)").matches){el.textContent=to;return}
  let n=0;const step=Math.max(1,Math.ceil(to/40));
  const t=setInterval(()=>{n=Math.min(to,n+step);el.textContent=n;if(n>=to)clearInterval(t)},25);
}
countUp($("#s1"),papers.length);
countUp($("#s2"),new Set(papers.map(p=>p.subject)).size);
countUp($("#s3"),Object.keys(BRANCHES).length);

/* ============ 4. FILTER + RENDER ============ */
function filtered(){
  const q=st.q.trim().toLowerCase();
  let list=papers.filter(p=>
    (st.course==="All"||p.course===st.course) &&
    (!st.level||p.level===st.level) &&
    (!st.year||p.year==st.year) &&
    (!st.type||p.type===st.type) &&
    (!st.saved||bookmarks.includes(p.id)) &&
    (!q||q.split(/\s+/).every(w=>(p.subject+" "+p.course+" "+p.year+" "+p.type+" "+p.level+" sem "+p.sem+" "+p.session).toLowerCase().includes(w)))
  );
  const s={new:(a,b)=>b.year-a.year||a.subject.localeCompare(b.subject),old:(a,b)=>a.year-b.year,az:(a,b)=>a.subject.localeCompare(b.subject)||b.year-a.year,pop:(a,b)=>b.downloads-a.downloads};
  return list.sort(s[st.sort]);
}
function render(){
  const list=filtered();
  $("#result-count").textContent=list.length+(list.length===1?" paper":" papers");
  if(!list.length){
    grid.innerHTML=`<div class="empty"><h3>${st.saved?"No saved papers yet":"No papers match"}</h3><p>${st.saved?"Tap the star on a paper to save it here.":"Try a different subject, or clear the filters."}</p></div>`;
    $("#moreBtn").hidden=true;return;
  }
  grid.innerHTML=list.slice(0,st.shown).map(p=>`
    <article class="paper">
      <button class="star" data-star="${p.id}" aria-pressed="${bookmarks.includes(p.id)}" aria-label="Save ${p.subject} ${p.session} ${p.year}">★</button>
      <h3>${p.subject}</h3>
      <div class="meta"><span class="tag year">${p.session} ${p.year}</span><span class="tag">${p.type}</span><span class="tag">${p.course}</span></div>
      <div class="info">${p.level} · Sem ${p.sem} · ${p.marks} marks · ${p.hours} hours · ${p.downloads.toLocaleString()} downloads</div>
      <div class="actions">
        <button class="btn" data-open="${p.id}" type="button">View details</button>
        <a class="btn ghost" href="${p.file}" download data-dl="${p.id}">Download</a>
      </div>
    </article>`).join("");
  $("#moreBtn").hidden=list.length<=st.shown;
}
function updateSaved(){
  $("#savedCount").textContent=bookmarks.length;
  try{localStorage.setItem("pv-saved",JSON.stringify(bookmarks))}catch(e){}
}

/* ============ 5. EVENTS ============ */
function reset(){st.shown=PAGE;render()}
$("#q").addEventListener("input",e=>{st.q=e.target.value;reset()});
$("#goBtn").onclick=()=>{reset();$("#papers").scrollIntoView()};
$("#q").addEventListener("keydown",e=>{if(e.key==="Enter"){reset();$("#papers").scrollIntoView()}});
$("#chips").addEventListener("click",e=>{
  const b=e.target.closest(".chip");if(!b)return;
  st.course=b.dataset.c;
  document.querySelectorAll(".chip").forEach(c=>c.setAttribute("aria-pressed",c===b));
  reset();
});
$("#level").onchange=e=>{st.level=e.target.value;reset()};
$("#year").onchange=e=>{st.year=e.target.value;reset()};
$("#type").onchange=e=>{st.type=e.target.value;reset()};
$("#sort").onchange=e=>{st.sort=e.target.value;reset()};
$("#moreBtn").onclick=()=>{st.shown+=PAGE;render()};
$("#reset").onclick=()=>{
  Object.assign(st,{q:"",course:"All",level:"",year:"",type:"",sort:"new",saved:false});
  $("#q").value="";$("#level").value="";$("#year").value="";$("#type").value="";$("#sort").value="new";
  $("#savedBtn").setAttribute("aria-pressed","false");
  document.querySelectorAll(".chip").forEach(c=>c.setAttribute("aria-pressed",c.dataset.c==="All"));
  reset();
};
$("#savedBtn").onclick=e=>{
  st.saved=!st.saved;e.currentTarget.setAttribute("aria-pressed",st.saved);
  toast(st.saved?"Showing saved papers":"Showing all papers");
  $("#papers").scrollIntoView();reset();
};

grid.addEventListener("click",e=>{
  const star=e.target.closest("[data-star]");
  if(star){
    const n=+star.dataset.star,i=bookmarks.indexOf(n);
    if(i>-1){bookmarks.splice(i,1);toast("Removed from saved")}else{bookmarks.push(n);toast("Saved")}
    updateSaved();render();return;
  }
  const open=e.target.closest("[data-open]");
  if(open){openModal(papers.find(p=>p.id==open.dataset.open));return}
  const dl=e.target.closest("[data-dl]");
  if(dl){
    const p=papers.find(p=>p.id==dl.dataset.dl);
    if(p.file==="#"){e.preventDefault();toast("Add a PDF link for this paper in the data list")}
  }
});

/* modal */
const dlg=$("#dlg");
function openModal(p){
  $("#dTitle").textContent=p.subject+" – "+p.session+" "+p.year;
  $("#dTags").innerHTML=`<span class="tag year">${p.session} ${p.year}</span><span class="tag">${p.type}</span><span class="tag">${p.level}</span>`;
  $("#dInfo").innerHTML=`<dt>Branch</dt><dd>${p.course}</dd><dt>Subject</dt><dd>${p.subject}</dd><dt>Year of study</dt><dd>${p.level} · Semester ${p.sem}</dd><dt>Exam session</dt><dd>${p.session} ${p.year} (${p.type})</dd><dt>Maximum marks</dt><dd>${p.marks} (theory)</dd><dt>Duration</dt><dd>${p.hours} hours</dd>`;
  const d=$("#dDown");d.href=p.file;
  d.onclick=ev=>{if(p.file==="#"){ev.preventDefault();toast("Add a PDF link for this paper in the data list")}};
  dlg.showModal();
}
$("#dClose").onclick=()=>dlg.close();
dlg.addEventListener("click",e=>{if(e.target===dlg)dlg.close()});

/* theme */
function setTheme(t){
  document.documentElement.dataset.theme=t;
  $("#themeBtn").textContent=t==="dark"?"Light":"Dark";
  try{localStorage.setItem("pv-theme",t)}catch(e){}
}
let saved="";try{saved=localStorage.getItem("pv-theme")}catch(e){}
setTheme(saved||(matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light"));
$("#themeBtn").onclick=()=>setTheme(document.documentElement.dataset.theme==="dark"?"light":"dark");

/* toast */
let tt;function toast(msg){
  const t=$("#toast");t.textContent=msg;t.classList.add("show");
  clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("show"),2200);
}

updateSaved();render();
