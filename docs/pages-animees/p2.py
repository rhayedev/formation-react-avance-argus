from shell import build
CSS = r"""
.cardm{background:#0f141b;border:1px solid var(--line);border-radius:10px;padding:12px 14px;font:500 14px var(--mono)}
.cardm b{display:block;font:600 15px Inter,sans-serif;margin-bottom:4px}
.cardm p{margin:2px 0;transition:color .3s,background .3s;border-radius:4px;padding:0 4px}
.cardm p.on{background:rgba(240,136,62,.18);color:#fff}
.top{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:start}
.lang{display:flex;gap:6px}
.lang span{font:700 13px var(--mono);border:1px solid var(--line);border-radius:6px;padding:4px 8px;color:var(--mute)}
.lang span.on{border-color:var(--or);color:var(--or)}
.flow .node{font-size:13.5px}
.flow .node .v{display:block;font:500 13px var(--mono);color:var(--or2);margin-top:3px;min-height:1.2em;white-space:pre-wrap}
.play{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.play button{min-height:40px;padding:0 12px}
.play button.on{border-color:var(--or);color:var(--or)}
"""
STAGE = r"""
<div class="top">
  <div class="cardm" aria-label="Carte de salle">
    <b>Le Tombeau Maudit</b>
    <p id="c1">3 énigme(s)</p>
    <p id="c2">0 événement(s)</p>
    <p id="c3">Fin estimée : 24 min</p>
  </div>
  <div class="lang" aria-label="Langue active"><span id="l-fr" class="on">FR</span><span id="l-en">EN</span></div>
</div>
<div class="lbl">Ce que fait t("room.events", { count })</div>
<div class="flow">
  <div class="node" id="q0">L'appel<span class="v" id="v0"></span></div>
  <div class="node" id="q1">La langue active<span class="v" id="v1"></span></div>
  <div class="node" id="q2">Intl.PluralRules<span class="v" id="v2"></span></div>
  <div class="node" id="q3">La clé choisie<span class="v" id="v3"></span></div>
  <div class="node" id="q4">Le texte<span class="v" id="v4"></span></div>
</div>
<div class="play" id="play" hidden>
  <span class="lbl">Langue</span><button id="b-fr">fr</button><button id="b-en">en</button>
  <span class="lbl">count</span><button id="b-m">−1</button><button id="b-p">+1</button>
</div>
"""
STEPS = r"""
const Q=["q0","q1","q2","q3","q4"];
const R={
  fr:{puzzles_one:"{{count}} énigme",puzzles_other:"{{count}} énigmes",events_one:"{{count}} événement",events_other:"{{count}} événements",end:"Fin estimée : {{minutes}} min"},
  en:{puzzles_one:"{{count}} puzzle",puzzles_other:"{{count}} puzzles",events_one:"{{count}} event",events_other:"{{count}} events",end:"Estimated end: {{minutes}} min"}
};
let lang="fr",n=0;
function tr(l,key,count){const f=new Intl.PluralRules(l).select(count);const k=R[l][key+"_"+f]?key+"_"+f:key+"_other";return {form:f,key:k,txt:R[l][k].replace("{{count}}",count)}}
function badges(l){cls("l-fr","on",l==="fr");cls("l-en","on",l==="en")}
function setLang(l){lang=l;badges(l)}
function card(l,puz,ev){$("c1").textContent=tr(l,"puzzles",puz).txt;$("c2").textContent=tr(l,"events",ev).txt;$("c3").textContent=R[l].end.replace("{{minutes}}",24)}
function reset(){
  nodes(Q,null);["v0","v1","v2","v3","v4"].forEach((id)=>$(id).textContent="");
  ["c1","c2","c3"].forEach((id)=>$(id).classList.remove("on"));
  $("play").hidden=true;badges("fr");
  $("c1").textContent="3 énigme(s)";$("c2").textContent="0 événement(s)";$("c3").textContent="Fin estimée : 24 min";
}
function walk(l,count,line){
  const r=tr(l,"events",count);
  const vals=[`t("room.events", { count: ${count} })`,`i18n.language = "${l}"`,`new Intl.PluralRules("${l}").select(${count}) → "${r.form}"`,`room.${r.key} : "${R[l][r.key]}"`,`"${r.txt}"`];
  Q.forEach((id,k)=>at(450*k,()=>{nodes(Q,null);Q.slice(0,k).forEach((d)=>$(d).classList.add("ok"));$(id).classList.add("on");$("v"+k).textContent=vals[k]}));
  at(450*Q.length,()=>{nodes(Q,"ok");if(line){$(line).textContent=r.txt;$(line).classList.add("on")}});
  return r;
}
function live(){
  reset();$("play").hidden=false;badges(lang);
  card(lang,3,n);
  const r=tr(lang,"events",n);
  const vals=[`t("room.events", { count: ${n} })`,`i18n.language = "${lang}"`,`new Intl.PluralRules("${lang}").select(${n}) → "${r.form}"`,`room.${r.key} : "${R[lang][r.key]}"`,`"${r.txt}"`];
  vals.forEach((v,k)=>$("v"+k).textContent=v);nodes(Q,"ok");$("c2").classList.add("on");
  cls("b-fr","on",lang==="fr");cls("b-en","on",lang==="en");
  setN(0,n);setN(1,lang);setN(2,r.form);
}
$("b-fr").onclick=()=>{lang="fr";live()};$("b-en").onclick=()=>{lang="en";live()};
$("b-m").onclick=()=>{n=Math.max(0,n-1);live()};$("b-p").onclick=()=>{n=Math.min(99,n+1);live()};
const S=[
 {t:"« énigme(s) » : le pluriel paresseux",
  x:`<p>La carte d'Argus affiche « 3 énigme(s) » et « 0 événement(s) ». Ça se lit, mais ce n'est ni du français ni traduisible : en anglais, en polonais ou en arabe, les règles de pluriel sont différentes.</p><p>On va suivre ce que fait <code>t()</code> pour une seule ligne : le nombre d'événements.</p>`,
  code:`?<p>{room.events.length} événement(s)</p>`},
 {t:"Une clé, un nombre",
  x:`<p>On ne stocke plus un texte mais <b>une clé</b>, et on passe le nombre dans <code>count</code>. i18next lit la langue active, demande à <code>Intl.PluralRules</code> la <b>forme</b> de ce nombre, puis choisit la clé suffixée.</p>`,
  code:`!<p>{t("room.events", { count: room.events.length })}</p>

// fr.ts
events_one: "{{count}} événement",
events_other: "{{count}} événements",`,
  run(){const r=walk("fr",2,"c2");at(450*5,()=>{setN(0,2);setN(1,"fr");setN(2,r.form)})}},
 {t:"0 en français : singulier",
  x:`<p>Surprise : en français, <b>0 est au singulier</b>. <code>Intl.PluralRules("fr").select(0)</code> renvoie <code>"one"</code>, comme pour 1. D'où « 0 événement ».</p><p>Personne n'a à le coder : la règle vient du navigateur, pour chaque langue.</p>`,
  code:`new Intl.PluralRules("fr").select(0);   // "one"
new Intl.PluralRules("fr").select(1);   // "one"
new Intl.PluralRules("fr").select(2);   // "other"`,
  run(){const r=walk("fr",0,"c2");at(450*5,()=>{setN(0,0);setN(1,"fr");setN(2,r.form)})}},
 {t:"Changer de langue : la même clé, une autre règle",
  x:`<p><code>i18n.changeLanguage("en")</code> : tous les composants qui utilisent <code>useTranslation</code> se re-rendent. En anglais, 0 relève de <code>"other"</code> : « 0 events ».</p>`,
  code:`!await i18n.changeLanguage("en");

new Intl.PluralRules("en").select(0);   // "other"`,
  w:`Le corrigé du TP10 retient la langue dans <code>localStorage</code> et met à jour <code>&lt;html lang&gt;</code>, pour les lecteurs d'écran et la césure.`,
  run(){setLang("en");card("en",3,0);["c1","c3"].forEach((id)=>$(id).classList.add("on"));const r=walk("en",0,"c2");at(450*5,()=>{setN(0,0);setN(1,"en");setN(2,r.form)})}},
 {t:"Les dates et les nombres suivent la langue",
  x:`<p>Le même principe vaut pour les heures, les nombres et les durées relatives : <code>Intl</code> sait les formater, à condition de lui passer <b>la langue de l'interface</b>, pas celle du navigateur.</p>`,
  code:`const time = new Intl.DateTimeFormat(i18n.resolvedLanguage, { timeStyle: "medium" });
!time.format(event.timestamp);   // fr : 14:05:12   en : 2:05:12 PM

new Intl.RelativeTimeFormat("fr", { numeric: "auto" }).format(-2, "minute");
// "il y a 2 minutes"`,
  run(){
    const d=new Date(Date.UTC(2026,11,16,13,5,12));
    const f=(l)=>new Intl.DateTimeFormat(l,{timeStyle:"medium",timeZone:"UTC"}).format(d);
    const rel=(l)=>new Intl.RelativeTimeFormat(l,{numeric:"auto"}).format(-2,"minute");
    const v=[`Intl.DateTimeFormat`,`fr : ${f("fr")}`,`en : ${f("en")}`,`fr : ${rel("fr")}`,`en : ${rel("en")}`];
    Q.forEach((id,k)=>at(400*k,()=>{$(id).classList.add("ok");$("v"+k).textContent=v[k]}));
  }},
 {t:"Une faute de frappe ne compile plus",
  x:`<p>En déclarant le type des ressources, chaque appel à <code>t()</code> est vérifié : une clé inexistante est une <b>erreur de compilation</b>, et l'éditeur propose les clés.</p><p>Côté traductions, <code>satisfies</code> refuse une clé oubliée ou en trop dans <code>en.ts</code>.</p>`,
  code:`declare module "i18next" {
  interface CustomTypeOptions {
!    resources: { translation: Translation };
  }
}

?t("room.puzle", { count })   // erreur TS : clé inconnue

export const en = { /* … */ } satisfies Translation;`},
 {t:"Ne jamais coller deux traductions",
  x:`<p>Première version de l'en-tête : <code>t("subtitle") + " : " + t("rooms")</code>. Résultat en anglais : « Supervision desk <b>:</b> 5 rooms running », avec l'espace français avant les deux-points.</p><p>On traduit <b>la phrase entière</b>, ponctuation comprise : l'ordre des mots et la typographie appartiennent à chaque langue.</p>`,
  code:`?{t("app.subtitle")} : {t("app.roomsRunning", { count })}

!subtitleWithRooms_other: "Poste de supervision : {{count}} salles en cours",
!subtitleWithRooms_other: "Supervision desk: {{count}} rooms running",`},
 {t:"L'interface se traduit, les données non",
  x:`<p>Le nom des salles, le libellé des énigmes, les messages des capteurs viennent du <b>serveur</b> : ils restent en français. Interface en anglais, l'indice envoyé s'affiche « Indice : Look under the rug », parce que le préfixe est ajouté par l'API.</p><p>La bonne pratique : le serveur stocke un <b>code</b> d'événement, le client le traduit.</p>`,
  code:`// Côté serveur (mock)
?addEvent(room, \`Indice : \${message}\`);

// Mieux : un code et des paramètres, traduits par le client
!{ type: "hint", message }`},
 {t:"Pour le défi 2 : charger une langue à la demande",
  x:`<p>Aujourd'hui, le français et l'anglais sont tous deux dans le bundle principal, alors que chaque utilisateur n'en lit qu'un. Le défi : ne charger l'anglais <b>qu'au premier passage en anglais</b>.</p><p>Un <code>import()</code> dynamique devient un fichier séparé au build. On l'ajoute à i18next avec <code>addResourceBundle</code>, puis on bascule.</p>`,
  code:`const loaders = {
!  en: () => import("./en").then((m) => m.en),
};

export async function changeLanguage(lng: Language) {
  const loaded = i18n.hasResourceBundle(lng, "translation");
  if (lng !== "fr" && !loaded) {
!    const resources = await loaders[lng]();
!    i18n.addResourceBundle(lng, "translation", resources);
  }
  await i18n.changeLanguage(lng);
}`,
  w:`Mesuré sur le corrigé : <code>en-….js</code> pèse 1 kB au build. Deuxième partie du défi : « il y a 2 minutes » avec <code>Intl.RelativeTimeFormat</code>, sans clé de traduction.`},
 {t:"À vous de jouer",
  x:`<p>Changez la langue et le nombre : la forme, la clé et le texte sont calculés en direct par le navigateur, avec les mêmes règles qu'i18next.</p><p>Essayez 0, 1 et 2 dans les deux langues.</p>`,
  code:`t("room.events", { count })`,
  w:`Pour aller plus loin : certaines langues ont jusqu'à six formes (<code>zero</code>, <code>one</code>, <code>two</code>, <code>few</code>, <code>many</code>, <code>other</code>). Le code ne change pas, seules les ressources s'allongent.`,
  run(){n=0;lang="fr";live()}}
];
"""
build("i18n.html",
  TITLE="I18n pas à pas",
  SEARCH="Leçon animée pas à pas sur l'internationalisation d'une application React avec i18next et react-i18next, appliquée à la console Argus. On suit un appel à t() : la clé, la langue active, Intl.PluralRules, la forme choisie, le texte. Pluriels français et anglais, dates avec Intl, clés typées, pièges de la concaténation, et une dernière étape interactive.",
  H1="I18n pas à pas", LEAD="D'une clé à un texte : comment i18next choisit le bon pluriel, pourquoi 0 est au singulier en français, et ce qui ne doit jamais être traduit côté client.",
  N0="count", N1="langue", N2="forme plurielle",
  CSS=CSS, STAGE=STAGE, STEPS=STEPS)
