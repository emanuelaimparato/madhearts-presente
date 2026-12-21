/* ===== Motore del Murdoku (usato dalla pagina e da solver.js) =====
   Un indizio è {t:"testo", f:[condizioni]}. Condizioni:
   su una persona p: room(r) notroom(r) indoor(v) windows(v) adj(o) notadj(o) col(o) notcol(o) row(o) on(f)
   tra due persone p,q: same diff above dabove left dleft  (p rispetto a q) */
var Core=(function(){
function L(c){return "ABCDEFGH".charAt(c)}
function nm(c){return L(c[1])+(c[0]+1)}
function roomAt(P,r,c){return P.rooms[r].charAt(c)}
function objAt(P,r,c){return P.objects[r+","+c]||null}
function featAt(P,r,c){return P.features[r+","+c]||null}
function free(P,r,c){return !objAt(P,r,c)}
function adjObj(P,r,c,o){var d=[[1,0],[-1,0],[0,1],[0,-1]];for(var i=0;i<4;i++){var y=r+d[i][0],x=c+d[i][1];if(y>=0&&x>=0&&y<P.N&&x<P.N&&objAt(P,y,x)===o)return true}return false}
function colObj(P,c,o){for(var r=0;r<P.N;r++)if(objAt(P,r,c)===o)return true;return false}
function rowObj(P,r,o){for(var c=0;c<P.N;c++)if(objAt(P,r,c)===o)return true;return false}
var UNARY={room:1,notroom:1,indoor:1,windows:1,adj:1,notadj:1,col:1,notcol:1,row:1,on:1};
function unaryOK(P,k,cell){var r=cell[0],c=cell[1],R=roomAt(P,r,c),I=P.roomInfo[R];
  switch(k.k){
    case "room":return R===k.r;
    case "notroom":return R!==k.r;
    case "indoor":return !!I.in===k.v;
    case "windows":return !!I.win===k.v;
    case "adj":return adjObj(P,r,c,k.o);
    case "notadj":return !adjObj(P,r,c,k.o);
    case "col":return colObj(P,c,k.o);
    case "notcol":return !colObj(P,c,k.o);
    case "row":return rowObj(P,r,k.o);
    case "on":return featAt(P,r,c)===k.f;
  }return false}
function binaryOK(P,k,a,b){
  switch(k.k){
    case "same":return roomAt(P,a[0],a[1])===roomAt(P,b[0],b[1]);
    case "diff":return roomAt(P,a[0],a[1])!==roomAt(P,b[0],b[1]);
    case "above":return a[0]<b[0];
    case "dabove":return a[0]===b[0]-1;
    case "left":return a[1]<b[1];
    case "dleft":return a[1]===b[1]-1;
    case "diag":return Math.abs(a[0]-b[0])===1&&Math.abs(a[1]-b[1])===1;
    case "below":return a[0]>b[0];
  }return false}
function flat(clues){var a=[];clues.forEach(function(c,i){c.f.forEach(function(k){var o={};for(var x in k)o[x]=k[x];o.ci=i;a.push(o)})});return a}
function predOK(P,k,pos){if(!pos[k.p]||(!UNARY[k.k]&&!pos[k.q]))return null;return UNARY[k.k]?unaryOK(P,k,pos[k.p]):binaryOK(P,k,pos[k.p],pos[k.q])}
/* vero/falso/null (non ancora verificabile) per ogni indizio, date le posizioni */
function clueState(P,clue,pos){var res=true;for(var i=0;i<clue.f.length;i++){var v=predOK(P,clue.f[i],pos);if(v===false)return false;if(v===null)res=null}return res}
function cells(P){var a=[];for(var r=0;r<P.N;r++)for(var c=0;c<P.N;c++)if(free(P,r,c))a.push([r,c]);return a}

/* tutte le soluzioni (backtracking), fino a max */
function solve(P,clues,max){
  var F=flat(clues),ids=P.people.map(function(p){return p.k}),out=[],pos={},usedR={},usedC={},all=cells(P);
  var un={};ids.forEach(function(id){un[id]=all.filter(function(cl){return F.every(function(k){return !(UNARY[k.k]&&k.p===id)||unaryOK(P,k,cl)})})});
  function rec(i){if(out.length>=max)return;
    if(i===ids.length){out.push(JSON.parse(JSON.stringify(pos)));return}
    var id=ids[i];un[id].forEach(function(cl){
      if(out.length>=max||usedR[cl[0]]||usedC[cl[1]])return;pos[id]=cl;
      var ok=F.every(function(k){if(UNARY[k.k]||(k.p!==id&&k.q!==id))return true;var v=predOK(P,k,pos);return v!==false});
      if(ok){usedR[cl[0]]=usedC[cl[1]]=1;rec(i+1);usedR[cl[0]]=usedC[cl[1]]=0}
      delete pos[id];
    })}
  rec(0);return out;
}

/* deduzione passo passo, come la farebbe una persona */
function deduce(P,clues){
  var F=flat(clues),ids=P.people.map(function(p){return p.k}),all=cells(P),N=P.N;
  var cand={},placed={},steps=[];
  ids.forEach(function(id){cand[id]=all.slice()});
  function cut(id,keep){var b=cand[id].length;cand[id]=cand[id].filter(keep);return cand[id].length<b}
  function snap(){return JSON.parse(JSON.stringify({c:cand,pl:placed}))}
  F.forEach(function(k){if(UNARY[k.k])cut(k.p,function(cl){return unaryOK(P,k,cl)})});
  for(var guard=0;guard<300;guard++){
    var ch=false;
    F.forEach(function(k){if(UNARY[k.k])return;
      if(cut(k.p,function(a){return cand[k.q].some(function(b){return a[0]!==b[0]&&a[1]!==b[1]&&binaryOK(P,k,a,b)})}))ch=true;
      if(cut(k.q,function(b){return cand[k.p].some(function(a){return a[0]!==b[0]&&a[1]!==b[1]&&binaryOK(P,k,a,b)})}))ch=true;
    });
    ids.forEach(function(id){if(!placed[id])return;var c=placed[id];
      ids.forEach(function(o){if(o!==id&&cut(o,function(cl){return cl[0]!==c[0]&&cl[1]!==c[1]}))ch=true})});
    if(ch)continue;
    var done=false;
    var best=null,bu=1e9;
    ids.forEach(function(id){if(placed[id]||cand[id].length!==1)return;var u=baseCells(P,F,id,placed).U.length;if(u<bu){bu=u;best=id}});
    if(best){var s=snap();placed[best]=cand[best][0];steps.push({snap:s,p:best,cell:placed[best],kind:"single"});done=true}
    if(done)continue;
    for(var ax=0;ax<2&&!done;ax++)for(var v=0;v<N&&!done;v++){
      var who=ids.filter(function(id){return cand[id].some(function(cl){return cl[ax]===v})});
      if(who.length===1&&!placed[who[0]]){var id=who[0];
        var c2=cand[id].filter(function(cl){return cl[ax]===v});
        if(c2.length<cand[id].length){
          if(c2.length===1){var s2=snap();placed[id]=c2[0];steps.push({snap:s2,p:id,cell:c2[0],kind:"hidden",ax:ax,v:v})}
          else cand[id]=c2;
          done=true;
        }}
    }
    if(!done)break;
  }
  return {solved:ids.every(function(id){return placed[id]}),steps:steps,cand:cand,placed:placed};
}

/* ---- testo del suggerimento ---- */
function cap(t){return t.charAt(0).toUpperCase()+t.slice(1)}
function list(a){return a.length<2?a.join(""):a.slice(0,-1).join(", ")+" e "+a[a.length-1]}
/* celle possibili per id dati i suoi indizi e le persone già piazzate */
function baseCells(P,F,id,pl){
  var used=[],occ=Object.keys(pl);
  var base=cells(P).filter(function(cl){return F.every(function(k){var ok;
    if(UNARY[k.k]){if(k.p!==id)return true;ok=unaryOK(P,k,cl)}
    else{if(k.p!==id&&k.q!==id)return true;var o=k.p===id?k.q:k.p;if(!pl[o])return true;
      ok=k.p===id?binaryOK(P,k,cl,pl[o]):binaryOK(P,k,pl[o],cl)}
    if(!ok&&used.indexOf(k.ci)<0)used.push(k.ci);return ok})});
  var U=base.filter(function(cl){return !occ.some(function(o){return pl[o][0]===cl[0]||pl[o][1]===cl[1]})});
  return {base:base,U:U,used:used.sort(function(a,b){return a-b})};
}
function explain(P,step,clues){
  var F=flat(clues),who={},a={},di={};P.people.forEach(function(p){who[p.k]=p.n;a[p.k]=p.a;di[p.k]=p.d});
  var id=step.p,pl=step.snap.pl,occ=Object.keys(pl),target=nm(step.cell),s="";
  if(step.kind==="hidden"){
    var lab=step.ax===0?"riga "+(step.v+1):"colonna "+L(step.v);
    return "Ogni riga e ogni colonna deve avere una persona. Guarda la "+lab+": gli altri non possono starci, chi per i suoi indizi, chi perché la sua riga o colonna è già presa. Quindi la "+lab+" tocca "+a[id]+", e lì c'è una sola cella libera: "+target+".";
  }
  var bc=baseCells(P,F,id,pl),nums=bc.used.map(function(i){return i+1});
  if(occ.length===P.people.length-1)
    return "Restano libere solo la riga "+(step.cell[0]+1)+" e la colonna "+L(step.cell[1])+", e manca solo "+who[id]+". Quindi "+who[id]+" va in "+target+(nums.length?" (rispetta anche "+(nums.length>1?"gli indizi ":"l'indizio ")+list(nums)+").":".");
  if(nums.length)s+=(nums.length>1?"Con gli indizi ":"Con l'indizio ")+list(nums)+", "+who[id]+" può stare solo in "+(bc.base.length<=8?list(bc.base.map(nm)):"una parte della piantina")+". ";
  else s+=cap(who[id])+" non ha indizi diretti. ";
  var gone=bc.base.filter(function(cl){return bc.U.indexOf(cl)<0});
  if(gone.length&&gone.length<=6){var bl=[];gone.forEach(function(cl){occ.forEach(function(o){if((pl[o][0]===cl[0]||pl[o][1]===cl[1])&&bl.indexOf(di[o])<0)bl.push(di[o])})});
    s+=list(gone.map(nm))+(gone.length>1?" sono":" è")+" sulla riga o sulla colonna "+list(bl)+". "}
  else if(gone.length)s+="Togli le righe e le colonne già occupate. ";
  function eq(x,y){return x[0]===y[0]&&x[1]===y[1]}
  function where(cs){if(cs.length===1)return "in "+nm(cs[0]);
    if(cs.every(function(c){return c[1]===cs[0][1]}))return "nella colonna "+L(cs[0][1])+" ("+list(cs.map(nm))+")";
    if(cs.every(function(c){return c[0]===cs[0][0]}))return "nella riga "+(cs[0][0]+1)+" ("+list(cs.map(nm))+")";
    return cs.length<=6?"in "+list(cs.map(nm)):"in "+cs.length+" celle"}
  var cur=bc.U.slice();
  // catene: un'altra persona con poche celle possibili restringe questa
  F.forEach(function(k){if(UNARY[k.k]||(k.p!==id&&k.q!==id)||cur.length<2)return;var o=k.p===id?k.q:k.p;if(pl[o])return;
    var bo=baseCells(P,F,o,pl);if(bo.U.length>4||!bo.U.length)return;
    var allowed=cur.filter(function(cl){return bo.U.some(function(b){return b[0]!==cl[0]&&b[1]!==cl[1]&&(k.p===id?binaryOK(P,k,cl,b):binaryOK(P,k,b,cl))})});
    if(allowed.length<cur.length&&allowed.length){
      s+=(bo.used.length?"Per "+(bo.used.length>1?"gli indizi ":"l'indizio ")+list(bo.used.map(function(i){return i+1}))+", ":"")+who[o]+" può stare solo "+where(bo.U)+". Quindi, per l'indizio "+(k.ci+1)+", "+who[id]+" può stare solo "+where(allowed)+". ";
      cur=allowed}});
  var rest=cur.filter(function(u){return !eq(u,step.cell)});
  if(rest.length&&rest.length<=5)rest.forEach(function(u){
    var why=null;
    F.some(function(k){if(UNARY[k.k]||(k.p!==id&&k.q!==id))return false;var o=k.p===id?k.q:k.p;if(pl[o])return false;
      var pl2={};for(var x in pl)pl2[x]=pl[x];pl2[id]=u;
      if(!baseCells(P,F,o,pl2).U.length){why="Se "+who[id]+" fosse in "+nm(u)+", per l'indizio "+(k.ci+1)+" "+who[o]+" non avrebbe nessuna cella libera";return true}return false});
    s+=why?why+". ":nm(u)+" invece non regge con gli altri indizi. ";
  });
  else if(rest.length)s+="Prova le altre celle una per una: in ognuna qualcun altro, per i suoi indizi, resterebbe senza posto. ";
  s+="Resta "+target+".";
  return cap(s);
}
return {baseCells:baseCells,flat:flat,cap:cap,nm:nm,L:L,roomAt:roomAt,objAt:objAt,featAt:featAt,free:free,cells:cells,solve:solve,deduce:deduce,explain:explain,clueState:clueState};
})();
if(typeof module!=="undefined")module.exports=Core;
