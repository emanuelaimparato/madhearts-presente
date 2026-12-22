var fs=require("fs"),Core=require("./core.js"),D=require("./levels.js");
var M=20,Z=60;function X(c){return M+c*Z}function Y(r){return M+r*Z}
var NOUN={
 colonna:["a un pilastro","di un pilastro","a nessun pilastro","di nessun pilastro"],
 cestino:["a un cestino","di un cestino","a nessun cestino","di nessun cestino"],
 ciminiera:["alla ciminiera","della ciminiera","alla ciminiera","della ciminiera"],
 albero:["a un'aiuola con l'albero","di un'aiuola con l'albero","a nessuna aiuola con l'albero","di nessuna aiuola con l'albero"],
 lampione:["al lampione","del lampione","al lampione","del lampione"],
 siepe:["a una siepe","di una siepe","a nessuna siepe","di nessuna siepe"],
 alloro:["alla corona d'alloro","della corona d'alloro","alla corona d'alloro","della corona d'alloro"],
 scale:["alla scala per il parcheggio","della scala per il parcheggio","alla scala per il parcheggio","della scala per il parcheggio"],
 tavolo:["al tavolo blu","del tavolo blu","al tavolo blu","del tavolo blu"],
 banco:["a un banco","di un banco","a nessun banco","di nessun banco"],
 distributore:["a un distributore","di un distributore","a nessun distributore","di nessun distributore"],
 lavandino:["al lavandino","del lavandino","al lavandino","del lavandino"],
 cattedra:["alla cattedra","della cattedra","alla cattedra","della cattedra"],
 condotto:["a un condotto dell'aria","di un condotto dell'aria","a nessun condotto dell'aria","di nessun condotto dell'aria"],
 impianto:["all'impianto","dell'impianto","all'impianto","dell'impianto"]
};
var FEATN={sedia:"su una sedia",panca:"su una panca di pietra",poltrona:"sulla poltrona blu",sdraio:"sulla sdraio"};
function vp(L,c){ // frase verbale
  var I=L.roomInfo;
  switch(c.k){
   case "room":return "è "+I[c.r].at;
   case "notroom":return "non è "+I[c.r].at;
   case "indoor":return "è "+(c.v?L.inWord[0]:L.inWord[1]);
   case "windows":return c.v?"è in una stanza con le finestre":"è in una stanza senza finestre";
   case "adj":return "è accanto "+NOUN[c.o][0];
   case "notadj":return "non è accanto "+NOUN[c.o][2];
   case "col":return "è nella stessa colonna "+NOUN[c.o][1];
   case "notcol":return "non è nella colonna "+NOUN[c.o][3];
   case "row":return "è nella stessa riga "+NOUN[c.o][1];
   case "on":return "è "+FEATN[c.f];
  }}
function nm(k){return D.PEOPLE[k].n}
function text(L,c){
  switch(c.k){
   case "same":return nm(c.p)+" è nella stessa stanza di "+nm(c.q)+".";
   case "diff":return nm(c.p)+" e "+nm(c.q)+" sono in stanze diverse.";
   case "above":return nm(c.p)+" è più in alto di "+nm(c.q)+".";
   case "below":return nm(c.p)+" è più in basso di "+nm(c.q)+".";
   // a indizi alterni la stessa relazione è detta al contrario, così compaiono sia "sinistra" sia "destra"
   case "left":L._lr=(L._lr||0)+1;return L._lr%2?nm(c.p)+" è più a sinistra di "+nm(c.q)+".":nm(c.q)+" è più a destra di "+nm(c.p)+".";
   case "dabove":return nm(c.p)+" è nella riga subito sopra quella di "+nm(c.q)+".";
   case "dleft":L._lr=(L._lr||0)+1;return L._lr%2?nm(c.p)+" è nella colonna subito a sinistra di quella di "+nm(c.q)+".":nm(c.q)+" è nella colonna subito a destra di quella di "+nm(c.p)+".";
   case "diag":return nm(c.p)+" e "+nm(c.q)+" sono in due celle vicine in diagonale.";
  }
  return nm(c.p)+" "+vp(L,c)+".";
}
var EXTRA=[
 {styles:{P:"portico",B:"legno",Z:"piazza",G:"griglia",V:"prato"},lab:{P:[0,0],B:[1,4],Z:[1,2],G:[2,4],V:[3,0]},
  objNames:{colonna:"un pilastro",cestino:"un cestino",alloro:"la corona d'alloro",ciminiera:"la ciminiera della Cirio",albero:"un'aiuola con un albero",lampione:"un lampione",siepe:"una siepe",scale:"la scala per il parcheggio",tavolo:"il tavolo blu"},
  extra:''+
        '<path d="M'+(M+2)+' '+(M+2)+'H'+(X(3)-2)+'" stroke="#4b5257" stroke-width="7"/>',
  keyText:"Sulla pedana di legno qualcuno ha lasciato una corona d'alloro. Per ora è in prestito.",
  question:"Chi è sulla pedana con la corona d'alloro?",answer:"Sulla pedana c'è solo {x}.",
  intro:"Il cortile visto dall'alto: la piazza a lastre, i prati con le siepi, la ciminiera della Cirio, i grigliati, la pedana di legno e la scala che scende al parcheggio. Sei persone da rimettere al loro posto.",
  rulesExtra:["Al coperto c'è solo l'ingresso, sotto il portale. Il resto è all'aperto."]},
 {styles:{A:"aula",S:"verde",K:"corridoio",E:"ascensore",W:"bagno"},lab:{A:[0,0],S:[0,4],K:[3,3],E:[4,3],W:[4,0]},
  objNames:{banco:"un banco",cestino:"un cestino",tavolino:"il tavolino con il caffè",distributore:"un distributore",colonna:"un pilastro",lavandino:"un lavandino"},
  windows:['M'+(X(0)+8)+' '+M+'H'+(X(4)-8),'M'+M+' '+(M+8)+'V'+(Y(3)-8)],
  walls:[{c:"#2fa560",w:6,d:'M'+(X(4)+4)+' '+(M+4)+'H'+(X(7)-4)+'V'+(Y(3)-4)+'H'+(X(5)+4)+'V'+(Y(2)-4)+'H'+(X(4)+4)+'Z'},
         {c:"#7cc242",w:4,d:'M'+(X(5)-5)+' '+(Y(4)+8)+'V'+(Y(6)-8)}],
decor:(function(){var x=0,y=0;return '<g transform="translate('+X(1)+' '+Y(7)+') scale(1 -1)">'+'<rect x="'+(x+1)+'" y="'+(y+1)+'" width="'+(Z-2)+'" height="'+(Z-10)+'" fill="#f3efe4"/>'+'<rect x="'+(x+20)+'" y="'+(y+4)+'" width="20" height="8" rx="2" fill="#fff" stroke="#9aa1a6" stroke-width="1.5"/>'+'<ellipse cx="'+(x+30)+'" cy="'+(y+24)+'" rx="9" ry="11" fill="#fff" stroke="#9aa1a6" stroke-width="1.5"/>'+'<ellipse cx="'+(x+30)+'" cy="'+(y+25)+'" rx="5" ry="7" fill="#d7eef6"/>'+'<path d="M'+(x+2)+' '+(y+2)+'V'+(y+Z-8)+'" stroke="#2f9e5a" stroke-width="4"/>'+'<path d="M'+(x+2)+' '+(y+Z-8)+'H'+(x+8)+'M'+(x+Z-12)+' '+(y+Z-8)+'H'+(x+Z-1)+'" stroke="#2f9e5a" stroke-width="4"/>'+'<path d="M'+(x+8)+' '+(y+Z-8)+'L'+(x+42)+' '+(y+Z+4)+'" stroke="#2f9e5a" stroke-width="5" stroke-linecap="round"/>'+'<circle cx="'+(x+36)+'" cy="'+(y+Z-1)+'" r="1.8" fill="#e8eef0"/></g>'})()+'<rect x="'+(X(3)+6)+'" y="'+(Y(6)-12)+'" width="'+(2*Z-12)+'" height="8" rx="1.5" fill="#d7eef6" stroke="#8fa3ad"/><path d="M'+(X(3)+14)+' '+(Y(6)-5)+'l5-6M'+(X(3)+22)+' '+(Y(6)-5)+'l5-6M'+(X(4)+20)+' '+(Y(6)-5)+'l5-6" stroke="#fff" stroke-width="1.6"/><path d="M'+(X(3)+6)+' '+(Y(4)+8)+'V'+(Y(6)-18)+'" stroke="#c3c8cd" stroke-width="2.5" stroke-linecap="round"/>',
  keyArt:"caffe",keyCell:"1,5",
  letter:"1,5",letterHint:"Sul tavolino della sala verde c'è anche un foglietto piegato.",
  keyText:"Sul tavolino della sala verde c'è un caffè del distributore, ancora caldo.",
  question:"Di chi è il caffè?",answer:"Nella sala verde c'è solo {x}: il caffè è suo.",
  intro:"Il primo piano: l'aula con le finestre a nastro, il corridoio con i distributori, gli ascensori, i bagni e la sala verde. Sette persone.",
  rulesExtra:["Qui è tutto al chiuso. Solo l'aula ha le finestre."]},
 {styles:{R:"rosso",A:"aula",K:"corridoio",E:"ascensore",G:"piastrelle",T:"tetto"},lab:{R:[0,0],A:[0,3],K:[2,1],E:[3,1],G:[3,6],T:[6,0]},
  objNames:{cestino:"un cestino",banco:"un banco",cattedra:"la cattedra",distributore:"il distributore",colonna:"un pilastro",condotto:"un condotto dell'aria",impianto:"l'impianto del tetto",tavolino:"il tavolino con la pizza"},
  windows:['M'+(X(3)+8)+' '+M+'H'+(X(8)-8),'M'+X(8)+' '+(M+8)+'V'+(Y(3)-8)],
  walls:[{c:"#c0392b",w:6,d:'M'+(M+4)+' '+(M+4)+'H'+(X(3)-4)+'V'+(Y(2)-4)+'H'+(M+4)+'Z'},
         {c:"#f2c230",w:6,d:'M'+(X(6)+4)+' '+(Y(3)+4)+'H'+(X(8)-4)+'V'+(Y(6)-4)+'H'+(X(6)+4)+'Z'},
         {c:"#e8eef0",w:3,d:'M'+(M+3)+' '+Y(6)+'V'+(Y(8)-3)+'H'+(X(5)-3)}],
decor:'<rect x="'+(X(1)+4)+'" y="'+(Y(3)+8)+'" width="8" height="'+(2*Z-16)+'" rx="1.5" fill="#d7eef6" stroke="#8fa3ad"/><path d="M'+(X(1)+5)+' '+(Y(3)+22)+'l6-6M'+(X(1)+5)+' '+(Y(3)+32)+'l6-6M'+(X(1)+5)+' '+(Y(4)+20)+'l6-6" stroke="#fff" stroke-width="1.6"/><path d="M'+(X(2)-5)+' '+(Y(3)+8)+'V'+(Y(5)-8)+'" stroke="#7cc242" stroke-width="4"/>',
  keyArt:"pizza",keyCell:"3,7",
  keyText:"Sul tavolino del balconcino giallo c'è un cartone di pizza aperto.",
  question:"Chi ha portato la pizza?",answer:"Sul balconcino giallo c'è solo {x}.",
  intro:"L'ultimo piano: l'aula che guarda il Vesuvio, il corridoio, l'ascensore, il balconcino rosso, quello giallo e la terrazza sul tetto. Otto persone.",
  rulesExtra:["All'aperto: i due balconcini e la terrazza. Solo l'aula ha le finestre."]}
];
var out=D.LEVELS.map(function(L,i){
  var best=JSON.parse(fs.readFileSync(__dirname+"/best"+i+".json","utf8"));
  var E=EXTRA[i],ri={};
  Object.keys(L.roomInfo).forEach(function(R){ri[R]=Object.assign({},L.roomInfo[R],{s:E.styles[R],lab:E.lab[R]})});
  var lv={id:L.id,title:L.title,N:L.N,rooms:L.rooms,roomInfo:ri,objects:L.objects,features:L.features,people:L.people,key:L.key,inWord:L.inWord};
  // indizi: unisci due condizioni sulla stessa persona, poi ordina dal più utile
  var cl=best.clues.map(function(c){var o={};for(var k in c)if(k!=="w")o[k]=c[k];return o});
  var unary=cl.filter(function(c){return !c.q}),bin=cl.filter(function(c){return c.q}),clues=[];
  var byP={};unary.forEach(function(c){(byP[c.p]=byP[c.p]||[]).push(c)});
  Object.keys(byP).forEach(function(p){var a=byP[p];for(var j=0;j<a.length;j+=2){var f=a.slice(j,j+2);
    clues.push({t:nm(p)+" "+f.map(function(c){return vp(lv,c)}).reduce(function(a,b){return a+(b.charAt(0)==="è"?" ed ":" e ")+b})+".",f:f})}});
  bin.forEach(function(c){clues.push({t:text(lv,c),f:[c]})});
  // ordine: primo passo della deduzione in cui l'indizio serve
  var d=Core.deduce(lv,clues),first=clues.map(function(){return 99});
  d.steps.forEach(function(st,si){var bc=Core.baseCells(lv,Core.flat(clues),st.p,st.snap.pl);bc.used.forEach(function(ci){if(first[ci]>si)first[ci]=si})});
  clues=clues.map(function(c,j){return {c:c,o:first[j]*10+j*0.01}}).sort(function(a,b){return a.o-b.o}).map(function(x){return x.c});
  lv.clues=clues;
  ["objNames","windows","walls","extra","decor","letter","letterHint","keyArt","keyCell","keyText","question","answer","intro","rulesExtra"].forEach(function(k){if(E[k]!==undefined)lv[k]=E[k]});
  var s=Core.solve(lv,clues,3);if(s.length!==1)throw new Error("livello "+i+" non unico");
  if(JSON.stringify(s[0])!==JSON.stringify(best.sol))throw new Error("soluzione diversa "+i);
  return lv;
});
var t=fs.readFileSync(__dirname+"/template2.html","utf8");
var core=fs.readFileSync(__dirname+"/core.js","utf8").replace('if(typeof module!=="undefined")module.exports=Core;\n','').trim();
t=t.replace("/*CORE*/",core).replace("/*LEVELS*/",JSON.stringify(out,null,1));
fs.writeFileSync(process.argv[2],t);
out.forEach(function(lv,i){console.log("L"+(i+1),lv.title);lv.clues.forEach(function(c,j){console.log("  "+(j+1)+". "+c.t)})});
