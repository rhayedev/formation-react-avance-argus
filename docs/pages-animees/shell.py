SHELL_CSS = r"""
:root{color-scheme:dark;--bg:#0d1117;--panel:#161b22;--line:#30363d;--ink:#e6edf3;--mute:#8b949e;--or:#f0883e;--or2:#ffb37a;--gr:#3fb950;--bl:#58a6ff;--rd:#f85149;--mono:"JetBrains Mono",ui-monospace,Menlo,monospace}
*{box-sizing:border-box;min-width:0}
html,body{background:var(--bg);color:var(--ink)}
body{margin:0;font:17px/1.55 Inter,system-ui,sans-serif;overflow-x:clip}
pre,code,.mono,kbd,.step,.num b,.brand{font-variant-ligatures:none;font-feature-settings:"liga" 0,"calt" 0}
.band{padding-block:clamp(20px,3vw,40px);padding-left:max(5vw,16px,env(safe-area-inset-left,0px));padding-right:max(5vw,16px,env(safe-area-inset-right,0px))}
.wrap{max-width:1240px;margin:0 auto}
header .brand{font:700 22px var(--mono);color:var(--or);letter-spacing:.06em}
h1{font:700 clamp(32px,4.4vw,48px)/1.05 Inter,system-ui,sans-serif;margin:.2em 0 .25em}
header p{color:var(--mute);margin:0;max-width:62ch}
main .wrap{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:clamp(18px,3vw,40px);align-items:start}
@media(max-width:900px){main .wrap{grid-template-columns:minmax(0,1fr)}}
.stage{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:18px;display:grid;gap:14px}
.node{position:relative;border:1px solid var(--line);border-radius:10px;padding:9px 13px;font:600 14.5px var(--mono);background:#0f141b;transition:border-color .25s,box-shadow .25s,background .25s,opacity .25s}
.node small{display:block;font:400 13px Inter,sans-serif;color:var(--mute);margin-top:2px}
.node.on{border-color:var(--or);box-shadow:0 0 0 3px rgba(240,136,62,.25);background:#1d1610}
.node.ok{border-color:var(--gr);box-shadow:0 0 0 3px rgba(63,185,80,.18);background:#0f1d14}
.node.ko{border-color:var(--rd);box-shadow:0 0 0 3px rgba(248,81,73,.2);background:#241112}
.node.off{opacity:.35}
.flow{display:grid;gap:8px}
.flow .node+.node::before{content:"";position:absolute;left:24px;top:-9px;height:8px;border-left:2px solid var(--line)}
.side{display:grid;gap:14px}
.step{font:600 14px var(--mono);color:var(--or)}
h2{font:700 clamp(24px,2.6vw,32px)/1.15 Inter,sans-serif;margin:0}
.txt p{margin:.4em 0}
.txt code,.why code,.stage code{font:500 .92em var(--mono);color:var(--or2)}
pre{margin:0;background:#0b0f14;border:1px solid var(--line);border-radius:10px;padding:12px 0;font:500 13.5px/1.6 var(--mono);overflow-x:auto}
pre span{display:block;padding:0 14px;white-space:pre}
pre span.hl{background:rgba(240,136,62,.16);box-shadow:inset 3px 0 var(--or)}
pre span.bad{background:rgba(248,81,73,.14);box-shadow:inset 3px 0 var(--rd)}
.nums{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.num{background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:10px 12px}
.num b{display:block;font:700 clamp(26px,3.2vw,38px)/1.1 var(--mono)}
.num span{font-size:13px;color:var(--mute);overflow-wrap:anywhere}
.num.a b{color:var(--or)}.num.b b{color:var(--or2)}.num.c b{color:var(--gr)}
.why{font-size:14.5px;color:var(--mute);border-left:3px solid var(--bl);padding:4px 10px}
.why:empty{display:none}
.ctl{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
button{font:600 15px Inter,sans-serif;color:var(--ink);background:#21262d;border:1px solid var(--line);border-radius:8px;min-height:44px;padding:0 16px;cursor:pointer}
button:hover{border-color:var(--mute)}
button:focus-visible{outline:3px solid var(--bl);outline-offset:2px}
button.go{background:var(--or);color:#1a0f05;border-color:var(--or)}
button:disabled{opacity:.4;cursor:default}
.dots{display:flex;gap:6px;flex-wrap:wrap;margin-left:auto}
.dots button{min-height:28px;min-width:28px;padding:0;font:600 12px var(--mono);border-radius:50%}
.dots button.cur{background:var(--or);color:#1a0f05;border-color:var(--or)}
.foot{color:var(--mute);font-size:13px}
kbd{font:600 12px var(--mono);border:1px solid var(--line);border-radius:4px;padding:1px 5px}
.lbl{font:600 12px var(--mono);color:var(--mute)}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
"""
LIG = '\n*{font-variant-ligatures:none!important;font-feature-settings:"liga" 0,"calt" 0!important}\n'

SHELL_HTML = r"""<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{TITLE}</title>
<meta name="claude:search" content="{SEARCH}">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;700&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<style>{CSS}</style>

<header class="band"><div class="wrap">
  <div class="brand">ARGUS</div>
  <h1>{H1}</h1>
  <p>{LEAD}</p>
</div></header>

<main class="band" style="padding-top:0"><div class="wrap">
  <section class="stage" aria-label="Schéma animé">{STAGE}</section>
  <section class="side" aria-live="polite">
    <div class="step" id="stepn"></div>
    <h2 id="title"></h2>
    <div class="txt" id="txt"></div>
    <div class="nums" id="nums">
      <div class="num a"><b id="n0">·</b><span>{N0}</span></div>
      <div class="num b"><b id="n1">·</b><span>{N1}</span></div>
      <div class="num c"><b id="n2">·</b><span>{N2}</span></div>
    </div>
    <div class="why" id="why"></div>
    <pre id="code"></pre>
    <div class="ctl">
      <button id="prev">Précédent</button>
      <button id="replay">Rejouer</button>
      <button id="next" class="go">Suivant</button>
      <div class="dots" id="dots"></div>
    </div>
    <p class="foot">Clavier : <kbd>→</kbd> ou <kbd>Espace</kbd> pour avancer, <kbd>←</kbd> pour revenir, <kbd>R</kbd> pour rejouer.</p>
  </section>
</div></main>

<script>
{
const $=(id)=>document.getElementById(id);
const red=matchMedia("(prefers-reduced-motion: reduce)").matches;
let cur=0,timers=[];
const at=(ms,f)=>timers.push(setTimeout(f,red?0:ms));
const clear=()=>{timers.forEach(clearTimeout);timers=[]};
const esc=(s)=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const cls=(id,c,on)=>$(id).classList.toggle(c,on);
const nodes=(ids,state)=>ids.forEach((id)=>{const e=$(id);e.classList.remove("on","ok","ko","off");if(state)e.classList.add(state)});
function setN(i,v){$("n"+i).textContent=v}
function countTo(i,to,ms){if(red||!to){setN(i,to);return}for(let k=1;k<=to;k++)at(ms*k/to,()=>setN(i,k))}
function codeHtml(src){return src.split("\n").map((l)=>l.startsWith("!")?`<span class="hl">${esc(l.slice(1))||" "}</span>`:l.startsWith("?")?`<span class="bad">${esc(l.slice(1))||" "}</span>`:`<span>${esc(l)||" "}</span>`).join("")}
{STEPS}
function show(i){
  cur=Math.max(0,Math.min(S.length-1,i));
  const s=S[cur];
  clear();
  $("stepn").textContent=`Étape ${cur} sur ${S.length-1}`;
  $("title").textContent=s.t;
  $("txt").innerHTML=s.x;
  $("why").innerHTML=s.w||"";
  $("code").hidden=!s.code;
  $("code").innerHTML=s.code?codeHtml(s.code):"";
  [0,1,2].forEach((k)=>setN(k,"·"));
  $("prev").disabled=cur===0;$("next").disabled=cur===S.length-1;
  document.querySelectorAll(".dots button").forEach((b,k)=>b.classList.toggle("cur",k===cur));
  try{history.replaceState(null,"","#etape-"+cur)}catch(e){}
  reset();
  if(s.run)s.run();
}
$("dots").innerHTML=S.map((_,k)=>`<button aria-label="Étape ${k}">${k}</button>`).join("");
$("dots").addEventListener("click",(e)=>{const b=e.target.closest("button");if(b)show([...b.parentNode.children].indexOf(b))});
$("prev").onclick=()=>show(cur-1);
$("next").onclick=()=>show(cur+1);
$("replay").onclick=()=>show(cur);
addEventListener("keydown",(e)=>{
  if(e.target.closest&&e.target.closest("input,textarea,select"))return;
  if(e.key==="ArrowRight"||e.key===" "){e.preventDefault();show(cur+1)}
  else if(e.key==="ArrowLeft"){e.preventDefault();show(cur-1)}
  else if(e.key==="r"||e.key==="R")show(cur);
});
const m=location.hash.match(/^#etape-(\d+)$/);
show(m?+m[1]:0);
addEventListener("hashchange",()=>{const n=location.hash.match(/^#etape-(\d+)$/);if(n&&+n[1]!==cur)show(+n[1])});
}
</script>
"""

def build(path, **kw):
    out = SHELL_HTML.replace("{CSS}", SHELL_CSS + kw.pop("CSS", "") + LIG)
    for k, v in kw.items():
        out = out.replace("{" + k + "}", v)
    open(path, "w").write(out)
