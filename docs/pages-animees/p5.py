from shell import build
CSS = r"""
.tab{display:flex;align-items:center;gap:8px;background:#0f141b;border:1px solid var(--line);border-radius:10px 10px 0 0;border-bottom:0;padding:8px 12px;font:500 13.5px Inter,sans-serif;max-width:340px}
.tab i{width:10px;height:10px;border-radius:50%;background:var(--or);flex:none}
.tab span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.panel{background:#0f141b;border:1px solid var(--line);border-radius:0 12px 12px 12px;padding:14px 16px;display:grid;gap:6px}
.panel h3{margin:0 0 4px;font:700 20px Inter,sans-serif}
.panel p{margin:0;font-size:15px;color:var(--mute)}
.panel p b{color:var(--ink);font:600 15px var(--mono)}
.wv{color:var(--rd)!important;text-decoration:underline wavy rgba(248,81,73,.6);text-underline-offset:4px}
.good{color:var(--gr)!important}
.fbtn{justify-self:start;margin-top:6px;min-height:36px;border-radius:7px;padding:0 12px;background:#21262d;border:1px solid var(--line);font:600 13.5px Inter,sans-serif;display:inline-flex;align-items:center;transition:transform .12s}
.fbtn.press{transform:scale(.94);border-color:var(--or)}
.row2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}
@media(max-width:520px){.row2{grid-template-columns:minmax(0,1fr)}}
.box{border:1px dashed var(--line);border-radius:8px;padding:8px 10px;font:500 13px var(--mono);min-height:3.2em}
.box b{display:block;font:600 11.5px Inter,sans-serif;color:var(--mute);margin-bottom:3px}
.log{display:grid;gap:4px;font:500 13px var(--mono);min-height:7.5em}
.log div{padding:4px 8px;border-radius:6px;background:#0f141b;border:1px solid var(--line);animation:in .25s ease-out}
.log div.k{border-color:rgba(248,81,73,.55)}
.log div.g{border-color:rgba(63,185,80,.55)}
@keyframes in{from{opacity:0;transform:translateY(-3px)}}
ol.q{margin:.3em 0;padding-left:1.3em}ol.q li{margin:.15em 0}
"""
STAGE = r"""
<div>
  <div class="tab"><i></i><span id="h-tab">Le manoir · Argus</span></div>
  <div class="panel" aria-label="RoomInsights">
    <h3 id="h-name">Le manoir</h3>
    <p>Énigmes résolues : <b id="h-solved">1/3</b></p>
    <p>Fin estimée : <b id="h-est">16</b> min</p>
    <p>Indices rapides envoyés : <b id="h-sent">0</b></p>
    <span class="fbtn" id="h-btn">Envoyer un indice rapide</span>
  </div>
</div>
<div class="row2">
  <div class="box" id="h-props"><b>Props reçues du parent</b>room.name = "Le manoir"</div>
  <div class="box" id="h-mem"><b>En mémoire dans le composant</b>·</div>
</div>
<div class="lbl">Ce qui se passe</div>
<div class="log" id="h-log"></div>
"""
STEPS = r"""
let commits=0,estimates=0,wrong=0;
function reset(){
  $("h-tab").textContent="Le manoir · Argus";$("h-name").textContent="Le manoir";
  $("h-solved").textContent="1/3";$("h-est").textContent="16";$("h-sent").textContent="0";
  ["h-tab","h-name","h-solved","h-est","h-sent"].forEach((id)=>$(id).classList.remove("wv","good"));
  $("h-props").innerHTML="<b>Props reçues du parent</b>room.name = \"Le manoir\"";
  $("h-mem").innerHTML="<b>En mémoire dans le composant</b>·";
  $("h-log").innerHTML="";
  commits=0;estimates=0;wrong=0;
}
function log(msg,kind){const d=document.createElement("div");d.textContent=msg;if(kind)d.className=kind;$("h-log").appendChild(d);while($("h-log").children.length>6)$("h-log").firstChild.remove()}
function mem(txt){$("h-mem").innerHTML="<b>En mémoire dans le composant</b>"+esc(txt)}
function props(txt){$("h-props").innerHTML="<b>Props reçues du parent</b>"+esc(txt)}
function commit(){commits++;setN(0,commits)}
function bad(id){$(id).classList.add("wv");$(id).classList.remove("good");wrong++;setN(2,wrong)}
function good(id){$(id).classList.remove("wv");$(id).classList.add("good")}
function press(){$("h-btn").classList.add("press");at(140,()=>$("h-btn").classList.remove("press"))}
const S=[
 {t:"Un composant qui a l'air juste",
  x:`<p><code>RoomInsights</code> affiche l'analyse d'une salle : son nom, sa progression, une estimation de fin, un compteur d'indices rapides. À l'écran, tout semble correct.</p><p>Il contient pourtant <b>cinq hooks mal choisis</b>. On les prend un par un : d'abord le symptôme, puis la correction. Ce sont les cinq tests du défi 3.</p>`,
  code:`export function RoomInsights({ room }: RoomInsightsProps) {
  const [roomName] = useState(room.name);
  const [solvedCount, setSolvedCount] = useState(0);
  useEffect(() => { setSolvedCount(/* … */) }, [room.puzzles]);
  useEffect(() => { document.title = /* … */ }, []);
  const estimate = useCallback((p) => estimateCompletion(p), []);
  const sentRef = useRef(0);
  // …
}`,
  run(){setN(0,0);setN(1,0);setN(2,0);at(300,()=>{commit();estimates++;setN(1,estimates);log("Montage : tout s'affiche")})}},
 {t:"Quel hook pour quel besoin ?",
  x:`<p>On part du besoin, pas du hook. La première réponse « oui » donne le hook :</p><ol class="q"><li>Vient du serveur ? <code>useQuery</code></li><li>Se calcule ? <b>aucun hook</b> ; <code>useMemo</code> si c'est coûteux</li><li>Change sur un clic, et l'écran doit suivre ? <code>useState</code></li><li>Survit aux rendus sans s'afficher ? <code>useRef</code></li><li>Partagé par une branche ? <code>useContext</code></li><li>Se synchronise avec l'extérieur ? <code>useEffect</code>, avec nettoyage</li></ol>`,
  w:`<code>useEffect</code> est le dernier recours : ni pour un calcul, ni pour un clic, ni pour un chargement. Le tableau complet : fiche 78.`},
 {t:"1. Une valeur calculable dans un effet",
  x:`<p><code>solvedCount</code> se calcule à partir de <code>room.puzzles</code>. Le stocker dans un state synchronisé par un effet coûte <b>un rendu de plus</b>, et ce premier rendu affiche une <b>valeur fausse</b> : « 0/3 ».</p><p>Correction : un calcul pendant le rendu. Un seul commit, la bonne valeur tout de suite.</p>`,
  code:`?const [solvedCount, setSolvedCount] = useState(0);
?useEffect(() => {
?  setSolvedCount(room.puzzles.filter(isSolved).length);
?}, [room.puzzles]);

!const solvedCount = room.puzzles.filter(isSolved).length;`,
  w:`Vérifié par le test 1 du défi : 2 commits au montage avec l'effet, 1 sans.`,
  run(){setN(0,0);setN(2,0);$("h-solved").textContent="·";
   at(400,()=>{commit();$("h-solved").textContent="0/3";bad("h-solved");mem("solvedCount = 0");log("Rendu 1 : solvedCount vaut 0","k")});
   at(1300,()=>log("Effet : setSolvedCount(1)"));
   at(1900,()=>{commit();$("h-solved").textContent="1/3";$("h-solved").classList.remove("wv");mem("solvedCount = 1");log("Rendu 2 : « 1/3 »")});
   at(3200,()=>log("Corrigé : calculé pendant le rendu, 1 seul commit","g"))}},
 {t:"2. Un effet légitime, une dépendance oubliée",
  x:`<p>Mettre à jour le titre de l'onglet, c'est bien un effet : on se synchronise avec quelque chose d'extérieur à React. Mais le tableau de dépendances est vide : l'effet ne se relance jamais.</p><p>Le parent passe à une autre salle : le titre de l'onglet <b>reste sur l'ancienne</b>.</p>`,
  code:`useEffect(() => {
  document.title = \`\${room.name} · Argus\`;
?}, []);
!}, [room.name]);`,
  w:`C'est le seul des cinq qu'un outil voit : oxlint le signale, en avertissement par défaut.`,
  run(){setN(2,0);at(500,()=>{props("room.name = \"Le laboratoire\"");log("Le parent affiche une autre salle")});
   at(1100,()=>{$("h-name").textContent="Le laboratoire";log("Rendu : le nom change")});
   at(1800,()=>{bad("h-tab");log("Effet ignoré : [] ne contient pas room.name","k")});
   at(3200,()=>{$("h-tab").textContent="Le laboratoire · Argus";good("h-tab");log("Corrigé : [room.name], le titre suit","g")})}},
 {t:"3. Une prop copiée dans un state",
  x:`<p><code>useState(room.name)</code> ne lit la prop <b>qu'au premier rendu</b> : c'est une valeur initiale. Quand le parent change de salle, le state garde l'ancien nom.</p><p>Correction : lire la prop. Et si on voulait vraiment repartir de zéro à chaque salle, ce serait <code>key={room.id}</code> côté parent, pas un effet.</p>`,
  code:`?const [roomName] = useState(room.name);
!const roomName = room.name;`,
  run(){setN(2,0);at(500,()=>{props("room.name = \"Le laboratoire\"");log("Le parent affiche une autre salle")});
   at(1100,()=>{mem("roomName = \"Le manoir\" (copie du 1er rendu)");bad("h-name");log("Rendu : roomName garde sa valeur initiale","k")});
   at(2600,()=>{$("h-name").textContent="Le laboratoire";good("h-name");mem("·");log("Corrigé : on lit room.name","g")})}},
 {t:"4. Un ref pour une valeur affichée",
  x:`<p>Modifier <code>sentRef.current</code> ne provoque <b>aucun rendu</b>. La valeur augmente en mémoire, l'écran reste à 0.</p><p>Une seule question pour choisir : <b>l'écran doit-il changer</b> quand la valeur change ? Oui : <code>useState</code>. Non : <code>useRef</code>.</p>`,
  code:`?const sentRef = useRef(0);
?<button onClick={() => (sentRef.current += 1)}>

!const [sentCount, setSentCount] = useState(0);
!<button onClick={() => setSentCount((n) => n + 1)}>`,
  run(){setN(2,0);mem("sentRef.current = 0");
   at(500,()=>{press();mem("sentRef.current = 1");log("Clic : sentRef.current = 1, aucun rendu","k")});
   at(1200,()=>{press();mem("sentRef.current = 2");bad("h-sent");log("Clic : sentRef.current = 2, l'écran affiche 0","k")});
   at(2700,()=>{$("h-sent").textContent="2";good("h-sent");mem("sentCount = 2 (state)");log("Corrigé : useState, chaque clic re-rend","g")})}},
 {t:"5. Mémoïser la fonction au lieu du résultat",
  x:`<p><code>useCallback</code> garde la même <b>fonction</b> d'un rendu à l'autre. Mais on l'<b>appelle</b> pendant le rendu : le calcul coûteux est refait à chaque fois.</p><p>On mémoïse ce qu'on transmet. Ici, on n'a pas besoin de la fonction, mais de son <b>résultat</b> : <code>useMemo</code>.</p>`,
  code:`?const estimate = useCallback((p) => estimateCompletion(p), []);
?<p>Fin estimée : {estimate(room.puzzles)} min</p>

!const estimatedMinutes = useMemo(
!  () => estimateCompletion(room.puzzles), [room.puzzles]);`,
  w:`Mesuré au jour 2 sur 20 salles : 25 calculs avec la variante <code>useCallback</code>, 20 avec <code>useMemo</code>. Dans le test 5 du défi : 3 rendus avec les mêmes énigmes, 1 seul calcul attendu.`,
  run(){setN(1,0);estimates=0;
   [0,1,2].forEach((k)=>at(300+k*650,()=>{estimates++;setN(1,estimates);log(`Rendu ${k+1} (mêmes énigmes) : estimateCompletion recalculé`,"k")}));
   at(2600,()=>{setN(1,1);log("Corrigé : useMemo, 1 seul calcul pour les 3 rendus","g")})}},
 {t:"Ce qu'un outil voit",
  x:`<p>Sur ces cinq problèmes, oxlint (configuration d'Argus) en signale <b>un</b> : la dépendance oubliée, et seulement en <b>avertissement</b>. Les quatre autres sont du code valide : il faut un test, une mesure ou une relecture.</p><p>Deux réflexes : passer <code>exhaustive-deps</code> en erreur, et écrire le test qui révèle le reste. C'est ce que font les cinq tests du défi 3.</p>`,
  code:`$ npx oxlint src/expert/hooks
warning react-hooks(exhaustive-deps): React Hook useEffect
  has a missing dependency: 'room.name'

// .oxlintrc.json
!"rules": { "react-hooks/exhaustive-deps": "error" }`,
  run(){log("Problèmes dans le composant : 5");at(500,()=>log("Vus par oxlint : 1, en avertissement","k"));at(1000,()=>log("Vus seulement par un test ou une mesure : 4"))},
  w:`Point de départ du défi 4 : un relecteur IA fait-il mieux que l'outil ? Vous connaissez les cinq réponses, vous pourrez le noter.`},
 {t:"À retenir",
  x:`<p><b>Une valeur calculable</b> se calcule pendant le rendu, <code>useMemo</code> si c'est coûteux.</p><p><b>Une prop</b> se lit, elle ne se copie pas.</p><p><b>L'écran doit suivre</b> : <code>useState</code> ; sinon <code>useRef</code>.</p><p><b>On mémoïse ce qu'on transmet</b> : la fonction (<code>useCallback</code>) ou le résultat (<code>useMemo</code>).</p><p><b>Un effet</b> synchronise avec l'extérieur, avec toutes ses dépendances.</p>`,
  code:`export function RoomInsights({ room }: RoomInsightsProps) {
  const solvedCount = room.puzzles.filter(isSolved).length;
  useEffect(() => { document.title = \`\${room.name} · Argus\` }, [room.name]);
  const estimatedMinutes = useMemo(
    () => estimateCompletion(room.puzzles), [room.puzzles]);
  const [sentCount, setSentCount] = useState(0);
  // room.name se lit directement dans le JSX
}`,
  run(){setN(0,1);setN(1,1);setN(2,0);["h-name","h-solved","h-est","h-sent","h-tab"].forEach(good);log("Version corrigée : 1 commit au montage, 1 calcul, 0 valeur fausse","g")},
  w:`Les chiffres de la version corrigée : 1 commit au montage, 1 calcul d'estimation, 0 valeur fausse à l'écran. Les cinq tests du défi 3 passent.`}
];
"""
build("hooks.html",
  TITLE="Hooks pas à pas",
  SEARCH="Leçon animée pas à pas sur le choix des hooks React (useState, useMemo, useCallback, useRef, useEffect), appliquée au composant RoomInsights de la console Argus. Cinq hooks mal choisis, chacun montré avec son symptôme à l'écran puis sa correction, et ce qu'un outil de lint en voit. Cours interactif sur fond sombre.",
  H1="Hooks pas à pas", LEAD="Cinq hooks mal choisis dans un composant qui a l'air juste : pour chacun, le symptôme à l'écran, puis la correction. Quel hook pour quel besoin, et ce qu'un outil en voit.",
  N0="commits (rendus validés)", N1="calculs d'estimation", N2="valeurs fausses à l'écran",
  CSS=CSS, STAGE=STAGE, STEPS=STEPS)
