#!/usr/bin/env node
/* Verifica del Murdoku di index.html.
   Uso:  node solver.js [percorso/index.html]
   Legge il blocco <script id="core"> della pagina (motore + PUZZLE), quindi controlla
   esattamente il puzzle che gioca Martina. */
"use strict";
var fs=require("fs"),path=require("path"),vm=require("vm");
var file=process.argv[2]||path.join(__dirname,"index.html");
var html=fs.readFileSync(file,"utf8");
var m=html.match(/<script id="core">([\s\S]*?)<\/script>/);
if(!m){console.error("Blocco <script id=\"core\"> non trovato");process.exit(2)}
var ctx={};vm.createContext(ctx);vm.runInContext(m[1]+"\nthis.Core=Core;this.PUZZLE=PUZZLE;",ctx);
var Core=ctx.Core,P=ctx.PUZZLE,N=P.N,ids=P.people.map(function(p){return p.k});
var fail=0;function ok(cond,msg){console.log((cond?"  OK   ":"  NO   ")+msg);if(!cond)fail++}

console.log("Puzzle: "+N+"x"+N+", "+ids.length+" persone, "+P.clues.length+" indizi\n");

/* 1. Forza bruta indipendente dal backtracking: ogni assegnazione di righe e colonne */
function perms(a){if(a.length<2)return [a];var o=[];a.forEach(function(x,i){perms(a.slice(0,i).concat(a.slice(i+1))).forEach(function(p){o.push([x].concat(p))})});return o}
var idx=[];for(var i=0;i<N;i++)idx.push(i);
var PR=perms(idx),sols=[],tried=0;
PR.forEach(function(rows){PR.forEach(function(cols){
  var pos={},good=true;
  for(var j=0;j<ids.length;j++){var r=rows[j],c=cols[j];if(!Core.free(P,r,c)){good=false;break}pos[ids[j]]=[r,c]}
  if(!good)return;tried++;
  if(P.clues.every(function(cl){return Core.clueState(P,cl,pos)===true}))sols.push(pos);
})});
console.log("Forza bruta: "+tried+" piazzamenti validi controllati");
ok(sols.length===1,"soluzioni trovate: "+sols.length+" (deve essere 1)");

/* 2. Backtracking del motore usato dalla pagina */
var bt=Core.solve(P,P.clues,5);
ok(bt.length===1&&JSON.stringify(bt[0])===JSON.stringify(sols[0]),"il backtracking della pagina trova la stessa soluzione unica");

if(sols.length===1){
  var S=sols[0];
  console.log("\nSoluzione:");
  for(var r=0;r<N;r++){var line="  "+(r+1)+" ";for(var c=0;c<N;c++){var who=ids.filter(function(k){return S[k][0]===r&&S[k][1]===c})[0];
    line+=who?(P.people[ids.indexOf(who)].i+"  ").slice(0,3):(Core.objAt(P,r,c)?"## ":" . ")}console.log(line)}
  console.log("    "+"ABCDEF".split("").slice(0,N).join("  "));
  ids.forEach(function(k){console.log("  "+(P.people[ids.indexOf(k)].n+"            ").slice(0,14)+Core.nm(S[k])+"  "+P.roomInfo[Core.roomAt(P,S[k][0],S[k][1])].n)});

  /* 3. Storia: chi è nella stanza dell'oggetto chiave, ordine della giornata */
  console.log("\nStoria:");
  var inKey=ids.filter(function(k){return Core.roomAt(P,S[k][0],S[k][1])===P.keyRoom});
  ok(inKey.length===1&&inKey[0]===P.culprit,"nella stanza del caricabatterie c'è solo "+inKey.join(", "));
  ok(S.guida[0]<S.pizzaiolo[0]&&S.pizzaiolo[0]<S.custode[0],"dall'alto in basso: Guida (riga "+(S.guida[0]+1)+"), Pizzaiolo ("+(S.pizzaiolo[0]+1)+"), Custode ("+(S.custode[0]+1)+")");
  var d=new Date(2027,0,3);ok(d.getDay()===0&&new Date(2027,0,1).getDay()===5,"1/1/2027 è venerdì, 3/1/2027 è domenica");
}

/* 4. Deducibilità senza tentativi (lo stesso motore dei suggerimenti) */
var D=Core.deduce(P,P.clues);
console.log("\nDeduzione passo passo (testo del pulsante Suggerimento):");
D.steps.forEach(function(st,i){console.log("  "+(i+1)+". "+Core.explain(P,st,P.clues))});
ok(D.solved,"si risolve solo con deduzioni, senza tirare a indovinare");

/* 5. Peso di ogni indizio */
console.log("\nSenza ciascun indizio:");
P.clues.forEach(function(cl,i){var rest=P.clues.slice(0,i).concat(P.clues.slice(i+1));var n=Core.solve(P,rest,99).length;
  console.log("  "+(i+1)+". "+(n===1?"ancora unica (indizio di conferma)":n+" soluzioni")+"  - "+cl.t)});

console.log(fail?"\nESITO: "+fail+" controlli falliti":"\nESITO: puzzle valido, soluzione unica e deducibile");
process.exit(fail?1:0);
