import { useState, useEffect, useRef, useCallback } from "react";
import {
  Upload, FileText, Brain, Target, TrendingUp, CheckCircle, XCircle,
  AlertTriangle, Download, Settings, LogOut, BarChart2, Award,
  ArrowRight, Eye, EyeOff, Lightbulb, Home, Star, ChevronDown,
  Clock, Sparkles, Layers, RefreshCw, Zap, Shield, AlertCircle,
  X as XIcon, Activity
} from "lucide-react";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, AreaChart, Area, LineChart, Line
} from "recharts";

/* ─── STYLES ──────────────────────────────────────────────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:#03070f;color:#f1f5f9;font-family:'DM Sans',sans-serif;-webkit-font-smoothing:antialiased}
::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:rgba(255,255,255,.02)}
::-webkit-scrollbar-thumb{background:rgba(99,102,241,.35);border-radius:4px}
.syne{font-family:'Syne',sans-serif}
.gt{background:linear-gradient(120deg,#818cf8,#a78bfa,#38bdf8);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
.card{background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07);border-radius:16px;padding:24px}
.btn-p{background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;border:none;padding:11px 22px;border-radius:10px;font-size:14px;font-weight:600;cursor:pointer;font-family:'DM Sans',sans-serif;transition:all .2s;display:inline-flex;align-items:center;gap:7px}
.btn-p:hover{opacity:.88;transform:translateY(-1px);box-shadow:0 8px 24px rgba(99,102,241,.4)}
.btn-p:active{transform:translateY(0)}.btn-p:disabled{opacity:.4;cursor:not-allowed;transform:none;box-shadow:none}
.btn-o{background:transparent;color:#e2e8f0;border:1px solid rgba(255,255,255,.13);padding:10px 20px;border-radius:10px;font-size:14px;font-weight:500;cursor:pointer;font-family:'DM Sans',sans-serif;transition:all .2s;display:inline-flex;align-items:center;gap:7px}
.btn-o:hover{background:rgba(255,255,255,.05);border-color:rgba(255,255,255,.22)}
.inp{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);border-radius:10px;padding:11px 15px;color:#f1f5f9;font-family:'DM Sans',sans-serif;font-size:14px;width:100%;outline:none;transition:all .2s}
.inp:focus{border-color:rgba(99,102,241,.6);box-shadow:0 0 0 3px rgba(99,102,241,.11)}
.inp::placeholder{color:#475569} textarea.inp{resize:vertical;min-height:220px;line-height:1.65}
.nav-i{display:flex;align-items:center;gap:9px;padding:9px 12px;border-radius:9px;cursor:pointer;font-size:13.5px;font-weight:500;color:#64748b;border:1px solid transparent;transition:all .18s;text-align:left;background:none;width:100%;font-family:'DM Sans',sans-serif}
.nav-i:hover{background:rgba(255,255,255,.04);color:#cbd5e1}.nav-i.act{background:rgba(99,102,241,.11);color:#818cf8;border-color:rgba(99,102,241,.2)}
.chip{display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:100px;font-size:12px;font-weight:500}
.prog{height:5px;border-radius:4px;background:rgba(255,255,255,.07);overflow:hidden;width:100%}
.prog-f{height:100%;border-radius:4px;transition:width 1.2s cubic-bezier(.4,0,.2,1)}
.tip-box{background:rgba(99,102,241,.07);border:1px solid rgba(99,102,241,.18);border-radius:12px;padding:14px 16px}
.hero-bg{background:radial-gradient(ellipse at 15% 45%,rgba(99,102,241,.16) 0%,transparent 55%),radial-gradient(ellipse at 85% 15%,rgba(139,92,246,.1) 0%,transparent 55%),#03070f}
.sidebar{width:256px;height:100vh;background:rgba(255,255,255,.018);border-right:1px solid rgba(255,255,255,.06);display:flex;flex-direction:column;position:fixed;top:0;left:0;z-index:100}
@keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes scalePop{from{opacity:0;transform:scale(.93)}to{opacity:1;transform:scale(1)}}
@keyframes glow{0%,100%{box-shadow:0 0 18px rgba(99,102,241,.2)}50%{box-shadow:0 0 38px rgba(99,102,241,.46)}}
@keyframes shimmer{from{background-position:-200% 0}to{background-position:200% 0}}
@keyframes slideInRight{from{opacity:0;transform:translateX(60px)}to{opacity:1;transform:translateX(0)}}
@keyframes slideOutRight{from{opacity:1;transform:translateX(0)}to{opacity:0;transform:translateX(60px)}}
.afu{animation:fadeUp .55s ease forwards}.afl{animation:float 5s ease-in-out infinite}
.aglow{animation:glow 3s ease-in-out infinite}
.skel{background:linear-gradient(90deg,rgba(255,255,255,.03) 25%,rgba(255,255,255,.07) 50%,rgba(255,255,255,.03) 75%);background-size:200% 100%;animation:shimmer 1.4s infinite;border-radius:8px}
/* Heatmap line styles */
.hm-line{padding:3px 12px;margin-bottom:1px;font-size:12.5px;font-family:monospace;line-height:1.6;border-radius:3px;transition:background .15s}
.hm-achievement{background:rgba(16,185,129,.12);border-left:3px solid #10b981}
.hm-action{background:rgba(99,102,241,.1);border-left:3px solid #6366f1}
.hm-section{background:rgba(139,92,246,.13);border-left:3px solid #8b5cf6}
.hm-contact{background:rgba(6,182,212,.1);border-left:3px solid #06b6d4}
.hm-weak{background:rgba(245,158,11,.1);border-left:3px solid #f59e0b}
.hm-date{background:rgba(148,163,184,.06);border-left:3px solid transparent}
.hm-normal{border-left:3px solid transparent}
`;

/* ─── CONSTANTS ───────────────────────────────────────────────── */
const ROLES = ["Full Stack Developer","Frontend Developer","Backend Developer","Data Analyst","AI/ML Engineer","Cloud Engineer","DevOps Engineer","Web Developer"];

const ROLE_SKILLS = {
  "Full Stack Developer":  ["React","Node.js","TypeScript","PostgreSQL","MongoDB","REST APIs","Docker","Git","AWS","Redis","GraphQL","Next.js"],
  "Frontend Developer":    ["React","Vue.js","TypeScript","CSS/SCSS","Next.js","Figma","REST APIs","Jest","Tailwind CSS","Redux","Webpack","Accessibility"],
  "Backend Developer":     ["Node.js","Python","Java","PostgreSQL","MongoDB","Redis","Docker","REST APIs","Microservices","JWT","Git","AWS"],
  "Data Analyst":          ["Python","SQL","Pandas","NumPy","Tableau","Power BI","Excel","Statistics","Machine Learning","ETL","Jupyter","Spark"],
  "AI/ML Engineer":        ["Python","TensorFlow","PyTorch","Scikit-learn","NLP","Computer Vision","MLOps","Docker","Kubernetes","Hugging Face","LLMs","AWS SageMaker"],
  "Cloud Engineer":        ["AWS","Azure","GCP","Terraform","Kubernetes","Docker","CI/CD","Linux","Networking","Ansible","Monitoring","Serverless"],
  "DevOps Engineer":       ["Docker","Kubernetes","Jenkins","CI/CD","Terraform","Ansible","Linux","Bash","Prometheus","Grafana","Nginx","ArgoCD"],
  "Web Developer":         ["HTML","CSS","JavaScript","React","PHP","WordPress","Git","SEO","MySQL","Bootstrap","jQuery","Figma"],
};

const NAV = [
  {id:"overview",   l:"Overview",        I:Home},
  {id:"upload",     l:"Analyze Resume",  I:Upload},
  {id:"analysis",   l:"Analysis Results",I:BarChart2},
  {id:"heatmap",    l:"Resume Heatmap",  I:Layers},
  {id:"skills",     l:"Skill Gap",       I:Target},
  {id:"suggestions",l:"Suggestions",     I:Lightbulb},
  {id:"history",    l:"History",         I:Clock},
  {id:"settings",   l:"Settings",        I:Settings},
];

const FEATURES=[{I:Brain,t:"Real NLP Engine",d:"spaCy + regex-based scoring. No API dependency for core analysis.",c:"#6366f1"},{I:Target,t:"ATS Score Engine",d:"12-parameter weighted scoring mirroring real Fortune 500 ATS.",c:"#06b6d4"},{I:Layers,t:"Resume Heatmap",d:"Color-coded visualization showing exactly which lines are strong or weak.",c:"#10b981"},{I:Lightbulb,t:"Smart Suggestions",d:"Specific, categorized, actionable feedback prioritized by severity.",c:"#f59e0b"},{I:TrendingUp,t:"Score Trends",d:"Track ATS score improvement across multiple upload sessions.",c:"#ec4899"},{I:Download,t:"Export Reports",d:"Download professional analysis reports for mentors and coaches.",c:"#8b5cf6"}];

/* ─── HELPERS ─────────────────────────────────────────────────── */
const sc = s => s >= 80 ? "#10b981" : s >= 60 ? "#f59e0b" : "#ef4444";
const sl = s => s >= 80 ? "Excellent" : s >= 60 ? "Good" : s >= 40 ? "Fair" : "Poor";

/* ─── HEATMAP CLASSIFIER ──────────────────────────────────────── */
const STRONG_VERBS_JS = new Set(["architected","automated","built","created","delivered","deployed","designed","developed","drove","engineered","established","executed","generated","implemented","improved","increased","innovated","integrated","launched","led","managed","mentored","migrated","optimized","pioneered","produced","reduced","refactored","resolved","scaled","shipped","streamlined","transformed","upgraded","spearheaded"]);
const WEAK_WORDS_JS = ["helped","assisted","worked on","was responsible","involved in","participated in","various","multiple tasks","exposed to","familiar with"];

function classifyLine(line) {
  const t = line.trim();
  if (!t) return "empty";
  const l = t.toLowerCase();
  if (/^[A-Z\s&\/\-]{4,40}$/.test(t) && t.length < 45) return "section";
  if (/\b(experience|education|skills|projects|certif|summary|objective|contact|achievements|internship|volunteer|work history)\b/i.test(t) && t.length < 60 && !/[.]{2,}/.test(t)) return "section";
  if (/[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}/i.test(t) || /linkedin\.com|github\.com/i.test(t) || /^\+?\d[\d\s\-\.]{8,}$/.test(t)) return "contact";
  if (/\d+\s*%|\$\s*\d|\d+[KMBkmb]\+?\s|\d+\s*x\b|\d+\+?\s*(users?|customers?|requests?|engineers?)/i.test(t)) return "achievement";
  if (/(increased?|decreased?|improved?|reduced?|grew?|saved?|boosted?)\w*\s+(?:by\s+)?\d/i.test(t)) return "achievement";
  const firstWord = l.split(/\s+/)[0].replace(/^[•\-\*→\s]+/, "").replace(/ed$/, "").replace(/s$/, "");
  if (STRONG_VERBS_JS.has(firstWord) || STRONG_VERBS_JS.has(l.split(/[\s•\-\*→]+/).find(w => STRONG_VERBS_JS.has(w)) || "")) return "action";
  if (WEAK_WORDS_JS.some(w => new RegExp(`\\b${w}\\b`,"i").test(l))) return "weak";
  if (/(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\.?\s+\d{4}|\d{4}\s*[–\-—]\s*(\d{4}|present)/i.test(t)) return "date";
  return "normal";
}

const HM_STYLE = {
  section:     {cls:"hm-section",    label:"Section Header",c:"#8b5cf6"},
  contact:     {cls:"hm-contact",    label:"Contact Info",  c:"#06b6d4"},
  achievement: {cls:"hm-achievement",label:"Achievement",   c:"#10b981"},
  action:      {cls:"hm-action",     label:"Action Verb",   c:"#6366f1"},
  weak:        {cls:"hm-weak",       label:"Weak Language", c:"#f59e0b"},
  date:        {cls:"hm-date",       label:"Timeline",      c:"#94a3b8"},
  normal:      {cls:"hm-normal",     label:"",              c:"transparent"},
  empty:       {cls:"hm-normal",     label:"",              c:"transparent"},
};

/* ─── REUSABLE UI COMPONENTS ──────────────────────────────────── */
function Spinner({size=18}){ return <div style={{width:size,height:size,border:`2px solid rgba(255,255,255,.25)`,borderTopColor:"white",borderRadius:"50%",animation:"spin .8s linear infinite"}}/> }

function Skel({w="100%",h=18,mb=8}){return <div className="skel" style={{width:w,height:h,marginBottom:mb}}/>}

function Toast({toasts,remove}){
  if(!toasts.length) return null;
  const icons={success:CheckCircle,error:XCircle,warning:AlertTriangle,info:AlertCircle};
  const colors={success:"#10b981",error:"#ef4444",warning:"#f59e0b",info:"#6366f1"};
  return(
    <div style={{position:"fixed",top:20,right:20,zIndex:2000,display:"flex",flexDirection:"column",gap:10}}>
      {toasts.map(t=>{
        const I=icons[t.type]||icons.info;
        const c=colors[t.type]||colors.info;
        return(
          <div key={t.id} style={{background:"#0c1118",border:`1px solid ${c}40`,borderRadius:12,padding:"12px 16px",display:"flex",alignItems:"center",gap:12,maxWidth:360,boxShadow:`0 8px 24px rgba(0,0,0,.5)`,animation:"slideInRight .3s ease"}}>
            <I size={18} color={c}/>
            <span style={{fontSize:13.5,color:"#f1f5f9",flex:1}}>{t.message}</span>
            <button onClick={()=>remove(t.id)} style={{background:"none",border:"none",cursor:"pointer",color:"#64748b"}}><XIcon size={14}/></button>
          </div>
        );
      })}
    </div>
  );
}

function useToast(){
  const [toasts,setToasts]=useState([]);
  const add=useCallback((type,message,duration=4000)=>{
    const id=Date.now();
    setToasts(t=>[...t,{id,type,message}]);
    setTimeout(()=>setToasts(t=>t.filter(x=>x.id!==id)),duration);
  },[]);
  const remove=useCallback(id=>setToasts(t=>t.filter(x=>x.id!==id)),[]);
  return{toasts,add,remove};
}

function ScoreRing({score=0,size=120,sw=10,label="",sub=""}){
  const r=(size-sw)/2,circ=2*Math.PI*r,dash=circ-(circ*Math.min(score,100))/100,color=sc(score);
  return(
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:8}}>
      <div style={{position:"relative",width:size,height:size}}>
        <svg width={size} height={size} style={{transform:"rotate(-90deg)"}}>
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,.07)" strokeWidth={sw}/>
          <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={sw} strokeDasharray={circ} strokeDashoffset={dash} strokeLinecap="round" style={{transition:"stroke-dashoffset 1.3s cubic-bezier(.4,0,.2,1)",filter:`drop-shadow(0 0 7px ${color}90)`}}/>
        </svg>
        <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
          <span style={{fontSize:size>100?26:18,fontWeight:700,color,fontFamily:"'Syne',sans-serif"}}>{score}</span>
          <span style={{fontSize:10,color:"#475569"}}>/ 100</span>
        </div>
      </div>
      {label&&<div style={{textAlign:"center"}}><div style={{fontSize:14,fontWeight:600,color:"#f1f5f9"}}>{label}</div>{sub&&<div style={{fontSize:11,color,marginTop:2}}>{sub}</div>}</div>}
    </div>
  );
}

function Chip({label,type="neutral"}){
  const M={match:{bg:"rgba(16,185,129,.1)",bd:"rgba(16,185,129,.25)",t:"#34d399"},miss:{bg:"rgba(239,68,68,.1)",bd:"rgba(239,68,68,.25)",t:"#f87171"},neutral:{bg:"rgba(99,102,241,.1)",bd:"rgba(99,102,241,.25)",t:"#818cf8"}};
  const C=M[type]||M.neutral;
  return <span className="chip" style={{background:C.bg,border:`1px solid ${C.bd}`,color:C.t}}>{type==="match"&&<CheckCircle size={10}/>}{type==="miss"&&<XCircle size={10}/>}{label}</span>;
}

function StatCard({Icon,label,value,color="#6366f1",loading=false}){
  return(
    <div className="card" style={{borderRadius:14,padding:18}}>
      <div style={{width:38,height:38,borderRadius:10,background:`${color}18`,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:12}}>
        <Icon size={18} color={color}/>
      </div>
      {loading?<><Skel h={28} w="60%" mb={4}/><Skel h={12} w="80%"/></>:<>
        <div style={{fontSize:26,fontWeight:700,color:"#f1f5f9",fontFamily:"'Syne',sans-serif"}}>{value}</div>
        <div style={{fontSize:12,color:"#64748b",marginTop:3}}>{label}</div>
      </>}
    </div>
  );
}

function ProgRow({label,value,color,loading=false}){
  return(
    <div style={{marginBottom:14}}>
      {loading?<><Skel h={12} w="50%" mb={6}/><Skel h={5}/></>:<>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
          <span style={{fontSize:13,color:"#94a3b8"}}>{label}</span>
          <span style={{fontSize:13,fontWeight:600,color}}>{value}/100</span>
        </div>
        <div className="prog"><div className="prog-f" style={{width:`${value}%`,background:`linear-gradient(90deg,${color}88,${color})`}}/></div>
      </>}
    </div>
  );
}

function Empty({Icon,title,desc,cta,onCta}){
  return(
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"60px 20px",textAlign:"center",gap:14}}>
      <div style={{width:60,height:60,borderRadius:15,background:"rgba(99,102,241,.09)",border:"1px solid rgba(99,102,241,.2)",display:"flex",alignItems:"center",justifyContent:"center",marginBottom:4}}>
        <Icon size={26} color="#6366f1"/>
      </div>
      <h3 className="syne" style={{fontSize:18,fontWeight:700,color:"#f1f5f9"}}>{title}</h3>
      <p style={{fontSize:14,color:"#64748b",maxWidth:340,lineHeight:1.65}}>{desc}</p>
      {cta&&<button className="btn-p" onClick={onCta} style={{marginTop:6}}>{cta}</button>}
    </div>
  );
}

function LoadingScreen(){
  const msgs=["Parsing resume structure…","Detecting skills & keywords…","Computing ATS compatibility…","Generating insights & suggestions…"];
  const [m,setM]=useState(0);
  useEffect(()=>{const iv=setInterval(()=>setM(x=>(x+1)%msgs.length),1300);return()=>clearInterval(iv);},[]);
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(3,7,15,.97)",zIndex:1000,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:22}}>
      <div style={{width:68,height:68,borderRadius:"50%",border:"3px solid rgba(99,102,241,.2)",borderTopColor:"#6366f1",animation:"spin .75s linear infinite"}}/>
      <div style={{textAlign:"center"}}>
        <div className="syne" style={{fontSize:20,fontWeight:700,marginBottom:8,color:"#f1f5f9"}}>Analyzing your resume…</div>
        <div style={{fontSize:14,color:"#64748b"}}>{msgs[m]}</div>
      </div>
      <div style={{display:"flex",gap:6}}>
        {[0,1,2].map(i=><div key={i} style={{width:7,height:7,borderRadius:"50%",background:i===m%3?"#6366f1":"rgba(255,255,255,.1)",transition:"background .3s"}}/>)}
      </div>
    </div>
  );
}

/* ─── LANDING PAGE ────────────────────────────────────────────── */
function Landing({onStart,onLogin}){
  const [faq,setFaq]=useState(null),[scrolled,setScrolled]=useState(false);
  useEffect(()=>{const h=()=>setScrolled(window.scrollY>50);window.addEventListener("scroll",h);return()=>window.removeEventListener("scroll",h);},[]);
  const faqs=[
    {q:"Does the ATS engine work without an API key?",a:"Yes — the core ATS engine uses real NLP (regex, keyword analysis, scoring algorithms) and runs entirely without any external API. Claude AI is only used optionally for advanced suggestions."},
    {q:"What file formats are supported?",a:"PDF, DOCX, and TXT files via drag-and-drop upload. You can also paste resume text directly for instant analysis."},
    {q:"Is my resume data secure?",a:"Your data is processed in real-time and not permanently stored beyond your session. We use JWT authentication and HTTPS encryption throughout."},
    {q:"Can I analyze multiple times?",a:"Yes. Each analysis is stored in your history, and the Overview page shows your ATS score trend over time so you can track improvement."},
  ];
  return(
    <div className="hero-bg" style={{minHeight:"100vh"}}>
      <nav style={{position:"sticky",top:0,zIndex:50,borderBottom:scrolled?"1px solid rgba(255,255,255,.07)":"1px solid transparent",background:scrolled?"rgba(3,7,15,.9)":"transparent",backdropFilter:scrolled?"blur(14px)":"none",transition:"all .3s"}}>
        <div style={{maxWidth:1160,margin:"0 auto",padding:"0 24px",display:"flex",alignItems:"center",justifyContent:"space-between",height:62}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <div style={{width:30,height:30,borderRadius:8,background:"linear-gradient(135deg,#6366f1,#8b5cf6)",display:"flex",alignItems:"center",justifyContent:"center"}}><Brain size={16} color="white"/></div>
            <span className="syne" style={{fontSize:16,fontWeight:700}}>SmartResume<span style={{color:"#818cf8"}}>AI</span></span>
          </div>
          <div style={{display:"flex",gap:8}}>
            <button className="btn-o" onClick={onLogin} style={{padding:"8px 18px",fontSize:13}}>Log in</button>
            <button className="btn-p" onClick={onStart} style={{padding:"8px 18px",fontSize:13}}>Get Started →</button>
          </div>
        </div>
      </nav>
      <div style={{maxWidth:1160,margin:"0 auto",padding:"76px 24px 56px",textAlign:"center"}}>
        <div className="chip afu" style={{background:"rgba(99,102,241,.1)",border:"1px solid rgba(99,102,241,.25)",color:"#818cf8",marginBottom:28,display:"inline-flex",animationDelay:".1s"}}><Sparkles size={12}/> Real NLP Engine · ATS Optimized · Zero API Dependency</div>
        <h1 className="syne afu" style={{fontSize:"clamp(34px,5.5vw,66px)",fontWeight:800,lineHeight:1.08,marginBottom:18,animationDelay:".2s"}}>Analyze Your Resume<br/><span className="gt">With Real Intelligence</span></h1>
        <p className="afu" style={{fontSize:17,color:"#94a3b8",lineHeight:1.7,maxWidth:520,margin:"0 auto 34px",animationDelay:".3s"}}>Our NLP engine scores your resume against real ATS criteria — no API key needed for core analysis. Identify skill gaps, weak language, and missing achievements.</p>
        <div className="afu" style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap",marginBottom:52,animationDelay:".4s"}}>
          <button className="btn-p aglow" onClick={onStart} style={{fontSize:15,padding:"13px 30px"}}>Analyze My Resume <ArrowRight size={17}/></button>
          <button className="btn-o" onClick={onStart} style={{fontSize:14,padding:"13px 24px"}}>View Demo →</button>
        </div>
        <div style={{display:"flex",gap:44,justifyContent:"center",flexWrap:"wrap"}}>
          {[["Real NLP","No API Lock-in"],["12+","ATS Parameters"],["8+","Target Roles"],["Heatmap","WOW Feature"]].map(([v,l])=>(
            <div key={l} style={{textAlign:"center"}}>
              <div className="syne" style={{fontSize:24,fontWeight:700,color:"#f1f5f9"}}>{v}</div>
              <div style={{fontSize:12,color:"#64748b"}}>{l}</div>
            </div>
          ))}
        </div>
      </div>
      {/* Floating mockup */}
      <div style={{maxWidth:760,margin:"0 auto 80px",padding:"0 24px"}}>
        <div className="afl card" style={{borderRadius:20,padding:26,boxShadow:"0 40px 80px rgba(0,0,0,.65)"}}>
          <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:18}}>
            {["#ef4444","#f59e0b","#10b981"].map(c=><div key={c} style={{width:9,height:9,borderRadius:"50%",background:c}}/>)}
            <div style={{flex:1,background:"rgba(255,255,255,.04)",borderRadius:5,padding:"4px 12px",fontSize:11,color:"#64748b"}}>smart-resume-ai.app/heatmap</div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,marginBottom:14}}>
            {[["87","ATS Score","#10b981"],["92%","Role Match","#6366f1"],["4","Achievements","#06b6d4"],["2","Weak Lines","#f59e0b"]].map(([v,l,c])=>(
              <div key={l} style={{background:"rgba(255,255,255,.035)",borderRadius:10,padding:"11px 10px",border:"1px solid rgba(255,255,255,.06)",textAlign:"center"}}>
                <div style={{fontSize:20,fontWeight:700,color:c,fontFamily:"'Syne',sans-serif"}}>{v}</div>
                <div style={{fontSize:10,color:"#64748b",marginTop:2}}>{l}</div>
              </div>
            ))}
          </div>
          <div style={{background:"rgba(255,255,255,.025)",borderRadius:10,padding:"10px 0",border:"1px solid rgba(255,255,255,.05)",fontFamily:"monospace",fontSize:11}}>
            {[["hm-section","EXPERIENCE"],["hm-action","• Built React dashboard serving 50K+ monthly users"],["hm-achievement","• Reduced API latency by 40% through Redis caching"],["hm-weak","• Helped debug various issues across the codebase"],["hm-section","SKILLS"],["hm-normal","React, TypeScript, Node.js, PostgreSQL, Docker"]].map(([cls,txt],i)=>(
              <div key={i} className={`hm-line ${cls}`} style={{color:"#cbd5e1"}}>{txt}</div>
            ))}
          </div>
        </div>
      </div>
      {/* Features */}
      <div style={{maxWidth:1160,margin:"0 auto",padding:"0 24px 80px"}}>
        <div style={{textAlign:"center",marginBottom:44}}>
          <h2 className="syne" style={{fontSize:34,fontWeight:700,marginBottom:10}}>Built for real <span className="gt">engineering depth</span></h2>
          <p style={{fontSize:15,color:"#64748b"}}>Production-quality NLP, not just another GPT wrapper</p>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(280px,1fr))",gap:18}}>
          {FEATURES.map(({I,t,d,c},i)=>(
            <div key={i} className="card" style={{cursor:"default",transition:"all .22s"}} onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,255,255,.05)";e.currentTarget.style.transform="translateY(-3px)"}} onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,.03)";e.currentTarget.style.transform="translateY(0)"}}>
              <div style={{width:42,height:42,borderRadius:11,background:`${c}18`,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:14}}><I size={20} color={c}/></div>
              <h3 className="syne" style={{fontSize:16,fontWeight:600,marginBottom:7,color:"#f1f5f9"}}>{t}</h3>
              <p style={{fontSize:13.5,color:"#64748b",lineHeight:1.6}}>{d}</p>
            </div>
          ))}
        </div>
      </div>
      {/* FAQ */}
      <div style={{maxWidth:680,margin:"0 auto",padding:"0 24px 80px"}}>
        <h2 className="syne" style={{fontSize:34,fontWeight:700,textAlign:"center",marginBottom:36}}>Frequently asked <span className="gt">questions</span></h2>
        {faqs.map((f,i)=>(
          <div key={i} style={{borderBottom:"1px solid rgba(255,255,255,.06)"}}>
            <button onClick={()=>setFaq(faq===i?null:i)} style={{width:"100%",textAlign:"left",padding:"18px 0",background:"none",border:"none",color:"#f1f5f9",fontSize:15,fontWeight:500,cursor:"pointer",display:"flex",justifyContent:"space-between",alignItems:"center",fontFamily:"'DM Sans',sans-serif",gap:14}}>
              {f.q}<ChevronDown size={17} color={faq===i?"#6366f1":"#64748b"} style={{flexShrink:0,transform:faq===i?"rotate(180deg)":"none",transition:"transform .2s"}}/>
            </button>
            {faq===i&&<p style={{fontSize:13.5,color:"#64748b",lineHeight:1.7,paddingBottom:18}}>{f.a}</p>}
          </div>
        ))}
      </div>
      {/* CTA */}
      <div style={{maxWidth:760,margin:"0 auto",padding:"0 24px 100px"}}>
        <div style={{textAlign:"center",background:"linear-gradient(135deg,rgba(99,102,241,.13),rgba(139,92,246,.09))",border:"1px solid rgba(99,102,241,.22)",borderRadius:22,padding:"60px 30px"}}>
          <h2 className="syne" style={{fontSize:34,fontWeight:700,marginBottom:14}}>Ready to land your <span className="gt">dream job?</span></h2>
          <p style={{fontSize:15,color:"#94a3b8",marginBottom:28}}>Built with real NLP, not black-box AI. Understand exactly why your resume passes or fails ATS.</p>
          <button className="btn-p aglow" onClick={onStart} style={{fontSize:15,padding:"14px 36px"}}>Start Free Analysis →</button>
        </div>
      </div>
      <div style={{borderTop:"1px solid rgba(255,255,255,.06)",padding:"28px 24px",textAlign:"center"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:9,marginBottom:10}}>
          <div style={{width:26,height:26,borderRadius:6,background:"linear-gradient(135deg,#6366f1,#8b5cf6)",display:"flex",alignItems:"center",justifyContent:"center"}}><Brain size={14} color="white"/></div>
          <span className="syne" style={{fontSize:14,fontWeight:600}}>SmartResumeAI</span>
        </div>
        <p style={{fontSize:12,color:"#475569"}}>© 2025 SmartResume AI · Real NLP Engine · Built for engineers, by engineers</p>
      </div>
    </div>
  );
}

/* ─── AUTH MODAL ──────────────────────────────────────────────── */
function AuthModal({mode,setMode,onLogin,onClose}){
  const [form,setForm]=useState({name:"",email:"",password:""});
  const [showPw,setShowPw]=useState(false),[loading,setLoading]=useState(false),[errs,setErrs]=useState({});
  const validate=()=>{const e={};if(mode==="signup"&&!form.name.trim())e.name="Name required";if(!form.email.includes("@"))e.email="Valid email required";if(form.password.length<6)e.password="Min 6 characters";setErrs(e);return!Object.keys(e).length;};
  const submit=async()=>{if(!validate())return;setLoading(true);await new Promise(r=>setTimeout(r,900));setLoading(false);const name=form.name||form.email.split("@")[0];onLogin({name,email:form.email,initials:name.split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2),joinDate:new Date().toLocaleDateString("en-IN",{month:"short",year:"numeric"})});};
  return(
    <div onClick={onClose} style={{position:"fixed",inset:0,background:"rgba(0,0,0,.72)",backdropFilter:"blur(10px)",zIndex:500,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
      <div onClick={e=>e.stopPropagation()} style={{width:"100%",maxWidth:410,background:"#0c1118",border:"1px solid rgba(255,255,255,.1)",borderRadius:20,padding:34,animation:"scalePop .28s ease"}}>
        <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:26}}>
          <div style={{width:34,height:34,borderRadius:8,background:"linear-gradient(135deg,#6366f1,#8b5cf6)",display:"flex",alignItems:"center",justifyContent:"center"}}><Brain size={18} color="white"/></div>
          <div><div className="syne" style={{fontSize:15,fontWeight:700}}>SmartResume<span style={{color:"#818cf8"}}>AI</span></div><div style={{fontSize:11,color:"#64748b"}}>{mode==="login"?"Welcome back":"Create your account"}</div></div>
        </div>
        <div style={{display:"flex",gap:3,background:"rgba(255,255,255,.04)",borderRadius:9,padding:3,marginBottom:22}}>
          {["login","signup"].map(m=><button key={m} onClick={()=>setMode(m)} style={{flex:1,padding:"7px",borderRadius:7,border:"none",cursor:"pointer",fontFamily:"'DM Sans',sans-serif",fontSize:13.5,fontWeight:500,transition:"all .2s",background:mode===m?"rgba(99,102,241,.18)":"transparent",color:mode===m?"#818cf8":"#64748b"}}>{m==="login"?"Log In":"Sign Up"}</button>)}
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:13}}>
          {mode==="signup"&&<div><label style={{fontSize:12,color:"#94a3b8",display:"block",marginBottom:5}}>Full Name</label><input className="inp" placeholder="Priya Sharma" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/>{errs.name&&<div style={{fontSize:11,color:"#ef4444",marginTop:3}}>{errs.name}</div>}</div>}
          <div><label style={{fontSize:12,color:"#94a3b8",display:"block",marginBottom:5}}>Email</label><input className="inp" type="email" placeholder="you@company.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/>{errs.email&&<div style={{fontSize:11,color:"#ef4444",marginTop:3}}>{errs.email}</div>}</div>
          <div><label style={{fontSize:12,color:"#94a3b8",display:"block",marginBottom:5}}>Password</label><div style={{position:"relative"}}><input className="inp" type={showPw?"text":"password"} placeholder="Min 6 characters" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} style={{paddingRight:42}}/><button onClick={()=>setShowPw(!showPw)} style={{position:"absolute",right:13,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"#64748b"}}>{showPw?<EyeOff size={15}/>:<Eye size={15}/>}</button></div>{errs.password&&<div style={{fontSize:11,color:"#ef4444",marginTop:3}}>{errs.password}</div>}</div>
          <button className="btn-p" onClick={submit} disabled={loading} style={{marginTop:4,width:"100%",justifyContent:"center"}}>{loading&&<Spinner/>}{loading?"Please wait…":mode==="login"?"Log In →":"Create Account →"}</button>
        </div>
      </div>
    </div>
  );
}

/* ─── SIDEBAR ─────────────────────────────────────────────────── */
function Sidebar({page,setPage,user,onLogout}){
  const sections=[{label:"Main",items:NAV.slice(0,2)},{label:"Analysis",items:NAV.slice(2,6)},{label:"Account",items:NAV.slice(6)}];
  return(
    <div className="sidebar">
      <div style={{padding:"18px 16px",borderBottom:"1px solid rgba(255,255,255,.06)"}}>
        <div style={{display:"flex",alignItems:"center",gap:9}}>
          <div style={{width:30,height:30,borderRadius:7,background:"linear-gradient(135deg,#6366f1,#8b5cf6)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Brain size={16} color="white"/></div>
          <div><div className="syne" style={{fontSize:13.5,fontWeight:700}}>SmartResume<span style={{color:"#818cf8"}}>AI</span></div><div style={{fontSize:10,color:"#475569"}}>NLP Engine v2</div></div>
        </div>
      </div>
      <nav style={{flex:1,padding:"10px 8px",overflowY:"auto"}}>
        {sections.map(({label,items})=>(
          <div key={label}>
            <div style={{fontSize:10,color:"#475569",fontWeight:600,letterSpacing:".08em",padding:"10px 10px 5px",textTransform:"uppercase"}}>{label}</div>
            {items.map(({id,l,I})=><button key={id} className={`nav-i${page===id?" act":""}`} onClick={()=>setPage(id)}><I size={15}/>{l}</button>)}
          </div>
        ))}
      </nav>
      <div style={{padding:"12px 8px",borderTop:"1px solid rgba(255,255,255,.06)"}}>
        <div style={{display:"flex",alignItems:"center",gap:9,padding:"9px 10px",borderRadius:9,background:"rgba(255,255,255,.03)"}}>
          <div style={{width:32,height:32,borderRadius:"50%",background:"linear-gradient(135deg,#6366f1,#8b5cf6)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:600,color:"white",flexShrink:0}}>{user?.initials||"U"}</div>
          <div style={{flex:1,minWidth:0}}><div style={{fontSize:12.5,fontWeight:600,color:"#f1f5f9",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{user?.name||"User"}</div><div style={{fontSize:10.5,color:"#475569",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{user?.email||""}</div></div>
          <button onClick={onLogout} style={{background:"none",border:"none",cursor:"pointer",color:"#475569"}} title="Logout"><LogOut size={14}/></button>
        </div>
      </div>
    </div>
  );
}

/* ─── OVERVIEW PAGE ───────────────────────────────────────────── */
function Overview({user,analysis,history,go}){
  const trendData=history.slice(0,8).reverse().map((h,i)=>({name:`#${i+1}`,score:h.ats_score,role:h.role}));
  if(!analysis)return(
    <div>
      <div style={{marginBottom:26}}><h1 className="syne" style={{fontSize:26,fontWeight:700,marginBottom:5}}>Welcome back, {user?.name?.split(" ")[0]||"there"} 👋</h1><p style={{fontSize:14,color:"#64748b"}}>Upload a resume to start your first AI analysis.</p></div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(155px,1fr))",gap:14,marginBottom:26}}>
        {[["0","Analyses Done","#6366f1",BarChart2],["—","ATS Score","#10b981",Target],["—","Role Match","#06b6d4",Award],["—","Suggestions","#f59e0b",Lightbulb]].map(([v,l,c,I])=><StatCard key={l} Icon={I} label={l} value={v} color={c}/>)}
      </div>
      <div className="card" style={{borderRadius:18,padding:44,textAlign:"center",border:"1px dashed rgba(99,102,241,.25)",background:"rgba(99,102,241,.035)"}}>
        <div style={{width:60,height:60,borderRadius:15,background:"rgba(99,102,241,.1)",border:"1px solid rgba(99,102,241,.2)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 18px"}}><Upload size={26} color="#6366f1"/></div>
        <h3 className="syne" style={{fontSize:19,fontWeight:700,marginBottom:7}}>Start Your First Analysis</h3>
        <p style={{fontSize:13.5,color:"#64748b",maxWidth:400,margin:"0 auto 22px",lineHeight:1.65}}>Upload a PDF/DOCX or paste resume text. Our NLP engine analyzes 12+ parameters, detects skill gaps, and generates a color-coded heatmap of your resume.</p>
        <button className="btn-p" onClick={()=>go("upload")}>Analyze My Resume →</button>
      </div>
    </div>
  );
  const cats=[{l:"Contact Info",v:analysis.contact_score,c:"#06b6d4"},{l:"Skills",v:analysis.skills_score,c:"#6366f1"},{l:"Experience",v:analysis.experience_score,c:"#10b981"},{l:"Education",v:analysis.education_score,c:"#f59e0b"},{l:"Formatting",v:analysis.formatting_score,c:"#8b5cf6"},{l:"Keywords",v:analysis.keyword_score,c:"#ec4899"}];
  return(
    <div>
      <div style={{marginBottom:24}}><h1 className="syne" style={{fontSize:26,fontWeight:700,marginBottom:5}}>Dashboard Overview</h1><p style={{fontSize:14,color:"#64748b"}}>Last analyzed for <span style={{color:"#818cf8"}}>{analysis.role}</span> · {analysis.date}</p></div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(155px,1fr))",gap:14,marginBottom:20}}>
        <StatCard Icon={Target} label="ATS Score" value={`${analysis.ats_score}/100`} color={sc(analysis.ats_score)}/>
        <StatCard Icon={Award} label="Role Match" value={`${analysis.role_match}%`} color="#6366f1"/>
        <StatCard Icon={TrendingUp} label="Hiring Prob." value={`${analysis.hiring_probability}%`} color="#10b981"/>
        <StatCard Icon={Lightbulb} label="Suggestions" value={analysis.suggestions?.length||0} color="#f59e0b"/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1.4fr 1fr",gap:18,marginBottom:20}}>
        <div className="card" style={{borderRadius:14}}><h3 style={{fontSize:14,fontWeight:600,marginBottom:18,color:"#f1f5f9"}}>Score Breakdown</h3>{cats.map((c,i)=><ProgRow key={i} label={c.l} value={c.v} color={c.c}/>)}</div>
        <div className="card" style={{borderRadius:14,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:16}}>
          <ScoreRing score={analysis.ats_score} size={150} sw={13} label="ATS Score" sub={sl(analysis.ats_score)}/>
          <p style={{fontSize:12.5,color:"#64748b",textAlign:"center",lineHeight:1.6,maxWidth:210}}>{analysis.summary?.slice(0,120)}…</p>
        </div>
      </div>
      {trendData.length>=2&&(
        <div className="card" style={{borderRadius:14,marginBottom:20}}>
          <h3 style={{fontSize:14,fontWeight:600,marginBottom:16,color:"#f1f5f9"}}>ATS Score Trend</h3>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={trendData} margin={{top:5,right:16,bottom:0,left:0}}>
              <defs><linearGradient id="grd" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/><stop offset="95%" stopColor="#6366f1" stopOpacity={0}/></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)"/>
              <XAxis dataKey="name" tick={{fill:"#64748b",fontSize:11}}/>
              <YAxis domain={[0,100]} tick={{fill:"#64748b",fontSize:11}}/>
              <Tooltip contentStyle={{background:"#0c1118",border:"1px solid rgba(255,255,255,.1)",borderRadius:8,color:"#f1f5f9",fontSize:12}}/>
              <Area type="monotone" dataKey="score" stroke="#6366f1" fill="url(#grd)" strokeWidth={2} dot={{fill:"#6366f1",r:4}}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
      {analysis.career_tips?.length>0&&(
        <div className="card" style={{borderRadius:14}}>
          <h3 style={{fontSize:14,fontWeight:600,marginBottom:14,color:"#f1f5f9"}}>AI Career Insights</h3>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:11}}>
            {analysis.career_tips.slice(0,3).map((tip,i)=>(
              <div key={i} className="tip-box" style={{display:"flex",gap:10,alignItems:"flex-start"}}><Sparkles size={15} color="#818cf8" style={{marginTop:2,flexShrink:0}}/><p style={{fontSize:13,color:"#94a3b8",lineHeight:1.55}}>{tip}</p></div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── ANALYZE PAGE ────────────────────────────────────────────── */
function Analyze({onRun,loading,role,setRole,text,setText,file,setFile,toast}){
  const fileRef=useRef();
  const [drag,setDrag]=useState(false),[uploadProg,setUploadProg]=useState(0),[parsedInfo,setParsedInfo]=useState(null);

  const handleFile=async(f)=>{
    if(!f)return;
    const ext=f.name.split(".").pop().toLowerCase();
    if(!["pdf","docx","txt","md"].includes(ext)){toast("error",`Unsupported format .${ext}. Please use PDF, DOCX, or TXT.`);return;}
    if(f.size>5*1024*1024){toast("error","File too large. Maximum size is 5 MB.");return;}
    setFile(f);
    // Simulate progress for UX
    setUploadProg(0);
    const prog=setInterval(()=>setUploadProg(p=>{if(p>=90){clearInterval(prog);return 90;}return p+15;}),100);
    const reader=new FileReader();
    reader.onload=e=>{setText(e.target.result||"");clearInterval(prog);setUploadProg(100);setTimeout(()=>setUploadProg(0),1200);toast("success",`${f.name} loaded — ${Math.round(f.size/1024)}KB`);};
    reader.onerror=()=>{toast("error","Failed to read file. Try pasting text directly.");clearInterval(prog);setUploadProg(0);};
    reader.readAsText(f);
  };

  return(
    <div>
      <div style={{marginBottom:24}}><h1 className="syne" style={{fontSize:26,fontWeight:700,marginBottom:5}}>Analyze Resume</h1><p style={{fontSize:14,color:"#64748b"}}>Select your target role, then upload a file or paste resume text</p></div>
      <div className="card" style={{borderRadius:14,marginBottom:18}}>
        <h3 style={{fontSize:14,fontWeight:600,marginBottom:14,color:"#f1f5f9"}}>Target Role</h3>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(170px,1fr))",gap:9}}>
          {ROLES.map(r=><button key={r} onClick={()=>setRole(r)} style={{padding:"9px 13px",borderRadius:9,border:`1px solid ${role===r?"rgba(99,102,241,.5)":"rgba(255,255,255,.08)"}`,background:role===r?"rgba(99,102,241,.11)":"rgba(255,255,255,.025)",color:role===r?"#818cf8":"#64748b",cursor:"pointer",fontSize:13,fontWeight:500,fontFamily:"'DM Sans',sans-serif",transition:"all .18s",textAlign:"left",display:"flex",alignItems:"center",gap:7}}>{role===r&&<CheckCircle size={13} color="#818cf8"/>}{r}</button>)}
        </div>
      </div>
      <div className="card" style={{borderRadius:14,marginBottom:16}}>
        <h3 style={{fontSize:14,fontWeight:600,marginBottom:14,color:"#f1f5f9"}}>Resume Upload</h3>
        <div onDragOver={e=>{e.preventDefault();setDrag(true)}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);handleFile(e.dataTransfer.files[0]);}}
          style={{border:`2px dashed ${drag?"rgba(99,102,241,.6)":"rgba(255,255,255,.09)"}`,borderRadius:12,padding:22,marginBottom:14,background:drag?"rgba(99,102,241,.05)":"rgba(255,255,255,.015)",display:"flex",flexDirection:"column",alignItems:"center",gap:9,transition:"all .2s",cursor:"pointer"}} onClick={()=>fileRef.current?.click()}>
          <Upload size={28} color={drag?"#6366f1":"#475569"}/>
          <div style={{textAlign:"center"}}>
            <div style={{fontSize:14,fontWeight:500,color:"#94a3b8",marginBottom:3}}>Drag & drop PDF, DOCX, or TXT</div>
            <div style={{fontSize:12.5,color:"#475569"}}>Max 5 MB · or paste resume text below</div>
          </div>
          {file&&<div className="chip" style={{background:"rgba(99,102,241,.1)",border:"1px solid rgba(99,102,241,.25)",color:"#818cf8"}}><FileText size={12}/>{file.name}</div>}
          {uploadProg>0&&uploadProg<100&&<div style={{width:"80%",height:4,borderRadius:2,background:"rgba(255,255,255,.08)",overflow:"hidden"}}><div style={{height:"100%",width:`${uploadProg}%`,background:"linear-gradient(90deg,#6366f1,#8b5cf6)",transition:"width .2s",borderRadius:2}}/></div>}
          {!file&&<button className="btn-o" onClick={e=>{e.stopPropagation();fileRef.current?.click();}} style={{padding:"7px 16px",fontSize:12.5}}>Browse Files</button>}
        </div>
        <input ref={fileRef} type="file" accept=".pdf,.docx,.txt,.md" style={{display:"none"}} onChange={e=>handleFile(e.target.files[0])}/>
        <textarea className="inp" style={{fontFamily:"monospace",fontSize:12.5,lineHeight:1.65}} placeholder={`Or paste resume text directly…\n\nJohn Doe | john@email.com | +91 9876543210\ngithub.com/johndoe | linkedin.com/in/johndoe\n\nSKILLS\nReact, TypeScript, Node.js, PostgreSQL, Docker, AWS, Redis, Git\n\nEXPERIENCE\nSoftware Engineer — Acme Corp  (Jan 2022 – Present)\n• Built microservices handling 100K+ daily requests using Node.js\n• Reduced API latency by 40% through Redis caching\n\nEDUCATION\nB.Tech Computer Science — NIT Trichy (2018–2022) | CGPA: 8.6`} value={text} onChange={e=>setText(e.target.value)}/>
        {text&&<div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginTop:10}}>
          <div style={{fontSize:12.5,color:"#64748b"}}><CheckCircle size={12} color="#10b981" style={{verticalAlign:"middle",marginRight:5}}/>{text.split(/\s+/).filter(Boolean).length} words</div>
          <button className="btn-o" onClick={()=>{setText("");setFile(null);}} style={{padding:"5px 12px",fontSize:12}}>Clear</button>
        </div>}
      </div>
      <button className="btn-p" onClick={onRun} disabled={!text.trim()||loading} style={{width:"100%",padding:"14px",fontSize:15,justifyContent:"center"}}>
        {loading?<Spinner/>:<Brain size={18}/>}{loading?"Analyzing with NLP…":`Analyze for ${role} →`}
      </button>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:12,marginTop:20}}>
        {[["#10b981","Include measurable metrics (%, K+, $)"],["#10b981","Use strong action verbs to start bullets"],["#10b981","List all relevant technologies explicitly"]].map(([c,t],i)=>(
          <div key={i} style={{display:"flex",gap:9,alignItems:"center",padding:"10px 14px",borderRadius:10,background:"rgba(16,185,129,.06)",border:"1px solid rgba(16,185,129,.14)"}}><CheckCircle size={14} color={c}/><span style={{fontSize:13,color:"#64748b"}}>{t}</span></div>
        ))}
      </div>
    </div>
  );
}

/* ─── ANALYSIS RESULTS ────────────────────────────────────────── */
function AnalysisResults({analysis,role,go}){
  if(!analysis)return <Empty Icon={BarChart2} title="No Analysis Yet" desc="Upload and analyze your resume to see detailed results here." cta="Analyze Resume →" onCta={()=>go?.("upload")}/>;
  const cats=[{name:"Contact",score:analysis.contact_score,fill:"#06b6d4"},{name:"Skills",score:analysis.skills_score,fill:"#6366f1"},{name:"Experience",score:analysis.experience_score,fill:"#10b981"},{name:"Education",score:analysis.education_score,fill:"#f59e0b"},{name:"Formatting",score:analysis.formatting_score,fill:"#8b5cf6"},{name:"Keywords",score:analysis.keyword_score,fill:"#ec4899"}];
  const exportReport=()=>{const lines=[...cats.map(c=>`  ${c.name.padEnd(14)}: ${c.score}/100`)];const txt=["=".repeat(55),"      SMARTRESUME AI — NLP ATS REPORT","=".repeat(55),"",`Candidate : ${analysis.name||"N/A"}`,`Role      : ${role}`,`Date      : ${analysis.date}`,"","─ SCORES ─","  ATS Score         : "+analysis.ats_score+"/100",`  Role Match        : ${analysis.role_match}%`,`  Hiring Probability: ${analysis.hiring_probability}%`,...lines,"","─ MATCHED SKILLS ─",(analysis.matched_skills||[]).join(", ")||"None","","─ MISSING SKILLS ─",(analysis.missing_skills||[]).join(", ")||"None","","─ SUGGESTIONS ─",...(analysis.suggestions||[]).map(s=>`  [${s.severity.toUpperCase()}] ${s.category}: ${s.message}`),"","─ CAREER TIPS ─",...(analysis.career_tips||[]).map(t=>`  → ${t}`),"","=".repeat(55),"  SmartResume AI · NLP Engine v2","=".repeat(55)].join("\n");const blob=new Blob([txt],{type:"text/plain"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download=`ats-report-${analysis.id||Date.now()}.txt`;a.click();URL.revokeObjectURL(url);};
  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:24,gap:12}}>
        <div><h1 className="syne" style={{fontSize:26,fontWeight:700,marginBottom:5}}>Analysis Results</h1><p style={{fontSize:14,color:"#64748b"}}>{analysis.name&&analysis.name!=="Not Found"?<><span style={{color:"#f1f5f9"}}>{analysis.name}</span> · </>:""}Target: <span style={{color:"#818cf8"}}>{role}</span> · {analysis.date}</p></div>
        <button className="btn-o" onClick={exportReport} style={{padding:"9px 16px",fontSize:13,whiteSpace:"nowrap"}}><Download size={15}/> Export</button>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14,marginBottom:20}}>
        {[{l:"ATS Score",v:analysis.ats_score,c:sc(analysis.ats_score)},{l:"Role Match",v:analysis.role_match,c:"#6366f1"},{l:"Hiring Prob.",v:analysis.hiring_probability,c:"#10b981"}].map(({l,v,c})=>(
          <div key={l} className="card" style={{borderRadius:14,textAlign:"center",padding:"22px 14px"}}><ScoreRing score={v} size={88} sw={8}/><div style={{marginTop:10,fontSize:12.5,color:"#64748b"}}>{l}</div><div style={{fontSize:11,color:c,fontWeight:600,marginTop:2}}>{sl(v)}</div></div>
        ))}
      </div>
      <div className="card" style={{borderRadius:14,marginBottom:18}}><h3 style={{fontSize:14,fontWeight:600,marginBottom:8,color:"#f1f5f9"}}>NLP Summary</h3><p style={{fontSize:13.5,color:"#94a3b8",lineHeight:1.7}}>{analysis.summary}</p></div>
      <div style={{display:"grid",gridTemplateColumns:"1.3fr 1fr",gap:18,marginBottom:18}}>
        <div className="card" style={{borderRadius:14}}><h3 style={{fontSize:14,fontWeight:600,marginBottom:16,color:"#f1f5f9"}}>Category Scores</h3>{cats.map((c,i)=><ProgRow key={i} label={c.name} value={c.score} color={c.fill}/>)}</div>
        <div className="card" style={{borderRadius:14}}><h3 style={{fontSize:14,fontWeight:600,marginBottom:4,color:"#f1f5f9"}}>Skills Radar</h3>
          <ResponsiveContainer width="100%" height={230}><RadarChart data={cats.map(c=>({subject:c.name,score:c.score}))} margin={{top:8,right:28,bottom:8,left:28}}><PolarGrid stroke="rgba(255,255,255,.07)"/><PolarAngleAxis dataKey="subject" tick={{fill:"#64748b",fontSize:10}}/><PolarRadiusAxis angle={90} domain={[0,100]} tick={{fill:"#475569",fontSize:9}}/><Radar name="Score" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.18} strokeWidth={2}/></RadarChart></ResponsiveContainer>
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18,marginBottom:18}}>
        <div className="card" style={{borderRadius:14}}><h3 style={{fontSize:14,fontWeight:600,marginBottom:12,color:"#f1f5f9"}}><CheckCircle size={13} color="#10b981" style={{verticalAlign:"middle",marginRight:7}}/>Matched Skills ({analysis.matched_skills?.length||0})</h3><div style={{display:"flex",flexWrap:"wrap",gap:7}}>{analysis.matched_skills?.length?analysis.matched_skills.map(s=><Chip key={s} label={s} type="match"/>):<span style={{fontSize:13,color:"#64748b"}}>None detected — expand your skills section.</span>}</div></div>
        <div className="card" style={{borderRadius:14}}><h3 style={{fontSize:14,fontWeight:600,marginBottom:12,color:"#f1f5f9"}}><XCircle size={13} color="#ef4444" style={{verticalAlign:"middle",marginRight:7}}/>Missing Skills ({analysis.missing_skills?.length||0})</h3><div style={{display:"flex",flexWrap:"wrap",gap:7}}>{analysis.missing_skills?.length?analysis.missing_skills.map(s=><Chip key={s} label={s} type="miss"/>):<span style={{fontSize:13,color:"#10b981"}}>No critical gaps — great work!</span>}</div></div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18}}>
        <div className="card" style={{borderRadius:14}}><h3 style={{fontSize:14,fontWeight:600,marginBottom:12,color:"#f1f5f9"}}>Strengths</h3><div style={{display:"flex",flexDirection:"column",gap:9}}>{(analysis.strengths||[]).map((s,i)=><div key={i} style={{display:"flex",gap:9,alignItems:"flex-start"}}><CheckCircle size={13} color="#10b981" style={{marginTop:2,flexShrink:0}}/><span style={{fontSize:13,color:"#94a3b8",lineHeight:1.5}}>{s}</span></div>)}</div></div>
        <div className="card" style={{borderRadius:14}}><h3 style={{fontSize:14,fontWeight:600,marginBottom:12,color:"#f1f5f9"}}>Areas to Improve</h3><div style={{display:"flex",flexDirection:"column",gap:9}}>{(analysis.weaknesses||[]).map((w,i)=><div key={i} style={{display:"flex",gap:9,alignItems:"flex-start"}}><AlertTriangle size={13} color="#f59e0b" style={{marginTop:2,flexShrink:0}}/><span style={{fontSize:13,color:"#94a3b8",lineHeight:1.5}}>{w}</span></div>)}</div></div>
      </div>
    </div>
  );
}

/* ─── RESUME HEATMAP (WOW FEATURE) ───────────────────────────── */
function HeatmapPage({resumeText,analysis,go}){
  if(!resumeText)return <Empty Icon={Layers} title="No Resume Loaded" desc="Analyze a resume first to see its color-coded heatmap visualization." cta="Analyze Resume →" onCta={()=>go?.("upload")}/>;
  const lines=resumeText.split("\n").map(line=>({text:line,type:classifyLine(line)}));
  const stats={achievement:lines.filter(l=>l.type==="achievement").length,action:lines.filter(l=>l.type==="action").length,section:lines.filter(l=>l.type==="section").length,contact:lines.filter(l=>l.type==="contact").length,weak:lines.filter(l=>l.type==="weak").length,total:lines.filter(l=>l.type!=="empty").length};
  const issues=[];
  if(stats.achievement<3)issues.push({sev:"error",msg:`Only ${stats.achievement} measurable achievement(s) found. Add metrics: %, $, K+ users, ms improvements.`});
  if(stats.weak>0)issues.push({sev:"warn",msg:`${stats.weak} line(s) use weak language ("helped","assisted","worked on"). Replace with strong action verbs.`});
  if(stats.action<5)issues.push({sev:"warn",msg:`Only ${stats.action} strong action verb(s) detected. Each bullet point should start with a power verb.`});
  if(stats.section<3)issues.push({sev:"error",msg:"Missing key sections. Ensure EXPERIENCE, EDUCATION, and SKILLS are clearly labeled."});
  if(stats.contact<1)issues.push({sev:"warn",msg:"Contact information not clearly detected. Ensure email, phone, and LinkedIn are on the first 3 lines."});
  const legend=[{type:"achievement",label:"Achievement",desc:"Quantified metrics & impact"},{type:"action",label:"Action Verb",desc:"Strong verbs starting bullets"},{type:"section",label:"Section Header",desc:"Resume section dividers"},{type:"contact",label:"Contact Info",desc:"Email, phone, LinkedIn, GitHub"},{type:"weak",label:"Needs Work",desc:"Weak language to replace"}];
  return(
    <div>
      <div style={{marginBottom:20}}>
        <h1 className="syne" style={{fontSize:26,fontWeight:700,marginBottom:5}}>Resume Heatmap <span className="chip" style={{background:"rgba(16,185,129,.1)",border:"1px solid rgba(16,185,129,.25)",color:"#34d399",fontSize:12,fontFamily:"'DM Sans',sans-serif",verticalAlign:"middle",marginLeft:8}}>WOW</span></h1>
        <p style={{fontSize:14,color:"#64748b"}}>Color-coded line-by-line analysis — see exactly which parts of your resume are strong vs need improvement</p>
      </div>
      {/* Legend */}
      <div className="card" style={{borderRadius:14,marginBottom:18,padding:"16px 20px"}}>
        <div style={{display:"flex",flexWrap:"wrap",gap:14,alignItems:"center"}}>
          <span style={{fontSize:12,fontWeight:600,color:"#64748b",textTransform:"uppercase",letterSpacing:".06em"}}>Legend:</span>
          {legend.map(({type,label})=>{
            const s=HM_STYLE[type];
            return <div key={type} style={{display:"flex",alignItems:"center",gap:6}}><div style={{width:12,height:12,borderRadius:2,background:s.c==="transparent"?"rgba(255,255,255,.1)":s.c,opacity:.8}}/><span style={{fontSize:12.5,color:"#94a3b8"}}>{label}</span></div>;
          })}
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 300px",gap:20}}>
        {/* Resume preview with heatmap */}
        <div style={{background:"#090e1a",border:"1px solid rgba(255,255,255,.08)",borderRadius:14,padding:"16px 4px",maxHeight:520,overflowY:"auto"}}>
          {lines.map((line,i)=>(
            <div key={i} className={`hm-line ${HM_STYLE[line.type]?.cls||"hm-normal"}`} style={{color:line.text?"#cbd5e1":"transparent",minHeight:20}}>
              {line.text||" "}
            </div>
          ))}
        </div>
        {/* Right panel */}
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          {/* Stats */}
          <div className="card" style={{borderRadius:14,padding:18}}>
            <h3 style={{fontSize:13,fontWeight:600,marginBottom:14,color:"#f1f5f9",textTransform:"uppercase",letterSpacing:".06em"}}>Line Analysis</h3>
            {[["achievement","Achievements","#10b981",stats.achievement],[" action","Action Verbs","#6366f1",stats.action],["weak","Weak Lines","#f59e0b",stats.weak],["section","Sections","#8b5cf6",stats.section]].map(([,label,c,count])=>(
              <div key={label} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:"1px solid rgba(255,255,255,.05)"}}>
                <div style={{display:"flex",alignItems:"center",gap:8}}><div style={{width:10,height:10,borderRadius:2,background:c,opacity:.85}}/><span style={{fontSize:13,color:"#94a3b8"}}>{label}</span></div>
                <span style={{fontSize:16,fontWeight:700,color:c,fontFamily:"'Syne',sans-serif"}}>{count}</span>
              </div>
            ))}
          </div>
          {/* Heatmap score */}
          <div className="card" style={{borderRadius:14,padding:18,textAlign:"center"}}>
            <div style={{fontSize:11,color:"#64748b",textTransform:"uppercase",letterSpacing:".07em",marginBottom:8}}>Heatmap Score</div>
            <div style={{fontSize:38,fontWeight:800,fontFamily:"'Syne',sans-serif",color:stats.achievement>=3&&stats.weak===0?"#10b981":stats.achievement>=1||stats.weak<=2?"#f59e0b":"#ef4444"}}>
              {Math.min(100,Math.max(10,stats.achievement*18+stats.action*8-stats.weak*12+stats.section*8))}
            </div>
            <div style={{fontSize:12,color:"#64748b",marginTop:4}}>Content Quality</div>
          </div>
          {/* Issues */}
          {issues.length>0&&(
            <div className="card" style={{borderRadius:14,padding:18}}>
              <h3 style={{fontSize:13,fontWeight:600,marginBottom:12,color:"#f1f5f9",textTransform:"uppercase",letterSpacing:".06em"}}>Issues Found</h3>
              <div style={{display:"flex",flexDirection:"column",gap:10}}>
                {issues.map((issue,i)=>(
                  <div key={i} style={{display:"flex",gap:9,alignItems:"flex-start",padding:"10px 12px",borderRadius:9,background:issue.sev==="error"?"rgba(239,68,68,.07)":"rgba(245,158,11,.07)",border:`1px solid ${issue.sev==="error"?"rgba(239,68,68,.2)":"rgba(245,158,11,.2)"}`}}>
                    {issue.sev==="error"?<XCircle size={14} color="#ef4444" style={{marginTop:1,flexShrink:0}}/>:<AlertTriangle size={14} color="#f59e0b" style={{marginTop:1,flexShrink:0}}/>}
                    <span style={{fontSize:12,color:"#94a3b8",lineHeight:1.5}}>{issue.msg}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {!issues.length&&<div className="card" style={{borderRadius:14,padding:18,textAlign:"center"}}><CheckCircle size={28} color="#10b981" style={{marginBottom:10}}/><div style={{fontSize:14,fontWeight:600,color:"#f1f5f9",marginBottom:4}}>Excellent Resume!</div><div style={{fontSize:12.5,color:"#64748b"}}>No critical issues detected in heatmap analysis.</div></div>}
        </div>
      </div>
      {/* Quick tip bar */}
      <div className="tip-box" style={{marginTop:18,display:"flex",gap:12,alignItems:"flex-start"}}>
        <Sparkles size={16} color="#818cf8" style={{marginTop:2,flexShrink:0}}/>
        <p style={{fontSize:13.5,color:"#94a3b8",lineHeight:1.6}}>
          <strong style={{color:"#f1f5f9"}}>Pro tip:</strong> Aim for at least 5 green lines (achievements with numbers) and 8+ indigo lines (action verbs). Every amber line is a quick fix — replace passive language with power verbs to immediately boost your ATS score.
        </p>
      </div>
    </div>
  );
}

/* ─── SKILL GAP PAGE ──────────────────────────────────────────── */
function SkillGap({analysis,role}){
  if(!analysis)return <Empty Icon={Target} title="No Analysis Yet" desc="Analyze your resume first to see the skill gap breakdown for your target role."/>;
  const rs=ROLE_SKILLS[role]||[],matched=analysis.matched_skills||[],missing=analysis.missing_skills||[];
  const mr=Math.round((matched.length/Math.max(rs.length,1))*100);
  const bar=rs.slice(0,10).map(sk=>({skill:sk.length>13?sk.slice(0,12)+"…":sk,"You":matched.some(m=>m.toLowerCase().includes(sk.toLowerCase())||sk.toLowerCase().includes(m.toLowerCase()))?100:0,"Need":100}));
  return(
    <div>
      <div style={{marginBottom:24}}><h1 className="syne" style={{fontSize:26,fontWeight:700,marginBottom:5}}>Skill Gap Analysis</h1><p style={{fontSize:14,color:"#64748b"}}>Your skills vs <span style={{color:"#818cf8"}}>{role}</span> requirements</p></div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))",gap:14,marginBottom:20}}>
        <StatCard Icon={CheckCircle} label="Skills Matched" value={matched.length} color="#10b981"/>
        <StatCard Icon={XCircle} label="Skills Missing" value={missing.length} color="#ef4444"/>
        <StatCard Icon={Target} label="Role Requires" value={rs.length} color="#6366f1"/>
        <StatCard Icon={TrendingUp} label="Match Rate" value={`${mr}%`} color="#f59e0b"/>
      </div>
      <div className="card" style={{borderRadius:14,marginBottom:18}}>
        <h3 style={{fontSize:14,fontWeight:600,marginBottom:18,color:"#f1f5f9"}}>Skills Comparison — Your Level vs Required</h3>
        <ResponsiveContainer width="100%" height={270}>
          <BarChart data={bar} margin={{top:5,right:16,bottom:34,left:0}}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,.05)"/>
            <XAxis dataKey="skill" tick={{fill:"#64748b",fontSize:10}} angle={-28} textAnchor="end"/>
            <YAxis tick={{fill:"#64748b",fontSize:10}} domain={[0,100]}/>
            <Tooltip contentStyle={{background:"#0c1118",border:"1px solid rgba(255,255,255,.1)",borderRadius:8,color:"#f1f5f9",fontSize:12}}/>
            <Bar dataKey="Need" name="Required" fill="rgba(99,102,241,.18)" radius={[4,4,0,0]}/>
            <Bar dataKey="You" name="Your Level" fill="#10b981" radius={[4,4,0,0]}/>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18}}>
        <div className="card" style={{borderRadius:14}}><h3 style={{fontSize:14,fontWeight:600,marginBottom:12,color:"#f1f5f9"}}>Priority Skills to Learn</h3><div style={{display:"flex",flexDirection:"column",gap:9}}>{missing.slice(0,8).map((s,i)=><div key={i} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"9px 13px",borderRadius:9,background:"rgba(239,68,68,.055)",border:"1px solid rgba(239,68,68,.14)"}}><div style={{display:"flex",alignItems:"center",gap:9}}><div style={{width:20,height:20,borderRadius:5,background:"rgba(239,68,68,.14)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:700,color:"#ef4444"}}>{i+1}</div><span style={{fontSize:13,color:"#f87171",fontWeight:500}}>{s}</span></div><Chip label="Missing" type="miss"/></div>)}{!missing.length&&<p style={{fontSize:13,color:"#10b981"}}>No critical gaps found!</p>}</div></div>
        <div className="card" style={{borderRadius:14}}><h3 style={{fontSize:14,fontWeight:600,marginBottom:12,color:"#f1f5f9"}}>Skills You Already Have</h3><div style={{display:"flex",flexDirection:"column",gap:9}}>{matched.slice(0,8).map((s,i)=><div key={i} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"9px 13px",borderRadius:9,background:"rgba(16,185,129,.055)",border:"1px solid rgba(16,185,129,.14)"}}><div style={{display:"flex",alignItems:"center",gap:9}}><CheckCircle size={14} color="#10b981"/><span style={{fontSize:13,color:"#34d399",fontWeight:500}}>{s}</span></div><Chip label="Matched" type="match"/></div>)}{!matched.length&&<p style={{fontSize:13,color:"#64748b"}}>No skills detected.</p>}</div></div>
      </div>
    </div>
  );
}

/* ─── SUGGESTIONS PAGE ────────────────────────────────────────── */
function Suggestions({analysis}){
  if(!analysis)return <Empty Icon={Lightbulb} title="No Suggestions Yet" desc="Analyze your resume to receive personalized NLP-powered improvement suggestions."/>;
  const high=(analysis.suggestions||[]).filter(s=>s.severity==="high"),med=(analysis.suggestions||[]).filter(s=>s.severity==="medium"),low=(analysis.suggestions||[]).filter(s=>s.severity==="low");
  const Group=({items,color,Icon,label,bg,bd})=>items.length>0&&(
    <div style={{marginBottom:22}}>
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12}}><Icon size={16} color={color}/><span style={{fontSize:14,fontWeight:600,color:"#f1f5f9"}}>{label}</span><span className="chip" style={{background:bg,border:`1px solid ${bd}`,color,fontSize:11}}>{items.length}</span></div>
      <div style={{display:"flex",flexDirection:"column",gap:9}}>{items.map((s,i)=><div key={i} style={{padding:"13px 16px",borderRadius:11,background:bg,border:`1px solid ${bd}`}}><div style={{display:"flex",gap:11,alignItems:"flex-start"}}><Icon size={15} color={color} style={{marginTop:2,flexShrink:0}}/><div><div style={{fontSize:11,fontWeight:600,color,marginBottom:3,textTransform:"uppercase",letterSpacing:".06em"}}>{s.category}</div><div style={{fontSize:13.5,color:"#cbd5e1",lineHeight:1.6}}>{s.message}</div></div></div></div>)}</div>
    </div>
  );
  return(
    <div>
      <div style={{marginBottom:24}}><h1 className="syne" style={{fontSize:26,fontWeight:700,marginBottom:5}}>AI Suggestions</h1><p style={{fontSize:14,color:"#64748b"}}>{analysis.suggestions?.length||0} personalized recommendations from the NLP engine</p></div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14,marginBottom:22}}>
        {[[high.length,"High Priority","#ef4444",XCircle],[med.length,"Medium Priority","#f59e0b",AlertTriangle],[low.length,"Quick Wins","#10b981",CheckCircle]].map(([v,l,c,I])=>(
          <div key={l} className="card" style={{borderRadius:13,padding:18,textAlign:"center"}}><I size={22} color={c} style={{marginBottom:8}}/><div style={{fontSize:24,fontWeight:700,color:c,fontFamily:"'Syne',sans-serif"}}>{v}</div><div style={{fontSize:12,color:"#64748b"}}>{l}</div></div>
        ))}
      </div>
      <div className="card" style={{borderRadius:14}}>
        <Group items={high} color="#f87171" Icon={XCircle} label="High Priority — Fix Immediately" bg="rgba(239,68,68,.06)" bd="rgba(239,68,68,.18)"/>
        <Group items={med} color="#fbbf24" Icon={AlertTriangle} label="Medium Priority — Improve Soon" bg="rgba(245,158,11,.06)" bd="rgba(245,158,11,.18)"/>
        <Group items={low} color="#34d399" Icon={CheckCircle} label="Quick Wins — Easy Improvements" bg="rgba(16,185,129,.06)" bd="rgba(16,185,129,.18)"/>
        {!high.length&&!med.length&&!low.length&&<p style={{fontSize:14,color:"#64748b",textAlign:"center",padding:"20px 0"}}>No suggestions available. Analyze your resume first.</p>}
      </div>
      {analysis.career_tips?.length>0&&(
        <div className="card" style={{borderRadius:14,marginTop:18}}>
          <h3 style={{fontSize:14,fontWeight:600,marginBottom:14,color:"#f1f5f9"}}>Career Tips</h3>
          <div style={{display:"flex",flexDirection:"column",gap:11}}>{analysis.career_tips.map((tip,i)=><div key={i} className="tip-box" style={{display:"flex",gap:11,alignItems:"flex-start"}}><Sparkles size={15} color="#818cf8" style={{marginTop:2,flexShrink:0}}/><span style={{fontSize:13.5,color:"#94a3b8",lineHeight:1.6}}>{tip}</span></div>)}</div>
        </div>
      )}
    </div>
  );
}

/* ─── HISTORY PAGE ────────────────────────────────────────────── */
function HistoryPage({history,onSelect}){
  if(!history.length)return <Empty Icon={Clock} title="No History Yet" desc="Your resume analysis history will appear here after your first analysis."/>;
  return(
    <div>
      <div style={{marginBottom:24}}><h1 className="syne" style={{fontSize:26,fontWeight:700,marginBottom:5}}>Analysis History</h1><p style={{fontSize:14,color:"#64748b"}}>{history.length} {history.length===1?"analysis":"analyses"} on record — click any to view full results</p></div>
      <div style={{display:"flex",flexDirection:"column",gap:13}}>
        {history.map(item=>(
          <div key={item.id} className="card" style={{borderRadius:14,cursor:"pointer",transition:"all .2s"}} onClick={()=>onSelect(item)} onMouseEnter={e=>{e.currentTarget.style.background="rgba(255,255,255,.05)";e.currentTarget.style.transform="translateY(-2px)"}} onMouseLeave={e=>{e.currentTarget.style.background="rgba(255,255,255,.03)";e.currentTarget.style.transform="translateY(0)"}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:14}}>
              <div style={{display:"flex",alignItems:"center",gap:14}}>
                <div style={{width:46,height:46,borderRadius:12,background:"rgba(99,102,241,.09)",border:"1px solid rgba(99,102,241,.2)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><FileText size={20} color="#6366f1"/></div>
                <div><div style={{fontSize:14.5,fontWeight:600,color:"#f1f5f9",marginBottom:3}}>{item.role}</div><div style={{fontSize:12,color:"#64748b"}}>{item.date}</div></div>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:20}}>
                <div style={{textAlign:"center"}}><div style={{fontSize:20,fontWeight:700,color:sc(item.ats_score),fontFamily:"'Syne',sans-serif"}}>{item.ats_score}</div><div style={{fontSize:10,color:"#64748b"}}>ATS Score</div></div>
                <div style={{textAlign:"center"}}><div style={{fontSize:20,fontWeight:700,color:"#818cf8",fontFamily:"'Syne',sans-serif"}}>{item.role_match}%</div><div style={{fontSize:10,color:"#64748b"}}>Role Match</div></div>
                <Chip label="View →" type="neutral"/>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── SETTINGS PAGE ───────────────────────────────────────────── */
function SettingsPage({user}){
  const [saved,setSaved]=useState(false);
  const save=()=>{setSaved(true);setTimeout(()=>setSaved(false),2000);};
  return(
    <div>
      <div style={{marginBottom:24}}><h1 className="syne" style={{fontSize:26,fontWeight:700,marginBottom:5}}>Settings</h1><p style={{fontSize:14,color:"#64748b"}}>Manage your profile and preferences</p></div>
      <div className="card" style={{borderRadius:14,marginBottom:18}}>
        <h3 style={{fontSize:14,fontWeight:600,marginBottom:20,color:"#f1f5f9"}}>Profile</h3>
        <div style={{display:"flex",alignItems:"center",gap:16,marginBottom:22}}>
          <div style={{width:60,height:60,borderRadius:"50%",background:"linear-gradient(135deg,#6366f1,#8b5cf6)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,fontWeight:700,color:"white",flexShrink:0}}>{user?.initials||"U"}</div>
          <div><div style={{fontSize:17,fontWeight:600,color:"#f1f5f9"}}>{user?.name}</div><div style={{fontSize:13,color:"#64748b"}}>{user?.email}</div><div style={{fontSize:12,color:"#475569",marginTop:3}}>Member since {user?.joinDate}</div></div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
          <div><label style={{fontSize:12,color:"#94a3b8",display:"block",marginBottom:5}}>Full Name</label><input className="inp" defaultValue={user?.name}/></div>
          <div><label style={{fontSize:12,color:"#94a3b8",display:"block",marginBottom:5}}>Email</label><input className="inp" defaultValue={user?.email}/></div>
        </div>
        <button className="btn-p" onClick={save} style={{marginTop:16}}>{saved?<><CheckCircle size={15}/>Saved!</>:"Save Changes"}</button>
      </div>
      <div className="card" style={{borderRadius:14,marginBottom:18}}>
        <h3 style={{fontSize:14,fontWeight:600,marginBottom:18,color:"#f1f5f9"}}>Security</h3>
        <div style={{display:"flex",flexDirection:"column",gap:13}}>
          <div><label style={{fontSize:12,color:"#94a3b8",display:"block",marginBottom:5}}>Current Password</label><input className="inp" type="password" placeholder="••••••••"/></div>
          <div><label style={{fontSize:12,color:"#94a3b8",display:"block",marginBottom:5}}>New Password</label><input className="inp" type="password" placeholder="Min 6 characters"/></div>
        </div>
        <button className="btn-o" style={{marginTop:16}}>Update Password</button>
      </div>
      <div className="card" style={{borderRadius:14}}>
        <h3 style={{fontSize:14,fontWeight:600,marginBottom:16,color:"#f1f5f9"}}>Engine Info</h3>
        {[["Analysis Engine","Real NLP + Regex v2"],["AI Enhancement","Claude Sonnet 4 (optional)"],["Core Dependencies","spaCy · NLTK · Scikit-learn"],["File Support","PDF · DOCX · TXT"],["Privacy","Data not stored permanently"]].map(([k,v])=>(
          <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"10px 0",borderBottom:"1px solid rgba(255,255,255,.06)"}}>
            <span style={{fontSize:13,color:"#64748b"}}>{k}</span><span style={{fontSize:13,color:"#94a3b8",fontWeight:500}}>{v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── DASHBOARD LAYOUT ────────────────────────────────────────── */
function Dashboard({children,page,setPage,user,onLogout}){
  return(
    <div style={{minHeight:"100vh",background:"#03070f",display:"flex"}}>
      <Sidebar page={page} setPage={setPage} user={user} onLogout={onLogout}/>
      <div style={{marginLeft:256,flex:1,minHeight:"100vh",display:"flex",flexDirection:"column"}}>
        <div style={{position:"sticky",top:0,zIndex:50,borderBottom:"1px solid rgba(255,255,255,.06)",background:"rgba(3,7,15,.92)",backdropFilter:"blur(14px)",padding:"0 30px",display:"flex",alignItems:"center",justifyContent:"space-between",height:58}}>
          <span style={{fontSize:14,fontWeight:600,color:"#f1f5f9"}}>{NAV.find(n=>n.id===page)?.l||"Dashboard"}</span>
          <div style={{display:"flex",alignItems:"center",gap:14}}>
            <div className="chip" style={{background:"rgba(16,185,129,.1)",border:"1px solid rgba(16,185,129,.2)",color:"#34d399",gap:6}}><div style={{width:6,height:6,borderRadius:"50%",background:"#10b981"}}/> NLP Online</div>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <div style={{width:30,height:30,borderRadius:"50%",background:"linear-gradient(135deg,#6366f1,#8b5cf6)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:600,color:"white"}}>{user?.initials||"U"}</div>
              <span style={{fontSize:13,color:"#94a3b8"}}>{user?.name?.split(" ")[0]||"User"}</span>
            </div>
          </div>
        </div>
        <div style={{flex:1,padding:"30px",maxWidth:1080}}>{children}</div>
      </div>
    </div>
  );
}

/* ─── MAIN APP ────────────────────────────────────────────────── */
export default function App(){
  const [view,setView]=useState("landing"),[authMode,setAuthMode]=useState("signup"),[showAuth,setShowAuth]=useState(false);
  const [user,setUser]=useState(null),[dashPage,setDashPage]=useState("overview");
  const [analysis,setAnalysis]=useState(null),[resumeText,setResumeText]=useState(""),[file,setFile]=useState(null);
  const [role,setRole]=useState("Full Stack Developer"),[loading,setLoading]=useState(false),[history,setHistory]=useState([]);
  const {toasts,add:toast,remove:removeToast}=useToast();

  useEffect(()=>{
    const style=document.createElement("style");style.textContent=CSS;document.head.appendChild(style);
    const link=document.createElement("link");link.rel="stylesheet";link.href="https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap";document.head.appendChild(link);
    return()=>{try{document.head.removeChild(style);}catch(_){}try{document.head.removeChild(link);}catch(_){}};
  },[]);

  const analyzeResume=async()=>{
    if(!resumeText.trim()){toast("error","Please paste resume text or upload a file first.");return;}
    setLoading(true);
    try{
      let result;
      const API_BASE=window._SMARTRESUME_API||"";
      if(API_BASE){
        // Backend mode: call real NLP engine
        const fd=new FormData();
        if(file)fd.append("file",file);
        else fd.append("resume_text",resumeText);
        fd.append("role",role);
        const headers=user?.token?{Authorization:`Bearer ${user.token}`}:{};
        const resp=await fetch(`${API_BASE}/api/resume/analyze`,{method:"POST",headers,body:fd});
        if(!resp.ok)throw new Error((await resp.json()).error||"Analysis failed");
        result=await resp.json();
      }else{
        // Demo mode: Claude API fallback
        const resp=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,messages:[{role:"user",content:`You are an expert ATS analyzer. Analyze this resume for "${role}".\n\nResume:\n${resumeText.slice(0,3500)}\n\nReturn ONLY valid JSON (no markdown):\n{"ats_score":<0-100>,"contact_score":<0-100>,"skills_score":<0-100>,"experience_score":<0-100>,"education_score":<0-100>,"formatting_score":<0-100>,"keyword_score":<0-100>,"summary":"<2-3 sentence analysis>","matched_skills":[<skills found>],"missing_skills":[<up to 8 missing for ${role}>],"suggestions":[{"category":"<cat>","severity":"<high|medium|low>","message":"<tip>"}],"strengths":[<4 strings>],"weaknesses":[<3 strings>],"hiring_probability":<0-100>,"role_match":<0-100>,"name":"<name or Not Found>","email":"<email or Not Found>","career_tips":[<3 tips>]}`}]})});
        const data=await resp.json();
        if(data.error)throw new Error(data.error.message);
        let raw=data.content[0].text.trim().replace(/^```(?:json)?\s*/i,"").replace(/\s*```$/i,"");
        result=JSON.parse(raw);
      }
      result.role=role;
      result.date=new Date().toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"});
      result.id=Date.now();
      setAnalysis(result);
      setHistory(h=>[result,...h.slice(0,9)]);
      setDashPage("analysis");
      toast("success",`Analysis complete — ATS Score: ${result.ats_score}/100`);
    }catch(err){
      console.error("Analysis error:",err);
      toast("error",err.message||"Analysis failed. Please check your resume text and try again.");
    }
    setLoading(false);
  };

  const handleLogin=userData=>{setUser(userData);setShowAuth(false);setView("dashboard");setDashPage("overview");toast("success",`Welcome back, ${userData.name.split(" ")[0]}!`);};
  const handleLogout=()=>{setView("landing");setUser(null);setAnalysis(null);setHistory([]);setResumeText("");setFile(null);};

  if(view==="landing")return(
    <>
      <Landing onStart={()=>{setAuthMode("signup");setShowAuth(true);}} onLogin={()=>{setAuthMode("login");setShowAuth(true);}}/>
      {showAuth&&<AuthModal mode={authMode} setMode={setAuthMode} onLogin={handleLogin} onClose={()=>setShowAuth(false)}/>}
      <Toast toasts={toasts} remove={removeToast}/>
    </>
  );

  return(
    <>
      {loading&&<LoadingScreen/>}
      <Toast toasts={toasts} remove={removeToast}/>
      <Dashboard page={dashPage} setPage={setDashPage} user={user} onLogout={handleLogout}>
        {dashPage==="overview"    &&<Overview     user={user} analysis={analysis} history={history} go={setDashPage}/>}
        {dashPage==="upload"      &&<Analyze      onRun={analyzeResume} loading={loading} role={role} setRole={setRole} text={resumeText} setText={setResumeText} file={file} setFile={setFile} toast={toast}/>}
        {dashPage==="analysis"    &&<AnalysisResults analysis={analysis} role={role} go={setDashPage}/>}
        {dashPage==="heatmap"     &&<HeatmapPage  resumeText={resumeText} analysis={analysis} go={setDashPage}/>}
        {dashPage==="skills"      &&<SkillGap     analysis={analysis} role={role}/>}
        {dashPage==="suggestions" &&<Suggestions  analysis={analysis}/>}
        {dashPage==="history"     &&<HistoryPage  history={history} onSelect={item=>{setAnalysis(item);setRole(item.role);setDashPage("analysis");}}/>}
        {dashPage==="settings"    &&<SettingsPage user={user}/>}
      </Dashboard>
    </>
  );
}
