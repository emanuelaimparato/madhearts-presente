var Core=require("./core.js"),D=require("./levels.js");
var li=+process.argv[2],seeds=+(process.argv[3]||30),L=D.LEVELS[li];
var KEYOBJ={scatola:1,alloro:1,tavolino:1};
var P={N:L.N,rooms:L.rooms,roomInfo:L.roomInfo,objects:L.objects,features:L.features,people:L.people};
var seed=0;function rnd(){seed=(seed*16807+11)%2147483647;return seed/2147483647}
var ids=L.cast;
function roomsOf(s){var m={};ids.forEach(function(k){var R=Core.roomAt(P,s[k][0],s[k][1]);(m[R]=m[R]||[]).push(k)});return m}
// soluzioni candidate: permutazioni casuali
function randSol(){
  for(var t=0;t<5000;t++){var rows=[],cols=[],i;for(i=0;i<L.N;i++){rows.push(i);cols.push(i)}
    rows.sort(function(){return rnd()-.5});cols.sort(function(){return rnd()-.5});
    var s={},ok=true;ids.forEach(function(k,j){if(!Core.free(P,rows[j],cols[j]))ok=false;s[k]=[rows[j],cols[j]]});
    if(!ok)continue;var m=roomsOf(s);
    if(!m[L.key]||m[L.key].length!==1)continue;
    if(Object.keys(m).length<Object.keys(L.roomInfo).length)continue; // ogni stanza occupata
    if(m[L.key][0]==="martina")continue;
    return s}
}
var objs=[];for(var k in L.objects)if(!KEYOBJ[L.objects[k]]&&objs.indexOf(L.objects[k])<0)objs.push(L.objects[k]);
var feats=[];for(k in L.features)if(feats.indexOf(L.features[k])<0)feats.push(L.features[k]);
function pool(sol){var p=[];
  ids.forEach(function(a){
    Object.keys(L.roomInfo).forEach(function(r){p.push({k:"room",p:a,r:r,w:1});p.push({k:"notroom",p:a,r:r,w:2})});
    if(L.inWord){p.push({k:"indoor",p:a,v:true,w:2});p.push({k:"indoor",p:a,v:false,w:2})}
    if(li===1||li===2){p.push({k:"windows",p:a,v:true,w:1.5});p.push({k:"windows",p:a,v:false,w:2})}
    objs.forEach(function(o){p.push({k:"adj",p:a,o:o,w:2});p.push({k:"notadj",p:a,o:o,w:1});p.push({k:"col",p:a,o:o,w:2});p.push({k:"row",p:a,o:o,w:2});p.push({k:"notcol",p:a,o:o,w:1})});
    feats.forEach(function(f){p.push({k:"on",p:a,f:f,w:1})});
    ids.forEach(function(b){if(a===b)return;
      ["same","diff","above","left","dabove","dleft","diag"].forEach(function(t){p.push({k:t,p:a,q:b,w:3})})});
  });
  return p.filter(function(c){return Core.clueState(P,{f:[c]},sol)===true}).filter(function(c){
    var cul=roomsOf(sol)[L.key][0];
    if(c.k==="room"&&c.p===cul)return false;
    if(c.k==="same"&&(c.p===cul||c.q===cul))return false;
    if(c.k==="room"&&c.r===L.key)return false;
    if(c.k==="on"&&Object.keys(L.features).filter(function(x){return L.features[x]===c.f}).length<2)return false;
    return true})}
function G(cl){return cl.map(function(c){return {t:"",f:[c]}})}
function count(cl,m){return Core.solve(P,G(cl),m||60).length}
function deduc(cl){return Core.deduce(P,G(cl))}
function diff(cl){var d=deduc(cl);if(!d.solved)return -1;var sc=0;
  d.steps.forEach(function(st){if(st.kind==="hidden")sc+=3;else{var F=G(cl);
     var pl=st.snap.pl,occ=Object.keys(pl);
     // quante celle aveva prima delle esclusioni per incrocio
     sc+=Math.min(3,st.snap.c[st.p].length>1?2:0)}});
  return sc}
var best=null;
var off=+(process.argv[4]||0);for(var sd=1+off;sd<=seeds+off;sd++){
  seed=sd*7919+li*31;for(var w=0;w<5;w++)rnd();
  var sol=randSol();if(!sol)continue;
  var pl=pool(sol);
  var order=pl.map(function(c){return {c:c,r:rnd()*c.w}}).sort(function(a,b){return b.r-a.r}).map(function(x){return x.c});
  var ch=[],cur=1e9;
  function csum(cl){var d=deduc(cl),t=0;for(var q in d.cand)t+=d.cand[q].length;return t}
  var cs=1e9;
  for(var i=0;i<order.length&&cur>1;i++){var c2=ch.concat([order[i]]),n=count(c2,400);
    if(n<cur){ch.push(order[i]);cur=n;cs=csum(ch)}else if(n===400){var x=csum(c2);if(x<cs){ch.push(order[i]);cs=x}}}
  if(process.env.DBG)console.error(sd,"cur",cur,ch.length,pl.length);if(cur!==1)continue;
  // deducibile? aggiungi indizi finché serve
  for(i=0;i<order.length&&!deduc(ch).solved;i++)if(ch.indexOf(order[i])<0){var d0=deduc(ch),d1=deduc(ch.concat([order[i]]));if(d1.steps.length>d0.steps.length)ch.push(order[i])}
  if(process.env.DBG)console.error(sd,"ded",deduc(ch).solved,ch.length);if(!deduc(ch).solved)continue;
  // potatura
  for(i=ch.length-1;i>=0;i--){var t=ch.slice(0,i).concat(ch.slice(i+1));if(count(t,2)===1&&deduc(t).solved)ch=t}
  var named={};ch.forEach(function(c){named[c.p]=1;if(c.q)named[c.q]=1});
  var df=diff(ch),score=df+Object.keys(named).length*0.5-(Math.abs(ch.length-(L.N+2)))*1.5;
  if(!best||score>best.score)best={score:score,df:df,sol:sol,clues:ch,seed:sd};
}
console.log(JSON.stringify(best));
