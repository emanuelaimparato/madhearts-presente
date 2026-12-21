#!/usr/bin/env node
/* Verifica dei livelli Murdoku di index.html.
   Uso:  node solver.js [percorso/index.html]
   Legge il blocco <script id="core"> della pagina (motore + LEVELS), quindi controlla
   esattamente i puzzle che gioca Martina. */
"use strict";
var fs=require("fs"),path=require("path"),vm=require("vm");
var file=process.argv[2]||path.join(__dirname,"index.html");
var html=fs.readFileSync(file,"utf8");
var m=html.match(/<script id="core">([\s\S]*?)<\/script>/);
if(!m){console.error("Blocco <script id=\"core\"> non trovato");process.exit(2)}
var ctx={};vm.createContext(ctx);vm.runInContext(m[1]+"\nthis.Core=Core;this.LEVELS=LEVELS;",ctx);
var Core=ctx.Core,LEVELS=ctx.LEVELS,fail=0;
function ok(cond,msg){console.log((cond?"  OK   ":"  NO   ")+msg);if(!cond)fail++}

/* Secondo solver, scritto a parte: riga per riga sceglie chi e in quale colonna,
   e scarta appena un indizio già verificabile risulta falso. Conta tutte le soluzioni. */
function countAll(P){
  var N=P.N,ids=P.people.map(function(p){return p.k}),pos={},usedC={},usedP={},sols=[],nodes=0;
  var need=N-ids.length; // righe che possono restare vuote
  function rec(r,skipped){
    if(r===N){if(Object.keys(pos).length===ids.length)sols.push(JSON.parse(JSON.stringify(pos)));return}
    if(skipped<need)rec(r+1,skipped+1);
    ids.forEach(function(k){if(usedP[k])return;
      for(var c=0;c<N;c++){if(usedC[c]||!Core.free(P,r,c))continue;
        pos[k]=[r,c];nodes++;
        var bad=P.clues.some(function(cl){return Core.clueState(P,cl,pos)===false});
        if(!bad){usedC[c]=usedP[k]=1;rec(r+1,skipped);usedC[c]=usedP[k]=0}
        delete pos[k]}});
  }
  rec(0,0);return {sols:sols,nodes:nodes};
}
LEVELS.forEach(function(P,li){
  var ids=P.people.map(function(p){return p.k}),N=P.N;
  console.log("\n=== Livello "+(li+1)+" · "+P.title+": "+N+"x"+N+", "+ids.length+" persone, "+P.clues.length+" indizi");
  var A=countAll(P);
  ok(A.sols.length===1,"solver indipendente ("+A.nodes+" tentativi): "+A.sols.length+" soluzioni (deve essere 1)");
  var B=Core.solve(P,P.clues,5);
  function same(a,b){return !!a&&!!b&&ids.every(function(k){return a[k][0]===b[k][0]&&a[k][1]===b[k][1]})}
  ok(B.length===1&&same(B[0],A.sols[0]),"il backtracking della pagina trova la stessa soluzione");
  if(A.sols.length!==1)return;
  var S=A.sols[0];
  for(var r=0;r<N;r++){var line="   "+(r+1)+" ";for(var c=0;c<N;c++){var w=ids.filter(function(k){return S[k][0]===r&&S[k][1]===c})[0];
    line+=w?(P.people[ids.indexOf(w)].i+"  ").slice(0,3):(Core.objAt(P,r,c)?"## ":" . ")}console.log(line)}
  console.log("     "+"ABCDEFGH".slice(0,N).split("").join("  "));
  var inKey=ids.filter(function(k){return Core.roomAt(P,S[k][0],S[k][1])===P.key});
  ok(inKey.length===1,"nella stanza dell'oggetto ("+P.roomInfo[P.key].n+") c'è una sola persona: "+inKey.map(function(k){return P.people[ids.indexOf(k)].n}).join(", "));
  var D=Core.deduce(P,P.clues);
  ok(D.solved,"si risolve solo con deduzioni ("+D.steps.length+" passi, "+D.steps.filter(function(s){return s.kind==="hidden"}).length+" per esclusione su riga o colonna)");
  console.log("  Suggerimenti, nell'ordine:");
  D.steps.forEach(function(st,i){console.log("   "+(i+1)+". "+Core.explain(P,st,P.clues))});
  console.log("  Senza ciascun indizio:");
  P.clues.forEach(function(cl,i){var rest=P.clues.slice(0,i).concat(P.clues.slice(i+1));var n=Core.solve(P,rest,99).length;
    console.log("   "+(i+1)+". "+(n===1?"ancora unica":n+(n===99?"+":"")+" soluzioni")+"  - "+cl.t)});
});
console.log(fail?"\nESITO: "+fail+" controlli falliti":"\nESITO: tutti i livelli hanno soluzione unica e si risolvono per deduzione");
process.exit(fail?1:0);
