from shell import build
CSS = r"""
.file{background:#0b0f14;border:1px solid var(--line);border-radius:10px;overflow-x:auto}
.file .fn{font:600 12.5px var(--mono);color:var(--mute);padding:8px 12px;border-bottom:1px solid var(--line)}
.file ol{margin:0;padding:8px 0;list-style:none;counter-reset:l;font:500 13px/1.6 var(--mono)}
.file li{counter-increment:l;padding:0 12px 0 0;white-space:pre;transition:background .3s,opacity .3s}
.file li::before{content:counter(l);display:inline-block;width:2.6em;text-align:right;padding-right:10px;color:#484f58}
.file li.hl{background:rgba(248,81,73,.16);box-shadow:inset 3px 0 var(--rd)}
.file li.dim{opacity:.45}
.file li.fixed{background:rgba(63,185,80,.12);box-shadow:inset 3px 0 var(--gr)}
.tags{display:flex;flex-wrap:wrap;gap:6px}
.tag{font:600 12px var(--mono);border:1px solid var(--line);border-radius:999px;padding:3px 9px;color:var(--mute)}
.tag.on{border-color:var(--or);color:var(--or)}
.tag.tool{border-color:var(--gr);color:var(--gr)}
.tags[hidden]{display:none}
.tag.seen{border-color:#6e7681;color:var(--ink)}
.legend{font-size:12.5px;color:var(--mute)}
.legend i{display:inline-block;width:9px;height:9px;border-radius:50%;margin:0 4px 0 10px;vertical-align:middle}
.part{font:700 12px var(--mono);color:var(--bl)}
"""
STAGE = r"""
<div class="part" id="part">Partie 1 sur 2 : relire</div>
<div class="file"><div class="fn" id="fname"></div><ol id="file"></ol></div>
<div class="tags" id="tagsA"><span class="tag" id="t1">nommage</span><span class="tag" id="t2">props</span><span class="tag" id="t3">données serveur</span><span class="tag" id="t4">state dérivé</span><span class="tag" id="t5">événements</span><span class="tag" id="t6">accessibilité</span></div>
<div class="tags" id="tagsB" hidden><span class="tag" id="u1">composant imbriqué</span><span class="tag" id="u2">clé d'index</span><span class="tag" id="u3">booléens</span><span class="tag" id="u4">effet de remise à zéro</span><span class="tag" id="u5">contexte</span><span class="tag" id="u6">secret</span></div>
<div class="legend"><i style="background:var(--gr)"></i>vérifiable par un outil<i style="background:#6e7681"></i>à relire<i style="background:var(--or)"></i>écart en cours</div>
"""
STEPS = r"""
const FILES={
  a:{name:"roomSummary.tsx, à relire",src:"import React, { useEffect, useState } from \"react\";\n\nexport default function roomSummary(props: any) {\n  const [room, setRoom] = useState<any>(null);\n  const [solved, setSolved] = useState(0);\n\n  useEffect(() => {\n    fetch(`/api/rooms/${props.id}`).then((r) => r.json()).then(setRoom);\n  }, []);\n\n  useEffect(() => {\n    if (room) setSolved(room.puzzles.filter((p: any) => p.status === \"solved\").length);\n  }, [room]);\n\n  function click() {\n    props.select(props.id);\n  }\n\n  if (!room) return <div>...</div>;\n  return (\n    <div onClick={click}>\n      <h3>{room.name}</h3>\n      <p>{solved}/{room.puzzles.length}</p>\n    </div>\n  );\n}",cls:""},
  a2:{name:"RoomSummary.tsx, relu et corrigé",src:"import { useRoomQuery } from \"../api/rooms\";\n\ninterface RoomSummaryProps {\n  roomId: string;\n  onSelect: (id: string) => void;\n}\n\nexport function RoomSummary({ roomId, onSelect }: RoomSummaryProps) {\n  const { data: room, isError } = useRoomQuery(roomId);\n\n  if (!room) {\n    return isError ? <p role=\"alert\">Salle introuvable.</p> : <p role=\"status\">Chargement…</p>;\n  }\n\n  const solved = room.puzzles.filter((p) => p.status === \"solved\").length;\n\n  function handleClick() {\n    onSelect(roomId);\n  }\n\n  return (\n    <button type=\"button\" className=\"room-summary\" onClick={handleClick}>\n      <h3>{room.name}</h3>\n      <p>{solved}/{room.puzzles.length}</p>\n    </button>\n  );\n}",cls:"fixed"},
  b:{name:"RoomBoard.tsx, à concevoir mieux",src:"import { createContext, useEffect, useState } from \"react\";\nimport type { Room } from \"../types\";\n\nexport const ConsoleContext = createContext<any>(null);\n\ninterface RoomBoardProps {\n  rooms: Room[];\n  roomId: string;\n  compact?: boolean;\n  detailed?: boolean;\n}\n\nexport function RoomBoard({ rooms, roomId, compact, detailed }: RoomBoardProps) {\n  const [note, setNote] = useState(\"\");\n\n  useEffect(() => {\n    setNote(\"\");\n  }, [roomId]);\n\n  function Row({ room }: { room: Room }) {\n    return <li className={compact ? \"row--compact\" : detailed ? \"row--detailed\" : \"\"}>{room.name}</li>;\n  }\n\n  return (\n    <ConsoleContext value={{ rooms, roomId, now: Date.now() }}>\n      <textarea value={note} onChange={(e) => setNote(e.target.value)} />\n      <ul>\n        {rooms.map((room, i) => <Row key={i} room={room} />)}\n      </ul>\n      <p>Clé API : {import.meta.env.VITE_API_KEY}</p>\n    </ConsoleContext>\n  );\n}",cls:""},
  b2:{name:"RoomBoard.tsx, repensé",src:"import { useMemo, useState } from \"react\";\nimport type { Room } from \"../types\";\nimport { ConsoleContext } from \"./ConsoleContext\";\n\ninterface RoomBoardProps {\n  rooms: Room[];\n  roomId: string;\n  variant?: \"compact\" | \"detailed\";\n}\n\n// Le parent écrit <RoomBoard key={roomId} … /> : changer de salle repart de zéro.\nexport function RoomBoard({ rooms, roomId, variant }: RoomBoardProps) {\n  const [note, setNote] = useState(\"\");\n  const value = useMemo(() => ({ rooms, roomId }), [rooms, roomId]);\n\n  return (\n    <ConsoleContext value={value}>\n      <label>\n        Note de session\n        <textarea value={note} onChange={(e) => setNote(e.target.value)} />\n      </label>\n      <ul>\n        {rooms.map((room) => (\n          <Row key={room.id} room={room} variant={variant} />\n        ))}\n      </ul>\n    </ConsoleContext>\n  );\n}\n\nfunction Row({ room, variant }: { room: Room; variant?: RoomBoardProps[\"variant\"] }) {\n  return <li className={variant ? `row--${variant}` : undefined}>{room.name}</li>;\n}\n",cls:"fixed"}
};
const TA=["t1","t2","t3","t4","t5","t6"],TB=["u1","u2","u3","u4","u5","u6"];
const LI=()=>[...document.querySelectorAll("#file li")];
function load(k){
  const f=FILES[k];
  $("file").innerHTML=f.src.split("\n").map((l)=>`<li${f.cls?` class="${f.cls}"`:""}>${esc(l)||" "}</li>`).join("");
  $("fname").textContent=f.name;
  const partB=k[0]==="b";
  $("tagsA").hidden=partB;$("tagsB").hidden=!partB;
  $("part").textContent=partB?"Partie 2 sur 2 : concevoir mieux":"Partie 1 sur 2 : relire";
}
function reset(){
  load(S[cur].f);
  [...TA,...TB].forEach((t)=>$(t).className="tag");
}
function mark(tool,seen=[]){tool.forEach((t)=>$(t).classList.add("tool"));seen.forEach((t)=>$(t).classList.add("seen"))}
function focus(lines,tag,done,seen=[]){
  LI().forEach((l,k)=>{l.className=lines.includes(k+1)?"hl":"dim"});
  mark(done,seen);
  if(tag)$(tag).classList.add("on");
}
function tally(found,tool){setN(0,found);setN(1,tool);setN(2,LI().length)}
const S=[
 {f:"a",t:"Un composant à relire",
  x:`<p>Ce composant fonctionne. Il affiche le nom d'une salle et ses énigmes résolues, et il se sélectionne au clic.</p><p>Il enfreint pourtant six conventions courantes. On les prend une par une, avec la même question : <b>un outil pourrait-il le vérifier à ma place ?</b> La partie 2 passera ensuite à la conception : des erreurs que le code « qui marche » cache mieux.</p>`,
  run(){tally(0,0)}},
 {f:"a",t:"Nommage et export",
  x:`<p>Un composant s'écrit en <b>PascalCase</b>, dans un fichier qui porte son nom : <code>RoomSummary.tsx</code>. Un hook commence par <code>use</code>.</p><p>Préférez l'<b>export nommé</b> : renommer le composant renomme ses imports. Exception d'Argus : les vues chargées par <code>lazy</code>, qui attend un export par défaut.</p>`,
  code:`!export function RoomSummary({ roomId, onSelect }: RoomSummaryProps) {`,
  w:`Vérifiable par un outil : oui, indirectement. <code>react/rules-of-hooks</code>, déjà actif dans Argus, refuse d'appeler <code>useState</code> dans une fonction dont le nom commence par une minuscule. Le nom du fichier et l'export nommé restent une affaire de relecture.`,
  run(){focus([3],"t1",[]);tally(1,1)}},
 {f:"a",t:"Des props typées, sans any",
  x:`<p><code>props: any</code> désactive TypeScript pour tout le composant : <code>props.selct</code> compilerait. Une <code>interface</code> locale documente le contrat, et la déstructuration le rend lisible.</p><p>Inutile d'écrire <code>React.FC</code> : un type de retour déduit suffit.</p>`,
  code:`!interface RoomSummaryProps {
!  roomId: string;
!  onSelect: (id: string) => void;
!}`,
  w:`Vérifiable par un outil : oui. <code>typescript/no-explicit-any</code> le signale.`,
  run(){focus([3,4,12],"t2",["t1"]);tally(2,2)}},
 {f:"a",t:"Les données serveur passent par la couche de requêtes",
  x:`<p><code>fetch</code> dans un <code>useEffect</code> : pas d'état de chargement ni d'erreur, pas d'annulation, pas de cache, et un tableau de dépendances vide qui ignore un changement de <code>id</code>.</p><p>Dans Argus, c'est le travail de TanStack Query : <code>useRoomQuery(roomId)</code>, défini une seule fois dans <code>src/api/rooms.ts</code>.</p>`,
  code:`!const { data: room, isError } = useRoomQuery(roomId);`,
  w:`Vérifiable par un outil : la dépendance oubliée, oui (<code>react/exhaustive-deps</code>). « Pas de fetch dans un composant », non : c'est une décision d'équipe, à écrire dans le CLAUDE.md et à relire.`,
  run(){focus([4,7,8,9],"t3",["t1","t2"]);tally(3,3)}},
 {f:"a",t:"Pas de state dérivé",
  x:`<p><code>solved</code> se calcule à partir de <code>room</code>. Le stocker dans un state synchronisé par un effet ajoute un rendu, et un instant où les deux valeurs ne sont pas d'accord.</p><p>Ce qui se calcule se calcule <b>pendant le rendu</b>. S'il est coûteux : <code>useMemo</code>, ou le compiler.</p>`,
  code:`!const solved = room.puzzles.filter((p) => p.status === "solved").length;`,
  w:`Vérifiable par un outil : pas avec la configuration d'Argus. C'est un des points à chercher en relecture.`,
  run(){focus([5,11,12,13],"t4",["t1","t2","t3"]);tally(4,3)}},
 {f:"a",t:"Événements : handleX dedans, onX dehors",
  x:`<p>La prop s'appelle <code>onSelect</code> (« quand on sélectionne »), le gestionnaire local <code>handleClick</code> (« ce que je fais »). On lit tout de suite qui décide quoi.</p>`,
  code:`!function handleClick() {
!  onSelect(roomId);
!}`,
  w:`Vérifiable par un outil : non, c'est une convention de nommage. Elle se relit, et un assistant de code la suit si elle est visible dans le code existant.`,
  run(){focus([15,16,17],"t5",["t1","t2","t3"],["t4"]);tally(5,3)}},
 {f:"a",t:"Un élément cliquable est un bouton",
  x:`<p>Un <code>&lt;div onClick&gt;</code> ne reçoit pas le focus au clavier, ne réagit pas à Entrée, et n'est pas annoncé comme cliquable. Un <code>&lt;button type="button"&gt;</code> fait tout cela sans une ligne de plus.</p><p>Même logique pour le chargement : <code>role="status"</code> l'annonce aux lecteurs d'écran. Et <code>getByRole("button")</code> trouve enfin l'élément dans les tests.</p>`,
  code:`!<button type="button" className="room-summary" onClick={handleClick}>`,
  w:`Vérifiable par un outil : oui. Plugin <code>jsx-a11y</code>, règles <code>click-events-have-key-events</code> et <code>no-static-element-interactions</code>.`,
  run(){focus([19,21],"t6",["t1","t2","t3"],["t4","t5"]);tally(6,4)}},
 {f:"a2",t:"Partie 1 relue",
  x:`<p>À gauche, le composant corrigé. Six écarts, dont quatre signalés par un outil avant toute relecture : oxlint relève 10 erreurs sur la version d'origine, 0 sur la version corrigée.</p><p>Ces écarts-là sont visibles. La partie 2 s'attaque à ceux qui se cachent dans du code qui fonctionne.</p>`,
  code:`// .oxlintrc.json : les règles de la partie 1
{
  "plugins": ["react", "typescript", "jsx-a11y"],
  "rules": {
!    "react/rules-of-hooks": "error",
!    "react/exhaustive-deps": "error",
!    "typescript/no-explicit-any": "error",
!    "jsx-a11y/click-events-have-key-events": "error",
!    "jsx-a11y/no-static-element-interactions": "error"
  }
}`,
  run(){mark(["t1","t2","t3","t6"],["t4","t5"]);tally(6,4)}},
 {f:"b",t:"Partie 2 : un composant qui marche, mal conçu",
  x:`<p><code>RoomBoard</code> affiche la liste des salles, une note de session, et partage des données par un contexte. À l'écran, tout va bien.</p><p>Six défauts de conception s'y cachent. Ils ne se voient pas à la lecture rapide : ils se révèlent quand on tape une note, qu'on supprime une salle ou qu'on ouvre le bundle.</p>`,
  run(){tally(0,0)}},
 {f:"b",t:"Un composant défini dans un composant",
  x:`<p><code>Row</code> est déclaré <b>pendant le rendu</b> de <code>RoomBoard</code> : à chaque rendu, c'est un nouveau type de composant. React démonte l'ancien et monte le nouveau : <b>son state est perdu</b>, ses effets rejoués, son DOM recréé.</p><p>Vérifié par un test : un compteur interne repasse à 0 dès que le parent re-rend. Ici, chaque frappe dans la note recrée toute la liste.</p>`,
  code:`!function Row({ room, variant }: RowProps) {   // au niveau du module
!  return <li className={variant ? \`row--\${variant}\` : undefined}>{room.name}</li>;
!}`,
  w:`Vérifiable par un outil : oui. <code>react/no-unstable-nested-components</code> (oxlint) : « Do not define components during render ».`,
  run(){focus([20,21,22,28],"u1",[]);tally(1,1)}},
 {f:"b",t:"Une clé d'index",
  x:`<p><code>key={i}</code> dit à React : « l'élément 0 reste l'élément 0 ». Si on retire la première salle, React croit que c'est la <b>dernière</b> qui a disparu, et réattribue le state des lignes à la mauvaise salle.</p><p>Vérifié par un test : une note saisie pour la salle A se retrouve sur la salle B après suppression de A. Une clé stable (<code>room.id</code>) garde chaque state avec son élément.</p>`,
  code:`!{rooms.map((room) => <Row key={room.id} room={room} />)}`,
  w:`Vérifiable par un outil : oui. <code>react/no-array-index-key</code>. L'index reste acceptable pour une liste statique, jamais triée ni filtrée.`,
  run(){focus([28],"u2",["u1"]);tally(2,2)}},
 {f:"b",t:"Des booléens qui s'excluent",
  x:`<p><code>compact</code> et <code>detailed</code> peuvent être vrais en même temps : que doit afficher le composant ? Le code tranche en silence, par l'ordre d'un ternaire.</p><p>Une <b>union</b> rend l'état incohérent impossible à écrire : <code>variant?: "compact" | "detailed"</code>. Même idée pour <code>isLoading</code> + <code>isError</code> + <code>data</code> : une union discriminée, comme le <code>status</code> de TanStack Query.</p>`,
  code:`interface RoomBoardProps {
  rooms: Room[];
  roomId: string;
!  variant?: "compact" | "detailed";
}`,
  w:`Vérifiable par un outil : pas l'oubli, mais une fois l'union écrite, TypeScript refuse toute valeur hors liste. La conception crée la vérification.`,
  run(){focus([9,10,21],"u3",["u1","u2"]);tally(3,2)}},
 {f:"b",t:"Un effet pour remettre à zéro",
  x:`<p>L'effet vide la note quand <code>roomId</code> change. Mais il s'exécute <b>après</b> l'affichage : pendant un rendu, la note de l'ancienne salle s'affiche sur la nouvelle. Et chaque state ajouté devra être remis à zéro à la main.</p><p>React a un outil pour ça : la <b>clé</b>. Une clé différente, c'est un autre composant, tout son state repart de zéro. Argus le fait déjà avec <code>&lt;RoomDetail key={selectedRoomId} /&gt;</code>.</p>`,
  code:`// Dans le parent : changer de salle remonte RoomBoard
!<RoomBoard key={roomId} rooms={rooms} roomId={roomId} />`,
  w:`Vérifiable par un outil : pas avec la configuration d'Argus. À chercher en relecture : un effet dont le seul travail est d'appeler un <code>setState</code>.`,
  run(){focus([14,16,17,18],"u4",["u1","u2"],["u3"]);tally(4,2)}},
 {f:"b",t:"Un contexte trop large et instable",
  x:`<p>Trois défauts en une ligne : <code>any</code> pour le type, un objet <b>reconstruit à chaque rendu</b> (tous les consommateurs re-rendent), et <code>now: Date.now()</code>, une valeur qui change à <b>chaque</b> rendu par nature.</p><p>On type la valeur, on la stabilise avec <code>useMemo</code>, et on sort ce qui change tout le temps : un contexte transporte ce qui change rarement. Le contexte vit dans son propre fichier.</p>`,
  code:`// ConsoleContext.ts
!export const ConsoleContext = createContext<ConsoleContextValue | null>(null);

// RoomBoard.tsx
!const value = useMemo(() => ({ rooms, roomId }), [rooms, roomId]);`,
  w:`Vérifiable par un outil : oui. <code>react/jsx-no-constructed-context-values</code>, <code>typescript/no-explicit-any</code>, et <code>react/only-export-components</code> qui demande de sortir le contexte du fichier de composant.`,
  run(){focus([4,25],"u5",["u1","u2"],["u3","u4"]);tally(5,3)}},
 {f:"b",t:"Un secret dans le bundle",
  x:`<p>Avec Vite, toute variable d'environnement préfixée <code>VITE_</code> est <b>écrite dans le code envoyé au navigateur</b>. N'importe quel visiteur la lit dans l'onglet Sources.</p><p>Une clé d'API secrète reste côté serveur : le client appelle votre API, qui appelle le service tiers.</p>`,
  code:`?<p>Clé API : {import.meta.env.VITE_API_KEY}</p>

// Côté client : seulement des valeurs publiques
!const apiUrl = import.meta.env.VITE_API_URL;`,
  w:`Vérifiable par un outil : pas par le lint. Un scanner de secrets en CI peut repérer une clé dans le code ou dans le build ; la règle « rien de secret dans <code>VITE_</code> » se relit.`,
  run(){focus([30],"u6",["u1","u2","u5"],["u3","u4"]);tally(6,3)}},
 {f:"b2",t:"Partie 2 repensée",
  x:`<p>À gauche, <code>RoomBoard</code> repensé : <code>Row</code> au niveau du module, clé stable, union <code>variant</code>, remise à zéro par <code>key</code> côté parent, contexte typé, stable et dans son fichier, aucun secret. Un label pour la note, au passage.</p><p>Vérifié : la version d'origine déclenche 4 erreurs et 1 avertissement oxlint, la version repensée aucun, et elle passe <code>tsc</code> strict.</p>`,
  code:`// À ajouter à la configuration de la partie 1
!"react/no-unstable-nested-components": "error",
!"react/no-array-index-key": "error",
!"react/jsx-no-constructed-context-values": "error"`,
  run(){mark(["u1","u2","u5"],["u3","u4","u6"]);tally(6,3)}},
 {f:"b2",t:"À retenir",
  x:`<p><b>Douze écarts, dont sept vérifiables par un outil.</b> Configurez-les une fois : ils ne reviendront plus en code review.</p><p>Les cinq autres sont des questions de conception : state dérivé, remise à zéro, booléens qui s'excluent, nommage des gestionnaires, secrets. C'est là que la relecture humaine apporte le plus.</p><p>Pour aller plus loin : fiches 72 à 77 (conventions, organisation, conception de composants, state et effets, TypeScript, robustesse).</p>`,
  w:`Pour la code review de 15h30 : trois écarts chez un autre stagiaire, avec la ligne, la correction, et la réponse à « un outil pourrait-il le vérifier ? ».`,
  run(){mark(["u1","u2","u5"],["u3","u4","u6"]);setN(0,12);setN(1,7);setN(2,LI().length)}}
];
"""
build("conventions.html",
  TITLE="Conventions pas à pas",
  SEARCH="Leçon animée pas à pas sur les conventions et bonnes pratiques React avancées, appliquée à la console Argus. Partie 1 : un composant relu ligne par ligne (nommage, props typées, données serveur, state dérivé, événements, accessibilité). Partie 2 : un composant qui marche mais mal conçu (composant imbriqué, clé d'index, booléens qui s'excluent, effet de remise à zéro, contexte instable, secret dans le bundle). Pour chaque écart, ce qu'un outil comme oxlint peut vérifier.",
  H1="Conventions pas à pas", LEAD="Deux composants qui fonctionnent, relus ligne par ligne : d'abord six écarts visibles, puis six défauts de conception qui se cachent dans du code qui marche. Pour chacun, la vraie question de la code review : un outil pourrait-il le vérifier à ma place ?",
  N0="écarts relevés", N1="dont vérifiables par un outil", N2="lignes du fichier",
  CSS=CSS, STAGE=STAGE, STEPS=STEPS)
