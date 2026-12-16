from shell import build
CSS = r"""
.loop{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:12px}
@media(max-width:520px){.loop{grid-template-columns:minmax(0,1fr)}}
.rules{display:grid;gap:8px;align-content:start}
.rule{border:1px dashed var(--line);border-radius:10px;padding:8px 10px;font-size:13.5px;color:var(--mute);transition:border-color .3s,color .3s}
.rule b{display:block;font:700 12.5px var(--mono);color:var(--ink);margin-bottom:2px}
.rule.on{border-style:solid;border-color:var(--bl);color:var(--ink)}
.term{background:#05080c;border:1px solid var(--line);border-radius:10px;padding:10px 12px;font:500 12.5px/1.55 var(--mono);min-height:7.5em;white-space:pre-wrap;color:#c9d1d9}
.term .g{color:var(--gr)}.term .r{color:var(--rd)}.term .m{color:var(--mute)}
.badge{display:inline-block;font:700 11px var(--mono);border-radius:999px;padding:1px 7px;margin-left:6px;background:#21262d;color:var(--mute)}
"""
STAGE = r"""
<div class="loop">
  <div class="flow">
    <div class="node" id="a0">Vous : la demande<small id="a0s">ce que vous voulez, et ce qu'il ne peut pas voir</small></div>
    <div class="node" id="a1">L'assistant lit le code<small>fichiers, conventions, tests existants</small></div>
    <div class="node" id="a2">Il modifie<small id="a2s">le code et les tests</small></div>
    <div class="node" id="a3">Il vérifie<small id="a3s">une commande qui répond oui ou non</small></div>
    <div class="node" id="a4">Il annonce : « c'est fini »<small id="a4s">avec ou sans preuve</small></div>
    <div class="node" id="a5">Vous jugez<small id="a5s">relecture, scénarios, pannes</small></div>
  </div>
  <div class="rules">
    <div class="lbl">Suggéré : l'assistant décide</div>
    <div class="rule" id="r1"><b>Le prompt</b>ce que vous voulez, précisément</div>
    <div class="rule" id="r2"><b>CLAUDE.md</b>commandes, décisions, pièges du dépôt</div>
    <div class="lbl">Imposé : l'outillage décide</div>
    <div class="rule" id="r3"><b>Hook Stop</b>type-check obligatoire avant de finir</div>
    <div class="rule" id="r4"><b>Règles deny, CI, revue humaine</b>ce qui ne doit jamais arriver</div>
  </div>
</div>
<div class="term" id="term" aria-label="Terminal"></div>
"""
STEPS = r"""
const A=["a0","a1","a2","a3","a4","a5"];
function reset(){nodes(A,null);["r1","r2","r3","r4"].forEach((id)=>$(id).classList.remove("on"));$("term").innerHTML="";
  $("a3s").textContent="une commande qui répond oui ou non";$("a4s").textContent="avec ou sans preuve";$("a5s").textContent="relecture, scénarios, pannes"}
function line(ms,html){at(ms,()=>{$("term").innerHTML+=html+"\n"})}
function path(seq,step=550){seq.forEach(([id,st],k)=>at(step*k,()=>{A.forEach((a)=>$(a).classList.remove("on"));const e=$(id);e.classList.remove("ok","ko","off");e.classList.add(st)}));return step*seq.length}
const S=[
 {t:"La boucle d'un assistant de code",
  x:`<p>Un assistant comme Claude Code travaille en boucle : il lit, modifie, vérifie, annonce. Il produit vite du code <b>plausible</b>.</p><p>La question de cette page n'est pas « est-il fort ? », mais <b>« comment savez-vous que c'est juste ? »</b>. Exemple suivi : le formulaire d'indice qui perd le texte quand l'envoi échoue.</p>`},
 {t:"Demande vague, aucune vérification",
  x:`<p>« Corrige le formulaire d'indice. » L'assistant lit, devine ce que vous voulez, modifie, puis s'arrête quand le travail <b>a l'air fini</b> : il n'a rien à lancer qui lui dise le contraire.</p><p>C'est vous qui découvrez le problème, plus tard. Vous êtes devenu la suite de tests.</p>`,
  code:`?> corrige le formulaire d'indice`,
  run(){setN(0,0);setN(1,0);setN(2,0);
    const d=path([["a0","on"],["a1","on"],["a2","on"],["a3","off"],["a4","on"],["a5","ko"]]);
    at(550*3,()=>{$("a3s").textContent="aucune vérification à lancer"});
    at(550*4,()=>{$("a4s").textContent="« J'ai corrigé le formulaire. »";setN(0,1)});
    at(d,()=>{nodes(["a0","a1","a2","a4"],"ok");$("a5s").textContent="le texte est toujours perdu en cas de panne"});}},
 {t:"Lui dire ce qu'il ne peut pas voir",
  x:`<p>Le symptôme, les fichiers, ce que « corrigé » veut dire, et la commande de test : il ne peut pas les deviner. Le reste (structure, conventions visibles), il le trouve en lisant.</p><p>Ce qui revient à chaque session va dans un <code>CLAUDE.md</code> court : les commandes, les décisions d'équipe, les pièges.</p>`,
  code:`!> quand l'envoi d'un indice échoue, le texte saisi est perdu.
!> regarde HintForm et RoomDetail, écris d'abord un test qui
!> reproduit le problème, puis corrige-le.

# CLAUDE.md
- Tests unitaires : npm run test:run
- E2E : npm run e2e -- --workers=1`,
  run(){$("r1").classList.add("on");at(500,()=>$("r2").classList.add("on"));path([["a0","ok"],["a1","on"]])}},
 {t:"Lui donner une vérification",
  x:`<p>Avec une commande qui répond oui ou non, l'assistant <b>ferme la boucle lui-même</b> : il modifie, lance, lit l'échec, corrige, relance.</p><p>Le test écrit d'abord est rouge : il prouve que le problème existe. Puis il passe au vert.</p>`,
  code:`> … puis lance npm run test:run et continue jusqu'à ce que ce soit vert`,
  run(){setN(0,0);setN(1,0);setN(2,0);
    const seq=[["a0","ok"],["a1","ok"],["a2","on"],["a3","ko"],["a2","on"],["a3","ok"],["a4","ok"]];
    path(seq,600);
    line(1800,'<span class="m">$ npm run test:run</span>');line(2000,'<span class="r">✗ affiche l\'erreur du serveur et garde le texte saisi</span>');
    at(1800,()=>{setN(0,1);setN(1,1)});
    line(3000,'<span class="m">$ npm run test:run</span>');line(3300,'<span class="g">✓ Tests  12 passed (12)</span>');
    at(3000,()=>{setN(0,2);setN(1,2)});}},
 {t:"Lui demander des preuves",
  x:`<p>« Tous les tests passent » ne vous apprend presque rien. Demandez <b>la commande lancée et sa sortie</b> : c'est plus rapide à lire qu'à relancer, et c'est la seule trace d'une session que vous n'avez pas suivie.</p>`,
  code:`!> montre-moi les commandes que tu as lancées et leur sortie`,
  run(){setN(0,2);setN(1,3);setN(2,0);path([["a0","ok"],["a1","ok"],["a2","ok"],["a3","ok"],["a4","on"]]);
    line(300,'<span class="m">$ npm run test:run</span>');line(500,'<span class="g">✓ Tests  12 passed (12)</span>');
    line(900,'<span class="m">$ npm run type-check</span>');line(1100,'<span class="g">✓ aucune erreur</span>');
    line(1500,'<span class="m">$ npm run lint</span>');line(1700,'<span class="g">✓ 0 errors</span>');
    at(1700,()=>{setN(2,3);$("a4").classList.remove("on");$("a4").classList.add("ok");$("a4s").textContent="avec trois sorties de commande"});}},
 {t:"Suggéré ou imposé",
  x:`<p>Une ligne de <code>CLAUDE.md</code> comme « toujours lancer le type-check » est suivie <b>presque toujours</b> : c'est l'assistant qui décide si elle s'applique.</p><p>Pour ce qui ne souffre aucune exception, l'outillage l'impose : un hook <code>Stop</code> lance le type-check quand l'assistant veut s'arrêter, et le renvoie au travail s'il échoue (code de sortie 2).</p>`,
  code:`// .claude/settings.json
{
  "hooks": {
    "Stop": [{ "hooks": [
!      { "type": "command", "command": "npm run type-check --silent 1>&2 || exit 2" }
    ] }]
  },
  "permissions": { "deny": ["Read(./.env)", "Edit(./server/**)"] }
}`,
  w:`Un conseil de la documentation officielle de Claude Code : si vous ajoutez de l'emphase à une ligne de CLAUDE.md et qu'elle est encore oubliée, elle doit devenir un hook. Et l'inverse : un hook pour une simple préférence est de trop.`,
  run(){$("r3").classList.add("on");at(400,()=>$("r4").classList.add("on"));
    path([["a2","ok"],["a4","on"],["a3","ko"],["a2","on"],["a3","ok"],["a4","ok"]],600);
    line(900,'<span class="m">hook Stop : npm run type-check</span>');line(1100,'<span class="r">error TS2345 dans HintForm.tsx → retour au travail</span>');
    line(2700,'<span class="g">hook Stop : type-check OK, fin autorisée</span>');}},
 {t:"Un regard neuf pour relire",
  x:`<p>Faites relire par une session <b>qui n'a pas écrit le code</b>, et cadrez la demande : uniquement la correction, pas le style, et un <b>scénario concret</b> par problème.</p><p>Un relecteur à qui l'on demande des problèmes en trouve toujours : sans ce cadre, on corrige des détails et on empile des abstractions.</p>`,
  code:`!> relis ce diff. signale uniquement les problèmes de correction,
!> pas de style. pour chaque problème, donne un scénario concret
!> qui le déclenche.`,
  run(){path([["a4","ok"],["a5","on"]]);line(700,'<span class="m">relecture : 1 problème, avec scénario reproductible</span>');line(900,'<span class="m">style : non demandé, non signalé</span>')}},
 {t:"Ce que la vérification ne voyait pas",
  x:`<p>Histoire vraie de cette formation : la solution de référence du jour 3, écrite avec l'aide d'une IA, passait tous ses tests. Mais <code>RoomDetail</code> testait <code>isError</code> avant la donnée : après 10 s de panne réseau, l'écran de la salle était <b>remplacé par une erreur</b>, formulaire compris.</p><p>Aucun test ne simulait une panne. C'est en ajoutant ce scénario, après coup, qu'on l'a trouvé.</p>`,
  code:`?if (isError) return <p role="alert">Impossible de charger cette salle.</p>;

!if (!room) {
!  return isError ? <p role="alert">…</p> : <p role="status">…</p>;
!}`,
  w:`Juger, ce n'est pas relire plus longtemps : c'est chercher les scénarios que personne n'a testés (pannes, valeurs limites, démontage), et appliquer des mutants pour voir si les tests les détectent.`,
  run(){setN(1,3);setN(2,3);path([["a3","ok"],["a4","ok"],["a5","ko"]]);
    line(200,'<span class="g">✓ Tests 8 passed</span>');line(700,'<span class="m">Network : /api/rooms bloqué…</span>');line(1700,'<span class="r">après ~10 s : écran de la salle remplacé par une erreur</span>');
    at(1700,()=>{$("a5s").textContent="un test de panne trouve ce que les tests verts ne voyaient pas"})}},
 {t:"Pour le défi 4 : noter un relecteur",
  x:`<p>Pour juger un relecteur, il faut connaître la réponse. Après le défi 3, vous connaissez les <b>cinq problèmes</b> de <code>RoomInsights</code> : c'est votre vérité terrain.</p><p>Faites relire le fichier d'origine trois fois (consigne naïve, consigne avec grille, outillage) et notez à chaque fois : vrais problèmes trouvés, <b>fausses alertes</b>, remarques de style.</p>`,
  code:`---
name: relecteur-hooks
description: Signale les hooks mal choisis, preuve à l'appui.
tools: Read, Grep, Glob
---
!Pour chaque problème : la ligne, un scénario
!concret, la correction en une phrase.
!Sans scénario concret, ne le signale pas.`,
  w:`Point de comparaison : oxlint, avec la configuration d'Argus, ne voit qu'un problème sur cinq (la dépendance oubliée, en avertissement). L'exemple ci-dessus est un sous-agent Claude Code (<code>.claude/agents/relecteur-hooks.md</code>).`},
 {t:"À retenir",
  x:`<p><b>Dites-lui ce qu'il ne peut pas voir</b> : le symptôme, ce que « fini » veut dire, les commandes.</p><p><b>Donnez-lui une vérification, et demandez des preuves</b> : la commande et sa sortie.</p><p><b>Gardez le jugement</b> : imposez par l'outillage ce qui n'a pas d'exception, cherchez les scénarios non testés, signez ce que vous fusionnez.</p>`,
  run(){nodes(A,"ok");["r1","r2","r3","r4"].forEach((id)=>$(id).classList.add("on"));setN(0,"2");setN(1,"3");setN(2,"3")},
  w:`Source des pratiques citées : la page « Best practices » de la documentation officielle de Claude Code (code.claude.com/docs).`}
];
"""
build("ia-dans-la-boucle.html",
  TITLE="L'IA dans la boucle",
  SEARCH="Leçon animée pas à pas sur l'usage d'un assistant de code comme Claude Code sur un projet React, appliquée à la console Argus. On suit la boucle demande, lecture, modification, vérification, annonce, jugement, avec un terminal simulé : demande vague, contexte, tests comme vérification, preuves, hooks imposés, relecture, et un bug réel que les tests ne voyaient pas.",
  H1="L'IA dans la boucle", LEAD="Un assistant de code produit vite du code plausible. Cette page suit sa boucle de travail sur Argus, et montre à quels endroits c'est vous, ou votre outillage, qui décidez si c'est juste.",
  N0="tours de boucle", N1="vérifications lancées", N2="preuves montrées",
  CSS=CSS, STAGE=STAGE, STEPS=STEPS)
