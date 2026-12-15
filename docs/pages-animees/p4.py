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
"""
BEFORE = r'''import React, { useEffect, useState } from "react";

export default function roomSummary(props: any) {
  const [room, setRoom] = useState<any>(null);
  const [solved, setSolved] = useState(0);

  useEffect(() => {
    fetch(`/api/rooms/${props.id}`).then((r) => r.json()).then(setRoom);
  }, []);

  useEffect(() => {
    if (room) setSolved(room.puzzles.filter((p: any) => p.status === "solved").length);
  }, [room]);

  function click() {
    props.select(props.id);
  }

  if (!room) return <div>...</div>;
  return (
    <div onClick={click}>
      <h3>{room.name}</h3>
      <p>{solved}/{room.puzzles.length}</p>
    </div>
  );
}'''
import html
lines = BEFORE.split("\n")
STAGE = '<div class="file"><div class="fn" id="fname">roomSummary.tsx, à relire</div><ol id="file">' + "".join(f"<li>{html.escape(l) or ' '}</li>" for l in lines) + '</ol></div>\n<div class="tags" id="tags"><span class="tag" id="t1">nommage</span><span class="tag" id="t2">props</span><span class="tag" id="t3">données serveur</span><span class="tag" id="t4">state dérivé</span><span class="tag" id="t5">événements</span><span class="tag" id="t6">accessibilité</span></div>'
STEPS = r"""
const T=["t1","t2","t3","t4","t5","t6"];
const LI=()=>[...document.querySelectorAll("#file li")];
const BEFORE_HTML=$("file").innerHTML;
const AFTER=`import { useRoomQuery } from "../api/rooms";

interface RoomSummaryProps {
  roomId: string;
  onSelect: (id: string) => void;
}

export function RoomSummary({ roomId, onSelect }: RoomSummaryProps) {
  const { data: room, isError } = useRoomQuery(roomId);

  if (!room) {
    return isError ? <p role="alert">Salle introuvable.</p> : <p role="status">Chargement…</p>;
  }

  const solved = room.puzzles.filter((p) => p.status === "solved").length;

  function handleClick() {
    onSelect(roomId);
  }

  return (
    <button type="button" className="room-summary" onClick={handleClick}>
      <h3>{room.name}</h3>
      <p>{solved}/{room.puzzles.length}</p>
    </button>
  );
}`.split("\n");
function reset(){
  $("file").innerHTML=BEFORE_HTML;$("fname").textContent="roomSummary.tsx, à relire";
  LI().forEach((l)=>l.className="");T.forEach((t)=>$(t).className="tag");
}
function showAfter(){
  $("file").innerHTML=AFTER.map((l)=>`<li class="fixed">${esc(l)||" "}</li>`).join("");
  $("fname").textContent="RoomSummary.tsx, relu et corrigé";
}
function focus(lines,tag,done){
  LI().forEach((l,k)=>{l.className=lines.includes(k+1)?"hl":"dim"});
  done.forEach((t)=>$(t).classList.add("tool"));
  if(tag)$(tag).classList.add("on");
}
function tally(found,tool){setN(0,found);setN(1,tool);setN(2,LI().length)}
const S=[
 {t:"Un composant à relire",
  x:`<p>Ce composant fonctionne. Il affiche le nom d'une salle et ses énigmes résolues, et il se sélectionne au clic.</p><p>Il enfreint pourtant six conventions courantes d'un projet React. On les prend une par une, avec la même question à chaque fois : <b>un outil pourrait-il le vérifier à ma place ?</b></p>`,
  run(){tally(0,0)}},
 {t:"Nommage et export",
  x:`<p>Un composant s'écrit en <b>PascalCase</b>, dans un fichier qui porte son nom : <code>RoomSummary.tsx</code>. Un hook commence par <code>use</code>.</p><p>Préférez l'<b>export nommé</b> : renommer le composant renomme ses imports, et l'éditeur les retrouve. Exception d'Argus : les vues chargées par <code>lazy</code>, qui attend un export par défaut.</p>`,
  code:`!export function RoomSummary({ roomId, onSelect }: RoomSummaryProps) {`,
  w:`Vérifiable par un outil : oui, indirectement. La règle <code>react/rules-of-hooks</code>, déjà active dans Argus, refuse d'appeler <code>useState</code> dans une fonction dont le nom commence par une minuscule. Le nom du fichier et l'export nommé restent une affaire de relecture.`,
  run(){focus([3],"t1",[]);tally(1,1)}},
 {t:"Des props typées, sans any",
  x:`<p><code>props: any</code> désactive TypeScript pour tout le composant : <code>props.selct</code> compilerait. Une <code>interface</code> locale documente le contrat, et la déstructuration le rend lisible.</p><p>Inutile d'écrire <code>React.FC</code> : un type de retour déduit suffit.</p>`,
  code:`!interface RoomSummaryProps {
!  roomId: string;
!  onSelect: (id: string) => void;
!}`,
  w:`Vérifiable par un outil : oui. La règle oxlint <code>typescript/no-explicit-any</code> le signale.`,
  run(){focus([3,4,12],"t2",["t1"]);tally(2,2)}},
 {t:"Les données serveur passent par la couche de requêtes",
  x:`<p><code>fetch</code> dans un <code>useEffect</code> : pas d'état de chargement ni d'erreur, pas d'annulation, pas de cache, et un tableau de dépendances vide qui ignore un changement de <code>id</code>.</p><p>Dans Argus, c'est le travail de TanStack Query : <code>useRoomQuery(roomId)</code>, défini une seule fois dans <code>src/api/rooms.ts</code>.</p>`,
  code:`!const { data: room, isError } = useRoomQuery(roomId);`,
  w:`Vérifiable par un outil : la dépendance oubliée, oui (<code>react/exhaustive-deps</code> dans oxlint). « Pas de fetch dans un composant », non : c'est une décision d'équipe, à écrire dans le CLAUDE.md et à relire.`,
  run(){focus([4,7,8,9],"t3",["t1","t2"]);tally(3,3)}},
 {t:"Pas de state dérivé",
  x:`<p><code>solved</code> se calcule à partir de <code>room</code>. Le stocker dans un state synchronisé par un effet ajoute un rendu de plus, et un instant où les deux valeurs ne sont pas d'accord.</p><p>Ce qui se calcule se calcule <b>pendant le rendu</b>. S'il est coûteux : <code>useMemo</code>, ou le compiler.</p>`,
  code:`!const solved = room.puzzles.filter((p) => p.status === "solved").length;`,
  w:`Vérifiable par un outil : pas de façon fiable. C'est un des points à chercher en relecture, avec « un effet pour réagir à un clic » (le code va dans le gestionnaire).`,
  run(){focus([5,11,12,13],"t4",["t1","t2","t3"]);tally(4,3)}},
 {t:"Événements : handleX dedans, onX dehors",
  x:`<p>La convention de React : la prop s'appelle <code>onSelect</code> (« quand on sélectionne »), le gestionnaire local <code>handleClick</code> (« ce que je fais »). On lit tout de suite qui décide quoi.</p>`,
  code:`!function handleClick() {
!  onSelect(roomId);
!}`,
  w:`Vérifiable par un outil : non, c'est une convention de nommage. Elle se relit, et l'assistant la suit si elle est visible dans le code existant.`,
  run(){focus([15,16,17],"t5",["t1","t2","t3","t4"]);tally(5,3)}},
 {t:"Un élément cliquable est un bouton",
  x:`<p>Un <code>&lt;div onClick&gt;</code> ne reçoit pas le focus au clavier, ne réagit pas à Entrée, et n'est pas annoncé comme cliquable. Un <code>&lt;button type="button"&gt;</code> fait tout cela sans une ligne de plus.</p><p>Même logique pour le chargement : <code>role="status"</code> annonce « Chargement… » aux lecteurs d'écran. Et les tests qui cherchent <code>getByRole("button")</code> trouvent enfin l'élément.</p>`,
  code:`!<button type="button" className="room-summary" onClick={handleClick}>`,
  w:`Vérifiable par un outil : oui. Avec le plugin <code>jsx-a11y</code> d'oxlint, les règles <code>click-events-have-key-events</code> et <code>no-static-element-interactions</code> le signalent.`,
  run(){focus([19,21],"t6",["t1","t2","t3","t4","t5"]);tally(6,4)}},
 {t:"La version relue",
  x:`<p>À gauche, le composant corrigé : six écarts levés. Quatre d'entre eux auraient pu être signalés par un outil avant toute relecture (vérifié avec oxlint sur la version d'origine : 10 erreurs ; 0 sur la version corrigée).</p><p>C'est la conclusion à tirer pour la code review de 15h30 : <b>ce qu'un outil peut vérifier, on le confie à l'outil</b>, et la relecture humaine garde les questions de conception.</p>`,
  code:`// .oxlintrc.json : les règles qui auraient relevé 4 écarts sur 6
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
  w:`Les deux écarts restants, state dérivé et nommage des gestionnaires, relèvent de la relecture : c'est là que la code review humaine apporte le plus.`,
  run(){showAfter();T.forEach((t)=>$(t).classList.add("tool"));setN(0,6);setN(1,4);setN(2,AFTER.length)}}];
"""
build("conventions.html",
  TITLE="Conventions pas à pas",
  SEARCH="Leçon animée pas à pas sur les bonnes pratiques et conventions React : un composant de la console Argus est relu ligne par ligne, avec six écarts courants (nommage, props typées, données serveur, state dérivé, événements, accessibilité) et, pour chacun, la question de savoir si un outil comme oxlint ou TypeScript peut le vérifier. Grille de relecture interactive.",
  H1="Conventions pas à pas", LEAD="Un composant qui fonctionne, relu ligne par ligne : six conventions d'un projet React, et pour chacune, la vraie question de la code review. Un outil pourrait-il le vérifier à ma place ?",
  N0="écarts relevés", N1="dont vérifiables par un outil", N2="lignes du fichier",
  CSS=CSS, STAGE=STAGE, STEPS=STEPS)
