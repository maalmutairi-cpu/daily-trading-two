import { useState, useEffect, useRef } from "react";

// ━━━ BRAND ━━━
const N="#1B2A4A",R="#CC1F2D",G="#12B76A",GO="#F5C218",BG="#F0F3FA";

// ━━━ TRANSLATIONS (condensed) ━━━
const T={en:{
  motto:"Simple Efficient Solutions",h1a:"Ship Anywhere.",h1b:"Delivered to Every Door.",
  sub:"From Kuwait to the world — fast, dependable logistics.",
  tabs:["Ship","Track","Schedule","Rates","Contact"],
  nav:["Ship","Track","Solutions","About","Contact"],
  login:"Log In",lang:"العربية",
  shipFrom:"Origin Country",shipTo:"Destination",weight:"Weight (kg)",
  lenW:"L (cm)",widW:"W (cm)",heiW:"H (cm)",calcBtn:"Calculate Rates",
  trackPh:"Enter tracking number(s)",trackBtn:"Track",trackNote:"Track up to 10 shipments. No login required.",
  trackSteps:["Created","Collected","In Transit","At Destination","Out for Delivery","Delivered"],
  schedName:"Your Name",schedPhone:"Phone",schedDate:"Date",schedTime:"Time",schedAddr:"Address",schedCount:"Packages",schedBtn:"Schedule Pickup",
  schedTimes:["Morning (8am-12pm)","Afternoon (12pm-5pm)","Evening (5pm-8pm)"],
  rateEco:"Economy",rateExp:"Express",rateSame:"Same Day",
  ecoD:"5-7 days",expD:"2-3 days",sameD:"Today",
  contactQ:"How would you like to reach us?",
  wa:"WhatsApp",waS:"Reply in 5 min",call:"Call Us",callS:"+965 2206 2205",
  email:"Email",emailS:"info@iwexpress.com",cb:"Callback",cbS:"Within 30 min",
  cbName:"Your Name",cbPhone:"Phone",cbBtn:"Request Callback",
  trust:[["4.5★","Google"],["99.5%","On-Time"],["3,000+","Daily"],["200+","Countries"]],
  plans:["Classic","Plus","Business"],planSub:["Personal","Start-ups","Enterprise"],
  planCta:["Free","Subscribe","Talk to Sales"],popular:"Most Popular",
  plansTitle:"Choose Your Plan",
  ctaH:"Start Shipping with IW Express",ctaS:"No registration required.",
  faqTitle:"FAQ",solTitle:"Our Solutions",ecomTitle:"E-commerce Solutions",
  aboutTitle:"About Us",careersTitle:"Careers",ratesTitle:"Calculate Rates",
  contactTitle:"Contact Us",schedTitle:"Schedule a Pickup",shipTitle:"Ship a Shipment",
  countries:["Kuwait","UAE","Saudi Arabia","Egypt","Qatar","Bahrain","Oman"],
  foot:"© 2026 IW Express. All Rights Reserved.",
  chatWelcome:"Hi! How can I help?",chatPh:"Type your question...",
  chatChips:["Shipping rates?","Track shipment","Forbidden items?","Schedule pickup"],
},ar:{
  motto:"حلول بسيطة وفعّالة",h1a:"شحن إلى أي مكان.",h1b:"توصيل إلى كل باب.",
  sub:"من الكويت إلى العالم — خدمات لوجستية سريعة وموثوقة.",
  tabs:["شحن","تتبع","جدولة","الأسعار","تواصل"],
  nav:["شحن","تتبع","حلولنا","من نحن","اتصل بنا"],
  login:"تسجيل الدخول",lang:"English",
  shipFrom:"بلد المنشأ",shipTo:"بلد الوجهة",weight:"الوزن (كجم)",
  lenW:"ط (سم)",widW:"ع (سم)",heiW:"ا (سم)",calcBtn:"احتساب الأسعار",
  trackPh:"أدخل أرقام التتبع",trackBtn:"تتبع",trackNote:"تتبع حتى 10 شحنات بدون تسجيل.",
  trackSteps:["تم الإنشاء","تم الاستلام","في الطريق","وصل الوجهة","جاري التوصيل","تم التسليم"],
  schedName:"الاسم",schedPhone:"الهاتف",schedDate:"التاريخ",schedTime:"الوقت",schedAddr:"العنوان",schedCount:"الشحنات",schedBtn:"جدولة الاستلام",
  schedTimes:["صباحاً","ظهراً","مساءً"],
  rateEco:"اقتصادية",rateExp:"سريعة",rateSame:"نفس اليوم",
  ecoD:"5-7 أيام",expD:"2-3 أيام",sameD:"اليوم",
  contactQ:"كيف تريد التواصل؟",
  wa:"واتساب",waS:"رد خلال 5 دقائق",call:"اتصل",callS:"+965 2206 2205",
  email:"راسلنا",emailS:"info@iwexpress.com",cb:"معاودة اتصال",cbS:"خلال 30 دقيقة",
  cbName:"اسمك",cbPhone:"هاتفك",cbBtn:"اطلب المعاودة",
  trust:[["تقييم 4.5★","جوجل"],["99.5%","في الموعد"],["+3000","يومياً"],["200+","وجهة"]],
  plans:["الكلاسيكية","بلس","الأعمال"],planSub:["للأفراد","للشركات الناشئة","للمؤسسات"],
  planCta:["مجاناً","اشترك","تحدث مع المبيعات"],popular:"الأكثر طلباً",
  plansTitle:"اختر خطة الشحن",
  ctaH:"ابدأ الشحن مع IW Express",ctaS:"بدون تسجيل مسبق.",
  faqTitle:"الأسئلة الشائعة",solTitle:"حلولنا",ecomTitle:"حلول التجارة الإلكترونية",
  aboutTitle:"من نحن",careersTitle:"الوظائف",ratesTitle:"احتساب الأسعار",
  contactTitle:"اتصل بنا",schedTitle:"جدولة الاستلام",shipTitle:"أرسل شحنة",
  countries:["الكويت","الإمارات","السعودية","مصر","قطر","البحرين","عمان"],
  foot:"© 2026 IW Express. جميع الحقوق محفوظة.",
  chatWelcome:"مرحباً! كيف أساعدك؟",chatPh:"اكتب سؤالك...",
  chatChips:["أسعار الشحن؟","تتبع شحنة","المواد الممنوعة؟","جدولة استلام"],
}};

// ━━━ MOCK DATA ━━━
const GM_KPIS=[{i:"📦",v:"1,247",l:"Deliveries Today",d:"+12%",t:"up"},{i:"📝",v:"18",l:"Contracts Signed",d:"+22%",t:"up"},{i:"💰",v:"84.5K",l:"Revenue Pipeline",d:"+8%",t:"up"},{i:"🛃",v:"342",l:"Customs Cleared",d:"-3%",t:"down"},{i:"📍",v:"47",l:"Sales Visits",d:"+15%",t:"up"},{i:"📞",v:"189",l:"Telesales Calls",d:"+12%",t:"up"},{i:"⏳",v:"3",l:"Pending Approvals",d:"URGENT",t:"warn"},{i:"📊",v:"4",l:"Export Requests",d:"ACTION",t:"warn"}];
const TEAM=[{n:"Fatima Al-Ansari",r:"Sales Director",av:"FA",s:89,b:"Excellent"},{n:"Rania Al-Khalid",r:"Operations Director",av:"RK",s:74,b:"Good"},{n:"Khalid Al-Otaibi",r:"Fleet Manager",av:"KA",s:81,b:"Very Good"},{n:"Mohammed Al-Harbi",r:"Operations Manager",av:"MH",s:71,b:"Good"}];
const APPROVALS=[{l:"Cost Sheet v4",f:"Mohammed Al-Harbi"},{l:"Contract IWE-2025-0041",f:"Fatima Al-Ansari"},{l:"New Driver: Ahmed Khalid",f:"Khalid Al-Otaibi"}];
const SHIFTS=[{d:"Youssef",av:"YA",dt:"Apr 8",a:48,c:48,km:148,kwd:"21.600",st:"pending"},{d:"Hassan",av:"HA",dt:"Apr 8",a:45,c:43,km:134,kwd:"19.350",st:"pending"},{d:"Sami",av:"SA",dt:"Apr 8",a:42,c:38,km:142,kwd:"17.100",st:"queried"}];
const PIPELINE=[{s:"Prospect",c:142,p:100,col:N},{s:"Qualified",c:102,p:72,col:"#2D5FA8"},{s:"Proposal",c:71,p:50,col:GO},{s:"Negotiation",c:44,p:31,col:R},{s:"Won",c:18,p:13,col:G}];
const LEADERBOARD=[{r:1,n:"Youssef",av:"YA",del:892,eff:97,km:3.08},{r:2,n:"Hassan",av:"HA",del:845,eff:95,km:3.21},{r:3,n:"Sami",av:"SA",del:798,eff:93,km:3.45}];
const COST_A=[{g:"Delivery",svcs:[{n:"Last Mile",u:"Per shipment",c:"0.850",gm:8,cfo:2,f:"0.935",lk:false},{n:"COD Collection",u:"Per collection",c:"0.350",gm:8,cfo:2,f:"0.385",lk:false},{n:"POS Charges",u:"Per txn",c:"0.150",gm:5,cfo:2,f:"0.161",lk:false}]},{g:"Clearance",svcs:[{n:"B2C Clearance",u:"Per shipment",c:"3.200",gm:5,cfo:3,f:"3.456",lk:true},{n:"B2B Clearance",u:"Per shipment",c:"12.500",gm:5,cfo:3,f:"13.500",lk:true}]},{g:"Cross-Border",svcs:[{n:"KWI → UAE",u:"Per truck",c:"350.000",gm:6,cfo:2,f:"378.000",lk:false},{n:"KWI → KSA",u:"Per truck",c:"420.000",gm:6,cfo:2,f:"453.600",lk:false}]}];
const SHIPMENTS=[{awb:"IWE-2026-04-00847",dest:"Dubai, UAE",st:"In Transit",sc:GO,dt:"Apr 8"},{awb:"IWE-2026-04-00832",dest:"Riyadh, KSA",st:"Out for Delivery",sc:"#3B82F6",dt:"Apr 7"},{awb:"IWE-2026-04-00819",dest:"Cairo, Egypt",st:"Delivered",sc:G,dt:"Apr 6"},{awb:"IWE-2026-04-00801",dest:"Manama",st:"Delivered",sc:G,dt:"Apr 5"}];
const INVOICES=[{id:"INV-0042",dt:"Apr 1",amt:"42.500",st:"Unpaid",sc:GO},{id:"INV-0038",dt:"Mar 1",amt:"38.200",st:"Paid",sc:G},{id:"INV-0031",dt:"Feb 1",amt:"31.750",st:"Paid",sc:G}];
const FAQS=[{c:"Tracking",qs:[["How do I track?","Enter your AWB on the Track page — no login needed."],["When will it arrive?","Express 2-3 days, Economy 5-7 days, Same-day within Kuwait."]]},{c:"Shipping",qs:[["Hidden fees?","No. Price shown = price you pay."],["Max weight?","Express: 30kg. Freight: tonnes."]]},{c:"Business",qs:[["Store integration?","Shopify, Salla, WooCommerce, Zid, and more."],["Business account?","Contact us for a dedicated account manager."]]}];
const JOBS=[{t:"Operations Coordinator",d:"Operations",l:"Kuwait"},{t:"Sales Executive",d:"Sales",l:"Kuwait"},{t:"Delivery Driver",d:"Fleet",l:"Kuwait/UAE"},{t:"Software Engineer",d:"Technology",l:"Remote"}];
const SERVICES_P=[["Express","2-3 days"],["Same Day","Within Kuwait"],["Economy","5-7 days"],["Cross-Border","200+ countries"],["Returns","Easy returns"]];
const SERVICES_B=[["E-commerce","COD, Returns, API"],["Warehousing","GCC storage"],["Customs","Import & export"],["Cold Chain","Temperature controlled"],["Bulk","High volume"],["Last Mile","Final delivery"]];

// ━━━ HELPERS ━━━
function Inp({ph,type="text",cls=""}){return <input type={type} placeholder={ph} className={`w-full px-3 py-2.5 rounded-lg border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-red-200 focus:border-red-400 placeholder:text-gray-400 ${cls}`}/>}
function Sel({ph,opts=[]}){return <select className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-xs text-gray-500 focus:outline-none focus:ring-1 focus:ring-red-200"><option>{ph}</option>{opts.map((o,i)=><option key={i}>{o}</option>)}</select>}
function Btn({children,red,navy,outline,full,sm,onClick}){return <button onClick={onClick} className={`px-4 ${sm?"py-2 text-[11px]":"py-2.5 text-xs"} rounded-lg font-semibold transition-all ${full?"w-full":""} ${red?`text-white hover:opacity-90`:""} ${navy?"text-white hover:opacity-90":""} ${outline?"border-2 text-[#1B2A4A] hover:bg-gray-50":""}`} style={{background:red?R:navy?N:outline?"transparent":undefined,borderColor:outline?N:undefined}}>{children}</button>}
function Badge({text,color}){return <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{background:`${color}18`,color}}>{text}</span>}
function Kpi({icon,value,label,delta,trend}){const c=trend==="up"?G:trend==="down"?"#EF4444":GO;return <div className="bg-white rounded-xl border border-gray-100 p-3"><div className="flex justify-between items-start"><span className="text-base">{icon}</span><svg width="40" height="16" viewBox="0 0 40 16"><polyline fill="none" stroke={c} strokeWidth="1.5" strokeLinecap="round" points="0,12 7,8 14,10 21,4 28,6 35,2 40,5"/></svg></div><div className="text-lg font-extrabold mt-1" style={{color:N}}>{value}</div><div className="text-[10px] text-gray-400">{label}</div><div className="text-[10px] font-semibold mt-0.5" style={{color:c}}>{delta}</div></div>}

// ━━━ TIMELINE ━━━
function Timeline({steps,current}){return <div className="flex items-start justify-between mt-3">{steps.map((s,i)=>{const done=i+1<current,act=i+1===current;return <div key={i} className="flex flex-col items-center flex-1 relative">{i>0&&<div className="absolute top-[8px] right-1/2 w-full h-0 border-t-2 border-dotted" style={{borderColor:done||act?R:"#ddd",zIndex:0}}/>}<div className="w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold relative z-10" style={{background:done?"#333":act?R:"#3b82f6",color:"#fff",boxShadow:act?`0 0 0 3px ${R}30`:"none"}}>{done?"✓":""}</div><span className="text-[9px] mt-1 text-center leading-tight" style={{color:act?R:done?"#333":"#bbb"}}>{s}</span></div>})}</div>}

// ━━━ MAIN APP ━━━
export default function App(){
  const[lang,setLang]=useState("en");
  const[route,setRoute]=useState("home");
  const[tab,setTab]=useState("ship");
  const[demoTrack,setDemoTrack]=useState(false);
  const[cbSent,setCbSent]=useState(false);
  const[showCb,setShowCb]=useState(false);
  const[loggedAs,setLoggedAs]=useState(null); // null | "customer" | role string
  const[loginTab,setLoginTab]=useState("customer");
  const[loginErr,setLoginErr]=useState("");
  const[staffPage,setStaffPage]=useState("dashboard");
  const[portalPage,setPortalPage]=useState("dashboard");
  const[chatOpen,setChatOpen]=useState(false);
  const[chatMsgs,setChatMsgs]=useState([]);
  const[chatInput,setChatInput]=useState("");
  const[approvals,setApprovals]=useState(APPROVALS);
  const[shifts,setShifts]=useState(SHIFTS);
  const[driverTab,setDriverTab]=useState("home");
  const[costSec,setCostSec]=useState("A");
  const[perfPeriod,setPerfPeriod]=useState("Month");
  const[faqOpen,setFaqOpen]=useState(null);
  const[shipStep,setShipStep]=useState(1);
  const[settingsTab,setSettingsTab]=useState("profile");
  const[adminTab,setAdminTab]=useState("users");
  const[schedSent,setSchedSent]=useState(false);
  const[rateCalced,setRateCalced]=useState(false);
  const isAr=lang==="ar";
  const t=T[lang];
  const chatRef=useRef(null);

  useEffect(()=>{if(chatRef.current)chatRef.current.scrollTop=chatRef.current.scrollHeight},[chatMsgs]);

  function navigate(r){setRoute(r);setDemoTrack(false);setCbSent(false);setShowCb(false);setSchedSent(false);setRateCalced(false);setShipStep(1);window.scrollTo(0,0);}
  function doLogin(type,role){setLoggedAs(role||type);navigate(type==="customer"?"portal":"staff");}
  function doLogout(){setLoggedAs(null);navigate("home");}
  function sendChat(msg){
    if(!msg.trim())return;
    const newMsgs=[...chatMsgs,{role:"user",text:msg}];
    setChatMsgs(newMsgs);setChatInput("");
    setTimeout(()=>{
      const lower=msg.toLowerCase();
      let reply,escalate=false;
      if(lower.includes("rate")||lower.includes("price")||lower.includes("سعر"))reply="Our rates start from KWD 1.20 (Economy). Express: KWD 3.50. Same Day: KWD 8.00. Rates vary by route and weight.\n\n📄 Source: Shipping Rates Q2 2026.xlsx";
      else if(lower.includes("track")||lower.includes("تتبع"))reply="You can track your shipment on our Track page. Enter your AWB number — no login needed. Track up to 10 at once!\n\n📄 Source: Company Policies";
      else if(lower.includes("forbidden")||lower.includes("ممنوع"))reply="Prohibited items include: flammable liquids, explosives, narcotics, live animals, and perishable food without proper packaging.\n\n📄 Source: Forbidden Items List v3.pdf";
      else if(lower.includes("pickup")||lower.includes("استلام"))reply="Schedule a pickup via our Schedule page. We operate Sun-Thu 8am-5pm, Sat 9am-3pm.\n\n📄 Source: Company Policies";
      else if(lower.includes("agent")||lower.includes("person")||lower.includes("human")||lower.includes("شخص"))escalate=true;
      else escalate=true;
      if(escalate)setChatMsgs([...newMsgs,{role:"escalation"}]);
      else setChatMsgs([...newMsgs,{role:"assistant",text:reply}]);
    },800);
  }

  // ━━━ HEADER ━━━
  const Header=()=><header className="fixed top-0 left-0 right-0 z-50 h-12" style={{background:`${N}f8`,backdropFilter:"blur(12px)",borderBottom:"1px solid rgba(255,255,255,0.08)"}}>
    <div className="max-w-6xl mx-auto px-4 flex items-center justify-between h-full">
      <div className="flex items-center gap-1.5 cursor-pointer" onClick={()=>navigate("home")}>
        <div className="w-6 h-6 rounded flex items-center justify-center font-extrabold text-white text-[9px]" style={{background:R}}>IW</div>
        <span className="text-white font-bold text-sm">IW Express</span>
      </div>
      <div className="hidden md:flex items-center gap-4">
        {[["ship","Ship"],["track","Track"],["solutions","Solutions"],["about","About"],["contact","Contact"]].map(([r,l],i)=>
          <button key={r} onClick={()=>navigate(r)} className="text-white/60 hover:text-white text-[11px] font-medium transition-colors">{t.nav[i]}</button>
        )}
      </div>
      <div className="flex items-center gap-2">
        <button onClick={()=>setLang(isAr?"en":"ar")} className="text-white/50 hover:text-white text-[11px]">{t.lang}</button>
        <button onClick={()=>navigate("login")} className="bg-white/10 text-white text-[11px] font-semibold px-3 py-1.5 rounded border border-white/20 hover:bg-white/20">{t.login}</button>
      </div>
    </div>
  </header>;

  // ━━━ PAGES ━━━
  const HomePage=()=><>
    <section className="pt-20 pb-6 relative overflow-hidden" style={{background:`linear-gradient(170deg,${N},#0f1a30)`}}>
      <div className="absolute inset-0 opacity-[0.03]" style={{backgroundImage:"linear-gradient(rgba(255,255,255,.1) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.1) 1px,transparent 1px)",backgroundSize:"50px 50px"}}/>
      <div className="max-w-5xl mx-auto px-4 relative">
        <div className="flex items-center gap-1.5 mb-3"><div className="w-1.5 h-1.5 rounded-full" style={{background:R}}/><span className="text-white/40 text-[10px] font-medium tracking-wider uppercase">{t.motto}</span></div>
        <h1 className="mb-0"><span className="text-white text-2xl md:text-4xl font-extrabold block">{t.h1a}</span><span className="text-2xl md:text-4xl font-extrabold block" style={{color:R}}>{t.h1b}</span></h1>
        <p className="text-white/40 text-sm mt-3 max-w-md">{t.sub}</p>
        <div className="flex gap-2 mt-4 flex-wrap">{["🇰🇼 Kuwait","🇦🇪 UAE","🇸🇦 KSA","🇪🇬 Egypt","🌍 200+"].map(c=><span key={c} className="bg-white/5 border border-white/10 text-white/60 text-[10px] px-2.5 py-1 rounded-full">{c}</span>)}</div>

        {/* 5-TAB ACTION CENTER */}
        <div className="mt-8 bg-white rounded-2xl shadow-2xl overflow-hidden" style={{maxWidth:640}}>
          <div className="flex border-b border-gray-100">{t.tabs.map((lb,i)=>{const keys=["ship","track","schedule","rates","contact"];return <button key={i} onClick={()=>{setTab(keys[i]);setDemoTrack(false);setCbSent(false);setShowCb(false)}} className={`flex-1 py-3 text-[10px] font-semibold transition-all relative ${tab===keys[i]?"text-[#CC1F2D]":"text-gray-400 hover:text-gray-600"}`}>{lb}{tab===keys[i]&&<div className="absolute bottom-0 left-2 right-2 h-[2px] rounded-full" style={{background:R}}/>}</button>})}</div>
          <div className="p-5">
            {tab==="ship"&&<div className="space-y-3"><div className="grid grid-cols-2 gap-2"><Sel ph={t.shipFrom} opts={t.countries}/><Sel ph={t.shipTo} opts={t.countries}/></div><div className="grid grid-cols-4 gap-2"><Inp ph={t.weight} type="number"/><Inp ph={t.lenW} type="number"/><Inp ph={t.widW} type="number"/><Inp ph={t.heiW} type="number"/></div><Btn red full>{t.calcBtn}</Btn></div>}
            {tab==="track"&&<div className="space-y-3"><div className="flex gap-2"><input className="flex-1 px-3 py-2.5 rounded-lg border border-gray-200 text-xs focus:outline-none focus:ring-1 focus:ring-red-200 placeholder:text-gray-400" placeholder={t.trackPh} defaultValue={demoTrack?"IWE-2026-04-00847":""}/><Btn red onClick={()=>setDemoTrack(true)}>{t.trackBtn}</Btn></div>{demoTrack&&<div className="bg-gray-50 rounded-xl p-4"><div className="flex items-center justify-between mb-1"><span className="font-bold text-xs" style={{color:N}}>IWE-2026-04-00847</span><Badge text={t.trackSteps[2]} color={GO}/></div><Timeline steps={t.trackSteps} current={3}/></div>}<p className="text-center text-[10px] text-gray-400">{t.trackNote}</p></div>}
            {tab==="schedule"&&<div className="space-y-3">{!schedSent?<><div className="grid grid-cols-2 gap-2"><Inp ph={t.schedName}/><Inp ph={t.schedPhone} type="tel"/></div><div className="grid grid-cols-3 gap-2"><Inp ph={t.schedDate} type="date"/><Sel ph={t.schedTime} opts={t.schedTimes}/><Inp ph={t.schedCount} type="number"/></div><Inp ph={t.schedAddr}/><Btn red full onClick={()=>setSchedSent(true)}>{t.schedBtn}</Btn></>:<div className="bg-green-50 text-green-700 text-xs font-medium p-3 rounded-xl text-center">✓ Pickup scheduled!</div>}</div>}
            {tab==="rates"&&<div className="space-y-3"><div className="grid grid-cols-3 gap-2"><Sel ph={t.shipFrom} opts={t.countries}/><Sel ph={t.shipTo} opts={t.countries}/><Inp ph={t.weight} type="number"/></div><Btn red full onClick={()=>setRateCalced(true)}>{t.calcBtn}</Btn>{rateCalced&&<div className="grid grid-cols-3 gap-2 pt-2">{[{n:t.rateEco,d:t.ecoD,p:"1.20",c:N},{n:t.rateExp,d:t.expD,p:"3.50",c:R,rec:true},{n:t.rateSame,d:t.sameD,p:"8.00",c:G}].map((tr,i)=><div key={i} className={`text-center p-3 rounded-xl border cursor-pointer ${tr.rec?"border-[#CC1F2D] bg-red-50":"border-gray-100"}`}><div className="text-[10px] font-bold" style={{color:tr.c}}>{tr.n}</div><div className="text-[9px] text-gray-400">{tr.d}</div><div className="text-lg font-extrabold mt-1" style={{color:N}}>{tr.p}<span className="text-[9px] text-gray-400 font-normal"> KWD</span></div></div>)}</div>}</div>}
            {tab==="contact"&&<div className="space-y-2"><p className="text-xs font-semibold text-center mb-2" style={{color:N}}>{t.contactQ}</p><div className="grid grid-cols-2 gap-2">{[{i:"💬",l:t.wa,s:t.waS,bg:"#E7F5EC"},{i:"📞",l:t.call,s:t.callS,bg:"#EEF1F8"},{i:"📧",l:t.email,s:t.emailS,bg:"#EEF1F8"},{i:"🔔",l:t.cb,s:t.cbS,bg:"#FEF3C7",act:()=>setShowCb(true)}].map((c,i)=><div key={i} onClick={c.act} className="flex items-center gap-2 p-2.5 rounded-xl border border-gray-100 hover:border-gray-200 transition-all cursor-pointer"><span className="text-base w-8 h-8 flex items-center justify-center rounded-lg" style={{background:c.bg}}>{c.i}</span><div><div className="text-[11px] font-semibold" style={{color:N}}>{c.l}</div><div className="text-[9px] text-gray-400">{c.s}</div></div></div>)}</div>{showCb&&!cbSent&&<div className="bg-gray-50 rounded-xl p-3 space-y-2"><div className="grid grid-cols-2 gap-2"><Inp ph={t.cbName}/><Inp ph={t.cbPhone} type="tel"/></div><Btn red full onClick={()=>setCbSent(true)}>{t.cbBtn}</Btn></div>}{cbSent&&<div className="bg-green-50 text-green-700 text-xs p-2.5 rounded-xl text-center">✓ We'll call within 30 minutes.</div>}</div>}
          </div>
        </div>
      </div>
    </section>
    {/* Trust */}
    <div className="py-5" style={{background:BG}}><div className="max-w-4xl mx-auto px-4 grid grid-cols-4 gap-3">{t.trust.map(([v,s],i)=><div key={i} className="text-center"><div className="text-sm font-extrabold" style={{color:N}}>{v}</div><div className="text-[9px] text-gray-400">{s}</div></div>)}</div></div>
    {/* Plans */}
    <div className="py-10 bg-white"><div className="max-w-4xl mx-auto px-4"><h2 className="text-xl font-extrabold text-center mb-6" style={{color:N}}>{t.plansTitle}</h2><div className="grid grid-cols-3 gap-4">{[0,1,2].map(i=>{const pop=i===1;return <div key={i} className={`rounded-xl p-4 relative ${pop?`text-white ring-2 ring-[${R}]`:"bg-white border border-gray-100"}`} style={pop?{background:N}:{}}>{pop&&<span className="absolute -top-2.5 left-1/2 -translate-x-1/2 text-white text-[9px] font-semibold px-2 py-0.5 rounded-full" style={{background:R}}>{t.popular}</span>}<h3 className="text-sm font-bold">{t.plans[i]}</h3><p className={`text-[10px] mt-0.5 ${pop?"text-gray-300":"text-gray-400"}`}>{t.planSub[i]}</p><button className={`w-full mt-4 py-2 rounded-lg text-[11px] font-semibold ${pop?"text-white":"border border-current"}`} style={{background:pop?R:undefined,color:pop?"#fff":N}}>{t.planCta[i]}</button></div>})}</div></div></div>
    {/* CTA */}
    <div className="py-12" style={{background:N}}><div className="max-w-3xl mx-auto px-4 text-center"><h2 className="text-xl font-extrabold text-white mb-2">{t.ctaH}</h2><p className="text-white/40 text-sm mb-5">{t.ctaS}</p><div className="flex gap-2 justify-center"><Btn red onClick={()=>navigate("ship")}>Ship Now →</Btn><Btn outline onClick={()=>navigate("contact")}>{t.nav[4]}</Btn></div></div></div>
  </>;

  const TrackPage=()=><div className="pt-16 pb-10" style={{background:BG}}><div className="max-w-xl mx-auto px-4 pt-8"><h1 className="text-xl font-extrabold mb-4" style={{color:N}}>{t.trackSteps?"Track Shipments":""}</h1><div className="flex gap-2 mb-4"><input className="flex-1 px-3 py-2.5 rounded-lg border border-gray-200 text-xs placeholder:text-gray-400" placeholder={t.trackPh} defaultValue={demoTrack?"IWE-2026-04-00847":""}/><Btn red onClick={()=>setDemoTrack(true)}>{t.trackBtn}</Btn></div>{demoTrack&&<div className="bg-white rounded-xl border border-gray-100 p-5"><div className="flex items-center justify-between mb-2"><span className="font-bold text-sm" style={{color:N}}>IWE-2026-04-00847</span><Badge text={t.trackSteps[2]} color={GO}/></div><Timeline steps={t.trackSteps} current={3}/></div>}</div></div>;

  const SubPage=({title,children})=><div className="pt-16 pb-10" style={{background:BG}}><div className="max-w-4xl mx-auto px-4 pt-8"><h1 className="text-xl font-extrabold mb-6" style={{color:N}}>{title}</h1>{children}</div></div>;

  // ━━━ LOGIN ━━━
  const LoginPage=()=><div className="min-h-screen flex items-center justify-center px-4" style={{background:BG}}>
    <div className="w-full max-w-sm">
      <div className="text-center mb-6"><div className="inline-flex items-center gap-1.5"><div className="w-8 h-8 rounded-lg flex items-center justify-center font-extrabold text-white text-[10px]" style={{background:R}}>IW</div><span className="text-lg font-bold" style={{color:N}}>IW Express</span></div></div>
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="flex border-b border-gray-100">{["customer","staff"].map(tb=><button key={tb} onClick={()=>{setLoginTab(tb);setLoginErr("")}} className={`flex-1 py-3 text-xs font-semibold relative ${loginTab===tb?"text-[#CC1F2D]":"text-gray-400"}`}>{tb==="customer"?"Customer":"Staff (IPMS)"}{loginTab===tb&&<div className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full" style={{background:R}}/>}</button>)}</div>
        <div className="p-5 space-y-3">
          <Inp ph="Email address" type="email"/>
          <Inp ph="Password" type="password"/>
          {loginErr&&<p className="text-[11px] text-red-500">{loginErr}</p>}
          <Btn red full onClick={()=>doLogin(loginTab,loginTab==="staff"?"gm":null)}>Log In</Btn>
          <div className="flex justify-between text-[10px] text-gray-400"><a href="#" className="hover:text-gray-600">Forgot password?</a>{loginTab==="customer"&&<span className="text-[#CC1F2D] font-semibold cursor-pointer">Register →</span>}</div>
        </div>
      </div>
      {loginTab==="staff"&&<div className="mt-4"><p className="text-[10px] text-gray-400 text-center mb-2">Quick Demo Login</p><div className="grid grid-cols-2 gap-1.5">{[{n:"GM",r:"gm",c:R},{n:"Sales Dir",r:"sales",c:"#3B82F6"},{n:"Fleet Mgr",r:"fleet",c:GO},{n:"Driver",r:"driver",c:"#FBBF24"},{n:"Ops Dir",r:"ops",c:G},{n:"IT Admin",r:"admin",c:"#6B7280"},{n:"Commercial",r:"commercial",c:"#8B5CF6"},{n:"Ops Mgr",r:"ops_mgr",c:"#34D399"}].map(a=><button key={a.r} onClick={()=>doLogin("staff",a.r)} className="bg-white rounded-lg p-2 text-left border border-gray-100 hover:border-[#CC1F2D] transition-all"><div className="flex items-center gap-1.5"><div className="w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-bold text-white" style={{background:a.c}}>{a.n[0]}</div><span className="text-[10px] font-semibold" style={{color:N}}>{a.n}</span></div></button>)}</div></div>}
    </div>
  </div>;

  // ━━━ PORTAL ━━━
  const portalNav=[{k:"dashboard",l:"Dashboard",i:"📊"},{k:"shipments",l:"Shipments",i:"📦"},{k:"new",l:"New Shipment",i:"➕"},{k:"track",l:"Track",i:"🔍"},{k:"invoices",l:"Invoices",i:"📄"},{k:"settings",l:"Settings",i:"⚙️"},{k:"support",l:"Support",i:"💬"}];

  const Portal=()=><div className="min-h-screen flex" style={{background:BG}}>
    <aside className="w-48 bg-white border-r border-gray-100 flex flex-col shrink-0 hidden md:flex">
      <div className="h-12 flex items-center px-4 border-b border-gray-100 cursor-pointer" onClick={()=>navigate("home")}><div className="w-5 h-5 rounded flex items-center justify-center font-extrabold text-white text-[8px]" style={{background:R}}>IW</div><span className="font-bold text-[11px] ml-1.5" style={{color:N}}>Portal</span></div>
      <nav className="flex-1 py-3 px-2 space-y-0.5">{portalNav.map(n=><button key={n.k} onClick={()=>setPortalPage(n.k)} className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-[11px] font-medium text-left transition-all ${portalPage===n.k?"bg-red-50 text-[#CC1F2D]":"text-gray-500 hover:bg-gray-50"}`}><span className="text-sm">{n.i}</span>{n.l}</button>)}</nav>
      <div className="p-3 border-t border-gray-100"><button onClick={doLogout} className="text-[10px] text-gray-400 hover:text-red-500">Logout →</button></div>
    </aside>
    <main className="flex-1 p-5 overflow-y-auto">
      {portalPage==="dashboard"&&<div><h1 className="text-lg font-extrabold mb-4" style={{color:N}}>Dashboard</h1><div className="grid grid-cols-4 gap-3 mb-5">{[{l:"Active",v:"3",c:R},{l:"Delivered",v:"24",c:G},{l:"Pending",v:"1",c:GO},{l:"Balance",v:"42.5 KWD",c:N}].map((k,i)=><div key={i} className="bg-white rounded-xl border border-gray-100 p-3"><div className="text-[10px] text-gray-400">{k.l}</div><div className="text-lg font-extrabold" style={{color:N}}>{k.v}</div></div>)}</div><div className="bg-white rounded-xl border border-gray-100"><div className="px-4 py-3 border-b border-gray-100 flex justify-between"><span className="text-xs font-bold" style={{color:N}}>Recent Shipments</span><button onClick={()=>setPortalPage("shipments")} className="text-[10px] text-[#CC1F2D] font-semibold">View All →</button></div>{SHIPMENTS.map((s,i)=><div key={i} className="flex items-center justify-between px-4 py-2.5 border-b border-gray-50"><div><div className="text-xs font-semibold" style={{color:N}}>{s.awb}</div><div className="text-[10px] text-gray-400">{s.dest} · {s.dt}</div></div><Badge text={s.st} color={s.sc}/></div>)}</div></div>}
      {portalPage==="shipments"&&<div><h1 className="text-lg font-extrabold mb-4" style={{color:N}}>My Shipments</h1><div className="bg-white rounded-xl border border-gray-100 overflow-hidden"><table className="w-full text-[11px]"><thead><tr className="border-b border-gray-100 text-[10px] text-gray-400"><th className="text-left px-4 py-2">AWB</th><th className="text-left px-3 py-2">Destination</th><th className="text-left px-3 py-2">Date</th><th className="text-left px-3 py-2">Status</th></tr></thead><tbody>{SHIPMENTS.map((s,i)=><tr key={i} className="border-b border-gray-50 hover:bg-gray-50"><td className="px-4 py-2.5 font-semibold" style={{color:N}}>{s.awb}</td><td className="px-3 py-2.5 text-gray-500">{s.dest}</td><td className="px-3 py-2.5 text-gray-400">{s.dt}</td><td className="px-3 py-2.5"><Badge text={s.st} color={s.sc}/></td></tr>)}</tbody></table></div></div>}
      {portalPage==="new"&&<div><h1 className="text-lg font-extrabold mb-4" style={{color:N}}>New Shipment</h1><div className="flex gap-2 mb-5">{["Origin","Package","Service","Review"].map((s,i)=><div key={s} className="flex items-center gap-1"><div className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold ${shipStep>i+1?"bg-green-500 text-white":shipStep===i+1?"bg-[#CC1F2D] text-white":"bg-gray-200 text-gray-500"}`}>{shipStep>i+1?"✓":i+1}</div><span className="text-[10px] text-gray-400 hidden md:inline">{s}</span>{i<3&&<div className="w-4 h-px bg-gray-200"/>}</div>)}</div><div className="bg-white rounded-xl border border-gray-100 p-5 max-w-md space-y-3">{shipStep===1&&<><Sel ph="Origin" opts={t.countries}/><Sel ph="Destination" opts={t.countries}/><Inp ph="Recipient name"/><Btn red full onClick={()=>setShipStep(2)}>Continue →</Btn></>}{shipStep===2&&<><Inp ph="Weight (kg)" type="number"/><div className="grid grid-cols-3 gap-2"><Inp ph="L cm" type="number"/><Inp ph="W cm" type="number"/><Inp ph="H cm" type="number"/></div><div className="flex gap-2"><Btn outline onClick={()=>setShipStep(1)}>← Back</Btn><Btn red onClick={()=>setShipStep(3)}>Continue →</Btn></div></>}{shipStep===3&&<>{[{n:"Economy",d:"5-7 days",p:"1.20"},{n:"Express",d:"2-3 days",p:"3.50",rec:true},{n:"Same Day",d:"Today",p:"8.00"}].map((tr,i)=><label key={i} className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer ${tr.rec?"border-[#CC1F2D] bg-red-50":"border-gray-100"}`}><input type="radio" name="tier" defaultChecked={tr.rec} className="accent-[#CC1F2D]"/><div className="flex-1"><span className="text-xs font-bold" style={{color:N}}>{tr.n}</span><span className="text-[10px] text-gray-400 ml-1">{tr.d}</span></div><span className="font-extrabold text-xs" style={{color:N}}>{tr.p} KWD</span></label>)}<div className="flex gap-2"><Btn outline onClick={()=>setShipStep(2)}>← Back</Btn><Btn red onClick={()=>setShipStep(4)}>Review →</Btn></div></>}{shipStep===4&&<div className="space-y-3"><div className="text-center py-4"><span className="text-3xl block mb-2">✓</span><h3 className="font-bold" style={{color:N}}>Ready to confirm</h3><p className="text-[11px] text-gray-400">Kuwait → UAE · Express · 3.50 KWD</p></div><Btn red full>Confirm & Pay →</Btn></div>}</div></div>}
      {portalPage==="invoices"&&<div><h1 className="text-lg font-extrabold mb-4" style={{color:N}}>Invoices</h1><div className="bg-white rounded-xl border border-gray-100 overflow-hidden"><table className="w-full text-[11px]"><thead><tr className="border-b border-gray-100 text-[10px] text-gray-400"><th className="text-left px-4 py-2">Invoice</th><th className="text-left px-3 py-2">Date</th><th className="text-right px-3 py-2">Amount</th><th className="text-left px-3 py-2">Status</th><th className="px-3 py-2"></th></tr></thead><tbody>{INVOICES.map(inv=><tr key={inv.id} className="border-b border-gray-50"><td className="px-4 py-2.5 font-semibold" style={{color:N}}>{inv.id}</td><td className="px-3 py-2.5 text-gray-400">{inv.dt}</td><td className="px-3 py-2.5 text-right font-semibold" style={{color:N}}>{inv.amt} KWD</td><td className="px-3 py-2.5"><Badge text={inv.st} color={inv.sc}/></td><td className="px-3 py-2.5"><span className="text-[10px] text-[#CC1F2D] font-semibold cursor-pointer">PDF</span></td></tr>)}</tbody></table></div></div>}
      {portalPage==="settings"&&<div><h1 className="text-lg font-extrabold mb-4" style={{color:N}}>Settings</h1><div className="flex gap-1 mb-4 bg-white rounded-lg border border-gray-100 p-0.5 max-w-xs">{["profile","addresses","password"].map(tb=><button key={tb} onClick={()=>setSettingsTab(tb)} className={`flex-1 py-1.5 rounded text-[10px] font-semibold capitalize ${settingsTab===tb?"bg-[#1B2A4A] text-white":"text-gray-400"}`}>{tb}</button>)}</div><div className="bg-white rounded-xl border border-gray-100 p-5 max-w-xs space-y-3"><Inp ph="Full Name"/><Inp ph="Email" type="email"/><Inp ph="Phone" type="tel"/><Btn red full>Save</Btn></div></div>}
      {(portalPage==="track"||portalPage==="support")&&<div><h1 className="text-lg font-extrabold mb-4" style={{color:N}}>{portalPage==="track"?"Track":"Support"}</h1><div className="bg-white rounded-xl border border-gray-100 p-5 text-center text-xs text-gray-400">{portalPage==="track"?"Enter AWB to track shipments":"Contact us via WhatsApp, call, or create a ticket."}<div className="mt-3"><Btn red sm>Get Help →</Btn></div></div></div>}
    </main>
  </div>;

  // ━━━ STAFF IPMS ━━━
  const staffNav=[{k:"dashboard",l:"Dashboard",ro:["gm"]},{k:"sales",l:"Sales",ro:["gm","sales"]},{k:"fleet",l:"Fleet",ro:["gm","fleet"]},{k:"cost",l:"Cost Sheet",ro:["gm","ops","ops_mgr"]},{k:"contracts",l:"Contracts",ro:["gm","sales"]},{k:"driver",l:"Driver App",ro:["driver"]},{k:"performance",l:"Performance",ro:["gm","sales","fleet","ops","driver"]},{k:"ratecards",l:"Rate Cards",ro:["gm","sales","commercial"]},{k:"knowledge",l:"AI Knowledge",ro:["gm","ops","sales"]},{k:"admin",l:"IT Admin",ro:["admin"]}];
  const visNav=staffNav.filter(n=>n.ro.includes(loggedAs)||loggedAs==="gm");

  const Staff=()=><div className="min-h-screen flex" style={{background:BG}}>
    <aside className="w-48 flex flex-col shrink-0 hidden md:flex" style={{background:N}}>
      <div className="h-12 flex items-center px-4 border-b border-white/10 cursor-pointer" onClick={()=>navigate("home")}><div className="w-5 h-5 rounded flex items-center justify-center font-extrabold text-white text-[8px]" style={{background:R}}>IW</div><div className="ml-1.5"><span className="text-white font-bold text-[11px] block leading-none">IW Express</span><span className="text-white/30 text-[8px]">IPMS</span></div></div>
      <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">{visNav.map(n=><button key={n.k} onClick={()=>setStaffPage(n.k)} className={`w-full text-left px-2.5 py-2 rounded-lg text-[11px] font-medium transition-all ${staffPage===n.k?"bg-white/10 text-white":"text-white/40 hover:bg-white/5 hover:text-white/70"}`}>{n.l}</button>)}</nav>
      <div className="p-3 border-t border-white/10"><button onClick={doLogout} className="text-[10px] text-white/30 hover:text-white">Logout →</button></div>
    </aside>
    <main className="flex-1 p-5 overflow-y-auto">
      {/* GM DASHBOARD */}
      {staffPage==="dashboard"&&<div><h1 className="text-lg font-extrabold mb-4" style={{color:N}}>GM Dashboard</h1><div className="grid grid-cols-4 gap-2 mb-5">{GM_KPIS.map((k,i)=><Kpi key={i} icon={k.i} value={k.v} label={k.l} delta={k.d} trend={k.t}/>)}</div>
        {/* Delivery chart */}
        <div className="bg-white rounded-xl border border-gray-100 p-4 mb-5"><h3 className="text-xs font-bold mb-3" style={{color:N}}>Delivery Trend (14 days)</h3><div className="flex items-end gap-1 h-24">{[980,1120,1050,1380,1200,1418,1150,1090,1320,1250,1300,1180,1240,1247].map((v,i)=><div key={i} className="flex-1 rounded-t" style={{height:`${(v/1418)*100}%`,background:i===13?R:N,opacity:i===13?1:0.6}}/>)}</div></div>
        {/* Approvals */}
        {approvals.length>0&&<div className="bg-white rounded-xl border border-gray-100 p-4 mb-5"><h3 className="text-xs font-bold mb-3" style={{color:N}}>Pending Approvals ({approvals.length})</h3>{approvals.map((a,i)=><div key={i} className="flex items-center justify-between p-2.5 rounded-lg bg-gray-50 mb-1.5"><div><div className="text-xs font-semibold" style={{color:N}}>{a.l}</div><div className="text-[10px] text-gray-400">From: {a.f}</div></div><div className="flex gap-1"><button onClick={()=>setApprovals(p=>p.filter((_,j)=>j!==i))} className="px-2 py-1 rounded bg-green-500 text-white text-[10px] font-semibold">Approve</button><button onClick={()=>setApprovals(p=>p.filter((_,j)=>j!==i))} className="px-2 py-1 rounded bg-gray-200 text-gray-600 text-[10px] font-semibold">Reject</button></div></div>)}</div>}
        {/* Team */}
        <div className="bg-white rounded-xl border border-gray-100 p-4"><h3 className="text-xs font-bold mb-3" style={{color:N}}>Team Performance</h3><table className="w-full text-[11px]"><tbody>{TEAM.map((m,i)=><tr key={i} className="border-b border-gray-50"><td className="py-2"><div className="flex items-center gap-2"><div className="w-6 h-6 rounded-full flex items-center justify-center text-[8px] font-bold text-white" style={{background:N}}>{m.av}</div><span className="font-semibold" style={{color:N}}>{m.n}</span></div></td><td className="py-2 text-gray-400 text-[10px]">{m.r}</td><td className="py-2"><div className="flex items-center gap-1"><div className="w-16 h-1.5 bg-gray-100 rounded-full"><div className="h-full rounded-full" style={{width:`${m.s}%`,background:m.s>=85?G:m.s>=70?GO:"#EF4444"}}/></div><span className="text-[10px] font-bold" style={{color:N}}>{m.s}</span></div></td><td className="py-2"><span className="text-[10px]" style={{color:m.s>=85?G:GO}}>{m.b}</span></td></tr>)}</tbody></table></div>
      </div>}
      {/* DRIVER */}
      {staffPage==="driver"&&<div><h1 className="text-lg font-extrabold mb-2" style={{color:N}}>Driver App</h1><div className="flex gap-1 mb-4 bg-white rounded-lg border border-gray-100 p-0.5 max-w-xs">{[["home","🏠 Home"],["ranks","🏆 Ranks"],["wallet","💰 Wallet"],["log","📝 Log"]].map(([k,l])=><button key={k} onClick={()=>setDriverTab(k)} className={`flex-1 py-2 rounded text-[10px] font-semibold ${driverTab===k?"bg-[#1B2A4A] text-white":"text-gray-400"}`}>{l}</button>)}</div>
        {driverTab==="home"&&<div className="space-y-3 max-w-md"><div className="rounded-xl p-4 text-white" style={{background:N}}><div className="text-[10px] text-white/50 mb-2">Today's Shift</div><div className="grid grid-cols-3 gap-3"><div><div className="text-xl font-extrabold">48</div><div className="text-[9px] text-white/50">Assigned</div></div><div><div className="text-xl font-extrabold text-green-400">48</div><div className="text-[9px] text-white/50">Completed</div></div><div><div className="text-xl font-extrabold" style={{color:GO}}>100%</div><div className="text-[9px] text-white/50">Efficiency</div></div></div></div><div className="bg-white rounded-xl border border-gray-100 p-4 text-center"><span className="text-2xl">🥇</span><div className="font-extrabold" style={{color:N}}>Rank #1</div><div className="text-[10px] text-gray-400">of 32 drivers</div></div></div>}
        {driverTab==="ranks"&&<div className="bg-white rounded-xl border border-gray-100 max-w-md">{LEADERBOARD.map((d,i)=><div key={i} className={`flex items-center justify-between px-4 py-3 border-b border-gray-50 ${i===0?"bg-amber-50":""}`}><div className="flex items-center gap-2"><span className="text-xs font-bold w-5" style={{color:i<3?GO:"#999"}}>#{d.r}</span><div className="w-6 h-6 rounded-full bg-[#1B2A4A] text-white flex items-center justify-center text-[8px] font-bold">{d.av}</div><span className="text-xs font-semibold" style={{color:N}}>{d.n}</span></div><span className="text-xs font-bold" style={{color:N}}>{d.km} km/del</span></div>)}</div>}
        {driverTab==="wallet"&&<div className="space-y-3 max-w-md"><div className="grid grid-cols-2 gap-3"><div className="bg-white rounded-xl border border-gray-100 p-4"><div className="text-[10px] text-gray-400">Approved</div><div className="text-xl font-extrabold" style={{color:G}}>401.400</div><div className="text-[9px] text-gray-400">KWD</div></div><div className="bg-white rounded-xl border border-gray-100 p-4"><div className="text-[10px] text-gray-400">Pending</div><div className="text-xl font-extrabold" style={{color:GO}}>40.500</div><div className="text-[9px] text-gray-400">KWD</div></div></div><div className="bg-white rounded-xl border border-gray-100 p-4"><div className="text-[10px] text-gray-400">Commission Rate 🔒</div><div className="text-lg font-extrabold" style={{color:N}}>0.450 KWD <span className="text-[10px] text-gray-400 font-normal">/ delivery</span></div></div></div>}
        {driverTab==="log"&&<div className="bg-white rounded-xl border border-gray-100 p-5 max-w-md space-y-3"><h3 className="font-bold text-xs" style={{color:N}}>Submit Shift</h3><div className="grid grid-cols-2 gap-2"><Inp ph="Assigned" type="number"/><Inp ph="Completed" type="number"/></div><Inp ph="Distance (km)" type="number"/><div className="bg-gray-50 rounded-lg p-3"><div className="text-[10px] text-gray-400">Commission Preview</div><div className="text-sm font-extrabold" style={{color:N}}>48 × 0.450 = <span style={{color:G}}>21.600 KWD</span></div></div><Btn red full>Submit Shift</Btn></div>}
      </div>}
      {/* SALES */}
      {staffPage==="sales"&&<div><h1 className="text-lg font-extrabold mb-4" style={{color:N}}>Sales Performance</h1><div className="bg-white rounded-xl border border-gray-100 p-4 mb-5"><h3 className="text-xs font-bold mb-3" style={{color:N}}>Pipeline</h3>{PIPELINE.map(s=><div key={s.s} className="flex items-center gap-2 mb-2"><span className="text-[10px] text-gray-400 w-20 text-right">{s.s}</span><div className="flex-1 h-6 bg-gray-50 rounded overflow-hidden"><div className="h-full rounded flex items-center px-2" style={{width:`${s.p}%`,background:s.col}}><span className="text-[9px] font-bold text-white">{s.c}</span></div></div></div>)}</div></div>}
      {/* FLEET */}
      {staffPage==="fleet"&&<div><h1 className="text-lg font-extrabold mb-4" style={{color:N}}>Fleet Management</h1><div className="bg-white rounded-xl border border-gray-100 p-4"><h3 className="text-xs font-bold mb-3" style={{color:N}}>Shift Approval Queue</h3>{shifts.map((s,i)=><div key={i} className="flex items-center justify-between p-2.5 rounded-lg bg-gray-50 mb-1.5"><div className="flex items-center gap-2"><div className="w-6 h-6 rounded-full bg-[#1B2A4A] text-white flex items-center justify-center text-[8px] font-bold">{s.av}</div><div><div className="text-xs font-semibold" style={{color:N}}>{s.d}</div><div className="text-[9px] text-gray-400">{s.dt} · {s.c}/{s.a} del · {s.kwd} KWD</div></div></div><div className="flex gap-1">{s.st==="pending"&&<><button onClick={()=>setShifts(p=>p.map((sh,j)=>j===i?{...sh,st:"approved"}:sh))} className="px-2 py-1 rounded bg-green-500 text-white text-[9px] font-semibold">Approve</button><button className="px-2 py-1 rounded bg-amber-100 text-amber-700 text-[9px] font-semibold">Query</button></>}<Badge text={s.st==="approved"?"✓ Approved":s.st==="queried"?"Queried":"Pending"} color={s.st==="approved"?G:s.st==="queried"?"#EF4444":GO}/></div></div>)}</div></div>}
      {/* COST SHEET */}
      {staffPage==="cost"&&<div><h1 className="text-lg font-extrabold mb-4" style={{color:N}}>Cost Sheet</h1><div className="flex gap-2 mb-4">{["A","B"].map(s=><button key={s} onClick={()=>setCostSec(s)} className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold ${costSec===s?"bg-[#1B2A4A] text-white":"bg-white border border-gray-200 text-gray-500"}`}>Section {s}</button>)}</div>{COST_A.map(grp=><div key={grp.g} className="bg-white rounded-xl border border-gray-100 overflow-hidden mb-4"><div className="px-4 py-2.5 bg-gray-50 border-b border-gray-100"><h3 className="text-[11px] font-bold" style={{color:N}}>{grp.g}</h3></div><table className="w-full text-[10px]"><thead><tr className="border-b border-gray-100 text-gray-400"><th className="text-left px-4 py-1.5">Service</th><th className="text-left px-2 py-1.5">Unit</th><th className="text-right px-2 py-1.5">Cost</th><th className="text-right px-2 py-1.5">GM%</th><th className="text-right px-2 py-1.5">CFO%</th><th className="text-right px-4 py-1.5">Final</th></tr></thead><tbody>{grp.svcs.map((s,i)=><tr key={i} className={`border-b border-gray-50 ${s.lk?"bg-amber-50/50":""}`}><td className="px-4 py-2 font-medium" style={{color:N}}>{s.lk?"🔒 ":""}{s.n}</td><td className="px-2 py-2 text-gray-400">{s.u}</td><td className="px-2 py-2 text-right font-mono">{s.c}</td><td className="px-2 py-2 text-right">{s.gm}%</td><td className="px-2 py-2 text-right">{s.cfo}%</td><td className="px-4 py-2 text-right font-bold font-mono" style={{color:N}}>{s.f}</td></tr>)}</tbody></table></div>)}</div>}
      {/* CONTRACTS */}
      {staffPage==="contracts"&&<div><h1 className="text-lg font-extrabold mb-4" style={{color:N}}>Contracts</h1><div className="bg-white rounded-xl border border-gray-100 overflow-hidden"><table className="w-full text-[11px]"><thead><tr className="border-b border-gray-100 text-[10px] text-gray-400"><th className="text-left px-4 py-2">Number</th><th className="text-left px-3 py-2">Client</th><th className="text-right px-3 py-2">Value</th><th className="text-left px-3 py-2">Status</th></tr></thead><tbody>{[{n:"IWE-0041",c:"Gulf Star Trading",v:"480.000",s:"active"},{n:"IWE-0042",c:"Al-Baida Imports",v:"1,200.000",s:"sent"},{n:"DRAFT",c:"Riyadh Tech",v:"—",s:"pending"}].map((c,i)=><tr key={i} className="border-b border-gray-50"><td className="px-4 py-2.5 font-semibold" style={{color:N}}>{c.n}</td><td className="px-3 py-2.5">{c.c}</td><td className="px-3 py-2.5 text-right font-mono">{c.v}</td><td className="px-3 py-2.5"><Badge text={c.s} color={c.s==="active"?G:c.s==="sent"?"#3B82F6":GO}/></td></tr>)}</tbody></table></div></div>}
      {/* PERFORMANCE */}
      {staffPage==="performance"&&<div><h1 className="text-lg font-extrabold mb-4" style={{color:N}}>My Performance</h1><div className="flex gap-1.5 mb-4">{["Today","Week","Month","Year"].map(p=><button key={p} onClick={()=>setPerfPeriod(p)} className={`px-3 py-1.5 rounded-full text-[10px] font-semibold ${perfPeriod===p?"bg-[#1B2A4A] text-white":"bg-white border border-gray-200 text-gray-500"}`}>{p}</button>)}</div><div className="grid grid-cols-4 gap-2">{[{i:"📦",v:"1,247",l:"Deliveries",d:"+12%"},{i:"⚡",v:"96%",l:"Efficiency",d:"+2%"},{i:"🛣️",v:"3,841 km",l:"Distance",d:"-2%"},{i:"💰",v:"561.150",l:"KWD Earned",d:"+15%"}].map((k,i)=><Kpi key={i} icon={k.i} value={k.v} label={k.l} delta={k.d} trend="up"/>)}</div></div>}
      {/* RATE CARDS */}
      {staffPage==="ratecards"&&<div><h1 className="text-lg font-extrabold mb-4" style={{color:N}}>Rate Cards</h1><div className="bg-white rounded-xl border-2 border-dashed border-gray-200 p-6 text-center mb-4 hover:border-[#CC1F2D] cursor-pointer"><span className="text-2xl block mb-1">📊</span><p className="text-xs font-semibold" style={{color:N}}>Upload Rate Card</p><p className="text-[10px] text-gray-400">XLSX, XLS, PDF · Max 10MB</p></div>{[{n:"Kuwait Rates Apr 2026.xlsx",active:true,routes:156},{n:"GCC Cross-Border Q2.xlsx",active:true,routes:48}].map((c,i)=><div key={i} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center justify-between mb-2"><div><div className="text-xs font-semibold" style={{color:N}}>{c.n}</div><div className="text-[10px] text-gray-400">{c.routes} routes</div></div><Badge text="✅ Active" color={G}/></div>)}</div>}
      {/* AI KNOWLEDGE */}
      {staffPage==="knowledge"&&<div><h1 className="text-lg font-extrabold mb-4" style={{color:N}}>AI Knowledge Base</h1><div className="bg-white rounded-xl border-2 border-dashed border-gray-200 p-6 text-center mb-4 hover:border-[#CC1F2D] cursor-pointer"><span className="text-2xl block mb-1">📄</span><p className="text-xs font-semibold" style={{color:N}}>Upload Document</p><p className="text-[10px] text-gray-400">PDF, DOCX, XLSX, TXT, CSV</p></div>{[{n:"Forbidden Items v3.pdf",cat:"Forbidden Items",ch:24},{n:"Shipping Rates Q2.xlsx",cat:"Pricing",ch:156},{n:"Company Policies.docx",cat:"Policies",ch:89}].map((d,i)=><div key={i} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center justify-between mb-2"><div><div className="text-xs font-semibold" style={{color:N}}>{d.n}</div><div className="text-[10px] text-gray-400">{d.cat} · {d.ch} chunks</div></div><Badge text="Active" color={G}/></div>)}</div>}
      {/* IT ADMIN */}
      {staffPage==="admin"&&<div><h1 className="text-lg font-extrabold mb-4" style={{color:N}}>IT Admin</h1><div className="flex gap-1 mb-4 bg-white rounded-lg border border-gray-100 p-0.5 max-w-xs">{["users","system","logs"].map(tb=><button key={tb} onClick={()=>setAdminTab(tb)} className={`flex-1 py-1.5 rounded text-[10px] font-semibold capitalize ${adminTab===tb?"bg-[#1B2A4A] text-white":"text-gray-400"}`}>{tb}</button>)}</div>
        {adminTab==="users"&&<div className="bg-white rounded-xl border border-gray-100 p-4">{[{n:"Ahmad Al-Rashidi",r:"GM",c:R},{n:"Fatima Al-Ansari",r:"Sales Dir",c:"#3B82F6"},{n:"Rania Al-Khalid",r:"Ops Dir",c:G},{n:"Khalid Al-Otaibi",r:"Fleet Mgr",c:GO}].map((u,i)=><div key={i} className="flex items-center gap-2 py-2 border-b border-gray-50"><div className="w-6 h-6 rounded-full flex items-center justify-center text-[8px] font-bold text-white" style={{background:u.c}}>{u.n[0]}</div><span className="text-xs font-semibold" style={{color:N}}>{u.n}</span><Badge text={u.r} color={u.c}/><span className="ml-auto"><Badge text="Active" color={G}/></span></div>)}</div>}
        {adminTab==="system"&&<div className="grid grid-cols-2 gap-3">{[["Database","PostgreSQL 16"],["Strapi CMS","Online"],["Shipsy API","Connected"],["AI Agent","Active"],["S3 Storage","Online"],["Email","Connected"]].map(([n,s],i)=><div key={i} className="bg-white rounded-xl border border-gray-100 p-3 flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full" style={{background:G}}/><div><div className="text-xs font-semibold" style={{color:N}}>{n}</div><div className="text-[10px] text-gray-400">{s}</div></div></div>)}</div>}
        {adminTab==="logs"&&<div className="bg-white rounded-xl border border-gray-100 p-4 space-y-2">{[["2m ago","Rate card uploaded","info"],["15m ago","Shift approved (FM)","success"],["1h ago","AI doc uploaded","info"],["3h ago","Contract approved","success"]].map(([t,e,ty],i)=><div key={i} className="flex items-center gap-2 text-[11px]"><div className={`w-1.5 h-1.5 rounded-full ${ty==="success"?"bg-green-500":"bg-blue-500"}`}/><span className="text-gray-400 w-14 shrink-0">{t}</span><span style={{color:N}}>{e}</span></div>)}</div>}
      </div>}
    </main>
  </div>;

  // ━━━ AI CHAT WIDGET ━━━
  const Chat=()=>chatOpen?<div className="fixed z-50 bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden" style={{bottom:16,right:16,width:340,height:460}}>
    <div className="flex items-center justify-between px-3 py-2.5 shrink-0" style={{background:N}}><div className="flex items-center gap-2"><div className="w-6 h-6 rounded-full flex items-center justify-center" style={{background:R}}><svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-3 h-3"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg></div><span className="text-white text-xs font-semibold">IW Express Assistant</span></div><button onClick={()=>setChatOpen(false)} className="text-white/50 hover:text-white"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></div>
    <div ref={chatRef} className="flex-1 overflow-y-auto p-3 space-y-2" style={{background:"#F9FAFB"}}>
      {chatMsgs.length===0&&<div className="text-center py-4"><div className="text-xl mb-1">👋</div><p className="text-xs font-semibold" style={{color:N}}>{t.chatWelcome}</p><div className="flex flex-wrap gap-1 justify-center mt-3">{t.chatChips.map(c=><button key={c} onClick={()=>sendChat(c)} className="text-[9px] px-2 py-1 rounded-full border border-gray-200 text-gray-500 hover:border-[#CC1F2D] hover:text-[#CC1F2D] bg-white">{c}</button>)}</div></div>}
      {chatMsgs.map((m,i)=>m.role==="user"?<div key={i} className="flex justify-end"><div className="text-white rounded-2xl rounded-tr-md px-3 py-2 max-w-[80%] text-[11px]" style={{background:N}}>{m.text}</div></div>:m.role==="escalation"?<div key={i} className="flex justify-start"><div className="bg-white border border-gray-200 rounded-2xl rounded-tl-md px-3 py-3 max-w-[85%] shadow-sm"><p className="text-[11px] font-medium mb-2" style={{color:N}}>I don't have enough info. Let me connect you!</p><div className="space-y-1.5">{[{i:"📞",l:"Call Now",s:"+965 2206 2205",bg:"#EEF1F8"},{i:"💬",l:"WhatsApp",s:"Chat with team",bg:"#E7F5EC"},{i:"📧",l:"Email",s:"info@iwexpress.com",bg:"#F3F4F6"}].map((c,j)=><div key={j} className="flex items-center gap-2 p-2 rounded-lg cursor-pointer hover:opacity-80" style={{background:c.bg}}><span className="text-sm">{c.i}</span><div><div className="text-[10px] font-semibold" style={{color:N}}>{c.l}</div><div className="text-[8px] text-gray-400">{c.s}</div></div></div>)}</div><div className="text-[8px] text-gray-400 mt-2 text-center">⏰ Sun–Thu 9am–5pm · Sat 9am–3pm</div></div></div>:<div key={i} className="flex justify-start"><div className="bg-white border border-gray-100 rounded-2xl rounded-tl-md px-3 py-2 max-w-[85%] shadow-sm text-[11px] text-gray-700 whitespace-pre-line">{m.text}</div></div>)}
    </div>
    <div className="flex items-center gap-2 px-2.5 py-2 border-t border-gray-100 bg-white"><input value={chatInput} onChange={e=>setChatInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&sendChat(chatInput)} placeholder={t.chatPh} className="flex-1 text-[11px] bg-transparent outline-none placeholder:text-gray-300" dir="auto"/><button onClick={()=>sendChat(chatInput)} className="w-6 h-6 rounded-full flex items-center justify-center" style={{background:chatInput?R:"#E5E7EB"}}><svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-3 h-3"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg></button></div>
    <div className="text-center text-[7px] text-gray-300 py-0.5 border-t border-gray-50">IW Express official information only</div>
  </div>:<button onClick={()=>setChatOpen(true)} className="fixed z-50 w-12 h-12 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform" style={{bottom:72,right:16,background:N}}><svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-5 h-5"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg></button>;

  // ━━━ RENDER ━━━
  return <div dir={isAr?"rtl":"ltr"} style={{fontFamily:isAr?"'Cairo',sans-serif":"'Barlow',sans-serif",background:BG,minHeight:"100vh"}}>
    <style>{`@import url('https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700;800&family=Cairo:wght@400;500;600;700;800&display=swap');*{margin:0;padding:0;box-sizing:border-box}input,select,button,textarea{font-family:inherit}`}</style>

    {route!=="login"&&route!=="portal"&&route!=="staff"&&<Header/>}

    {route==="home"&&<HomePage/>}
    {route==="login"&&<LoginPage/>}
    {route==="portal"&&<Portal/>}
    {route==="staff"&&<Staff/>}
    {route==="track"&&<TrackPage/>}
    {route==="faq"&&<SubPage title={t.faqTitle}>{FAQS.map((cat,ci)=><div key={ci} className="mb-5"><h3 className="text-xs font-bold pb-1.5 mb-2 border-b-2 border-gray-200" style={{color:N}}>{cat.c}</h3>{cat.qs.map(([q,a],qi)=><div key={qi} className="border-b border-gray-100"><button onClick={()=>setFaqOpen(faqOpen===`${ci}-${qi}`?null:`${ci}-${qi}`)} className="w-full flex items-center justify-between py-3 text-left"><span className="text-xs font-semibold" style={{color:N}}>{q}</span><span className="text-gray-400 text-xs">{faqOpen===`${ci}-${qi}`?"−":"+"}</span></button>{faqOpen===`${ci}-${qi}`&&<p className="text-xs text-gray-500 pb-3">{a}</p>}</div>)}</div>)}</SubPage>}
    {route==="solutions"&&<SubPage title={t.solTitle}><div className="mb-8"><h3 className="text-xs font-bold text-[#CC1F2D] uppercase mb-3">Personal</h3><div className="grid grid-cols-5 gap-2">{SERVICES_P.map(([n,d],i)=><div key={i} className="bg-white rounded-xl border border-gray-100 p-3 hover:border-[#CC1F2D] cursor-pointer"><h4 className="text-[11px] font-bold" style={{color:N}}>{n}</h4><p className="text-[9px] text-gray-400 mt-0.5">{d}</p></div>)}</div></div><div><h3 className="text-xs font-bold text-[#CC1F2D] uppercase mb-3">Business</h3><div className="grid grid-cols-3 md:grid-cols-6 gap-2">{SERVICES_B.map(([n,d],i)=><div key={i} className="bg-white rounded-xl border border-gray-100 p-3 hover:border-[#CC1F2D] cursor-pointer"><h4 className="text-[11px] font-bold" style={{color:N}}>{n}</h4><p className="text-[9px] text-gray-400 mt-0.5">{d}</p></div>)}</div></div></SubPage>}
    {route==="about"&&<SubPage title={t.aboutTitle}><p className="text-sm text-gray-600 mb-6">IW Express is a leading logistics provider delivering exceptional value across Kuwait, UAE, Saudi Arabia, and Egypt.</p><div className="grid grid-cols-4 gap-3 mb-6">{[["150+","Vehicles"],["500+","Employees"],["3,000+","Daily"],["4","Countries"]].map(([v,l],i)=><div key={i} className="bg-white rounded-xl border border-gray-100 p-4 text-center"><div className="text-xl font-extrabold" style={{color:N}}>{v}</div><div className="text-[10px] text-gray-400">{l}</div></div>)}</div></SubPage>}
    {route==="contact"&&<SubPage title={t.contactTitle}><div className="grid grid-cols-3 gap-3 mb-6">{[{i:"💬",l:"WhatsApp",s:"Reply in 5 min",bg:"#E7F5EC"},{i:"📞",l:"Call",s:"+965 2206 2205",bg:"#EEF1F8"},{i:"📧",l:"Email",s:"info@iwexpress.com",bg:"#EEF1F8"}].map((c,i)=><div key={i} className="bg-white rounded-xl border border-gray-100 p-5 text-center hover:shadow cursor-pointer"><span className="text-2xl block mb-2" style={{}}>{c.i}</span><div className="text-sm font-bold" style={{color:N}}>{c.l}</div><div className="text-[10px] text-gray-400 mt-0.5">{c.s}</div></div>)}</div><div className="grid grid-cols-4 gap-3">{[{f:"🇰🇼",n:"Kuwait HQ"},{f:"🇦🇪",n:"UAE"},{f:"🇸🇦",n:"KSA"},{f:"🇪🇬",n:"Egypt"}].map((o,i)=><div key={i} className="bg-white rounded-xl border border-gray-100 p-3"><span className="text-lg">{o.f}</span><div className="text-xs font-bold mt-1" style={{color:N}}>{o.n}</div></div>)}</div></SubPage>}
    {route==="careers"&&<SubPage title={t.careersTitle}><div className="space-y-2 max-w-lg">{JOBS.map((j,i)=><div key={i} className="bg-white rounded-xl border border-gray-100 p-4 flex items-center justify-between hover:border-[#CC1F2D] cursor-pointer"><div><div className="text-xs font-bold" style={{color:N}}>{j.t}</div><div className="text-[10px] text-gray-400">{j.d} · {j.l}</div></div><span className="text-gray-300">›</span></div>)}</div></SubPage>}
    {route==="ship"&&<SubPage title={t.shipTitle}><div className="bg-white rounded-xl border border-gray-100 p-5 max-w-md space-y-3"><Sel ph={t.shipFrom} opts={t.countries}/><Sel ph={t.shipTo} opts={t.countries}/><Inp ph={t.weight} type="number"/><div className="grid grid-cols-3 gap-2"><Inp ph="L (cm)" type="number"/><Inp ph="W (cm)" type="number"/><Inp ph="H (cm)" type="number"/></div><Btn red full>{t.calcBtn}</Btn></div></SubPage>}
    {route==="ecommerce"&&<SubPage title={t.ecomTitle}><div className="grid grid-cols-3 gap-3 mb-6">{[["COD Collection","Daily settlement"],["Returns","Seamless flows"],["Fulfilment","GCC warehouses"],["Tracking","End-to-end"],["API","REST + webhooks"],["Branding","Your logo"]].map(([n,d],i)=><div key={i} className="bg-white rounded-xl border border-gray-100 p-4"><h4 className="text-xs font-bold" style={{color:N}}>{n}</h4><p className="text-[10px] text-gray-400 mt-0.5">{d}</p></div>)}</div><div className="bg-gray-50 rounded-xl p-5"><h3 className="text-sm font-bold text-center mb-3" style={{color:N}}>Platform Integrations</h3><div className="grid grid-cols-4 gap-2">{["Shopify","Salla","WooCommerce","Zid","ExpandCart","Magento","OpenCart","Custom API"].map(p=><div key={p} className="bg-white border border-gray-200 rounded-lg p-2 text-center text-[11px] font-bold hover:border-[#CC1F2D] cursor-pointer" style={{color:N}}>{p}</div>)}</div></div></SubPage>}
    {route==="schedule"&&<SubPage title={t.schedTitle}><div className="bg-white rounded-xl border border-gray-100 p-5 max-w-md space-y-3">{!schedSent?<><div className="grid grid-cols-2 gap-2"><Inp ph={t.schedName}/><Inp ph={t.schedPhone} type="tel"/></div><div className="grid grid-cols-3 gap-2"><Inp ph={t.schedDate} type="date"/><Sel ph={t.schedTime} opts={t.schedTimes}/><Inp ph={t.schedCount} type="number"/></div><Inp ph={t.schedAddr}/><Btn red full onClick={()=>setSchedSent(true)}>{t.schedBtn}</Btn></>:<div className="text-center py-8"><span className="text-3xl block mb-2">✓</span><h3 className="font-bold" style={{color:N}}>Pickup Scheduled!</h3><p className="text-xs text-gray-400 mt-1">We'll call to confirm within 2 hours.</p></div>}</div></SubPage>}
    {route==="rates"&&<SubPage title={t.ratesTitle}><div className="bg-white rounded-xl border border-gray-100 p-5 max-w-lg space-y-3"><div className="grid grid-cols-3 gap-2"><Sel ph={t.shipFrom} opts={t.countries}/><Sel ph={t.shipTo} opts={t.countries}/><Inp ph={t.weight} type="number"/></div><Btn red full onClick={()=>setRateCalced(true)}>{t.calcBtn}</Btn>{rateCalced&&<div className="grid grid-cols-3 gap-2">{[{n:t.rateEco,d:t.ecoD,p:"1.20",c:N},{n:t.rateExp,d:t.expD,p:"3.50",c:R,rec:true},{n:t.rateSame,d:t.sameD,p:"8.00",c:G}].map((tr,i)=><div key={i} className={`text-center p-3 rounded-xl border ${tr.rec?"border-[#CC1F2D] bg-red-50":"border-gray-100"}`}><div className="text-[10px] font-bold" style={{color:tr.c}}>{tr.n}</div><div className="text-[9px] text-gray-400">{tr.d}</div><div className="text-lg font-extrabold mt-1" style={{color:N}}>{tr.p}<span className="text-[9px] text-gray-400 font-normal"> KWD</span></div></div>)}</div>}</div></SubPage>}

    {/* Footer */}
    {route!=="login"&&route!=="portal"&&route!=="staff"&&<footer className="py-6 border-t border-gray-100 bg-white"><div className="max-w-5xl mx-auto px-4 flex items-center justify-between"><div className="flex items-center gap-1.5"><div className="w-5 h-5 rounded flex items-center justify-center font-extrabold text-white text-[7px]" style={{background:R}}>IW</div><span className="text-xs font-bold" style={{color:N}}>IW Express</span></div><div className="text-[10px] text-gray-300">{t.foot}</div></div></footer>}

    {/* WhatsApp float */}
    {route!=="login"&&<a href="https://wa.me/96522062205" target="_blank" rel="noopener" className="fixed z-40 w-11 h-11 rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform" style={{bottom:16,right:16,background:"#25D366"}}><svg viewBox="0 0 24 24" fill="white" className="w-5 h-5"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/></svg></a>}

    {/* AI Chat */}
    {route!=="login"&&<Chat/>}
  </div>;
}
