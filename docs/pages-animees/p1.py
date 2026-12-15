from shell import build
CSS = r"""
.mock{background:#0f141b;border:1px solid var(--line);border-radius:12px;padding:14px;display:grid;gap:8px}
.frow{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.frow label{font-size:13px;color:var(--mute);min-width:3.6em}
.inp{flex:1;min-width:10em;min-height:40px;border:1px solid var(--line);border-radius:7px;padding:8px 10px;font:500 15px var(--mono);background:#161b22;white-space:pre;overflow:hidden}
.inp.bad,.sel.bad{border-color:var(--rd)}
.inp i{display:inline-block;width:2px;height:1.05em;background:var(--or);vertical-align:-2px;animation:blink 1s steps(1) infinite}
@keyframes blink{50%{opacity:0}}
.fbtn{min-height:40px;border-radius:7px;padding:0 14px;background:var(--or);color:#1a0f05;border:0;font:600 14px Inter,sans-serif;display:inline-flex;align-items:center}
.fbtn.busy{opacity:.55}
.sel{border:1px solid var(--line);border-radius:7px;padding:7px 10px;font-size:14px;background:#161b22}
.radio{font-size:14px;color:var(--mute)}.radio.on{color:var(--ink)}
.help{font:500 13px var(--mono);color:var(--mute);min-height:1.2em}
.err{color:var(--rd);font-size:13.5px;min-height:0}
.err:empty{display:none}
.pipe{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
.pipe .node{font-size:12.5px;padding:8px;text-align:center}
@media(max-width:520px){.pipe{grid-template-columns:repeat(2,minmax(0,1fr))}}
.box{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}
.val{border:1px dashed var(--line);border-radius:8px;padding:8px 10px;font:500 13px var(--mono);white-space:pre-wrap}
.val b{display:block;font:600 11.5px Inter,sans-serif;color:var(--mute);margin-bottom:2px}
"""
STAGE = r"""
<div class="mock" aria-label="Formulaire d'indice">
  <div class="frow"><label>Indice</label><div class="inp" id="f-in"><span id="f-txt"></span><i></i></div><span class="fbtn" id="f-btn">Envoyer</span></div>
  <div class="help"><span id="f-cnt">0/140</span> <span class="err" id="f-e1"></span></div>
  <div class="frow"><label>Énigme</label><span class="sel" id="f-sel">Indice général</span><span class="radio on" id="f-r1">● Coup de pouce</span><span class="radio" id="f-r2">○ Direct</span></div>
  <div class="err" id="f-e2"></div>
  <div class="err" id="f-e3"></div>
</div>
<div class="lbl">Le trajet d'une soumission</div>
<div class="pipe">
  <div class="node" id="p0">Saisie<small>le DOM</small></div>
  <div class="node" id="p1">handleSubmit<small>empêche l'envoi</small></div>
  <div class="node" id="p2">zodResolver<small>le schéma</small></div>
  <div class="node" id="p3">onSubmit<small>mutateAsync</small></div>
  <div class="node" id="p4">Serveur<small>POST hints</small></div>
</div>
<div class="box">
  <div class="val" id="v-in"><b>Valeurs du formulaire</b>·</div>
  <div class="val" id="v-out"><b>Indice validé</b>·</div>
</div>
"""
STEPS = r"""
const P=["p0","p1","p2","p3","p4"];
let renders=0,counts=0;
function reset(){
  nodes(P,null);
  $("f-txt").textContent="";$("f-cnt").textContent="0/140";
  ["f-e1","f-e2","f-e3"].forEach((id)=>$(id).textContent="");
  $("f-in").classList.remove("bad");$("f-sel").classList.remove("bad");
  $("f-btn").textContent="Envoyer";$("f-btn").classList.remove("busy");
  $("f-sel").textContent="Indice général";
  $("f-r1").textContent="● Coup de pouce";$("f-r1").classList.add("on");$("f-r2").textContent="○ Direct";$("f-r2").classList.remove("on");
  $("v-in").innerHTML="<b>Valeurs du formulaire</b>·";$("v-out").innerHTML="<b>Indice validé</b>·";
  renders=0;counts=0;
}
function type(str,ms,each){
  [...str].forEach((ch,k)=>at(ms*(k+1),()=>{$("f-txt").textContent+=ch;const n=$("f-txt").textContent.trim().length;$("f-cnt").textContent=n+"/140";each&&each()}));
  return ms*(str.length+1);
}
function vals(msg,pz,tone){$("v-in").innerHTML="<b>Valeurs du formulaire</b>"+esc(`{ message: "${msg}", puzzleId: "${pz}", tone: "${tone}" }`)}
function out(txt){$("v-out").innerHTML="<b>Indice validé</b>"+esc(txt)}
function direct(){$("f-r1").textContent="○ Coup de pouce";$("f-r1").classList.remove("on");$("f-r2").textContent="● Direct";$("f-r2").classList.add("on")}
function submitTo(last,ok){
  const seq=P.slice(0,last+1);
  seq.forEach((id,k)=>at(400*k,()=>{nodes(P,null);seq.slice(0,k).forEach((d)=>$(d).classList.add("ok"));$(id).classList.add("on")}));
  at(400*seq.length,()=>{nodes(P,null);seq.slice(0,-1).forEach((d)=>$(d).classList.add("ok"));$(seq[seq.length-1]).classList.add(ok?"ok":"ko")});
  return 400*seq.length;
}
const S=[
 {t:"Le formulaire d'indice du maître du jeu",
  x:`<p>Un message de 5 à 140 caractères, une énigme visée, un ton. Un indice <b>direct</b> doit viser une énigme. L'envoi peut échouer.</p><p>On suit deux choses : <b>combien de fois React re-rend</b> pendant la saisie, et <b>le trajet d'une soumission</b>, du champ jusqu'au serveur.</p>`,
  code:`<HintForm puzzles={room.puzzles} onSubmit={sendHint} />`},
 {t:"Champ contrôlé : un rendu par frappe",
  x:`<p>Avec <code>useState</code>, chaque frappe appelle <code>setMessage</code> : <b>tout le formulaire re-rend</b>, à chaque caractère.</p><p>Sur un petit formulaire, c'est sans conséquence. Sur un formulaire de 40 champs avec des listes, ça se mesure.</p>`,
  code:`const [message, setMessage] = useState("");
!<input value={message} onChange={(e) => setMessage(e.target.value)} />`,
  run(){setN(0,0);setN(1,0);setN(2,0);type("Regardez",150,()=>{renders++;setN(0,renders)})}},
 {t:"register : la valeur reste dans le DOM",
  x:`<p>react-hook-form branche le champ par une <b>ref</b> : la valeur vit dans le DOM, React ne re-rend pas pendant la frappe.</p><p>Le compteur, lui, doit suivre : <code>useWatch</code> dans un <b>petit composant enfant</b> ne fait re-rendre que lui. C'est le TP5 appliqué aux formulaires.</p>`,
  code:`!<input {...register("message")} />

function CharCount({ control }) {
!  const message = useWatch({ control, name: "message" });
  return <span>{message.trim().length}/140</span>;
}`,
  run(){setN(0,0);setN(1,0);setN(2,0);type("Regardez",150,()=>{counts++;setN(1,counts)})}},
 {t:"La soumission passe par le schéma",
  x:`<p><code>handleSubmit</code> empêche l'envoi natif, puis confie les valeurs au <b>resolver</b>. Le schéma zod refuse « abc » : l'erreur est rangée dans <code>formState.errors.message</code>, et la fonction d'envoi <b>n'est jamais appelée</b>.</p>`,
  code:`message: z.string().trim()
!  .min(5, "L'indice doit faire au moins 5 caractères.")
  .max(140, "L'indice ne doit pas dépasser 140 caractères."),`,
  w:`Le champ invalide porte <code>aria-invalid</code>, et le message est annoncé par <code>role="alert"</code> : l'erreur se voit et s'entend.`,
  run(){setN(0,0);setN(1,0);setN(2,0);const d=type("abc",120);at(d,()=>{vals("abc","","nudge");const e=submitTo(2,false);at(e,()=>{$("f-e1").textContent="L'indice doit faire au moins 5 caractères.";$("f-in").classList.add("bad");setN(2,1);setN(0,1)})})}},
 {t:"Une règle entre deux champs",
  x:`<p>« Un indice direct doit viser une énigme » dépend de <b>deux</b> champs. On l'écrit avec <code>refine</code> sur l'objet, et <code>path</code> indique sous quel champ afficher l'erreur.</p>`,
  code:`.refine((hint) => hint.tone !== "direct" || hint.puzzleId !== "", {
!  path: ["puzzleId"],
  message: "Un indice direct doit viser une énigme.",
})`,
  run(){setN(0,0);setN(1,0);setN(2,0);const d=type("Le code est 1234",60);at(d,()=>{direct();vals("Le code est 1234","","direct");const e=submitTo(2,false);at(e,()=>{$("f-e2").textContent="Un indice direct doit viser une énigme.";$("f-sel").classList.add("bad");setN(2,1);setN(0,1)})})}},
 {t:"Ce que reçoit la fonction d'envoi",
  x:`<p>Le formulaire contient <code>"  Regardez sous le tapis  "</code>. Le schéma le <b>transforme</b> : <code>.trim()</code>. La fonction passée à <code>handleSubmit</code> reçoit la <b>sortie</b> du schéma.</p><p>D'où deux types : <code>z.input</code> pour le formulaire, <code>z.output</code> pour l'indice validé.</p>`,
  code:`export type HintFormValues = z.input<typeof hintSchema>;
export type Hint = z.output<typeof hintSchema>;

!const submit = handleSubmit(async (hint) => { /* hint : sortie du schéma */ });`,
  w:`Avec TanStack Form, le validateur vérifie mais ne transforme pas : la fonction d'envoi reçoit les valeurs brutes. Le corrigé reparse avec <code>hintSchema.parse(value)</code>.`,
  run(){const d=type("  Regardez sous le tapis  ",45);at(d,()=>{vals("  Regardez sous le tapis  ","","nudge");const e=submitTo(2,true);at(e,()=>out(`"Regardez sous le tapis"`))})}},
 {t:"Le formulaire attend le serveur",
  x:`<p>La fonction d'envoi est <b>asynchrone</b> et renvoie la promesse de <code>mutateAsync</code>. Tant qu'elle n'est pas terminée, <code>isSubmitting</code> est vrai : le bouton passe à « Envoi… » et se désactive.</p><p>Avec <code>mutate</code>, qui ne renvoie rien, le formulaire croirait avoir fini tout de suite.</p>`,
  code:`const submit = handleSubmit(async (hint) => {
!  await onSubmit(formatHint(hint, puzzles));   // mutateAsync
  reset();
});

!<button disabled={isSubmitting}>{isSubmitting ? "Envoi…" : "Envoyer"}</button>`,
  run(){const d=type("Regardez sous le tapis",40);at(d,()=>{vals("Regardez sous le tapis","","nudge");out(`"Regardez sous le tapis"`);const e=submitTo(4,true);at(400*3,()=>{$("f-btn").textContent="Envoi…";$("f-btn").classList.add("busy")});at(e+300,()=>{$("f-btn").textContent="Envoyer";$("f-btn").classList.remove("busy");$("f-txt").textContent="";$("f-cnt").textContent="0/140"})})}},
 {t:"Le serveur refuse : on ne perd rien",
  x:`<p>Si la promesse échoue, on range une erreur <b>à la racine</b> du formulaire avec <code>setError("root.server")</code>. Le texte saisi reste dans le champ : le maître du jeu réessaie sans tout retaper.</p>`,
  code:`try {
  await onSubmit(formatHint(hint, puzzles));
  reset();
} catch {
!  setError("root.server", { message: "L'indice n'a pas pu être envoyé. Réessayez." });
}`,
  w:`Pour le provoquer en direct : <code>/api/_chaos?rate=1</code>, puis <code>rate=0</code> pour revenir à la normale.`,
  run(){const d=type("Regardez sous le tapis",40);at(d,()=>{vals("Regardez sous le tapis","","nudge");out(`"Regardez sous le tapis"`);at(400*3,()=>{$("f-btn").textContent="Envoi…";$("f-btn").classList.add("busy")});const e=submitTo(4,false);at(e+300,()=>{$("f-btn").textContent="Envoyer";$("f-btn").classList.remove("busy");$("f-e3").textContent="L'indice n'a pas pu être envoyé. Réessayez.";setN(2,1)})})}},
 {t:"À retenir",
  x:`<p><b>Une seule source de vérité</b> : les règles vivent dans le schéma, testable sans React.</p><p><b>Moins de rendus</b> : <code>register</code> laisse la valeur au DOM, <code>useWatch</code> isole ce qui doit suivre la frappe.</p><p><b>Le serveur fait partie du formulaire</b> : une promesse, un état d'envoi, une erreur qui ne fait rien perdre.</p>`,
  code:`useForm({ resolver: zodResolver(hintSchema), defaultValues: emptyHint })`,
  run(){setN(0,"0");setN(1,"8");setN(2,"3")},
  w:`Les trois chiffres ci-dessus résument la page : 0 rendu du formulaire pendant la frappe, 8 rendus du seul compteur, 3 erreurs différentes (champ, règle croisée, serveur).`}
];
"""
build("formulaires.html",
  TITLE="Formulaires pas à pas",
  SEARCH="Leçon animée pas à pas sur les formulaires React avec react-hook-form et zod, appliquée au formulaire d'indice de la console Argus. On avance avec Suivant : la saisie, le nombre de rendus, le trajet d'une soumission jusqu'au serveur, les erreurs de champ, la règle entre deux champs et l'erreur serveur. Cours interactif sur fond sombre de console.",
  H1="Formulaires pas à pas", LEAD="Le formulaire d'indice d'Argus, de la frappe au serveur : ce que React re-rend, où vivent les règles, et comment ne rien perdre quand l'envoi échoue.",
  N0="rendus de HintForm", N1="rendus du compteur", N2="erreurs affichées",
  CSS=CSS, STAGE=STAGE, STEPS=STEPS)
